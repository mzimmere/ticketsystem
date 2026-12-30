import { useState } from "react";
import { Download } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { lizenzListeExportieren } from "../lib/lizenzExport";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import {
  centAusEingabe, formatDatum, formatEuro, listenVk, preisStaende, preisStandFuer, LINIEN, LINIEN_NAMEN,
  type Aufschlaege, type Linie, type Modell, type Preis,
} from "../lib/lizenzPreise";

export interface FehlenderPreis {
  linie: Linie;
  lizenzmodell: Modell;
  art: "paket" | "modul";
  schluessel: string;
  gueltig_ab: string | null;
}

interface Props {
  organisationId: string;
  preise: Preis[];
  aufschlaege: Aufschlaege;
  rabatte: Record<string, number>;
  fehlend: FehlenderPreis[];
  empfaenger: { id: string; name: string; art: "kunde" | "subreseller" }[];
  onGeaendert: () => Promise<void>;
}

const alsText = (cent: number) => (cent / 100).toFixed(2).replace(".", ",");

// Prozentfeld: "" -> null, ungueltig -> undefined
function prozentAusEingabe(text: string, min: number, max: number): number | null | undefined {
  const roh = text.trim().replace(",", ".");
  if (roh === "") return null;
  const zahl = Number(roh);
  return Number.isFinite(zahl) && zahl >= min && zahl <= max ? zahl : undefined;
}

