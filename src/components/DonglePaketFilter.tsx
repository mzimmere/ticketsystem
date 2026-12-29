import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";

export interface FilterOption {
  name: string;
  anzahl: number;
}

interface DonglePaketFilterProps {
  pakete: FilterOption[];
  paket: string;
  onPaket: (paket: string) => void;
  // Alle Module; "anzahl" bezieht sich auf die gerade gefilterten Dongles
  module: FilterOption[];
  gewaehlt: string[];
  onModule: (module: string[]) => void;
}

// Filter der Dongle-Uebersicht nach Paket (Produkt des Lizenzvertrags) und
// nach einzeln freigeschalteten Modulen.
export default function DonglePaketFilter({ pakete, paket, onPaket, module, gewaehlt, onModule }: DonglePaketFilterProps) {
  const { sprache } = useSprache();
  const txt = texte(sprache).dongleLizenzVerwaltung;
  const [offen, setOffen] = useState(false);

  function umschalten(name: string) {
    onModule(gewaehlt.includes(name) ? gewaehlt.filter((m) => m !== name) : [...gewaehlt, name]);
  }

  // Module, die unter den gefilterten Dongles nicht vorkommen, ausblenden
  const sichtbar = module.filter((m) => m.anzahl > 0 || gewaehlt.includes(m.name));

  return (
    <>
      <select
        value={paket}
        onChange={(e) => onPaket(e.target.value)}
        className="rounded border border-[var(--border-input)] bg-[var(--bg-muted)] px-2 py-1.5 text-xs text-[var(--text-strong)]"
      >
        <option value="">{txt.paketFilterAlle}</option>
        {pakete.map((p) => (
          <option key={p.name} value={p.name}>
            {p.name} ({p.anzahl})
          </option>
        ))}
      </select>
      <button
        onClick={() => setOffen(!offen)}
        aria-expanded={offen}
        className={`inline-flex items-center gap-1 rounded border px-2 py-1.5 text-xs ${
          gewaehlt.length > 0
            ? "border-akzent bg-akzent-soft font-medium text-akzent"
            : "border-[var(--border-input)] bg-[var(--bg-muted)] text-[var(--text-strong)]"
        }`}
      >
        {txt.moduleFilter}
        {gewaehlt.length > 0 && ` (${gewaehlt.length})`}
        {offen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>

      {offen && (
        <div className="order-last w-full space-y-2 rounded-lg bg-[var(--bg-muted)] p-2">
          <p className="text-xs text-[var(--text-faint)]">{txt.moduleFilterHinweis}</p>
          <div className="flex flex-wrap gap-1.5">
            {sichtbar.map((m) => {
              const aktiv = gewaehlt.includes(m.name);
              return (
                <button
                  key={m.name}
                  onClick={() => umschalten(m.name)}
                  aria-pressed={aktiv}
                  className={`rounded-full border px-2 py-0.5 text-xs transition-colors ${
                    aktiv
                      ? "border-akzent bg-akzent font-medium text-white"
                      : "border-[var(--border-input)] bg-[var(--bg-surface)] text-[var(--text-soft)] hover:border-akzent"
                  }`}
                >
                  {m.name} <span className="opacity-60">{m.anzahl}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </>
  );
}
