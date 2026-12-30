import { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronRight, Download, Euro, FileText, ShoppingCart, TrendingUp } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import { ladeSeiten } from "../lib/ladeSeiten";
import { sucheTrifft } from "../lib/suche";
import { lizenzListeExportieren, tagAlsDatumFuerExcel } from "../lib/lizenzExport";
import { formatDatum,
  berechne, centAusEingabe, formatEuro, LINIEN_NAMEN, reverseCharge,
  type Aufschlaege, type Berechnung, type Preis,
} from "../lib/lizenzPreise";
import KennzahlKarte from "./KennzahlKarte";
import KonfigurationsHilfe from "./KonfigurationsHilfe";
import LizenzPreisliste, { type FehlenderPreis } from "./LizenzPreisliste";
import { vorgangPdfErzeugen } from "../lib/lizenzVorgangPdf";

type Status = "offen" | "geprueft" | "abgerechnet" | "entfaellt";
type StatusFilter = "zuErledigen" | Status | "alle";

interface Vertrag {
  id: string;
  lizenz_seriennummer: string;
  produkt_name: string | null;
  lizenz_typ: string | null;
  lizenz_attribut: string | null;
  vertrag_ende: string | null;
  status: string | null;
  kunde_id: string | null;
  dongle_id: string | null;
}

interface Kunde {
  id: string;
  name: string | null;
  firmenname: string | null;
  subreseller_id: string | null;
  mwst_satz: number | null;
  ust_id: string | null;
  land: string | null;
}

interface Empfaenger {
  id: string;
  name: string;
  art: "kunde" | "subreseller";
}

// Beim Abrechnen eingefroren, damit spaetere Preis- oder Datenaenderungen
// nichts rueckwirkend veraendern.
interface Snapshot {
  berechnung: Berechnung;
  empfaenger: Empfaenger | null;
  kundeName: string | null;
  produkt: string | null;
  lizenzNr: string;
  dongleNr: string | null;
  mwst: number | null;
  reverseCharge?: boolean;
}

interface Zeile {
  id: string;
  vertrag_id: string | null;
  faellig_am: string;
  status: Status;
  anpassungen: Record<string, number>;
  rabatt_prozent: number | null;
  snapshot: Snapshot | null;
  abgerechnet_am: string | null;
}

interface Daten {
  vertraege: Vertrag[];
  abrechnungen: Zeile[];
  preise: Preis[];
  aufschlaege: Aufschlaege;
  rabatte: Record<string, number>;
  kunden: Kunde[];
  subreseller: { id: string; name: string }[];
  dongles: Record<string, string>;
  module: Record<string, string[]>;
}

interface Eintrag extends Snapshot {
  key: string;
  zeile: Zeile | null;
  vertrag: Vertrag | null;
  faellig_am: string;
  status: Status;
  entfaelltGrund: string | null;
  attribut: string | null;
}

const ABRECHNUNG_SPALTEN = "id, vertrag_id, faellig_am, status, anpassungen, rabatt_prozent, snapshot, abgerechnet_am";

