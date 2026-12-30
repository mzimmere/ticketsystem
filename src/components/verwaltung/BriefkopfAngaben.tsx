// Rechtliche Angaben und Bankverbindung fuer PDF-Dokumente. Logo, Anschrift,
// Telefon und E-Mail kommen aus dem Firmenprofil darueber.

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabaseClient";
import { useSprache } from "../../lib/SpracheContext";
import { texte } from "../../lib/uebersetzungen";
import type { Briefkopf } from "../../lib/lizenzVorgangPdf";

const LEER: Record<keyof Briefkopf, string> = {
  firmierung: "", inhaber: "", register: "", ust_id: "", steuernummer: "",
  bank: "", iban: "", bic: "", zahlungshinweis: "", fusstext: "",
};

export default function BriefkopfAngaben({ organisationId }: { organisationId: string }) {
  const { sprache } = useSprache();
  const txt = texte(sprache).verwaltung;
  const [werte, setWerte] = useState(LEER);
  const [geladen, setGeladen] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [hinweis, setHinweis] = useState<string | null>(null);

  useEffect(() => {
    let aktuell = true;
    setGeladen(false);
    setHinweis(null);
    supabase.from("firma_briefkopf").select("*").eq("organisation_id", organisationId).maybeSingle()
      .then(({ data, error }) => {
        if (!aktuell) return;
        // Bei einem Ladefehler gesperrt lassen, sonst wuerde Speichern alles leeren.
        if (error) { setHinweis(txt.fehlerSpeichern); return; }
        const neu = { ...LEER };
        for (const k of Object.keys(LEER) as (keyof Briefkopf)[]) neu[k] = data?.[k] ?? "";
        setWerte(neu);
        setGeladen(true);
      });
    return () => { aktuell = false; };
  }, [organisationId, txt.fehlerSpeichern]);

  async function speichern() {
    setLaedt(true);
    const felder = Object.fromEntries(Object.entries(werte).map(([k, v]) => [k, v.trim() || null]));
    const { error } = await supabase
      .from("firma_briefkopf")
      .upsert({ organisation_id: organisationId, ...felder }, { onConflict: "organisation_id" });
    setLaedt(false);
    setHinweis(error ? txt.fehlerSpeichern : txt.erfolgGespeichert);
  }

  const klasse = "w-full rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-strong)] disabled:opacity-50";

  function feld(name: keyof Briefkopf, label: string, zeilen?: number) {
    const gemeinsam = {
      value: werte[name],
      disabled: !geladen,
      className: klasse,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setWerte((w) => ({ ...w, [name]: e.target.value }));
        setHinweis(null);
      },
    };
    return (
      <label className={`block ${zeilen ? "sm:col-span-2" : ""}`}>
        <span className="mb-1 block text-xs font-medium text-[var(--text-soft)]">{label}</span>
        {zeilen ? <textarea rows={zeilen} {...gemeinsam} /> : <input type="text" {...gemeinsam} />}
      </label>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--border)] bg-[var(--bg-surface)] p-5">
      <h3 className="text-sm font-medium text-[var(--text-strong)]">{txt.briefkopfTitel}</h3>
      <p className="text-xs text-[var(--text-faint)]">{txt.briefkopfHinweis}</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {feld("firmierung", txt.bkFirmierung)}
        {feld("inhaber", txt.bkInhaber)}
        {feld("register", txt.bkRegister)}
        {feld("ust_id", txt.bkUstId)}
        {feld("steuernummer", txt.bkSteuernummer)}
        {feld("bank", txt.bkBank)}
        {feld("iban", "IBAN")}
        {feld("bic", "BIC")}
        {feld("zahlungshinweis", txt.bkZahlungshinweis, 2)}
        {feld("fusstext", txt.bkFusstext, 2)}
      </div>
      <button
        onClick={speichern}
        disabled={!geladen || laedt}
        className="w-full rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
      >
        {laedt ? txt.speichert : txt.speichern}
      </button>
      {hinweis && <p className="text-xs text-[var(--text-soft)]">{hinweis}</p>}
    </div>
  );
}
