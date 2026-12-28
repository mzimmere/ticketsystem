export interface ImportStandEintrag {
  am: string;
  rueckwirkend: boolean;
  dateiname?: string | null;
}

// Die Portal-Reports tragen ihr Erstelldatum im Dateinamen
// (z.B. auto_renewal_report_2026-12-25T16.02.45.309Z.xlsx).
export function reportDatum(dateiname: string | null | undefined): Date | null {
  const treffer = dateiname?.match(/(\d{4}-\d{2}-\d{2}T\d{2})\.(\d{2})\.(\d{2}(?:\.\d+)?Z)/);
  if (!treffer) return null;
  const datum = new Date(`${treffer[1]}:${treffer[2]}:${treffer[3]}`);
  return Number.isNaN(datum.getTime()) ? null : datum;
}

export type ImportStand = Partial<Record<"dongle" | "lizenz" | "auto_renewal", ImportStandEintrag>>;

export type ImportFarbe = "gruen" | "amber" | "rot" | "neutral";

export function alterInTagen(iso: string): number {
  const heute = new Date();
  heute.setHours(0, 0, 0, 0);
  const tag = new Date(iso);
  tag.setHours(0, 0, 0, 0);
  return Math.max(0, Math.round((heute.getTime() - tag.getTime()) / 86400000));
}

// bis 14 Tage aktuell, bis 30 Tage etwas aelter, danach veraltet; nie = rot
export function importFarbe(iso: string | undefined): ImportFarbe {
  if (!iso) return "rot";
  const tage = alterInTagen(iso);
  return tage <= 14 ? "gruen" : tage <= 30 ? "amber" : "rot";
}
