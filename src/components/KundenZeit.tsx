import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Clock } from "lucide-react";
import { supabase } from "../lib/supabaseClient";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";
import { istAbrechenbar } from "../lib/ticketArt";
import { berechneFreiminutenAbzug, type DongleFreiminuten, type ZeitEintragMitDongle } from "../lib/freiminuten";

interface KundenZeitProps {
  kundeId: string;
  organisationId: string;
}

// Wie viele Monate (inkl. dem laufenden) im Verlauf stehen
const MONATE = 12;

interface Monat {
  schluessel: string;
  datum: Date;
  gesamt: number;
  frei: number;
  berechnet: number;
  ohneBerechnung: number;
}

interface Eintrag {
  minuten: number;
  preis_pro_minute_cent_snapshot: number;
  erstellt_am: string;
  ticket: { dongle_id: string | null; ticket_art: string | null } | null;
}

// Monatsgrenzen in UTC, damit die Summen zur Abrechnung passen
const monatsSchluessel = (d: Date) => `${d.getUTCFullYear()}-${d.getUTCMonth()}`;

// Verbrauchte Ticketzeit eines Kunden je Monat. Gerechnet wird wie in der
// Abrechnung: nicht abrechenbare Ticketarten zaehlen nicht zur berechneten
// Zeit, Freiminuten gelten je Dongle.
export default function KundenZeit({ kundeId, organisationId }: KundenZeitProps) {
  const { sprache } = useSprache();
  const txt = texte(sprache).kundenZeit;
  const locale = sprache === "en" ? "en-US" : "de-DE";
  const [monate, setMonate] = useState<Monat[] | null>(null);
  const [freiVerfuegbar, setFreiVerfuegbar] = useState(0);
  const [fehler, setFehler] = useState(false);
  const [offen, setOffen] = useState(false);

  useEffect(() => {
    let abgebrochen = false;

    async function laden() {
      const jetzt = new Date();
      const start = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth() - (MONATE - 1), 1));
      const [zeit, dongles] = await Promise.all([
        supabase
          .from("zeiteintraege")
          .select("minuten, preis_pro_minute_cent_snapshot, erstellt_am, ticket:ticket_id(dongle_id, ticket_art)")
          .eq("organisation_id", organisationId)
          .eq("kunde_id", kundeId)
          .gte("erstellt_am", start.toISOString())
          .not("minuten", "is", null)
          .order("erstellt_am", { ascending: false })
          .limit(1000),
        supabase
          .from("kunden_dongles")
          .select("id, seriennummer, freiminuten_pro_monat")
          .eq("organisation_id", organisationId)
          .eq("kunde_id", kundeId),
      ]);
      if (abgebrochen) return;
      if (zeit.error || dongles.error) {
        console.error("[KundenZeit] Laden fehlgeschlagen:", zeit.error ?? dongles.error);
        setFehler(true);
        return;
      }

      const dongleListe = (dongles.data as DongleFreiminuten[]) ?? [];
      const eintraege = (zeit.data as unknown as Eintrag[]) ?? [];
      const ergebnis: Monat[] = [];
      for (let i = 0; i < MONATE; i++) {
        const datum = new Date(Date.UTC(jetzt.getUTCFullYear(), jetzt.getUTCMonth() - i, 1));
        const schluessel = monatsSchluessel(datum);
        const imMonat = eintraege.filter((e) => monatsSchluessel(new Date(e.erstellt_am)) === schluessel);
        const abrechenbar: ZeitEintragMitDongle[] = imMonat
          .filter((e) => istAbrechenbar(e.ticket?.ticket_art))
          .map((e) => ({
            minuten: e.minuten,
            preis_pro_minute_cent_snapshot: e.preis_pro_minute_cent_snapshot,
            dongle_id: e.ticket?.dongle_id ?? null,
          }));
        const gesamt = imMonat.reduce((s, e) => s + e.minuten, 0);
        const abrechenbarSumme = abrechenbar.reduce((s, e) => s + e.minuten, 0);
        const frei = berechneFreiminutenAbzug(abrechenbar, dongleListe).abzuegeJeDongle.reduce((s, a) => s + a.freieMinuten, 0);
        ergebnis.push({
          schluessel,
          datum,
          gesamt,
          frei,
          berechnet: abrechenbarSumme - frei,
          ohneBerechnung: gesamt - abrechenbarSumme,
        });
      }
      setFreiVerfuegbar(dongleListe.reduce((s, d) => s + Math.max(0, d.freiminuten_pro_monat ?? 0), 0));
      setMonate(ergebnis);
    }

    laden();
    return () => {
      abgebrochen = true;
    };
  }, [kundeId, organisationId]);

  if (fehler) return <p className="text-xs text-[var(--text-faint)]">{txt.fehler}</p>;
  if (!monate) return <p className="text-xs text-[var(--text-faint)]">{txt.laedt}</p>;

  const dauer = (min: number) => (min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} Min` : `${min} Min`);
  const monatsName = (d: Date) => d.toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" });
  const [aktuell, vormonat] = monate;
  const summe = monate.reduce((s, m) => s + m.gesamt, 0);
  // Im Verlauf nur Monate mit erfasster Zeit, damit die Liste kurz bleibt
  const mitZeit = monate.filter((m) => m.gesamt > 0);

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-muted)] p-3">
      <button onClick={() => setOffen(!offen)} aria-expanded={offen} className="flex w-full items-center gap-3 text-left">
        <Clock size={16} className="shrink-0 text-akzent" />
        <span className="min-w-0 flex-1">
          <span className="block text-xs text-[var(--text-faint)]">
            {txt.titel} · {monatsName(aktuell.datum)}
          </span>
          <span className="block text-base font-semibold text-[var(--text-strong)]">{dauer(aktuell.gesamt)}</span>
          <span className="block text-xs text-[var(--text-faint)]">
            {txt.vormonat}: {dauer(vormonat.gesamt)} · {txt.summe.replace("{n}", String(MONATE))}: {dauer(summe)}
            {freiVerfuegbar > 0 && ` · ${txt.freiminuten.replace("{x}", String(aktuell.frei)).replace("{y}", String(freiVerfuegbar))}`}
          </span>
        </span>
        {offen ? <ChevronDown size={16} className="shrink-0" /> : <ChevronRight size={16} className="shrink-0" />}
      </button>

      {offen &&
        (mitZeit.length === 0 ? (
          <p className="mt-2 text-xs text-[var(--text-faint)]">{txt.keineZeit}</p>
        ) : (
          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="text-[var(--text-faint)]">
                  <th className="py-1 text-left font-medium">{txt.spalteMonat}</th>
                  <th className="py-1 pl-3 text-right font-medium">{txt.spalteGesamt}</th>
                  <th className="py-1 pl-3 text-right font-medium">{txt.spalteFrei}</th>
                  <th className="py-1 pl-3 text-right font-medium">{txt.spalteBerechnet}</th>
                  <th className="py-1 pl-3 text-right font-medium">{txt.spalteOhne}</th>
                </tr>
              </thead>
              <tbody>
                {mitZeit.map((m) => (
                  <tr key={m.schluessel} className="border-t border-[var(--border)] text-[var(--text-soft)]">
                    <td className="py-1">{monatsName(m.datum)}</td>
                    <td className="py-1 pl-3 text-right font-mono font-semibold text-[var(--text-strong)]">{dauer(m.gesamt)}</td>
                    <td className="py-1 pl-3 text-right font-mono">{m.frei ? dauer(m.frei) : "–"}</td>
                    <td className="py-1 pl-3 text-right font-mono">{m.berechnet ? dauer(m.berechnet) : "–"}</td>
                    <td className="py-1 pl-3 text-right font-mono">{m.ohneBerechnung ? dauer(m.ohneBerechnung) : "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}
