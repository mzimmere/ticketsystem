import { useState, useEffect, useRef } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import DongleImport from "./DongleImport";
import ProduktNachricht from "./ProduktNachricht";
import GesendeteNachrichten from "./GesendeteNachrichten";
import { benachrichtigeKunde } from "../lib/benachrichtigungen";
import { Trash2, Copy, Check, KeyRound, Link2Off, CalendarClock, Wallet, LayoutList, Send, Upload, RefreshCw, Download } from "lucide-react";
import KennzahlKarte from "./KennzahlKarte";
import ImportStandKarte from "./ImportStandKarte";
import { importFarbe, alterInTagen, type ImportStand } from "../lib/importAlter";
import { zuletztText } from "../lib/zeitText";
import LeerHinweis from "./LeerHinweis";
import { ablaufInfo } from "../lib/ablaufInfo";
import AutoRenewalImport from "./AutoRenewalImport";
import DongleUebersicht, { type UebersichtDongle, type UebersichtVertrag, type MailStatus } from "./DongleUebersicht";
import { sucheTrifft } from "../lib/suche";
import { lizenzListeExportieren, tagAlsDatumFuerExcel } from "../lib/lizenzExport";

interface Vorlage {
  betreff: string;
  text: string;
}

// Deckt sich mit STANDARD in EmailTexteVerwaltung.tsx - dient hier nur als
// Fallback, solange die Firma keine eigene Vorlage in Werkzeuge -> E-Mail-Texte
// hinterlegt hat (Tabelle benachrichtigungs_mails, gleiches Muster wie bei
// den echten Benachrichtigungs-Mails).
const STANDARD_LIZENZ_VORLAGEN: Record<string, Vorlage> = {
  lizenz_update_einladung: {
    betreff: `Software-Update empfohlen (Build {{build}})`,
    text: `Eure Lizenz(en) {{seriennummern}} laufen aktuell auf Build {{build}}. Wir empfehlen ein Update auf die aktuelle Version – meldet euch gerne, wenn ihr dabei Unterstützung braucht.`,
  },
  lizenz_update_einladung_mit_max: {
    betreff: `Software-Update empfohlen (Build {{build}})`,
    text: `Eure Lizenz(en) {{seriennummern}} laufen aktuell auf Build {{build}}, erlaubt ist bereits Build {{max_build}}. Wir empfehlen ein Update – meldet euch gerne, wenn ihr dabei Unterstützung braucht.`,
  },
};

function fuellePlatzhalter(vorlage: string, werte: Record<string, string>): string {
  return vorlage.replace(/\{\{(\w+)\}\}/g, (_, name) => werte[name] ?? "");
}

interface KundeKurz {
  id: string;
  name: string | null;
}

interface NichtZugeordneterDongle {
  id: string;
  seriennummer: string;
  software: string;
  gruppe: string | null;
}

interface NichtZugeordneterVertrag {
  id: string;
  lizenz_seriennummer: string;
  produkt_name: string;
  vertrag_ende: string | null;
  status: string | null;
}

type AlleDongle = UebersichtDongle;
type AlleVertrag = UebersichtVertrag;

const ANZAHL_POOL_SICHTBAR = 5;

