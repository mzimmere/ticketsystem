import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import { LAENDER_MWST } from "../lib/laender";

const ANSCHRIFT_FELDER = ["strasse", "hausnummer", "plz", "ort", "land", "ust_id"] as const;
type Anschrift = Record<(typeof ANSCHRIFT_FELDER)[number], string>;

interface Subreseller extends Record<(typeof ANSCHRIFT_FELDER)[number], string | null> {
  id: string;
  name: string;
  email: string;
}

export default function SubresellerVerwaltung({ organisationId }: { organisationId: string }) {
  const { sprache } = useSprache();
  const txt = texte(sprache).subresellerVerwaltung;
  const [subreseller, setSubreseller] = useState<Subreseller[]>([]);
  const [neuerName, setNeuerName] = useState("");
  const [neueEmail, setNeueEmail] = useState("");
  const [laedt, setLaedt] = useState(false);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [bearbeitet, setBearbeitet] = useState<{ id: string; werte: Anschrift } | null>(null);

  useEffect(() => { ladeSubreseller(); }, [organisationId]);

  async function ladeSubreseller() {
    const { data } = await supabase
      .from("subreseller")
      .select(`id, name, email, ${ANSCHRIFT_FELDER.join(", ")}`)
      .eq("organisation_id", organisationId)
      .order("name");
    setSubreseller((data ?? []) as unknown as Subreseller[]);
  }

  async function anlegen() {
    if (!neuerName.trim()) { setHinweis(txt.nameErforderlich); return; }
    if (!neueEmail.trim()) { setHinweis(txt.emailErforderlich); return; }
    setLaedt(true);
    const { error } = await supabase.from("subreseller").insert({
      organisation_id: organisationId,
      name: neuerName.trim(),
      email: neueEmail.trim(),
    });
    setLaedt(false);
    if (error) { setHinweis(txt.fehler); return; }
    setNeuerName(""); setNeueEmail(""); setHinweis(null); ladeSubreseller();
  }

  function bearbeiten(s: Subreseller) {
    if (bearbeitet?.id === s.id) { setBearbeitet(null); return; }
    const werte = Object.fromEntries(ANSCHRIFT_FELDER.map((f) => [f, s[f] ?? ""])) as Anschrift;
    setBearbeitet({ id: s.id, werte });
    setHinweis(null);
  }

  async function anschriftSpeichern() {
    if (!bearbeitet) return;
    const felder = Object.fromEntries(ANSCHRIFT_FELDER.map((f) => [f, bearbeitet.werte[f].trim() || null]));
    const { error } = await supabase.from("subreseller").update(felder).eq("id", bearbeitet.id);
    if (error) { setHinweis(txt.fehler); return; }
    setBearbeitet(null);
    setHinweis(null);
    ladeSubreseller();
  }

  function setze(feld: keyof Anschrift, wert: string) {
    setBearbeitet((b) => b && { ...b, werte: { ...b.werte, [feld]: wert } });
  }

  const eingabe = "rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-2 py-1.5 text-xs text-[var(--text-strong)]";

  async function loeschen(id: string) {
    if (!confirm(txt.loeschenConfirm)) return;
    await supabase.from("subreseller").delete().eq("id", id);
    ladeSubreseller();
  }

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-medium text-[var(--text-strong)]">{txt.titel}</h3>
      <p className="text-xs text-[var(--text-faint)]">{txt.beschreibung}</p>
      <div className="space-y-1.5">
        {subreseller.map((s) => (
          <div key={s.id} className="rounded bg-[var(--bg-muted)] px-3 py-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[var(--text-strong)]">{s.name}</span>
              <span className="text-xs text-[var(--text-faint)]">{s.email}</span>
              <button onClick={() => bearbeiten(s)} aria-expanded={bearbeitet?.id === s.id} className="ml-auto text-xs text-[var(--text-soft)] underline">
                {s.strasse && s.ort ? txt.anschrift : txt.anschriftFehlt}
              </button>
              <button onClick={() => loeschen(s.id)} className="text-[var(--text-faint)] hover:text-red-600">×</button>
            </div>
            {bearbeitet?.id === s.id && (
              <div className="mt-2 grid grid-cols-6 gap-2">
                <input className={`${eingabe} col-span-4`} placeholder={txt.strasse} aria-label={txt.strasse} value={bearbeitet.werte.strasse} onChange={(e) => setze("strasse", e.target.value)} />
                <input className={`${eingabe} col-span-2`} placeholder={txt.hausnummer} aria-label={txt.hausnummer} value={bearbeitet.werte.hausnummer} onChange={(e) => setze("hausnummer", e.target.value)} />
                <input className={`${eingabe} col-span-2`} placeholder={txt.plz} aria-label={txt.plz} value={bearbeitet.werte.plz} onChange={(e) => setze("plz", e.target.value)} />
                <input className={`${eingabe} col-span-4`} placeholder={txt.ort} aria-label={txt.ort} value={bearbeitet.werte.ort} onChange={(e) => setze("ort", e.target.value)} />
                <select className={`${eingabe} col-span-3`} aria-label={txt.land} value={bearbeitet.werte.land} onChange={(e) => setze("land", e.target.value)}>
                  <option value="">{txt.land}</option>
                  {Object.keys(LAENDER_MWST).map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <input className={`${eingabe} col-span-3`} placeholder={txt.ustId} aria-label={txt.ustId} value={bearbeitet.werte.ust_id} onChange={(e) => setze("ust_id", e.target.value)} />
                <button onClick={anschriftSpeichern} className="col-span-6 rounded bg-akzent px-3 py-1.5 text-xs font-medium text-white">{txt.speichern}</button>
              </div>
            )}
          </div>
        ))}
        {subreseller.length === 0 && <p className="text-xs text-[var(--text-faint)]">{txt.nochKeineSubreseller}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={neuerName}
          onChange={(e) => setNeuerName(e.target.value)}
          placeholder={txt.neuerNamePlatzhalter}
          className="min-w-[10rem] flex-1 rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
        />
        <input
          type="email"
          value={neueEmail}
          onChange={(e) => setNeueEmail(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && anlegen()}
          placeholder={txt.neueEmailPlatzhalter}
          className="min-w-[12rem] flex-1 rounded border border-[var(--border-input)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
        />
        <button onClick={anlegen} disabled={laedt} className="shrink-0 rounded bg-akzent px-3 py-2 text-xs font-medium text-white disabled:opacity-50">+</button>
      </div>
      {hinweis && <p className="text-xs text-red-600">{hinweis}</p>}
    </div>
  );
}
