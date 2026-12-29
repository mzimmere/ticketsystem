import { useState } from "react";
import { AlertTriangle, Check, ChevronDown, ChevronRight, Copy, Download, SlidersHorizontal, Trash2 } from "lucide-react";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import { ablaufInfo, istDefekt } from "../lib/ablaufInfo";
import { sucheTrifft } from "../lib/suche";
import { softwareStil } from "../lib/softwareStil";
import { lizenzListeExportieren, tagAlsDatumFuerExcel } from "../lib/lizenzExport";
import DonglePaketFilter from "./DonglePaketFilter";
import DongleDetailPanel, { VertragDetailPanel, type DetailDongle, type DetailVertrag } from "./DongleDetailPanel";

export interface UebersichtDongle {
  id: string;
  seriennummer: string;
  software: string;
  wartungsvertrag: string;
  freiminuten_pro_monat: number;
  kunde_id: string | null;
  kunde: { name: string | null; firmenname: string | null } | null;
}

export interface UebersichtVertrag {
  id: string;
  lizenz_seriennummer: string;
  produkt_name: string;
  vertrag_ende: string | null;
  status: string | null;
  kunde_id: string | null;
  dongle_id: string | null;
  kunde: { name: string | null; firmenname: string | null } | null;
  aktuelle_engine_build: string | null;
  max_erlaubte_engine_build: string | null;
  renewal_bezahlt: boolean;
  auto_renewal_datum: string | null;
}

export interface MailStatus {
  gesendet_am: string;
  geoeffnet_am: string | null;
}

// Eine Zeile je Dongle samt seinen Lizenzvertraegen. Vertraege ohne passenden
// Dongle bekommen eine eigene Zeile (dongle = null).
interface Zeile {
  key: string;
  dongle: UebersichtDongle | null;
  vertraege: UebersichtVertrag[];
  haupt: UebersichtVertrag | null;
  nummer: string;
}

interface DongleUebersichtProps {
  dongles: UebersichtDongle[];
  vertraege: UebersichtVertrag[];
  kunden: { id: string; name: string | null }[];
  moduleNachDongle: Map<string, Set<string>>;
  softwareListe: string[];
  mailStatusByKunde: Record<string, MailStatus>;
  keinAutoRenewal: (v: UebersichtVertrag) => boolean;
  // Aktive Kennzahl-Karte: nur diese Vertraege zeigen
  kachel: { label: string; ids: Set<string> } | null;
  onKachelAufheben: () => void;
  onKundeSetzen: (dongle: UebersichtDongle, vertraege: UebersichtVertrag[], kundeId: string) => void;
  onVertragKunde: (vertrag: UebersichtVertrag, kundeId: string) => void;
  onSoftware: (dongleId: string, software: string) => void;
  onLoeschen: (dongleId: string, seriennummer: string) => void;
  onRenewal: (vertragId: string, aktuellerWert: boolean) => void;
  onEinladen: (vertraege: UebersichtVertrag[], build: string) => void;
  einladungLaedt: boolean;
  einladungHinweis: string | null;
}

const ANZAHL_SICHTBAR = 25;

const kurzNummer = (s: string) => s.split("-")[0].toUpperCase();
const istAktiv = (v: UebersichtVertrag) => !v.status || v.status.toLowerCase() === "active";

const feldKlasse = "rounded border border-[var(--border-input)] bg-[var(--bg-muted)] px-2 py-1.5 text-xs text-[var(--text-strong)]";
const rasterKlasse = "lg:grid lg:grid-cols-[minmax(225px,2fr)_minmax(0,1.4fr)_minmax(0,1.5fr)_86px_80px_96px] lg:items-center lg:gap-2";

const GRUEN = { background: "var(--status-geloest-bg)", color: "var(--status-geloest-text)" };
const AMBER = { background: "var(--badge-hoch-bg)", color: "var(--badge-hoch-text)" };
const ROT = { background: "var(--badge-kritisch-bg)", color: "var(--badge-kritisch-text)" };
const GRAU = { background: "var(--bg-surface)", color: "var(--text-faint)" };