export default function DongleLizenzVerwaltung({ organisationId }: { organisationId: string }) {
  const { sprache } = useSprache();
  const txt = texte(sprache).dongleLizenzVerwaltung;
  const dongleTxt = texte(sprache).dongleVerwaltung;
  const [kunden, setKunden] = useState<KundeKurz[]>([]);

  const [nichtZugeordnete, setNichtZugeordnete] = useState<NichtZugeordneterDongle[]>([]);
  const [zuweisenAn, setZuweisenAn] = useState<Record<string, string>>({});
  const [filterDongleNummer, setFilterDongleNummer] = useState("");
  const [alleDonglesPoolAnzeigen, setAlleDonglesPoolAnzeigen] = useState(false);

  const [nichtZugeordneteVertraege, setNichtZugeordneteVertraege] = useState<NichtZugeordneterVertrag[]>([]);
  const [zuweisenAnVertrag, setZuweisenAnVertrag] = useState<Record<string, string>>({});
  const [filterVertragNummer, setFilterVertragNummer] = useState("");
  const [alleVertraegePoolAnzeigen, setAlleVertraegePoolAnzeigen] = useState(false);

  const [alleDongles, setAlleDongles] = useState<AlleDongle[]>([]);
  const [moduleNachDongle, setModuleNachDongle] = useState<Map<string, Set<string>>>(new Map());
  const [nachrichtenRefresh, setNachrichtenRefresh] = useState(0);
  const [unterTab, setUnterTab] = useState<"uebersicht" | "mitteilungen" | "zuordnung">("uebersicht");
  const [importStand, setImportStand] = useState<ImportStand>({});
  const [nachrichtSoftware, setNachrichtSoftware] = useState("");

  const [alleVertraege, setAlleVertraege] = useState<AlleVertrag[]>([]);
  const [einladungLaedt, setEinladungLaedt] = useState(false);
  const [einladungHinweis, setEinladungHinweis] = useState<string | null>(null);
  const [mailStatusByKunde, setMailStatusByKunde] = useState<Record<string, MailStatus>>({});
  const [kopiertId, setKopiertId] = useState<string | null>(null);

  async function seriennummerKopieren(id: string, seriennummer: string) {
    try {
      await navigator.clipboard.writeText(seriennummer);
      setKopiertId(id);
      setTimeout(() => setKopiertId((k) => (k === id ? null : k)), 1500);
    } catch {
      // Zwischenablage nicht verfügbar (z.B. kein HTTPS) - einfach ignorieren
    }
  }

  // Klick auf eine Kennzahl-Karte: die Vertragsliste zeigt dann genau diese
  // Vertraege (bald ablaufend bzw. davon Renewal offen), nach Ablauf sortiert.
  const [vertragKachel, setVertragKachel] = useState<"bald" | "renewal" | null>(null);
  // Neuer Schluessel = Uebersicht mit leeren Filtern neu aufbauen
  const [uebersichtStand, setUebersichtStand] = useState(0);
  const uebersichtRef = useRef<HTMLDivElement>(null);

  function zurUebersichtScrollen() {
    setUebersichtStand((n) => n + 1);
    setTimeout(() => uebersichtRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  function vertragKachelWaehlen(art: "bald" | "renewal") {
    if (vertragKachel === art) {
      setVertragKachel(null);
      return;
    }
    setVertragKachel(art);
    zurUebersichtScrollen();
  }

  function donglesKachelWaehlen() {
    setVertragKachel(null);
    zurUebersichtScrollen();
  }

  useEffect(() => {
    alleNeuLaden();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [organisationId]);

  function alleNeuLaden() {
    ladeKunden();
    ladeNichtZugeordnete();
    ladeNichtZugeordneteVertraege();
    ladeAlleDongles();
    ladeAlleVertraege();
    ladeMailStatus();
    ladeImportStand();
    ladeModule();
  }

  // Freigeschaltete Module aller Dongles (fuer den Modul-Filter). In Bloecken,
  // weil die Datenbank hoechstens 1000 Zeilen auf einmal liefert.
  async function ladeModule() {
    const karte = new Map<string, Set<string>>();
    for (let von = 0; ; von += 1000) {
      const { data, error } = await supabase
        .from("dongle_module")
        .select("dongle_id, name, dongle:dongle_id!inner(organisation_id)")
        .eq("dongle.organisation_id", organisationId)
        .eq("aktiv", true)
        .order("dongle_id")
        .order("name")
        .range(von, von + 999);
      if (error) {
        console.error("[DongleLizenzVerwaltung] Module laden fehlgeschlagen:", error);
        return;
      }
      for (const z of (data ?? []) as unknown as { dongle_id: string; name: string }[]) {
        const menge = karte.get(z.dongle_id) ?? new Set<string>();
        menge.add(z.name);
        karte.set(z.dongle_id, menge);
      }
      if (!data || data.length < 1000) break;
    }
    setModuleNachDongle(karte);
  }

  // Zeitpunkt des letzten Imports je Art (Dongle-Export / Lizenz-Export aus dem
  // exocad-Portal), siehe import_protokoll (Abschnitt 85).
  async function ladeImportStand() {
    const { data } = await supabase
      .from("import_protokoll")
      .select("art, erstellt_am, rueckwirkend, dateiname")
      .eq("organisation_id", organisationId)
      .order("erstellt_am", { ascending: false })
      .limit(50);
    const stand: typeof importStand = {};
    for (const z of (data as { art: "dongle" | "lizenz" | "auto_renewal"; erstellt_am: string; rueckwirkend: boolean; dateiname: string | null }[]) ?? []) {
      if (!stand[z.art]) stand[z.art] = { am: z.erstellt_am, rueckwirkend: z.rueckwirkend, dateiname: z.dateiname };
    }
    setImportStand(stand);
  }

  // Letzte Lizenz-Update-Einladung pro Kunde (eine Mail deckt ggf. mehrere
  // Lizenzen desselben Kunden ab, siehe updateEinladungenVersenden) - fuer
  // die "gelesen am"-Anzeige direkt in der Lizenzvertrags-Uebersicht, damit
  // man nicht jedes Ticket einzeln oeffnen muss.
  async function ladeMailStatus() {
    const { data } = await supabase
      .from("email_sendungen")
      .select("kunde_id, gesendet_am, geoeffnet_am")
      .eq("organisation_id", organisationId)
      .eq("vorlage_key", "lizenz_update_einladung")
      .order("gesendet_am", { ascending: false });
    const map: Record<string, MailStatus> = {};
    for (const row of data ?? []) {
      if (!row.kunde_id || map[row.kunde_id]) continue;
      map[row.kunde_id] = { gesendet_am: row.gesendet_am, geoeffnet_am: row.geoeffnet_am };
    }
    setMailStatusByKunde(map);
  }

  async function ladeKunden() {
    const { data } = await supabase
      .from("profiles")
      .select("id, name")
      .eq("organisation_id", organisationId)
      .eq("rolle", "kunde")
      .eq("deaktiviert", false)
      .order("name");
    setKunden((data as KundeKurz[]) ?? []);
  }

  async function ladeNichtZugeordnete() {
    const { data } = await supabase
      .from("kunden_dongles")
      .select("id, seriennummer, software, gruppe")
      .eq("organisation_id", organisationId)
      .is("kunde_id", null)
      .order("seriennummer");
    setNichtZugeordnete((data as NichtZugeordneterDongle[]) ?? []);
  }

  async function dongleZuweisen(dongleId: string) {
    const kundeId = zuweisenAn[dongleId];
    if (!kundeId) return;
    await supabase.from("kunden_dongles").update({ kunde_id: kundeId }).eq("id", dongleId);
    setZuweisenAn((z) => {
      const kopie = { ...z };
      delete kopie[dongleId];
      return kopie;
    });
    ladeNichtZugeordnete();
    ladeAlleDongles();
  }

  async function ladeNichtZugeordneteVertraege() {
    const { data } = await supabase
      .from("lizenz_vertraege")
      .select("id, lizenz_seriennummer, produkt_name, vertrag_ende, status")
      .eq("organisation_id", organisationId)
      .is("kunde_id", null)
      .order("vertrag_ende", { ascending: true, nullsFirst: false });
    setNichtZugeordneteVertraege((data as NichtZugeordneterVertrag[]) ?? []);
  }

  async function vertragZuweisen(vertragId: string) {
    const kundeId = zuweisenAnVertrag[vertragId];
    if (!kundeId) return;
    await supabase.from("lizenz_vertraege").update({ kunde_id: kundeId }).eq("id", vertragId);
    setZuweisenAnVertrag((z) => {
      const kopie = { ...z };
      delete kopie[vertragId];
      return kopie;
    });
    ladeNichtZugeordneteVertraege();
    ladeAlleVertraege();
  }

  async function ladeAlleDongles() {
    const { data } = await supabase
      .from("kunden_dongles")
      .select("id, seriennummer, software, wartungsvertrag, freiminuten_pro_monat, kunde_id, kunde:kunde_id(name, firmenname)")
      .eq("organisation_id", organisationId)
      .order("seriennummer");
    setAlleDongles((data as unknown as AlleDongle[]) ?? []);
  }

  // Kunde in der Uebersicht setzen, aendern oder aufheben: Dongle und seine
  // Lizenzvertraege gemeinsam. Die erste Zuordnung braucht keine Rueckfrage,
  // ein Umhaengen oder Aufheben schon.
  async function kundeSetzen(d: AlleDongle, vertraege: AlleVertrag[], neuerKundeId: string) {
    const neu = neuerKundeId || null;
    if (neu === d.kunde_id && vertraege.every((v) => v.kunde_id === neu)) return;
    if (d.kunde_id || vertraege.some((v) => v.kunde_id)) {
      const meldung = neu
        ? txt.kundeBeideConfirmTemplate
            .replace("{seriennummer}", d.seriennummer)
            .replace("{neu}", kunden.find((k) => k.id === neu)?.name ?? txt.unbenannt)
        : txt.kundeBeideAufhebenConfirmTemplate.replace("{seriennummer}", d.seriennummer);
      if (!confirm(meldung)) return;
    }
    let fehler = neu === d.kunde_id ? null : (await supabase.from("kunden_dongles").update({ kunde_id: neu }).eq("id", d.id)).error;
    if (!fehler && vertraege.length > 0) {
      fehler = (
        await supabase
          .from("lizenz_vertraege")
          .update({ kunde_id: neu, dongle_id: d.id })
          .in("id", vertraege.map((v) => v.id))
      ).error;
    }
    if (fehler) {
      console.error(fehler);
      alert(txt.fehlerDongleZuordnen);
    }
    ladeAlleDongles();
    ladeNichtZugeordnete();
    ladeAlleVertraege();
    ladeNichtZugeordneteVertraege();
  }

  async function dongleLoeschen(id: string, seriennummer: string) {
    if (!confirm(dongleTxt.loeschenConfirmTemplate.replace("{seriennummer}", seriennummer))) return;
    const { error } = await supabase.from("kunden_dongles").delete().eq("id", id);
    if (error) {
      console.error(error);
      alert(dongleTxt.fehlerLoeschen);
      return;
    }
    ladeAlleDongles();
    ladeNichtZugeordnete();
  }

  async function ladeAlleVertraege() {
    const { data } = await supabase
      .from("lizenz_vertraege")
      .select("id, lizenz_seriennummer, produkt_name, vertrag_ende, status, kunde_id, dongle_id, kunde:kunde_id(name, firmenname), aktuelle_engine_build, max_erlaubte_engine_build, renewal_bezahlt, auto_renewal_datum")
      .eq("organisation_id", organisationId)
      .order("lizenz_seriennummer");
    setAlleVertraege((data as unknown as AlleVertrag[]) ?? []);
  }

  async function vertragKundeAendern(v: AlleVertrag, neuerKundeId: string) {
    const neu = neuerKundeId || null;
    if (neu === v.kunde_id) return;
    const neuerName = kunden.find((k) => k.id === neu)?.name ?? txt.unbenannt;
    const meldung = neu
      ? txt.zuordnungAendernConfirmTemplate
          .replace("{seriennummer}", v.lizenz_seriennummer)
          .replace("{alt}", v.kunde?.name ?? txt.nichtZugeordnet)
          .replace("{neu}", neuerName)
      : txt.zuordnungAufhebenConfirmTemplate
          .replace("{seriennummer}", v.lizenz_seriennummer)
          .replace("{kunde}", v.kunde?.name ?? txt.unbenannt);
    if (!confirm(meldung)) return;
    await supabase.from("lizenz_vertraege").update({ kunde_id: neu, dongle_id: null }).eq("id", v.id);
    ladeAlleVertraege();
    ladeNichtZugeordneteVertraege();
  }

  async function renewalBezahltUmschalten(vertragId: string, aktuellerWert: boolean) {
    await supabase.from("lizenz_vertraege").update({ renewal_bezahlt: !aktuellerWert }).eq("id", vertragId);
    ladeAlleVertraege();
  }

  // Lizenznummern je Dongle (ueber Verknuepfung oder gleiche Dongle-Nummer am
  // Anfang): Ein Dongle kennt oft nur die kurze Nummer (5E0B21A4), im Vertrag
  // steht die lange (5E0B21A4-DC63-897471A4). Die Suche soll beides finden.
  const lizenzNummernNachDongle = new Map<string, string[]>();
  const lizenzNummernNachKurz = new Map<string, string[]>();
  for (const v of alleVertraege) {
    if (v.dongle_id) lizenzNummernNachDongle.set(v.dongle_id, [...(lizenzNummernNachDongle.get(v.dongle_id) ?? []), v.lizenz_seriennummer]);
    const kurz = v.lizenz_seriennummer.split("-")[0].toUpperCase();
    lizenzNummernNachKurz.set(kurz, [...(lizenzNummernNachKurz.get(kurz) ?? []), v.lizenz_seriennummer]);
  }
  const lizenzNummernVon = (d: { id: string; seriennummer: string }) => [
    ...(lizenzNummernNachDongle.get(d.id) ?? []),
    ...(lizenzNummernNachKurz.get(d.seriennummer.split("-")[0].toUpperCase()) ?? []),
  ];

  const gefilterteNichtZugeordnete = nichtZugeordnete.filter((d) =>
    sucheTrifft(filterDongleNummer, d.seriennummer, ...lizenzNummernVon(d)),
  );
  function datumStempel() {
    return new Date().toISOString().slice(0, 10);
  }

  async function nichtZugeordneteDonglesExportieren() {
    try {
      await lizenzListeExportieren(
        {
          blatt: txt.exportBlattDongles,
          kopf: [txt.exportSpalteDongle, txt.exportSpalteSoftware, txt.exportSpalteGruppe, txt.exportSpalteLizenznummern],
          datei: `${txt.exportDateiDongles}-${datumStempel()}.xlsx`,
        },
        gefilterteNichtZugeordnete.map((d) => [
          d.seriennummer,
          d.software,
          d.gruppe,
          Array.from(new Set(lizenzNummernVon(d))).join(", "),
        ]),
      );
    } catch (err) {
      console.error(err);
      alert(txt.exportFehler);
    }
  }

  async function nichtZugeordneteVertraegeExportieren() {
    // Gibt es zum Vertrag schon einen Dongle (gleiche Dongle-Nummer am Anfang)?
    const dongleZuVertrag = (nummer: string) => {
      const kurz = nummer.split("-")[0].toUpperCase();
      const treffer = [...alleDongles, ...nichtZugeordnete].find((d) => d.seriennummer.split("-")[0].toUpperCase() === kurz);
      if (!treffer) return txt.exportDongleFehlt;
      const kundenName = "kunde" in treffer ? (treffer.kunde?.name ?? treffer.kunde?.firmenname) : null;
      return kundenName ?? txt.exportDongleOhneKunde;
    };
    try {
      await lizenzListeExportieren(
        {
          blatt: txt.exportBlattVertraege,
          kopf: [
            txt.exportSpalteLizenznummer,
            txt.exportSpalteDongle,
            txt.exportSpalteProdukt,
            txt.exportSpalteVertragsende,
            txt.exportSpalteStatus,
            txt.exportSpalteDongleStatus,
          ],
          datei: `${txt.exportDateiVertraege}-${datumStempel()}.xlsx`,
        },
        gefilterteNichtZugeordneteVertraege.map((v) => [
          v.lizenz_seriennummer,
          v.lizenz_seriennummer.split("-")[0],
          v.produkt_name,
          tagAlsDatumFuerExcel(v.vertrag_ende),
          v.status,
          dongleZuVertrag(v.lizenz_seriennummer),
        ]),
      );
    } catch (err) {
      console.error(err);
      alert(txt.exportFehler);
    }
  }

  const dongleSuchtAktiv = filterDongleNummer.trim() !== "";
  const sichtbareNichtZugeordnete =
    dongleSuchtAktiv || alleDonglesPoolAnzeigen
      ? gefilterteNichtZugeordnete
      : gefilterteNichtZugeordnete.slice(0, ANZAHL_POOL_SICHTBAR);

  const gefilterteNichtZugeordneteVertraege = nichtZugeordneteVertraege.filter((v) =>
    v.lizenz_seriennummer.toLowerCase().includes(filterVertragNummer.trim().toLowerCase()),
  );
  const vertragSuchtAktiv = filterVertragNummer.trim() !== "";
  const sichtbareNichtZugeordneteVertraege =
    vertragSuchtAktiv || alleVertraegePoolAnzeigen
      ? gefilterteNichtZugeordneteVertraege
      : gefilterteNichtZugeordneteVertraege.slice(0, ANZAHL_POOL_SICHTBAR);

  function kurzDatum(e: { am: string; rueckwirkend: boolean } | undefined): string {
    if (!e) return txt.importNie;
    const datum = new Date(e.am).toLocaleDateString(sprache === "en" ? "en-US" : "de-DE", { day: "2-digit", month: "2-digit" });
    return e.rueckwirkend ? `≈ ${datum}` : datum;
  }

  // Kurzer Wert fuer die Karte: bis 14 Tage relativ ("vor 3 Tagen"), danach
  // ein kompaktes Datum (TT.MM.JJ), damit es in die schmale Spalte passt.
  function importWert(iso: string | null): string {
    if (!iso) return txt.importNie;
    if (alterInTagen(iso) < 14) return zuletztText(iso, sprache);
    return new Date(iso).toLocaleDateString(sprache === "en" ? "en-US" : "de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
    });
  }

  const bald = alleVertraege.filter((v) => {
    if (!v.vertrag_ende || (v.status && v.status.toLowerCase() !== "active")) return false;
    // Auch Vertraege, die laut Portal noch "Active" sind, deren Ende aber
    // schon vorbei ist - die brauchen die Verlaengerung am dringendsten.
    return ablaufInfo(v.vertrag_ende).tage <= 30;
  });
  const baldOffen = bald.filter((v) => !v.renewal_bezahlt);
  // Letztes Auto-Renewal-Datum aus dem importierten Report: Aktive Vertraege,
  // die bis dahin enden und kein Datum haben, verlaengern sich nicht automatisch.
  const autoRenewalHorizont = alleVertraege.reduce<string | null>(
    (max, v) => (v.auto_renewal_datum && (!max || v.auto_renewal_datum > max) ? v.auto_renewal_datum : max),
    null,
  );
  const keinAutoRenewal = (v: AlleVertrag): boolean => {
    if (!importStand.auto_renewal || !autoRenewalHorizont || v.auto_renewal_datum) return false;
    if (!v.status || v.status.toLowerCase() !== "active" || !v.vertrag_ende) return false;
    return ablaufInfo(v.vertrag_ende).tage >= -7 && v.vertrag_ende <= autoRenewalHorizont;
  };
  const donglesProSoftware = Object.entries(
    alleDongles.reduce<Record<string, number>>((acc, d) => ({ ...acc, [d.software]: (acc[d.software] ?? 0) + 1 }), {}),
  )
    .map(([s, n]) => `${s} ${n}`)
    .join(" · ");

  const verfuegbareSoftware = Array.from(new Set(["exocad", "exoplan", ...alleDongles.map((d) => d.software)])).sort();

  const nachrichtEmpfaenger = nachrichtSoftware
    ? Array.from(
        new Map(
          alleDongles
            .filter((d) => d.software === nachrichtSoftware && d.kunde_id)
            .map((d) => [d.kunde_id!, { id: d.kunde_id!, name: d.kunde?.name ?? null }]),
        ).values(),
      )
    : [];

  async function softwareAendern(dongleId: string, software: string) {
    await supabase.from("kunden_dongles").update({ software }).eq("id", dongleId);
    ladeAlleDongles();
    ladeNichtZugeordnete();
  }

  // Paket eines Dongles = Produkt seiner Lizenzvertraege (verknuepft oder,
  // ohne Verknuepfung, mit derselben Dongle-Nummer am Anfang).
  const paketeNachDongle = new Map<string, Set<string>>();
  for (const d of alleDongles) {
    const kurz = d.seriennummer.split("-")[0].toUpperCase();
    paketeNachDongle.set(
      d.id,
      new Set(
        alleVertraege
          .filter((v) => v.dongle_id === d.id || (!v.dongle_id && v.lizenz_seriennummer.split("-")[0].toUpperCase() === kurz))
          .map((v) => v.produkt_name),
      ),
    );
  }

  async function ladeVorlage(key: string): Promise<Vorlage> {
    const { data } = await supabase
      .from("benachrichtigungs_mails")
      .select("betreff, text")
      .eq("organisation_id", organisationId)
      .eq("vorlage_key", key)
      .maybeSingle();
    return data ?? STANDARD_LIZENZ_VORLAGEN[key];
  }

  async function updateEinladungenVersenden(vertraege: AlleVertrag[], gewaehlterBuild: string) {
    const einladbareKunden = Array.from(new Set(vertraege.flatMap((v) => (v.kunde_id ? [v.kunde_id] : []))));
    if (einladbareKunden.length === 0) return;
    if (!confirm(txt.updateEinladenConfirmTemplate.replace("{n}", String(einladbareKunden.length)))) return;
    setEinladungLaedt(true);
    setEinladungHinweis(null);
    const { data: authData } = await supabase.auth.getUser();
    const [vorlageOhneMax, vorlageMitMax] = await Promise.all([
      ladeVorlage("lizenz_update_einladung"),
      ladeVorlage("lizenz_update_einladung_mit_max"),
    ]);
    let angelegt = 0;
    for (const kundeId of einladbareKunden) {
      const betroffeneVertraege = vertraege.filter((v) => v.kunde_id === kundeId);
      const seriennummern = betroffeneVertraege.map((v) => v.lizenz_seriennummer).join(", ");
      const build = betroffeneVertraege[0]?.aktuelle_engine_build ?? gewaehlterBuild;
      const maxBuild = betroffeneVertraege[0]?.max_erlaubte_engine_build;

      const hatMax = !!maxBuild && maxBuild !== build;
      const vorlage = hatMax ? vorlageMitMax : vorlageOhneMax;
      const werte = { seriennummern, build, max_build: maxBuild ?? "" };
      const betreff = fuellePlatzhalter(vorlage.betreff, werte);
      const text = fuellePlatzhalter(vorlage.text, werte);

      const { data: ticket, error: ticketFehler } = await supabase
        .from("tickets")
        .insert({
          organisation_id: organisationId,
          kunde_id: kundeId,
          titel: betreff,
          quelle: "manuell",
        })
        .select("id")
        .single();
      if (ticketFehler || !ticket) continue;

      await supabase.from("ticket_nachrichten").insert({
        ticket_id: ticket.id,
        autor_id: authData.user?.id,
        quelle: "portal",
        inhalt: text,
      });

      // Zusaetzlich per Mail verschicken (mit Lesebestaetigungs-Pixel) -
      // vorher entstand nur der Ticket-Eintrag, ohne dass der Kunde aktiv
      // benachrichtigt wurde. Dokumentiert jetzt per email_sendungen, wann
      // (und ob) die Mail beim Kunden geoeffnet wurde.
      await benachrichtigeKunde({ ticketId: ticket.id, ereignis: "lizenz_update", betreff, text });

      angelegt++;
    }
    setEinladungLaedt(false);
    setEinladungHinweis(txt.updateEinladenErgebnisTemplate.replace("{n}", String(angelegt)));
    ladeMailStatus();
  }

  return (
    <div className="space-y-4">
      <div className="flex gap-1 rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] p-1">
        {(
          [
            { id: "uebersicht", label: txt.untertabUebersicht, badge: 0, icon: <LayoutList size={14} /> },
            { id: "mitteilungen", label: txt.untertabMitteilungen, badge: 0, icon: <Send size={14} /> },
            { id: "zuordnung", label: txt.untertabZuordnung, badge: nichtZugeordnete.length + nichtZugeordneteVertraege.length, icon: <Upload size={14} /> },
          ] as { id: typeof unterTab; label: string; badge: number; icon: React.ReactNode }[]
        ).map((t) => (
          <button
            key={t.id}
            onClick={() => setUnterTab(t.id)}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-all ${
              unterTab === t.id
                ? "bg-[var(--bg-surface)] text-[var(--text-strong)] shadow-sm"
                : "text-[var(--text-faint)] hover:text-[var(--text-soft)]"
            }`}
          >
            {t.icon}
            {t.label}
            {t.badge > 0 && (
              <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[0.65rem] font-semibold text-amber-800 dark:bg-amber-500/20 dark:text-amber-300">
                {t.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {unterTab === "zuordnung" && (
        <>
      <ImportStandKarte stand={importStand} />
      <DongleImport organisationId={organisationId} onImportiert={alleNeuLaden} />
      <AutoRenewalImport
        organisationId={organisationId}
        stand={importStand.auto_renewal}
        onFertig={() => {
          ladeAlleVertraege();
          ladeImportStand();
        }}
      />

      {nichtZugeordnete.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-dashed border-[var(--border-input)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-faint)]">
              {txt.nichtZugeordneteLizenzenTemplate.replace("{gefiltert}", String(gefilterteNichtZugeordnete.length)).replace("{gesamt}", String(nichtZugeordnete.length))}
            </p>
            <button
              type="button"
              onClick={nichtZugeordneteDonglesExportieren}
              title={txt.exportExcelTitel}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-input)] px-2 py-1 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
            >
              <Download size={12} />
              {txt.exportExcel}
            </button>
          </div>
          <input
            type="text"
            value={filterDongleNummer}
            onChange={(e) => setFilterDongleNummer(e.target.value)}
            placeholder={txt.seriennummerFilterPlatzhalter}
            className="w-full rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-strong)]"
          />
          {gefilterteNichtZugeordnete.length === 0 && (
            <p className="text-xs text-[var(--text-faint)]">{txt.keineTrefferFilter}</p>
          )}
          <div className="space-y-1.5">
            {sichtbareNichtZugeordnete.map((d) => (
              <div
                key={d.id}
                className="flex flex-wrap items-center gap-2 rounded bg-[var(--bg-muted)] px-3 py-1.5"
              >
                <span className="font-mono text-xs text-[var(--text-strong)]">{d.seriennummer}</span>
                <button
                  onClick={() => seriennummerKopieren(d.id, d.seriennummer)}
                  title={dongleTxt.seriennummerKopieren}
                  className="text-[var(--text-faint)] hover:text-akzent"
                >
                  {kopiertId === d.id ? <Check size={12} /> : <Copy size={12} />}
                </button>
                <span className="text-xs text-[var(--text-faint)]">· {d.software}</span>
                {d.gruppe && <span className="text-xs text-[var(--text-faint)]">({d.gruppe})</span>}
                <div className="ml-auto flex items-center gap-1.5">
                  <select
                    value={zuweisenAn[d.id] ?? ""}
                    onChange={(e) => setZuweisenAn((z) => ({ ...z, [d.id]: e.target.value }))}
                    className="rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-strong)]"
                  >
                    <option value="">{txt.kundeWaehlen}</option>
                    {kunden.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name ?? txt.unbenannt}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => dongleZuweisen(d.id)}
                    disabled={!zuweisenAn[d.id]}
                    className="shrink-0 rounded bg-akzent px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
                  >
                    {txt.zuweisen}
                  </button>
                  <button
                    onClick={() => dongleLoeschen(d.id, d.seriennummer)}
                    title={dongleTxt.dongleLoeschen}
                    className="shrink-0 text-[var(--text-faint)] hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {!dongleSuchtAktiv && gefilterteNichtZugeordnete.length > ANZAHL_POOL_SICHTBAR && (
            <button
              onClick={() => setAlleDonglesPoolAnzeigen((v) => !v)}
              className="w-full rounded border border-[var(--border-input)] px-3 py-1.5 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
            >
              {alleDonglesPoolAnzeigen ? txt.wenigerAnzeigen : txt.alleAnzeigenTemplate.replace("{n}", String(gefilterteNichtZugeordnete.length))}
            </button>
          )}
        </div>
      )}

      {nichtZugeordneteVertraege.length > 0 && (
        <div className="space-y-1.5 rounded-lg border border-dashed border-[var(--border-input)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-faint)]">
              {txt.nichtZugeordneteVertraegeTemplate.replace("{gefiltert}", String(gefilterteNichtZugeordneteVertraege.length)).replace("{gesamt}", String(nichtZugeordneteVertraege.length))}
            </p>
            <button
              type="button"
              onClick={nichtZugeordneteVertraegeExportieren}
              title={txt.exportExcelTitel}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-input)] px-2 py-1 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
            >
              <Download size={12} />
              {txt.exportExcel}
            </button>
          </div>
          <input
            type="text"
            value={filterVertragNummer}
            onChange={(e) => setFilterVertragNummer(e.target.value)}
            placeholder={txt.seriennummerFilterPlatzhalter}
            className="w-full rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-strong)]"
          />
          {gefilterteNichtZugeordneteVertraege.length === 0 && (
            <p className="text-xs text-[var(--text-faint)]">{txt.keineTrefferFilter}</p>
          )}
          <div className="space-y-1.5">
            {sichtbareNichtZugeordneteVertraege.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center gap-2 rounded bg-[var(--bg-muted)] px-3 py-1.5"
              >
                <span className="font-mono text-xs text-[var(--text-strong)]">{v.lizenz_seriennummer}</span>
                <span className="text-xs text-[var(--text-faint)]">· {v.produkt_name}</span>
                {v.vertrag_ende && (
                  <span className="text-xs text-[var(--text-faint)]">
                    ({txt.bisPrefix} {new Date(v.vertrag_ende).toLocaleDateString(sprache === "en" ? "en-US" : "de-DE")})
                  </span>
                )}
                <div className="ml-auto flex items-center gap-1.5">
                  <select
                    value={zuweisenAnVertrag[v.id] ?? ""}
                    onChange={(e) => setZuweisenAnVertrag((z) => ({ ...z, [v.id]: e.target.value }))}
                    className="rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-strong)]"
                  >
                    <option value="">{txt.kundeWaehlen}</option>
                    {kunden.map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.name ?? txt.unbenannt}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() => vertragZuweisen(v.id)}
                    disabled={!zuweisenAnVertrag[v.id]}
                    className="shrink-0 rounded bg-akzent px-2 py-1 text-xs font-medium text-white disabled:opacity-50"
                  >
                    {txt.zuweisen}
                  </button>
                </div>
              </div>
            ))}
          </div>
          {!vertragSuchtAktiv && gefilterteNichtZugeordneteVertraege.length > ANZAHL_POOL_SICHTBAR && (
            <button
              onClick={() => setAlleVertraegePoolAnzeigen((v) => !v)}
              className="w-full rounded border border-[var(--border-input)] px-3 py-1.5 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
            >
              {alleVertraegePoolAnzeigen ? txt.wenigerAnzeigen : txt.alleAnzeigenTemplate.replace("{n}", String(gefilterteNichtZugeordneteVertraege.length))}
            </button>
          )}
        </div>
      )}
        </>
      )}

      {unterTab === "uebersicht" && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
          <KennzahlKarte
            label={txt.kennzahlDongles}
            wert={alleDongles.length}
            hinweis={donglesProSoftware}
            hinweisUmbrechen
            farbe="blau"
            icon={<KeyRound size={18} />}
            onClick={donglesKachelWaehlen}
          />
          <KennzahlKarte
            label={txt.kennzahlNichtZugeordnet}
            wert={nichtZugeordnete.length + nichtZugeordneteVertraege.length}
            hinweis={txt.kennzahlNichtZugeordnetHinweisTemplate
              .replace("{d}", String(nichtZugeordnete.length))
              .replace("{v}", String(nichtZugeordneteVertraege.length))}
            farbe={nichtZugeordnete.length + nichtZugeordneteVertraege.length > 0 ? "amber" : "gruen"}
            icon={<Link2Off size={18} />}
            onClick={() => setUnterTab("zuordnung")}
          />
          <KennzahlKarte
            label={txt.kennzahlLaeuftAb}
            wert={bald.length}
            hinweis={txt.kennzahlLaeuftAbHinweis}
            farbe={bald.length > 0 ? "amber" : "neutral"}
            icon={<CalendarClock size={18} />}
            onClick={() => vertragKachelWaehlen("bald")}
            aktiv={vertragKachel === "bald"}
          />
          <KennzahlKarte
            label={txt.kennzahlRenewalOffen}
            wert={baldOffen.length}
            hinweis={txt.kennzahlRenewalOffenHinweis}
            farbe={baldOffen.length > 0 ? "rot" : "gruen"}
            icon={<Wallet size={18} />}
            onClick={() => vertragKachelWaehlen("renewal")}
            aktiv={vertragKachel === "renewal"}
          />
          <div className="col-span-2 min-w-0 lg:col-span-1">
            <KennzahlKarte
              label={txt.kennzahlImport}
              wert={
                importStand.dongle || importStand.lizenz
                  ? importWert([importStand.dongle?.am, importStand.lizenz?.am].filter(Boolean).sort().reverse()[0] ?? null)
                  : txt.importNie
              }
              hinweis={txt.kennzahlImportHinweisTemplate
                .replace("{d}", kurzDatum(importStand.dongle))
                .replace("{l}", kurzDatum(importStand.lizenz))}
              hinweisUmbrechen
              farbe={
                importStand.dongle && importStand.lizenz
                  ? importFarbe([importStand.dongle.am, importStand.lizenz.am].sort()[0])
                  : "rot"
              }
              icon={<RefreshCw size={18} />}
              onClick={() => setUnterTab("zuordnung")}
            />
          </div>
        </div>
      )}

      {unterTab === "uebersicht" && (
        <div ref={uebersichtRef} className="scroll-mt-4">
          <DongleUebersicht
            key={uebersichtStand}
            dongles={alleDongles}
            vertraege={alleVertraege}
            kunden={kunden}
            moduleNachDongle={moduleNachDongle}
            softwareListe={verfuegbareSoftware}
            mailStatusByKunde={mailStatusByKunde}
            keinAutoRenewal={keinAutoRenewal}
            kachel={
              vertragKachel
                ? {
                    label: vertragKachel === "bald" ? txt.kennzahlLaeuftAb : txt.kennzahlRenewalOffen,
                    ids: new Set((vertragKachel === "bald" ? bald : baldOffen).map((v) => v.id)),
                  }
                : null
            }
            onKachelAufheben={() => setVertragKachel(null)}
            onKundeSetzen={kundeSetzen}
            onVertragKunde={vertragKundeAendern}
            onSoftware={softwareAendern}
            onLoeschen={dongleLoeschen}
            onRenewal={renewalBezahltUmschalten}
            onEinladen={updateEinladungenVersenden}
            einladungLaedt={einladungLaedt}
            einladungHinweis={einladungHinweis}
          />
        </div>
      )}

      {unterTab === "mitteilungen" && (
        <div className="space-y-4">
          <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-4">
            <select
              value={nachrichtSoftware}
              onChange={(e) => setNachrichtSoftware(e.target.value)}
              className="rounded border border-[var(--border-input)] bg-[var(--bg-muted)] px-2 py-1.5 text-sm text-[var(--text-strong)]"
            >
              <option value="">{txt.mitteilungSoftwareWaehlen}</option>
              {verfuegbareSoftware.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {!nachrichtSoftware && <LeerHinweis icon={<Send size={18} />} titel={txt.mitteilungHinweis} />}
            {nachrichtSoftware && nachrichtEmpfaenger.length === 0 && (
              <p className="text-xs text-[var(--text-faint)]">{txt.mitteilungKeineEmpfaenger}</p>
            )}
            {nachrichtSoftware && nachrichtEmpfaenger.length > 0 && (
              <ProduktNachricht
                key={nachrichtSoftware}
                organisationId={organisationId}
                software={nachrichtSoftware}
                empfaenger={nachrichtEmpfaenger}
                onVersendet={() => setNachrichtenRefresh((n) => n + 1)}
              />
            )}
          </div>
          <GesendeteNachrichten organisationId={organisationId} refreshKey={nachrichtenRefresh} />
        </div>
      )}
    </div>
  );
}