function isoTag(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function tagePlus(tage: number): string {
  const d = new Date();
  d.setDate(d.getDate() + tage);
  return isoTag(d);
}

function datumAnzeige(iso: string): string {
  return `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;
}

function inTeilen<T>(liste: T[], groesse: number): T[][] {
  const teile: T[][] = [];
  for (let i = 0; i < liste.length; i += groesse) teile.push(liste.slice(i, i + groesse));
  return teile;
}

async function datenLaden(organisationId: string): Promise<Daten> {
  const [vertraege, abrechnungen, preise, aufschlaegeAntwort, rabatteAntwort, subresellerAntwort] = await Promise.all([
    ladeSeiten<Vertrag>((von, bis) =>
      supabase
        .from("lizenz_vertraege")
        .select("id, lizenz_seriennummer, produkt_name, lizenz_typ, lizenz_attribut, vertrag_ende, status, kunde_id, dongle_id")
        .eq("organisation_id", organisationId)
        .order("id")
        .range(von, bis),
    ),
    ladeSeiten<Zeile>((von, bis) =>
      supabase
        .from("lizenz_abrechnungen")
        .select(ABRECHNUNG_SPALTEN)
        .eq("organisation_id", organisationId)
        .order("id")
        .range(von, bis),
    ),
    ladeSeiten<Preis>((von, bis) =>
      supabase.from("lizenz_preise").select("*").eq("organisation_id", organisationId).order("id").range(von, bis),
    ),
    supabase.from("lizenz_preis_aufschlaege").select("linie, prozent").eq("organisation_id", organisationId),
    supabase.from("lizenz_rabatte").select("empfaenger_id, prozent").eq("organisation_id", organisationId),
    supabase.from("subreseller").select("id, name").eq("organisation_id", organisationId).order("name"),
  ]);

  // Nur fuer die Vertraege, die in der Liste landen koennen, Details nachladen.
  const von = tagePlus(-90);
  const bis = tagePlus(365);
  const mitZeile = new Set(abrechnungen.map((a) => a.vertrag_id));
  const relevant = vertraege.filter(
    (v) => mitZeile.has(v.id) || (v.vertrag_ende !== null && v.vertrag_ende >= von && v.vertrag_ende <= bis),
  );
  const dongleIds = [...new Set(relevant.map((v) => v.dongle_id).filter((id): id is string => !!id))];
  const kundeIds = [...new Set(vertraege.map((v) => v.kunde_id).filter((id): id is string => !!id))];

  const dongles: Record<string, string> = {};
  const module: Record<string, string[]> = {};
  for (const teil of inTeilen(dongleIds, 25)) {
    const [d, m] = await Promise.all([
      supabase.from("kunden_dongles").select("id, seriennummer").in("id", teil),
      ladeSeiten<{ dongle_id: string; name: string }>((a, b) =>
        supabase.from("dongle_module").select("dongle_id, name").in("dongle_id", teil).eq("aktiv", true)
          .order("dongle_id").order("name").range(a, b),
      ),
    ]);
    for (const x of d.data ?? []) dongles[x.id] = x.seriennummer;
    for (const x of m) (module[x.dongle_id] ??= []).push(x.name);
  }

  const kunden: Kunde[] = [];
  for (const teil of inTeilen(kundeIds, 100)) {
    const { data } = await supabase
      .from("profiles")
      .select("id, name, firmenname, subreseller_id, mwst_satz, ust_id, land")
      .in("id", teil);
    kunden.push(...((data ?? []) as Kunde[]));
  }

  const aufschlaege: Aufschlaege = {};
  for (const a of aufschlaegeAntwort.data ?? []) aufschlaege[a.linie as keyof Aufschlaege] = Number(a.prozent);
  const rabatte: Record<string, number> = {};
  for (const r of rabatteAntwort.data ?? []) rabatte[r.empfaenger_id] = Number(r.prozent);

  return {
    vertraege, abrechnungen, preise, aufschlaege, rabatte, kunden,
    subreseller: subresellerAntwort.data ?? [], dongles, module,
  };
}

// Alle Eintraege der Liste: faellige Vertraege plus bereits gespeicherte
// Positionen (auch solche, deren Vertrag inzwischen verlaengert wurde).
function eintraegeBauen(daten: Daten, keinStatus: string): Eintrag[] {
  const vertragNachId = new Map(daten.vertraege.map((v) => [v.id, v]));
  const kundeNachId = new Map(daten.kunden.map((k) => [k.id, k]));
  const subNachId = new Map(daten.subreseller.map((s) => [s.id, s]));
  const zeileNachSchluessel = new Map(daten.abrechnungen.map((z) => [`${z.vertrag_id}|${z.faellig_am}`, z]));

  function bauen(vertrag: Vertrag | null, zeile: Zeile | null, faelligAm: string): Eintrag | null {
    const key = zeile?.id ?? `${vertrag?.id}|${faelligAm}`;
    if (zeile?.status === "abgerechnet" && zeile.snapshot) {
      return {
        ...zeile.snapshot, key, zeile, vertrag, faellig_am: faelligAm, status: "abgerechnet",
        entfaelltGrund: null, attribut: vertrag?.lizenz_attribut ?? null,
      };
    }
    if (!vertrag) return null;

    const kunde = vertrag.kunde_id ? kundeNachId.get(vertrag.kunde_id) : undefined;
    const kundeName = kunde ? kunde.firmenname || kunde.name : null;
    const sub = kunde?.subreseller_id ? subNachId.get(kunde.subreseller_id) : undefined;
    const empfaenger: Empfaenger | null = sub
      ? { id: sub.id, name: sub.name, art: "subreseller" }
      : kunde
        ? { id: kunde.id, name: kundeName ?? "?", art: "kunde" }
        : null;

    // Nur das noch anstehende Renewal kann durch Kuendigung o.ae. entfallen;
    // ein bereits verlaengerter Zeitraum bleibt faellig.
    let entfaelltGrund: string | null = null;
    if (vertrag.vertrag_ende === faelligAm) {
      if (vertrag.status !== "Active") entfaelltGrund = vertrag.status ?? keinStatus;
      else if (vertrag.lizenz_attribut === "Test") entfaelltGrund = "Test";
    }

    const berechnung = berechne({
      produkt: vertrag.produkt_name,
      lizenzTyp: vertrag.lizenz_typ,
      faelligAm,
      module: vertrag.dongle_id ? daten.module[vertrag.dongle_id] ?? [] : [],
      preise: daten.preise,
      aufschlaege: daten.aufschlaege,
      anpassungen: zeile?.anpassungen,
      rabattProzent: zeile?.rabatt_prozent != null
        ? Number(zeile.rabatt_prozent)
        : empfaenger ? daten.rabatte[empfaenger.id] ?? 0 : 0,
    });

    const steuerUmkehr = empfaenger?.art === "kunde" && reverseCharge(kunde?.ust_id, kunde?.land);

    return {
      key, zeile, vertrag, faellig_am: faelligAm,
      status: entfaelltGrund ? "entfaellt" : zeile?.status ?? "offen",
      entfaelltGrund, attribut: vertrag.lizenz_attribut, berechnung, empfaenger, kundeName,
      produkt: vertrag.produkt_name, lizenzNr: vertrag.lizenz_seriennummer,
      dongleNr: vertrag.dongle_id ? daten.dongles[vertrag.dongle_id] ?? null : null,
      mwst: empfaenger?.art === "kunde" ? (steuerUmkehr ? 0 : kunde?.mwst_satz ?? null) : null,
      reverseCharge: steuerUmkehr,
    };
  }

  const von = tagePlus(-90);
  const bis = tagePlus(365);
  const liste: Eintrag[] = [];
  const verwendet = new Set<string>();
  for (const v of daten.vertraege) {
    if (!v.vertrag_ende || v.vertrag_ende < von || v.vertrag_ende > bis) continue;
    if (v.status !== "Active" || v.lizenz_attribut === "Test") continue;
    const zeile = zeileNachSchluessel.get(`${v.id}|${v.vertrag_ende}`) ?? null;
    if (zeile) verwendet.add(zeile.id);
    const e = bauen(v, zeile, v.vertrag_ende);
    if (e) liste.push(e);
  }
  for (const z of daten.abrechnungen) {
    if (verwendet.has(z.id)) continue;
    const e = bauen(z.vertrag_id ? vertragNachId.get(z.vertrag_id) ?? null : null, z, z.faellig_am);
    if (e) liste.push(e);
  }
  return liste.sort((a, b) => a.faellig_am.localeCompare(b.faellig_am) || (a.empfaenger?.name ?? "").localeCompare(b.empfaenger?.name ?? ""));
}

export default function LizenzAbrechnung({ organisationId }: { organisationId: string }) {
  const { sprache } = useSprache();
  const txt = texte(sprache).lizenzAbrechnung;
  const [daten, setDaten] = useState<Daten | null>(null);
  const [tab, setTab] = useState<"renewals" | "preise">("renewals");
  const [horizont, setHorizont] = useState(30);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("zuErledigen");
  const [empfaengerFilter, setEmpfaengerFilter] = useState("");
  const [suche, setSuche] = useState("");
  const [offen, setOffen] = useState<string | null>(null);
  const [exportMitEk, setExportMitEk] = useState(false);
  const [pdfLaedt, setPdfLaedt] = useState<string | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);

  const laden = useCallback(async () => {
    setDaten(await datenLaden(organisationId));
  }, [organisationId]);

  useEffect(() => {
    setDaten(null);
    laden();
  }, [laden]);

  const eintraege = useMemo(() => (daten ? eintraegeBauen(daten, txt.ohneStatus) : []), [daten, txt.ohneStatus]);

  const grenze = tagePlus(horizont);
  const heute = tagePlus(0);
  const sichtbar = eintraege.filter((e) => {
    if (e.status !== "abgerechnet" && e.faellig_am > grenze) return false;
    if (statusFilter === "zuErledigen") {
      if (e.status !== "offen" && e.status !== "geprueft") return false;
    } else if (statusFilter !== "alle" && e.status !== statusFilter) return false;
    if (empfaengerFilter && e.empfaenger?.id !== empfaengerFilter) return false;
    return sucheTrifft(suche, e.empfaenger?.name, e.kundeName, e.dongleNr, e.lizenzNr, e.produkt);
  });

  const summen = sichtbar
    .filter((e) => e.status !== "entfaellt")
    .reduce((s, e) => ({ vk: s.vk + e.berechnung.vk_cent, ek: s.ek + e.berechnung.ek_cent }), { vk: 0, ek: 0 });

  const empfaengerOptionen = [...new Map(eintraege.filter((e) => e.empfaenger).map((e) => [e.empfaenger!.id, e.empfaenger!])).values()]
    .sort((a, b) => a.name.localeCompare(b.name));

  const testAnzahl = (daten?.vertraege ?? []).filter(
    (v) => v.status === "Active" && v.lizenz_attribut === "Test" && v.vertrag_ende !== null && v.vertrag_ende >= tagePlus(-90) && v.vertrag_ende <= grenze,
  ).length;

  const fehlendePreise: FehlenderPreis[] = [...new Map(
    eintraege
      .filter((e) => e.status === "offen" || e.status === "geprueft")
      .flatMap((e) => e.berechnung.linie
        ? e.berechnung.zeilen.filter((z) => z.ohnePreis).map((z) => ({
          linie: e.berechnung.linie!, lizenzmodell: e.berechnung.modell, art: z.art, schluessel: z.schluessel,
          gueltig_ab: e.berechnung.preisStand,
        }))
        : [])
      .map((f) => [`${f.gueltig_ab}|${f.linie}|${f.lizenzmodell}|${f.art}|${f.schluessel}`, f] as const),
  ).values()];

  async function speichern(e: Eintrag, felder: Partial<Omit<Zeile, "id" | "vertrag_id" | "faellig_am">>) {
    setFehler(null);
    const antwort = e.zeile
      ? await supabase.from("lizenz_abrechnungen").update(felder).eq("id", e.zeile.id).select(ABRECHNUNG_SPALTEN)
      : await supabase
        .from("lizenz_abrechnungen")
        .upsert(
          { organisation_id: organisationId, vertrag_id: e.vertrag!.id, faellig_am: e.faellig_am, ...felder },
          { onConflict: "vertrag_id,faellig_am" },
        )
        .select(ABRECHNUNG_SPALTEN);
    const zeile = antwort.data?.[0] as Zeile | undefined;
    if (antwort.error || !zeile) {
      setFehler(`${txt.fehlerSpeichern} ${antwort.error?.message ?? ""}`);
      return;
    }
    setDaten((d) => d && { ...d, abrechnungen: [...d.abrechnungen.filter((z) => z.id !== zeile.id), zeile] });
    // Der Aufklapp-Schluessel wechselt beim ersten Speichern auf die Zeilen-ID.
    setOffen((o) => (o === e.key ? zeile.id : o));
  }

  function abrechnen(e: Eintrag) {
    const warnung = e.berechnung.zeilen.some((z) => z.ohnePreis) ? `\n\n${txt.bestaetigeOhnePreis}` : "";
    if (!window.confirm(txt.bestaetigeAbrechnen(formatEuro(e.berechnung.vk_cent), e.empfaenger!.name) + warnung)) return;
    const snapshot: Snapshot = {
      berechnung: e.berechnung, empfaenger: e.empfaenger, kundeName: e.kundeName, produkt: e.produkt,
      lizenzNr: e.lizenzNr, dongleNr: e.dongleNr, mwst: e.mwst, reverseCharge: e.reverseCharge,
    };
    speichern(e, { status: "abgerechnet", snapshot, abgerechnet_am: new Date().toISOString() });
  }

  function wiederOeffnen(e: Eintrag) {
    if (e.status === "abgerechnet" && !window.confirm(txt.bestaetigeZurueck)) return;
    speichern(e, { status: "offen", snapshot: null, abgerechnet_am: null });
  }

  async function pdf(e: Eintrag) {
    setFehler(null);
    setPdfLaedt(e.key);
    try {
      await vorgangPdfErzeugen(organisationId, {
        berechnung: e.berechnung, empfaenger: e.empfaenger!, kundeName: e.kundeName, produkt: e.produkt,
        lizenzNr: e.lizenzNr, dongleNr: e.dongleNr, mwst: e.mwst, reverseCharge: !!e.reverseCharge,
        faelligAm: e.faellig_am, entwurf: e.status === "offen",
      }, txt);
    } catch (err) {
      console.error(err);
      setFehler(txt.pdfFehler);
    } finally {
      setPdfLaedt(null);
    }
  }

  const statusNamen: Record<Status, string> = {
    offen: txt.statusOffen, geprueft: txt.statusGeprueft, abgerechnet: txt.statusAbgerechnet, entfaellt: txt.statusEntfaellt,
  };
  const statusKlassen: Record<Status, string> = {
    offen: "bg-[var(--badge-hoch-bg)] text-[var(--badge-hoch-text)]",
    geprueft: "bg-[var(--status-geloest-bg)] text-[var(--status-geloest-text)]",
    abgerechnet: "bg-[var(--bg-muted)] text-[var(--text-soft)]",
    entfaellt: "bg-[var(--bg-muted)] text-[var(--text-faint)]",
  };

  function exportieren() {
    const kopf = [
      txt.spalteEmpfaenger, txt.spalteKunde, txt.spalteDongle, txt.spalteLizenzNr, txt.spalteProdukt,
      txt.spalteModell, txt.spalteFaellig, txt.spalteStand, txt.spaltePositionen, txt.spalteListe,
      txt.spalteRabatt, txt.spalteVk,
      ...(exportMitEk ? [txt.spalteEk, txt.spalteMarge] : []),
    ];
    const zeilen = sichtbar.map((e) => {
      const b = e.berechnung;
      return [
        e.empfaenger?.name ?? null, e.kundeName, e.dongleNr, e.lizenzNr, e.produkt,
        b.modell === "flex" ? "Flex" : "Perpetual", tagAlsDatumFuerExcel(e.faellig_am), statusNamen[e.status],
        b.zeilen.map((z) => `${z.bezeichnung}: ${formatEuro(z.vk_cent)}`).join("; "),
        b.liste_cent / 100, b.rabatt_prozent, b.vk_cent / 100,
        ...(exportMitEk ? [b.ek_cent / 100, (b.vk_cent - b.ek_cent) / 100] : []),
      ];
    });
    lizenzListeExportieren({ blatt: txt.exportBlatt, kopf, datei: `${txt.exportDatei}_${heute}.xlsx` }, zeilen);
  }

  const feld = "rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-strong)]";
  const knopf = "rounded-lg border border-[var(--border-input)] px-3 py-1.5 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-strong)] disabled:opacity-40";

  function detail(e: Eintrag) {
    const b = e.berechnung;
    const fest = e.status === "abgerechnet" || e.status === "entfaellt";
    return (
      <div className="space-y-3 bg-[var(--bg-muted)] px-4 py-3">
        <p className="text-xs text-[var(--text-faint)]">
          {e.produkt} · {b.modell === "flex" ? "Flex" : "Perpetual"} · {txt.spalteDongle} {e.dongleNr ?? "–"} · {txt.spalteLizenzNr} {e.lizenzNr}
          {b.preisStand && ` · ${txt.preisliste(formatDatum(b.preisStand))}`}
        </p>
        {e.entfaelltGrund && <p className="text-xs text-[var(--badge-hoch-text)]">{txt.entfaelltStatus(e.entfaelltGrund)}</p>}
        {e.status === "abgerechnet" && e.zeile?.abgerechnet_am && (
          <p className="text-xs text-[var(--text-soft)]">{txt.abgerechnetAm(datumAnzeige(isoTag(new Date(e.zeile.abgerechnet_am))))}</p>
        )}
        <div className="overflow-x-auto">
          <table className="w-full max-w-2xl text-xs">
            <thead>
              <tr className="text-left text-[var(--text-faint)]">
                <th className="py-1 pr-3 font-normal">{txt.spaltePosition}</th>
                <th className="px-2 py-1 text-right font-normal">{txt.spalteEk}</th>
                <th className="px-2 py-1 text-right font-normal">{txt.spalteUvp}</th>
                <th className="py-1 pl-2 text-right font-normal">{txt.spalteVk}</th>
              </tr>
            </thead>
            <tbody className="text-[var(--text-strong)]">
              {b.zeilen.map((z) => (
                <tr key={z.schluessel} className="border-t border-[var(--border)]">
                  <td className="py-1.5 pr-3">
                    {z.bezeichnung}
                    {z.ohnePreis && <span className="ml-2 rounded px-1.5 py-0.5 text-[0.65rem] bg-[var(--badge-kritisch-bg)] text-[var(--badge-kritisch-text)]">{txt.warnOhnePreis}</span>}
                    {z.angepasst && <span className="ml-2 text-[0.65rem] text-[var(--text-faint)]">{txt.angepasst}</span>}
                  </td>
                  <td className="px-2 text-right text-[var(--text-soft)]">{formatEuro(z.ek_cent)}</td>
                  <td className="px-2 text-right text-[var(--text-soft)]">{formatEuro(z.uvp_cent)}</td>
                  <td className="py-1 pl-2 text-right">
                    {fest ? formatEuro(z.vk_cent) : (
                      <input
                        key={`${e.key}|${z.schluessel}|${z.vk_cent}|${z.angepasst}`}
                        defaultValue={z.angepasst ? (z.vk_cent / 100).toFixed(2).replace(".", ",") : ""}
                        placeholder={(z.listen_vk_cent / 100).toFixed(2).replace(".", ",")}
                        aria-label={`${txt.spalteVk} ${z.bezeichnung}`}
                        inputMode="decimal"
                        onBlur={(ev) => {
                          const neu = centAusEingabe(ev.target.value);
                          const alt = e.zeile?.anpassungen?.[z.schluessel];
                          if (ev.target.value.trim() !== "" && neu === null) { ev.target.value = ""; return; }
                          if ((neu ?? undefined) === alt) return;
                          const anpassungen = { ...(e.zeile?.anpassungen ?? {}) };
                          if (neu === null) delete anpassungen[z.schluessel];
                          else anpassungen[z.schluessel] = neu;
                          speichern(e, { anpassungen });
                        }}
                        className={`${feld} w-24 !px-2 !py-1 text-right`}
                      />
                    )}
                  </td>
                </tr>
              ))}
              {b.rabatt_cent !== 0 && (
                <tr className="border-t border-[var(--border)]">
                  <td className="py-1.5" colSpan={3}>{txt.rabattZeile(b.rabatt_prozent)}</td>
                  <td className="text-right">−{formatEuro(b.rabatt_cent)}</td>
                </tr>
              )}
              <tr className="border-t border-[var(--border-input)] font-medium">
                <td className="py-1.5">{txt.netto}</td>
                <td className="px-2 text-right">{formatEuro(b.ek_cent)}</td>
                <td />
                <td className="text-right">{formatEuro(b.vk_cent)}</td>
              </tr>
              {e.mwst !== null && (
                <>
                  <tr className="text-[var(--text-soft)]">
                    <td colSpan={3}>{txt.mwst(Number(e.mwst))}</td>
                    <td className="text-right">{formatEuro(Math.round((b.vk_cent * Number(e.mwst)) / 100))}</td>
                  </tr>
                  <tr>
                    <td colSpan={3}>{txt.brutto}</td>
                    <td className="text-right">{formatEuro(b.vk_cent + Math.round((b.vk_cent * Number(e.mwst)) / 100))}</td>
                  </tr>
                </>
              )}
            </tbody>
          </table>
        </div>
        {e.empfaenger?.art === "subreseller" && <p className="text-xs text-[var(--text-faint)]">{txt.keineMwst}</p>}
        {e.reverseCharge && <p className="text-xs text-[var(--text-faint)]">{txt.pdfReverse}</p>}
        {b.paketUnbekannt && <p className="text-xs text-[var(--badge-hoch-text)]">{txt.paketUnbekanntText}</p>}
        {!e.dongleNr && <p className="text-xs text-[var(--badge-hoch-text)]">{txt.ohneDongleText}</p>}

        <div className="flex flex-wrap items-center gap-2">
          {!fest && (
            <>
              <label className="flex items-center gap-2 text-xs text-[var(--text-soft)]">
                {txt.rabattFeld}
                <input
                  key={`${e.key}|${e.zeile?.rabatt_prozent}`}
                  defaultValue={e.zeile?.rabatt_prozent ?? ""}
                  placeholder={String(e.empfaenger ? daten?.rabatte[e.empfaenger.id] ?? 0 : 0)}
                  inputMode="decimal"
                  onBlur={(ev) => {
                    const roh = ev.target.value.trim().replace(",", ".");
                    const neu = roh === "" ? null : Number(roh);
                    if (neu !== null && !(neu >= 0 && neu <= 100)) { ev.target.value = ""; return; }
                    const alt = e.zeile?.rabatt_prozent == null ? null : Number(e.zeile.rabatt_prozent);
                    if (neu !== alt) speichern(e, { rabatt_prozent: neu });
                  }}
                  className={`${feld} w-20 text-right`}
                />
              </label>
              {e.status === "offen"
                ? <button className={knopf} onClick={() => speichern(e, { status: "geprueft" })}>{txt.alsGeprueft}</button>
                : <button className={knopf} onClick={() => wiederOeffnen(e)}>{txt.zurueckAufOffen}</button>}
              <button className={knopf} disabled={!e.empfaenger} title={e.empfaenger ? undefined : txt.keinKunde} onClick={() => abrechnen(e)}>
                {txt.alsAbgerechnet}
              </button>
              <button className={knopf} onClick={() => speichern(e, { status: "entfaellt" })}>{txt.nichtBerechnen}</button>
            </>
          )}
          {e.status !== "entfaellt" && (
            <button
              className={`${knopf} flex items-center gap-1.5`}
              disabled={!e.empfaenger || pdfLaedt === e.key}
              title={e.empfaenger ? undefined : txt.keinKunde}
              onClick={() => pdf(e)}
            >
              <FileText size={13} /> {txt.pdf}
            </button>
          )}
          {(e.status === "abgerechnet" || (e.status === "entfaellt" && !e.entfaelltGrund)) && (
            <button className={knopf} onClick={() => wiederOeffnen(e)}>{txt.zurueckAufOffen}</button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text-strong)]">{txt.titel}</h2>
        <p className="text-xs text-[var(--text-soft)]">{txt.untertitel}</p>
      </div>

      <KonfigurationsHilfe
        titel={txt.anleitungTitel}
        schritte={[
          { nr: 1, titel: txt.hilfe1Titel, beschreibung: txt.hilfe1Text },
          { nr: 2, titel: txt.hilfe2Titel, beschreibung: txt.hilfe2Text },
          { nr: 3, titel: txt.hilfe3Titel, beschreibung: txt.hilfe3Text },
          { nr: 4, titel: txt.hilfe4Titel, beschreibung: txt.hilfe4Text },
          { nr: 5, titel: txt.hilfe5Titel, beschreibung: txt.hilfe5Text },
          { nr: 6, titel: txt.hilfe6Titel, beschreibung: txt.hilfe6Text },
        ]}
        hinweis={txt.hilfeHinweis}
      />

      <div className="flex gap-4 border-b border-[var(--border)]">
        {(["renewals", "preise"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`-mb-px border-b-2 pb-2 text-sm ${tab === t ? "border-akzent font-medium text-[var(--text-strong)]" : "border-transparent text-[var(--text-soft)]"}`}
          >
            {t === "renewals" ? txt.tabRenewals : txt.tabPreise}
          </button>
        ))}
      </div>

      {fehler && <p className="text-xs text-[var(--badge-kritisch-text)]">{fehler}</p>}

      {!daten ? (
        <p className="text-sm text-[var(--text-faint)]">{txt.laedt}</p>
      ) : tab === "preise" ? (
        <LizenzPreisliste
          organisationId={organisationId}
          preise={daten.preise}
          aufschlaege={daten.aufschlaege}
          rabatte={daten.rabatte}
          fehlend={fehlendePreise}
          empfaenger={[
            ...daten.subreseller.map((s) => ({ id: s.id, name: s.name, art: "subreseller" as const })),
            ...daten.kunden.filter((k) => !k.subreseller_id).map((k) => ({ id: k.id, name: k.firmenname || k.name || "?", art: "kunde" as const })),
          ]}
          onGeaendert={laden}
        />
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <select value={horizont} onChange={(e) => setHorizont(Number(e.target.value))} className={feld} aria-label={txt.spalteFaellig}>
              <option value={30}>{txt.horizont30}</option>
              <option value={90}>{txt.horizont90}</option>
              <option value={365}>{txt.horizont365}</option>
            </select>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as StatusFilter)} className={feld} aria-label={txt.spalteStand}>
              <option value="zuErledigen">{txt.statusZuErledigen}</option>
              {(Object.keys(statusNamen) as Status[]).map((s) => <option key={s} value={s}>{statusNamen[s]}</option>)}
              <option value="alle">{txt.statusAlle}</option>
            </select>
            <select value={empfaengerFilter} onChange={(e) => setEmpfaengerFilter(e.target.value)} className={`${feld} max-w-[14rem]`} aria-label={txt.spalteEmpfaenger}>
              <option value="">{txt.alleEmpfaenger}</option>
              {empfaengerOptionen.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
            </select>
            <input value={suche} onChange={(e) => setSuche(e.target.value)} placeholder={txt.suchePlatzhalter} className={`${feld} min-w-[10rem] flex-1`} />
            <label className="flex items-center gap-1.5 text-xs text-[var(--text-soft)]">
              <input type="checkbox" checked={exportMitEk} onChange={(e) => setExportMitEk(e.target.checked)} />
              {txt.mitEk}
            </label>
            <button className={`${knopf} flex items-center gap-1.5`} disabled={sichtbar.length === 0} onClick={exportieren}>
              <Download size={13} /> {txt.excel}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <KennzahlKarte label={txt.kpiVerkauf} wert={formatEuro(summen.vk)} farbe="blau" icon={<Euro size={18} />} />
            <KennzahlKarte label={txt.kpiEinkauf} wert={formatEuro(summen.ek)} farbe="neutral" icon={<ShoppingCart size={18} />} />
            <KennzahlKarte label={txt.kpiMarge} wert={formatEuro(summen.vk - summen.ek)} farbe="gruen" icon={<TrendingUp size={18} />} />
          </div>

          {sichtbar.length === 0 ? (
            <p className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 text-sm text-[var(--text-faint)]">{txt.keineEintraege}</p>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[var(--text-faint)]">
                    <th className="w-6 py-2 pl-3" />
                    <th className="px-2 py-2 font-normal">{txt.spalteEmpfaenger}</th>
                    <th className="px-2 py-2 font-normal">{txt.spalteLizenz}</th>
                    <th className="px-2 py-2 font-normal">{txt.spalteFaellig}</th>
                    <th className="px-2 py-2 text-right font-normal">{txt.spalteEk}</th>
                    <th className="px-2 py-2 text-right font-normal">{txt.spalteVk}</th>
                    <th className="px-3 py-2 font-normal">{txt.spalteStand}</th>
                  </tr>
                </thead>
                <tbody className="text-[var(--text-strong)]">
                  {sichtbar.map((e) => {
                    const auf = offen === e.key;
                    const zusatz = e.berechnung.zeilen.length - 1;
                    const warnungen = [
                      !e.empfaenger && txt.keinKunde,
                      e.berechnung.zeilen.some((z) => z.ohnePreis) && txt.warnOhnePreis,
                      e.berechnung.paketUnbekannt && txt.warnPaket,
                      !e.dongleNr && txt.warnDongle,
                    ].filter(Boolean) as string[];
                    const erledigt = e.status === "abgerechnet" || e.status === "entfaellt";
                    return (
                      <Fragment key={e.key}>
                        <tr onClick={() => setOffen(auf ? null : e.key)} className={`cursor-pointer border-t border-[var(--border)] hover:bg-[var(--bg-muted)] ${auf ? "bg-[var(--bg-muted)]" : ""}`}>
                          <td className="py-2 pl-3 text-[var(--text-faint)]">
                            <button aria-expanded={auf} aria-label={txt.details}>{auf ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</button>
                          </td>
                          <td className="px-2 py-2">
                            <span className="block font-medium">{e.empfaenger?.name ?? "–"}</span>
                            {e.empfaenger?.art === "subreseller" && (
                              <span className="block text-[var(--text-faint)]">{txt.fuerKunde(e.kundeName ?? "?")}</span>
                            )}
                          </td>
                          <td className="px-2 py-2">
                            <span className="block">
                              {e.berechnung.linie ? LINIEN_NAMEN[e.berechnung.linie] : ""} {(e.produkt ?? "").replace(/^(DentalCAD|ChairsideCAD|exoplan) /, "")}
                              {zusatz > 0 && <span className="text-[var(--text-soft)]"> {txt.plusModule(zusatz)}</span>}
                            </span>
                            <span className="block text-[var(--text-faint)]">
                              {e.dongleNr ?? e.lizenzNr}
                              {e.attribut && ` · ${e.attribut}`}
                              {warnungen.map((w) => <span key={w} className="ml-2 rounded px-1.5 py-0.5 text-[0.65rem] bg-[var(--badge-kritisch-bg)] text-[var(--badge-kritisch-text)]">{w}</span>)}
                            </span>
                          </td>
                          <td className="whitespace-nowrap px-2 py-2">
                            <span className="block">{datumAnzeige(e.faellig_am)}</span>
                            {!erledigt && e.faellig_am < heute && <span className="block text-[var(--badge-kritisch-text)]">{txt.ueberfaellig}</span>}
                          </td>
                          <td className="whitespace-nowrap px-2 py-2 text-right text-[var(--text-soft)]">{formatEuro(e.berechnung.ek_cent)}</td>
                          <td className="whitespace-nowrap px-2 py-2 text-right font-medium">{formatEuro(e.berechnung.vk_cent)}</td>
                          <td className="px-3 py-2">
                            <span className={`whitespace-nowrap rounded-full px-2 py-0.5 ${statusKlassen[e.status]}`}>{statusNamen[e.status]}</span>
                          </td>
                        </tr>
                        {auf && (
                          <tr>
                            <td colSpan={7} className="p-0">{detail(e)}</td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {testAnzahl > 0 && <p className="text-xs text-[var(--text-faint)]">{txt.testHinweis(testAnzahl)}</p>}
        </>
      )}
    </div>
  );
}