function zeilenBauen(dongles: UebersichtDongle[], vertraege: UebersichtVertrag[]): Zeile[] {
  const nachKurz = new Map<string, string>();
  for (const d of dongles) if (!nachKurz.has(kurzNummer(d.seriennummer))) nachKurz.set(kurzNummer(d.seriennummer), d.id);
  const ids = new Set(dongles.map((d) => d.id));
  const jeDongle = new Map<string, UebersichtVertrag[]>();
  const ohneDongle: UebersichtVertrag[] = [];
  for (const v of vertraege) {
    const id = v.dongle_id && ids.has(v.dongle_id) ? v.dongle_id : nachKurz.get(kurzNummer(v.lizenz_seriennummer));
    if (id) jeDongle.set(id, [...(jeDongle.get(id) ?? []), v]);
    else ohneDongle.push(v);
  }
  // Hauptvertrag: aktive zuerst, dann der mit dem spaetesten Ende
  const sortiert = (liste: UebersichtVertrag[]) =>
    [...liste].sort((a, b) => Number(istAktiv(b)) - Number(istAktiv(a)) || (b.vertrag_ende ?? "").localeCompare(a.vertrag_ende ?? ""));
  const zeilen: Zeile[] = dongles.map((d) => {
    const eigene = sortiert(jeDongle.get(d.id) ?? []);
    return { key: d.id, dongle: d, vertraege: eigene, haupt: eigene[0] ?? null, nummer: eigene[0]?.lizenz_seriennummer ?? d.seriennummer };
  });
  for (const v of ohneDongle) zeilen.push({ key: v.id, dongle: null, vertraege: [v], haupt: v, nummer: v.lizenz_seriennummer });
  return zeilen.sort((a, b) => a.nummer.localeCompare(b.nummer));
}

const kundeIdVon = (z: Zeile) => z.dongle?.kunde_id ?? z.haupt?.kunde_id ?? null;
const kundeVon = (z: Zeile) => z.dongle?.kunde ?? z.haupt?.kunde ?? null;
// Am Dongle steht ein anderer Kunde als am Vertrag (oder nur an einem von beiden)
const abweichenderVertrag = (z: Zeile) => (z.dongle ? (z.vertraege.find((v) => v.kunde_id !== z.dongle!.kunde_id) ?? null) : null);
const istDefektZeile = (z: Zeile) => z.vertraege.length > 0 && z.vertraege.every((v) => istDefekt(v.status));