export default function LizenzPreisliste({ organisationId, preise, aufschlaege, rabatte, fehlend, empfaenger, onGeaendert }: Props) {
  const { sprache } = useSprache();
  const txt = texte(sprache).lizenzAbrechnung;
  const heute = new Date().toLocaleDateString("sv-SE"); // JJJJ-MM-TT, Ortszeit
  const [linie, setLinie] = useState<Linie>("dentalcad");
  const staende = preisStaende(preise, linie);
  const aktuell = preisStandFuer(preise, linie, heute);
  const [standWahl, setStand] = useState<string | null>(null);
  const stand = standWahl && staende.includes(standWahl) ? standWahl : aktuell;
  const [neuAb, setNeuAb] = useState("");
  const [alleLinien, setAlleLinien] = useState(true);
  const [modellWahl, setModell] = useState<Modell>("perpetual");
  const [fehler, setFehler] = useState<string | null>(null);
  const [neuerEmpfaenger, setNeuerEmpfaenger] = useState<string[]>([]);
  const [exportMitEk, setExportMitEk] = useState(false);

  const modelle = (["perpetual", "flex"] as Modell[]).filter((m) =>
    preise.some((p) => p.gueltig_ab === stand && p.linie === linie && p.lizenzmodell === m),
  );
  const modell = modelle.includes(modellWahl) ? modellWahl : modelle[0] ?? "flex";
  const zeilen = preise.filter((p) => p.gueltig_ab === stand && p.linie === linie && p.lizenzmodell === modell);

  async function ausfuehren(aktion: PromiseLike<{ error: { message: string } | null }>) {
    setFehler(null);
    const { error } = await aktion;
    if (error) setFehler(`${txt.fehlerSpeichern} ${error.message}`);
    await onGeaendert();
  }

  function preisAendern(p: Preis, felder: Partial<Preis>) {
    ausfuehren(supabase.from("lizenz_preise").update(felder).eq("id", p.id));
  }

  // Kopie der Liste, die am Vortag des neuen Startdatums gilt. Linien, die an
  // dem Tag schon eine Liste haben, bleiben unangetastet.
  function neueListe() {
    const ziel = (alleLinien ? LINIEN : [linie]).filter(
      (l) => preisStaende(preise, l).length > 0 && !preisStaende(preise, l).includes(neuAb),
    );
    if (ziel.length === 0) { setFehler(txt.listeGibtEsSchon); return; }
    if (!window.confirm(txt.bestaetigeNeueListe(formatDatum(neuAb), ziel.map((l) => LINIEN_NAMEN[l]).join(", ")))) return;
    const kopie = ziel.flatMap((l) => {
      const von = preisStandFuer(preise, l, neuAb);
      return preise
        .filter((p) => p.linie === l && p.gueltig_ab === von)
        .map((p) => ({
          organisation_id: organisationId, gueltig_ab: neuAb, linie: p.linie, lizenzmodell: p.lizenzmodell, art: p.art,
          schluessel: p.schluessel, bezeichnung: p.bezeichnung, artikel_id: p.artikel_id,
          ek_cent: p.ek_cent, uvp_cent: p.uvp_cent, vk_cent: p.vk_cent,
        }));
    });
    ausfuehren(supabase.from("lizenz_preise").insert(kopie));
    setStand(neuAb);
    setNeuAb("");
  }

  function startAendern(neu: string) {
    if (!stand) return;
    let aktion = supabase.from("lizenz_preise").update({ gueltig_ab: neu })
      .eq("organisation_id", organisationId).eq("gueltig_ab", stand);
    if (!alleLinien) aktion = aktion.eq("linie", linie);
    ausfuehren(aktion);
    setStand(neu);
  }

  function preisAnlegen(f: FehlenderPreis) {
    const gueltig_ab = f.gueltig_ab ?? stand ?? `${heute.slice(0, 4)}-01-01`;
    ausfuehren(supabase.from("lizenz_preise").insert({
      organisation_id: organisationId, ...f, gueltig_ab, bezeichnung: f.schluessel, ek_cent: 0, uvp_cent: 0,
    }));
    setStand(gueltig_ab);
    setLinie(f.linie);
    setModell(f.lizenzmodell);
  }

  // Alle Linien und Lizenzmodelle, die ab dem gewaehlten Datum gelten.
  function exportieren() {
    if (!stand) return;
    const liste = preise
      .filter((p) => p.gueltig_ab === preisStandFuer(preise, p.linie, stand))
      .sort((a, b) => LINIEN.indexOf(a.linie) - LINIEN.indexOf(b.linie)
        || a.lizenzmodell.localeCompare(b.lizenzmodell)
        || b.art.localeCompare(a.art)
        || (a.artikel_id ?? "~").localeCompare(b.artikel_id ?? "~", undefined, { numeric: true }));
    const kopf = [
      txt.gueltigAb, txt.produktlinie, txt.spalteModell, txt.spalteArt, txt.spalteArtikel, txt.spalteArtikelNr,
      txt.spalteUvp, txt.spalteAufschlag, txt.spalteMeinVk, txt.spalteVk,
      ...(exportMitEk ? [txt.spalteEk, txt.spalteMarge] : []),
    ];
    const daten = liste.map((p) => {
      const vk = listenVk(p, aufschlaege);
      return [
        formatDatum(p.gueltig_ab), LINIEN_NAMEN[p.linie], p.lizenzmodell === "flex" ? "Flex" : "Perpetual",
        p.art === "paket" ? txt.paketEinzahl : txt.modulEinzahl, p.bezeichnung, p.artikel_id,
        p.uvp_cent / 100, aufschlaege[p.linie] ?? 0, p.vk_cent === null ? null : p.vk_cent / 100, vk / 100,
        ...(exportMitEk ? [p.ek_cent / 100, (vk - p.ek_cent) / 100] : []),
      ];
    });
    lizenzListeExportieren(
      { blatt: txt.preisliste(formatDatum(stand)), kopf, datei: `${txt.preisExportDatei}_${stand}.xlsx` },
      daten,
    );
  }

  const mitRabatt = empfaenger.filter(
    (e) => e.art === "subreseller" || rabatte[e.id] !== undefined || neuerEmpfaenger.includes(e.id),
  );
  const ohneRabatt = empfaenger
    .filter((e) => !mitRabatt.includes(e))
    .sort((a, b) => a.name.localeCompare(b.name));

  const feld = "rounded-lg border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-strong)]";
  const karte = "rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4";

  return (
    <div className="space-y-4">
      {fehler && <p className="text-xs text-[var(--badge-kritisch-text)]">{fehler}</p>}

      <div className={`${karte} space-y-3`}>
        <div className="flex flex-wrap items-center gap-2">
          <select value={linie} onChange={(e) => setLinie(e.target.value as Linie)} className={feld} aria-label={txt.produktlinie}>
            {LINIEN.map((l) => <option key={l} value={l}>{LINIEN_NAMEN[l]}</option>)}
          </select>
          <select value={modell} onChange={(e) => setModell(e.target.value as Modell)} className={feld} aria-label={txt.spalteModell}>
            {(modelle.length ? modelle : (["flex"] as Modell[])).map((m) => <option key={m} value={m}>{m === "flex" ? "Flex" : "Perpetual"}</option>)}
          </select>
          {stand && (
            <select value={stand} onChange={(e) => setStand(e.target.value)} className={feld} aria-label={txt.gueltigAb}>
              {staende.map((s) => <option key={s} value={s}>{txt.preisliste(formatDatum(s))}{s === aktuell ? ` (${txt.aktuell})` : ""}</option>)}
            </select>
          )}
          {stand && (
            <>
              <button onClick={exportieren} className={`${feld} flex items-center gap-1.5 hover:bg-[var(--bg-muted)]`}>
                <Download size={13} /> {txt.preisExport}
              </button>
              <label className="flex items-center gap-1.5 text-xs text-[var(--text-soft)]">
                <input type="checkbox" checked={exportMitEk} onChange={(e) => setExportMitEk(e.target.checked)} />
                {txt.mitEk}
              </label>
            </>
          )}
        </div>

        {stand && (
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-soft)]">
            <label className="flex items-center gap-2">
              {txt.gueltigAb}
              <input
                type="date"
                key={`${linie}|${stand}`}
                defaultValue={stand}
                onBlur={(e) => {
                  const neu = e.target.value;
                  if (neu < "2000-01-01") { e.target.value = stand; return; }
                  if (neu !== stand) startAendern(neu);
                }}
                className={feld}
              />
            </label>
            <span className="flex items-center gap-2">
              {txt.neueListeAb}
              <input type="date" value={neuAb} onChange={(e) => setNeuAb(e.target.value)} className={feld} aria-label={txt.neueListeAb} />
              <button onClick={neueListe} disabled={neuAb < "2000-01-01"} className={`${feld} hover:bg-[var(--bg-muted)] disabled:opacity-50`}>{txt.neueListe}</button>
            </span>
            <label className="flex items-center gap-1.5">
              <input type="checkbox" checked={alleLinien} onChange={(e) => setAlleLinien(e.target.checked)} />
              {txt.alleLinien}
            </label>
            <span className="basis-full text-[var(--text-faint)]">{txt.gueltigAbHinweis}</span>
          </div>
        )}

        <label className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-soft)]">
          {txt.aufschlag(LINIEN_NAMEN[linie])}
          <input
            key={`${linie}|${aufschlaege[linie] ?? 0}`}
            defaultValue={aufschlaege[linie] ?? 0}
            inputMode="decimal"
            onBlur={(e) => {
              const neu = prozentAusEingabe(e.target.value, -100, 1000);
              if (neu === undefined) { e.target.value = String(aufschlaege[linie] ?? 0); return; }
              if ((neu ?? 0) === (aufschlaege[linie] ?? 0)) return;
              ausfuehren(supabase.from("lizenz_preis_aufschlaege").upsert(
                { organisation_id: organisationId, linie, prozent: neu ?? 0 },
                { onConflict: "organisation_id,linie" },
              ));
            }}
            className={`${feld} w-20 text-right`}
          />
          %
          <span className="text-[var(--text-faint)]">{txt.aufschlagHinweis}</span>
        </label>

        {zeilen.length === 0 ? (
          <p className="text-sm text-[var(--text-faint)]">{txt.keinePreisliste}</p>
        ) : (
          <div className="overflow-x-auto">
            <p className="mb-1 text-xs text-[var(--text-faint)]">{txt.jaehrlich}</p>
            <table className="w-full text-xs">
              <thead>
                <tr className="text-left text-[var(--text-faint)]">
                  <th className="py-1 pr-3 font-normal">{txt.spalteArtikel}</th>
                  <th className="px-2 py-1 text-right font-normal">{txt.spalteEk}</th>
                  <th className="px-2 py-1 text-right font-normal">{txt.spalteUvp}</th>
                  <th className="px-2 py-1 text-right font-normal">{txt.spalteMeinVk}</th>
                  <th className="py-1 pl-2 text-right font-normal">{txt.spalteMarge}</th>
                </tr>
              </thead>
              <tbody className="text-[var(--text-strong)]">
                {(["paket", "modul"] as const).map((art) => {
                  const gruppe = zeilen
                    .filter((p) => p.art === art)
                    .sort((a, b) => (a.artikel_id ?? "~").localeCompare(b.artikel_id ?? "~", undefined, { numeric: true }));
                  if (gruppe.length === 0) return null;
                  return [
                    <tr key={art}>
                      <td colSpan={5} className="pb-1 pt-3 font-medium text-[var(--text-soft)]">{art === "paket" ? txt.pakete : txt.zusatzmodule}</td>
                    </tr>,
                    ...gruppe.map((p) => {
                      const vk = listenVk(p, aufschlaege);
                      return (
                        <tr key={p.id} className="border-t border-[var(--border)]">
                          <td className="py-1.5 pr-3">
                            {p.bezeichnung}
                            {p.artikel_id && <span className="ml-2 text-[var(--text-faint)]">{p.artikel_id}</span>}
                          </td>
                          {(["ek_cent", "uvp_cent"] as const).map((spalte) => (
                            <td key={spalte} className="px-2 text-right">
                              <input
                                key={`${p.id}|${p[spalte]}`}
                                defaultValue={alsText(p[spalte])}
                                inputMode="decimal"
                                aria-label={`${spalte === "ek_cent" ? txt.spalteEk : txt.spalteUvp} ${p.bezeichnung}`}
                                onBlur={(e) => {
                                  const neu = centAusEingabe(e.target.value);
                                  if (neu === null) { e.target.value = alsText(p[spalte]); return; }
                                  if (neu !== p[spalte]) preisAendern(p, { [spalte]: neu });
                                }}
                                className={`${feld} w-24 !px-2 !py-1 text-right`}
                              />
                            </td>
                          ))}
                          <td className="px-2 text-right">
                            <input
                              key={`${p.id}|${p.vk_cent}|${vk}`}
                              defaultValue={p.vk_cent === null ? "" : alsText(p.vk_cent)}
                              placeholder={alsText(vk)}
                              inputMode="decimal"
                              aria-label={`${txt.spalteMeinVk} ${p.bezeichnung}`}
                              onBlur={(e) => {
                                const neu = centAusEingabe(e.target.value);
                                if (e.target.value.trim() !== "" && neu === null) { e.target.value = ""; return; }
                                if (neu !== p.vk_cent) preisAendern(p, { vk_cent: neu });
                              }}
                              className={`${feld} w-24 !px-2 !py-1 text-right`}
                            />
                          </td>
                          <td className="whitespace-nowrap pl-2 text-right text-[var(--text-soft)]">{formatEuro(vk - p.ek_cent)}</td>
                        </tr>
                      );
                    }),
                  ];
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {fehlend.length > 0 && (
        <div className={`${karte} space-y-2`}>
          <p className="text-sm font-medium text-[var(--text-strong)]">{txt.ohnePreisTitel}</p>
          <p className="text-xs text-[var(--text-soft)]">{txt.ohnePreisText}</p>
          {fehlend.map((f) => (
            <div key={`${f.linie}|${f.lizenzmodell}|${f.art}|${f.schluessel}`} className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-xs">
              <span className="min-w-0 truncate text-[var(--text-strong)]">
                {f.schluessel}
                <span className="ml-2 text-[var(--text-faint)]">{LINIEN_NAMEN[f.linie]} · {f.lizenzmodell === "flex" ? "Flex" : "Perpetual"}{f.gueltig_ab && ` · ${txt.preisliste(formatDatum(f.gueltig_ab))}`}</span>
              </span>
              <button onClick={() => preisAnlegen(f)} className={`${feld} shrink-0 hover:bg-[var(--bg-muted)]`}>{txt.preisAnlegen}</button>
            </div>
          ))}
        </div>
      )}

      <div className={`${karte} space-y-2`}>
        <p className="text-sm font-medium text-[var(--text-strong)]">{txt.rabattTitel}</p>
        <p className="text-xs text-[var(--text-soft)]">{txt.rabattText}</p>
        {mitRabatt.map((e) => (
          <div key={e.id} className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2 text-xs">
            <span className="min-w-0 truncate text-[var(--text-strong)]">
              {e.name}
              {e.art === "subreseller" && <span className="ml-2 text-[var(--text-faint)]">{txt.subreseller}</span>}
            </span>
            <span className="flex shrink-0 items-center gap-1 text-[var(--text-soft)]">
              <input
                key={`${e.id}|${rabatte[e.id] ?? ""}`}
                defaultValue={rabatte[e.id] ?? ""}
                placeholder="0"
                inputMode="decimal"
                aria-label={`${txt.rabattFeld} ${e.name}`}
                onBlur={(ev) => {
                  const neu = prozentAusEingabe(ev.target.value, 0, 100);
                  if (neu === undefined) { ev.target.value = String(rabatte[e.id] ?? ""); return; }
                  if (neu === (rabatte[e.id] ?? null)) return;
                  ausfuehren(neu === null
                    ? supabase.from("lizenz_rabatte").delete().eq("organisation_id", organisationId).eq("empfaenger_id", e.id)
                    : supabase.from("lizenz_rabatte").upsert(
                      { organisation_id: organisationId, empfaenger_id: e.id, prozent: neu },
                      { onConflict: "organisation_id,empfaenger_id" },
                    ));
                }}
                className={`${feld} w-20 text-right`}
              />
              %
            </span>
          </div>
        ))}
        {ohneRabatt.length > 0 && (
          <select
            value=""
            onChange={(e) => e.target.value && setNeuerEmpfaenger((l) => [...l, e.target.value])}
            className={`${feld} max-w-full`}
          >
            <option value="">{txt.empfaengerWaehlen}</option>
            {ohneRabatt.map((e) => <option key={e.id} value={e.id}>{e.name}</option>)}
          </select>
        )}
      </div>
    </div>
  );
}