export default function DongleUebersicht({
  dongles,
  vertraege,
  kunden,
  moduleNachDongle,
  softwareListe,
  mailStatusByKunde,
  keinAutoRenewal,
  kachel,
  onKachelAufheben,
  onKundeSetzen,
  onVertragKunde,
  onSoftware,
  onLoeschen,
  onRenewal,
  onEinladen,
  einladungLaedt,
  einladungHinweis,
}: DongleUebersichtProps) {
  const { sprache } = useSprache();
  const txt = texte(sprache).dongleLizenzVerwaltung;
  const mailTxt = texte(sprache).ticketDetail;
  const dongleTxt = texte(sprache).dongleVerwaltung;
  const detailTxt = texte(sprache).dongleDetail;
  const locale = sprache === "en" ? "en-US" : "de-DE";

  const [suche, setSuche] = useState("");
  const [software, setSoftware] = useState("");
  const [paket, setPaket] = useState("");
  const [module, setModule] = useState<string[]>([]);
  const [status, setStatus] = useState("");
  const [build, setBuild] = useState("");
  const [renewal, setRenewal] = useState<"" | "offen" | "bezahlt" | "keinauto">("");
  const [zuordnung, setZuordnung] = useState<"" | "ohneKunde" | "ohneDongle" | "ohneVertrag" | "abweichend">("");
  const [defekteAnzeigen, setDefekteAnzeigen] = useState(false);
  const [mehr, setMehr] = useState(false);
  const [alleAnzeigen, setAlleAnzeigen] = useState(false);
  const [offen, setOffen] = useState<string | null>(null);
  const [kopiert, setKopiert] = useState<string | null>(null);

  const zeilen = zeilenBauen(dongles, vertraege);
  const sucheAktiv = suche.trim() !== "";
  const anzahlMehr = [software, build, renewal, zuordnung].filter(Boolean).length;
  const filterAktiv = sucheAktiv || !!paket || module.length > 0 || !!status || anzahlMehr > 0 || !!kachel;
  const defekteZahl = zeilen.filter(istDefektZeile).length;

  const gefiltert = zeilen.filter((z) => {
    if (kachel && !z.vertraege.some((v) => kachel.ids.has(v.id))) return false;
    // Defekte Dongles (Status Broken) sind keine Renewal-Faelle: ausgeblendet,
    // ausser per Schalter, Statusfilter oder wenn gezielt gesucht wird.
    if (istDefektZeile(z) && !defekteAnzeigen && !status && !sucheAktiv) return false;
    if (software && z.dongle?.software !== software) return false;
    if (paket && !z.vertraege.some((v) => v.produkt_name === paket)) return false;
    if (!module.every((m) => z.dongle && moduleNachDongle.get(z.dongle.id)?.has(m))) return false;
    if (status && !z.vertraege.some((v) => v.status === status)) return false;
    if (build && !z.vertraege.some((v) => v.aktuelle_engine_build === build)) return false;
    if (renewal === "offen" && !z.vertraege.some((v) => !v.renewal_bezahlt && istAktiv(v))) return false;
    if (renewal === "bezahlt" && !z.vertraege.some((v) => v.renewal_bezahlt)) return false;
    if (renewal === "keinauto" && !z.vertraege.some(keinAutoRenewal)) return false;
    if (zuordnung === "ohneKunde" && kundeIdVon(z)) return false;
    if (zuordnung === "ohneDongle" && z.dongle) return false;
    if (zuordnung === "ohneVertrag" && z.vertraege.length > 0) return false;
    if (zuordnung === "abweichend" && !abweichenderVertrag(z)) return false;
    return sucheTrifft(
      suche,
      z.dongle?.seriennummer,
      z.dongle?.kunde?.name,
      z.dongle?.kunde?.firmenname,
      ...z.vertraege.flatMap((v) => [v.lizenz_seriennummer, v.produkt_name, v.kunde?.name, v.kunde?.firmenname]),
    );
  });
  // Bei aktiver Kennzahl zuerst die, die am schnellsten ablaufen
  if (kachel) gefiltert.sort((a, b) => (a.haupt?.vertrag_ende ?? "").localeCompare(b.haupt?.vertrag_ende ?? ""));
  const sichtbar = filterAktiv || alleAnzeigen ? gefiltert : gefiltert.slice(0, ANZAHL_SICHTBAR);

  const zaehlen = (mengen: Iterable<string>[]) => {
    const anzahl = new Map<string, number>();
    for (const menge of mengen) for (const name of menge) anzahl.set(name, (anzahl.get(name) ?? 0) + 1);
    return anzahl;
  };
  const modulMengen = (liste: Zeile[]) => liste.map((z) => (z.dongle && moduleNachDongle.get(z.dongle.id)) || []);
  const paketOptionen = Array.from(zaehlen(zeilen.map((z) => new Set(z.vertraege.map((v) => v.produkt_name)))))
    .map(([name, anzahl]) => ({ name, anzahl }))
    .sort((a, b) => a.name.localeCompare(b.name));
  // Reihenfolge nach Gesamtzahl (bleibt beim Filtern stabil), Zahl je Modul
  // bezieht sich auf die gerade angezeigten Zeilen.
  const moduleGefiltert = zaehlen(modulMengen(gefiltert));
  const moduleOptionen = Array.from(zaehlen(modulMengen(zeilen)))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([name]) => ({ name, anzahl: moduleGefiltert.get(name) ?? 0 }));
  const statusOptionen = Array.from(zaehlen(zeilen.map((z) => new Set(z.vertraege.flatMap((v) => (v.status ? [v.status] : [])))))).sort(
    (a, b) => a[0].localeCompare(b[0]),
  );
  const builds = Array.from(new Set(vertraege.map((v) => v.aktuelle_engine_build).filter((b): b is string => !!b && b !== "null"))).sort();

  // Update-Einladung: die Vertraege mit dem gewaehlten Build aus den Treffern
  const einladbar = build
    ? gefiltert.flatMap((z) => z.vertraege).filter((v) => v.kunde_id && v.aktuelle_engine_build === build && !istDefekt(v.status))
    : [];
  const einladbareKunden = new Set(einladbar.map((v) => v.kunde_id)).size;

  function zuruecksetzen() {
    setSuche("");
    setSoftware("");
    setPaket("");
    setModule([]);
    setStatus("");
    setBuild("");
    setRenewal("");
    setZuordnung("");
    onKachelAufheben();
  }

  async function kopieren(z: Zeile) {
    try {
      await navigator.clipboard.writeText(z.nummer);
      setKopiert(z.key);
      setTimeout(() => setKopiert((k) => (k === z.key ? null : k)), 1500);
    } catch {
      // Zwischenablage nicht verfuegbar (z.B. kein HTTPS) - einfach ignorieren
    }
  }

  async function exportieren() {
    // Eine Zeile je Vertrag (Dongles ohne Vertrag stehen mit leeren Feldern drin)
    const daten = gefiltert.flatMap((z) =>
      (z.vertraege.length ? z.vertraege : [null]).map((v) => {
        const kunde = z.dongle?.kunde ?? v?.kunde ?? null;
        return [
          kurzNummer(z.dongle?.seriennummer ?? v!.lizenz_seriennummer),
          v?.lizenz_seriennummer ?? null,
          z.dongle?.software ?? null,
          v?.produkt_name ?? null,
          kunde?.name ?? null,
          kunde?.firmenname ?? null,
          tagAlsDatumFuerExcel(v?.vertrag_ende ?? null),
          v?.status ?? null,
          v ? (v.renewal_bezahlt ? txt.exportJa : txt.exportNein) : null,
          tagAlsDatumFuerExcel(v?.auto_renewal_datum ?? null),
          v?.aktuelle_engine_build === "null" ? null : (v?.aktuelle_engine_build ?? null),
          Array.from((z.dongle && moduleNachDongle.get(z.dongle.id)) || []).sort().join(", "),
        ];
      }),
    );
    try {
      await lizenzListeExportieren(
        {
          blatt: txt.exportBlattAlleDongles,
          kopf: [
            txt.exportSpalteDongle,
            txt.exportSpalteLizenznummer,
            txt.exportSpalteSoftware,
            txt.exportSpaltePaket,
            txt.exportSpalteKunde,
            txt.exportSpalteFirma,
            txt.exportSpalteVertragsende,
            txt.exportSpalteStatus,
            txt.exportSpalteRenewalBezahlt,
            txt.exportSpalteAutoRenewal,
            txt.exportSpalteBuild,
            txt.exportSpalteModule,
          ],
          datei: `${txt.exportDateiAlleDongles}-${new Date().toISOString().slice(0, 10)}.xlsx`,
        },
        daten,
      );
    } catch (err) {
      console.error(err);
      alert(txt.exportFehler);
    }
  }

  const kundenName = (k: { name: string | null; firmenname: string | null } | null | undefined) =>
    k?.name || k?.firmenname || txt.nichtZugeordnet;

  function kundenAuswahl(wert: string | null, anzeige: string, onWahl: (id: string) => void) {
    return (
      <select value={wert ?? ""} onChange={(e) => onWahl(e.target.value)} className={`${feldKlasse} max-w-full`}>
        <option value="">{wert ? txt.zuordnungAufheben : txt.nichtZugeordnet}</option>
        {wert && !kunden.some((k) => k.id === wert) && <option value={wert}>{anzeige}</option>}
        {kunden.map((k) => (
          <option key={k.id} value={k.id}>
            {k.name ?? txt.unbenannt}
          </option>
        ))}
      </select>
    );
  }

  function endeZelle(v: UebersichtVertrag | null) {
    if (!v?.vertrag_ende) return <span className="text-xs text-[var(--text-faint)]">–</span>;
    const a = ablaufInfo(v.vertrag_ende);
    const datum = new Date(v.vertrag_ende).toLocaleDateString(locale, { day: "2-digit", month: "2-digit", year: "numeric" });
    if (a.farbe === "neutral") return <span className="text-xs text-[var(--text-soft)]">{datum}</span>;
    return (
      <span
        title={a.farbe === "rot" ? `${datum} · ${txt.ablaufAbgelaufen}` : datum}
        className="justify-self-start whitespace-nowrap rounded-full px-1.5 py-0.5 text-[0.65rem] font-medium"
        style={a.farbe === "rot" ? ROT : AMBER}
      >
        {a.farbe === "rot" ? datum : txt.ablaufInTagenTemplate.replace("{n}", String(a.tage))}
      </span>
    );
  }

  function renewalZelle(v: UebersichtVertrag | null) {
    if (!v || istDefekt(v.status) || (!v.renewal_bezahlt && !istAktiv(v))) {
      return <span className="text-xs text-[var(--text-faint)]">–</span>;
    }
    return (
      <span className="flex items-center gap-1 justify-self-start whitespace-nowrap">
        <span className="rounded-full px-1.5 py-0.5 text-[0.65rem] font-medium" style={v.renewal_bezahlt ? GRUEN : ROT}>
          {v.renewal_bezahlt ? txt.renewalKurzBezahlt : txt.renewalKurzOffen}
        </span>
        {v.auto_renewal_datum && (
          <span
            title={`${txt.autoRenewalBadge.replace("{datum}", new Date(`${v.auto_renewal_datum}T00:00:00`).toLocaleDateString(locale))} · ${txt.autoRenewalBadgeTitel}`}
            className="rounded px-1 text-[0.65rem] font-medium"
            style={GRUEN}
          >
            ↻
          </span>
        )}
        {keinAutoRenewal(v) && (
          <span title={`${txt.keinAutoRenewal} · ${txt.keinAutoRenewalTitel}`} className="rounded px-1 text-[0.65rem] font-medium" style={AMBER}>
            ✕↻
          </span>
        )}
      </span>
    );
  }

  function details(z: Zeile) {
    const abweichend = abweichenderVertrag(z);
    const kundeId = kundeIdVon(z);
    const mail = kundeId ? mailStatusByKunde[kundeId] : undefined;
    const auto = z.haupt?.auto_renewal_datum;
    return (
      <div className="space-y-2 pb-2">
        {z.dongle ? (
          <DongleDetailPanel dongle={z.dongle as DetailDongle} vertraege={z.vertraege as DetailVertrag[]} onRenewalUmschalten={onRenewal} />
        ) : (
          <VertragDetailPanel vertrag={z.haupt as DetailVertrag} dongle={null} passenderDongle={null} />
        )}

        {abweichend && z.dongle && (
          <div className="flex flex-wrap items-center gap-2 rounded px-3 py-2 text-xs" style={AMBER}>
            <AlertTriangle size={14} />
            <span className="min-w-0 flex-1">
              {txt.kundeAbweichendText.replace("{d}", kundenName(z.dongle.kunde)).replace("{v}", kundenName(abweichend.kunde))}
            </span>
            {[
              { id: z.dongle.kunde_id, name: kundenName(z.dongle.kunde) },
              { id: abweichend.kunde_id, name: kundenName(abweichend.kunde) },
            ]
              .filter((o) => o.id)
              .map((o) => (
                <button
                  key={o.id}
                  onClick={() => onKundeSetzen(z.dongle!, z.vertraege, o.id!)}
                  className="rounded border border-current px-2 py-0.5 font-medium"
                >
                  {txt.beideAufTemplate.replace("{name}", o.name)}
                </button>
              ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 px-3 text-xs text-[var(--text-soft)]">
          <span className="text-[var(--text-faint)]">{txt.spalteKunde}:</span>
          {z.dongle
            ? kundenAuswahl(z.dongle.kunde_id, kundenName(z.dongle.kunde), (id) => onKundeSetzen(z.dongle!, z.vertraege, id))
            : kundenAuswahl(z.haupt!.kunde_id, kundenName(z.haupt!.kunde), (id) => onVertragKunde(z.haupt!, id))}
          {z.dongle && (
            <>
              <select
                value={z.dongle.software}
                onChange={(e) => onSoftware(z.dongle!.id, e.target.value)}
                title={txt.softwareAendernTitle}
                style={softwareStil(z.dongle.software)}
                className="rounded-full border border-transparent px-2 py-1 text-xs font-medium"
              >
                {softwareListe.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button
                onClick={() => onLoeschen(z.dongle!.id, z.dongle!.seriennummer)}
                className="ml-auto inline-flex items-center gap-1 rounded border border-[var(--border-input)] px-2 py-1 text-red-600 hover:bg-[var(--bg-muted)]"
              >
                <Trash2 size={12} />
                {dongleTxt.dongleLoeschen}
              </button>
            </>
          )}
        </div>

        {(mail || auto) && (
          <p className="px-3 text-xs text-[var(--text-faint)]">
            {auto && `↻ ${txt.autoRenewalBadge.replace("{datum}", new Date(`${auto}T00:00:00`).toLocaleDateString(locale))}`}
            {auto && mail && " · "}
            {mail &&
              `📧 ${
                mail.geoeffnet_am
                  ? `${mailTxt.mailGeoeffnetPrefix} ${new Date(mail.geoeffnet_am).toLocaleDateString(locale)}`
                  : mailTxt.mailNochNichtGeoeffnet
              } · ${mailTxt.mailGesendetPrefix} ${new Date(mail.gesendet_am).toLocaleDateString(locale)}`}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-medium text-[var(--text-strong)]">
          {txt.uebersichtTitel}{" "}
          <span className="font-normal text-[var(--text-faint)]">
            {txt.trefferTemplate.replace("{n}", String(gefiltert.length)).replace("{gesamt}", String(zeilen.length))}
          </span>
        </h3>
        <button
          type="button"
          onClick={exportieren}
          disabled={gefiltert.length === 0}
          title={txt.exportExcelTitel}
          className="inline-flex shrink-0 items-center gap-1 rounded border border-[var(--border-input)] px-2 py-1 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)] disabled:opacity-50"
        >
          <Download size={12} />
          {txt.exportExcel} ({gefiltert.length})
        </button>
      </div>

      <input
        type="text"
        value={suche}
        onChange={(e) => setSuche(e.target.value)}
        placeholder={txt.sucheSeriennummerProduktKunde}
        className="w-full rounded border border-[var(--border-input)] bg-[var(--bg-muted)] px-3 py-1.5 text-sm text-[var(--text-strong)]"
      />

      <div className="flex flex-wrap items-center gap-2">
        <DonglePaketFilter
          pakete={paketOptionen}
          paket={paket}
          onPaket={setPaket}
          module={moduleOptionen}
          gewaehlt={module}
          onModule={setModule}
        />
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={feldKlasse}>
          <option value="">{txt.statusFilterAlle}</option>
          {statusOptionen.map(([s, n]) => (
            <option key={s} value={s}>
              {s} ({n})
            </option>
          ))}
        </select>
        <button
          onClick={() => setMehr(!mehr)}
          aria-expanded={mehr}
          className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-xs ${
            anzahlMehr > 0
              ? "border-akzent bg-akzent-soft font-medium text-akzent"
              : "border-[var(--border-input)] bg-[var(--bg-muted)] text-[var(--text-strong)]"
          }`}
        >
          <SlidersHorizontal size={12} />
          {txt.mehrFilter}
          {anzahlMehr > 0 && ` (${anzahlMehr})`}
        </button>
        {filterAktiv && (
          <button onClick={zuruecksetzen} className="text-xs text-akzent hover:underline">
            {txt.filterZuruecksetzen}
          </button>
        )}

        {mehr && (
          <div className="order-last flex w-full flex-wrap items-center gap-2 rounded-lg bg-[var(--bg-muted)] p-2">
            <select value={renewal} onChange={(e) => setRenewal(e.target.value as typeof renewal)} className={feldKlasse}>
              <option value="">{txt.renewalFilterAlle}</option>
              <option value="offen">{txt.renewalFilterOffen}</option>
              <option value="bezahlt">{txt.renewalFilterBezahlt}</option>
              <option value="keinauto">{txt.keinAutoRenewal}</option>
            </select>
            <select value={zuordnung} onChange={(e) => setZuordnung(e.target.value as typeof zuordnung)} className={feldKlasse}>
              <option value="">{txt.zuordnungFilterAlle}</option>
              <option value="ohneKunde">{txt.zuordnungOhneKunde}</option>
              <option value="ohneDongle">{txt.zuordnungOhneDongle}</option>
              <option value="ohneVertrag">{txt.zuordnungOhneVertrag}</option>
              <option value="abweichend">
                {txt.zuordnungAbweichend} ({zeilen.filter((z) => abweichenderVertrag(z)).length})
              </option>
            </select>
            <select value={software} onChange={(e) => setSoftware(e.target.value)} className={feldKlasse}>
              <option value="">{txt.softwareFilterAlle}</option>
              {softwareListe.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {builds.length > 0 && (
              <select value={build} onChange={(e) => setBuild(e.target.value)} className={feldKlasse}>
                <option value="">{txt.buildFilterAlle}</option>
                {builds.map((b) => (
                  <option key={b} value={b}>
                    {txt.buildFilterLabelTemplate.replace("{build}", b)}
                  </option>
                ))}
              </select>
            )}
          </div>
        )}
      </div>

      {defekteZahl > 0 && (
        <label className="flex items-center gap-2 text-xs text-[var(--text-soft)]">
          <input type="checkbox" checked={defekteAnzeigen} onChange={(e) => setDefekteAnzeigen(e.target.checked)} />
          {txt.brokenAnzeigenTemplate.replace("{n}", String(defekteZahl))}
        </label>
      )}

      {kachel && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--text-faint)]">{txt.kachelFilterLabel}:</span>
          <button
            onClick={onKachelAufheben}
            title={txt.filterAufheben}
            className="inline-flex items-center gap-1.5 rounded-full border border-akzent bg-akzent-soft px-3 py-1 text-xs font-medium text-akzent"
          >
            {kachel.label} ({gefiltert.length}) ✕
          </button>
        </div>
      )}

      {build && einladbareKunden > 0 && (
        <button
          onClick={() => onEinladen(einladbar, build)}
          disabled={einladungLaedt}
          className="rounded bg-akzent px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
        >
          {einladungLaedt ? txt.updateEinladenLaedt : txt.updateEinladenButtonTemplate.replace("{n}", String(einladbareKunden))}
        </button>
      )}
      {einladungHinweis && <p className="text-xs text-[var(--text-soft)]">{einladungHinweis}</p>}

      {gefiltert.length === 0 ? (
        <p className="text-xs text-[var(--text-faint)]">{txt.keineTreffer}</p>
      ) : (
        <div className="space-y-1">
          <div className={`hidden px-3 text-[0.65rem] uppercase tracking-wide text-[var(--text-faint)] ${rasterKlasse}`}>
            <span>{txt.spalteDongle}</span>
            <span>{txt.spalteKunde}</span>
            <span>{txt.spaltePaket}</span>
            <span>{txt.spalteEnde}</span>
            <span>{txt.spalteStatus}</span>
            <span>{txt.spalteRenewal}</span>
          </div>
          {sichtbar.map((z) => {
            const istOffen = offen === z.key;
            const kunde = kundeVon(z);
            const abweichend = abweichenderVertrag(z);
            return (
              <div key={z.key}>
                <div
                  onClick={(e) => {
                    if (!(e.target as HTMLElement).closest("button")) setOffen(istOffen ? null : z.key);
                  }}
                  title={detailTxt.detailsTitel}
                  aria-expanded={istOffen}
                  className={`flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 rounded px-3 py-2 transition-colors hover:bg-[var(--border)] ${rasterKlasse} ${
                    istOffen ? "bg-[var(--border)]" : "bg-[var(--bg-muted)]"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {istOffen ? (
                      <ChevronDown size={14} className="shrink-0 text-[var(--text-faint)]" />
                    ) : (
                      <ChevronRight size={14} className="shrink-0 text-[var(--text-faint)]" />
                    )}
                    <span className="truncate font-mono text-[0.7rem] text-[var(--text-strong)]">{z.nummer}</span>
                    <button
                      onClick={() => kopieren(z)}
                      title={dongleTxt.seriennummerKopieren}
                      className="shrink-0 text-[var(--text-faint)] hover:text-akzent"
                    >
                      {kopiert === z.key ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </span>
                  <span className="flex min-w-0 items-center gap-1 text-xs">
                    {abweichend && z.dongle && (
                      <span
                        title={txt.kundeAbweichendText.replace("{d}", kundenName(z.dongle.kunde)).replace("{v}", kundenName(abweichend.kunde))}
                        className="shrink-0"
                        style={{ color: "var(--badge-hoch-text)" }}
                      >
                        <AlertTriangle size={12} />
                      </span>
                    )}
                    <span className={`truncate ${kunde ? "text-[var(--text-strong)]" : "italic text-[var(--text-faint)]"}`}>
                      {kundenName(kunde)}
                    </span>
                  </span>
                  <span className="truncate text-xs text-[var(--text-soft)]" title={z.haupt?.produkt_name}>
                    {z.haupt ? z.haupt.produkt_name.replace(/^DentalCAD /, "") : <span className="italic text-[var(--text-faint)]">{txt.ohneVertrag}</span>}
                    {z.vertraege.length > 1 && ` +${z.vertraege.length - 1}`}
                    {!z.dongle && <span className="italic text-[var(--text-faint)]"> · {txt.ohneDongle}</span>}
                  </span>
                  {endeZelle(z.haupt)}
                  {z.haupt?.status ? (
                    <span
                      className="justify-self-start whitespace-nowrap rounded-full px-1.5 py-0.5 text-[0.65rem] font-medium"
                      style={istDefekt(z.haupt.status) ? ROT : z.haupt.status.toLowerCase() === "active" ? GRUEN : GRAU}
                    >
                      {z.haupt.status}
                    </span>
                  ) : (
                    <span className="text-xs text-[var(--text-faint)]">–</span>
                  )}
                  {renewalZelle(z.haupt)}
                </div>
                {istOffen && details(z)}
              </div>
            );
          })}
        </div>
      )}

      {!filterAktiv && gefiltert.length > ANZAHL_SICHTBAR && (
        <button
          onClick={() => setAlleAnzeigen((v) => !v)}
          className="w-full rounded border border-[var(--border-input)] px-3 py-1.5 text-xs text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
        >
          {alleAnzeigen ? txt.wenigerAnzeigen : txt.alleAnzeigenTemplate.replace("{n}", String(gefiltert.length))}
        </button>
      )}
    </div>
  );
}
