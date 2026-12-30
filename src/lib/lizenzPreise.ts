// Rechenlogik der Lizenzabrechnung (jaehrliche exocad-Renewals). Enthaelt
// bewusst KEINE Preise - die Preislisten sind vertraulich und stehen nur in
// der Datenbank (lizenz_preise, nur fuer Admins lesbar).

export type Linie = "dentalcad" | "chairside" | "exoplan";
export type Modell = "perpetual" | "flex";

export const LINIEN: Linie[] = ["dentalcad", "chairside", "exoplan"];
export const LINIEN_NAMEN: Record<Linie, string> = {
  dentalcad: "DentalCAD",
  chairside: "ChairsideCAD",
  exoplan: "exoplan",
};

export interface Preis {
  id: string;
  gueltig_ab: string; // JJJJ-MM-TT, ab diesem Faelligkeitstag gilt die Liste
  linie: Linie;
  lizenzmodell: Modell;
  art: "paket" | "modul";
  schluessel: string; // Paket: Produktname, Modul: Name am Dongle
  bezeichnung: string;
  artikel_id: string | null;
  ek_cent: number;
  uvp_cent: number;
  vk_cent: number | null; // fester Verkaufspreis, sonst UVP + Aufschlag
}

export type Aufschlaege = Partial<Record<Linie, number>>;

export interface PositionsZeile {
  schluessel: string;
  art: "paket" | "modul";
  bezeichnung: string;
  ek_cent: number;
  uvp_cent: number;
  listen_vk_cent: number; // Verkaufspreis laut Preisliste
  vk_cent: number; // inkl. Aenderung nur an dieser Position
  ohnePreis: boolean;
  angepasst: boolean;
}

export interface Berechnung {
  linie: Linie | null;
  modell: Modell;
  preisStand: string | null; // "gueltig ab" der verwendeten Preisliste
  zeilen: PositionsZeile[];
  paketUnbekannt: boolean;
  ek_cent: number;
  liste_cent: number; // Summe vor Rabatt
  rabatt_prozent: number;
  rabatt_cent: number;
  vk_cent: number; // netto nach Rabatt
}

export function linieVon(produkt: string | null): Linie | null {
  const p = (produkt ?? "").trim().toLowerCase();
  if (p.startsWith("dentalcad") || p.startsWith("dentaldb")) return "dentalcad";
  if (p.startsWith("chairside")) return "chairside";
  if (p.startsWith("exoplan")) return "exoplan";
  return null;
}

export function modellVon(lizenzTyp: string | null, linie: Linie | null): Modell {
  if (/flex/i.test(lizenzTyp ?? "")) return "flex";
  if (/perpetual/i.test(lizenzTyp ?? "")) return "perpetual";
  return linie === "dentalcad" ? "perpetual" : "flex";
}

const ADVANCED = ["ArticulatorModule", "ProvisionalCrownModule", "TruSmile", "ToothLibraryZRS"];
const IMPLANT = [...ADVANCED, "ImplantModule", "BarModule", "DICOMViewer"];
const ULTIMATE = [
  ...IMPLANT, "ModelCreatorModule", "SmileCreatorModule", "Zebris", "PartialCAD",
  "FullDentureModule", "BiteSplint", "ProstheticToothLibraryInspira",
];
const CAD_PRINT = [...ADVANCED, "ModelCreatorModule", "SmileCreatorModule", "BiteSplint"];
const SINGLE_VISIT = ["ArticulatorModule", "TruSmile", "ToothLibraryZRS", "NestingInCADOnlyModule"];

// Welche Module im Paket stecken und deshalb nicht einzeln berechnet werden
// (laut exocad-Preislisten). Schluessel: Produktname in Kleinbuchstaben.
const PAKET_INHALT: Record<string, string[]> = {
  "dentalcad core version": [],
  "dentalcad advanced bundle": ADVANCED,
  "dentalcad implant bundle": IMPLANT,
  "dentalcad ultimate bundle": ULTIMATE,
  // neu in der Preisliste ab 2027
  "dentalcad cad & print bundle": CAD_PRINT,
  "dentalcad cad and print bundle": CAD_PRINT,
  dentaldb: [],
  "chairsidecad core version": [],
  "chairsidecad single visit bundle": SINGLE_VISIT,
  "chairsidecad mill bundle": [...SINGLE_VISIT, "ProvisionalCrownModule", "ImplantModule"],
  "chairsidecad print bundle": [
    "ArticulatorModule", "ProvisionalCrownModule", "TruSmile", "ToothLibraryZRS",
    "ModelCreatorModule", "BiteSplint",
  ],
  "chairsidecad ultimate bundle": [
    ...SINGLE_VISIT, "ProvisionalCrownModule", "ImplantModule", "ModelCreatorModule",
    "BiteSplint", "DICOMViewer", "SmileCreatorModule", "Zebris",
  ],
  chairsidedb: [],
  "exoplan core version": ["TruSmile", "DICOMViewer"],
  "exoplan w. guide creator": ["TruSmile", "DICOMViewer", "SurgicalGuideCreatorModule"],
};

// Technische Bestandteile anderer Module bzw. der Grundlizenz - nie eine
// eigene Position.
const IMMER_INKLUSIVE = [
  "ArticulatorFD", "FullDentureInCADProductionBlankAddOn", "FullDentureOversizeOutputAddOn",
  "exoplan-ImplantPlanning",
];

// Startdaten der Preislisten einer Produktlinie, neuestes zuerst.
export function preisStaende(preise: Preis[], linie: Linie | null): string[] {
  return [...new Set(preise.filter((p) => p.linie === linie).map((p) => p.gueltig_ab))].sort().reverse();
}

// Die Liste, die an einem Tag gilt: die juengste, die schon begonnen hat.
// Liegt der Tag vor allen Listen, die aelteste.
export function preisStandFuer(preise: Preis[], linie: Linie | null, datum: string): string | null {
  const staende = preisStaende(preise, linie);
  return staende.find((s) => s <= datum) ?? staende[staende.length - 1] ?? null;
}

export function formatDatum(iso: string): string {
  return iso.split("-").reverse().join(".");
}

export function listenVk(p: Preis, aufschlaege: Aufschlaege): number {
  return p.vk_cent ?? Math.round(p.uvp_cent * (1 + (aufschlaege[p.linie] ?? 0) / 100));
}

export function berechne(eingabe: {
  produkt: string | null;
  lizenzTyp: string | null;
  faelligAm: string;
  module: string[]; // aktive Module am Dongle
  preise: Preis[];
  aufschlaege: Aufschlaege;
  anpassungen?: Record<string, number>; // schluessel -> VK in Cent
  rabattProzent?: number;
}): Berechnung {
  const linie = linieVon(eingabe.produkt);
  const modell = modellVon(eingabe.lizenzTyp, linie);
  const produkt = (eingabe.produkt ?? "").trim();
  const preisStand = preisStandFuer(eingabe.preise, linie, eingabe.faelligAm);
  const liste = eingabe.preise.filter(
    (p) => p.gueltig_ab === preisStand && p.linie === linie && p.lizenzmodell === modell,
  );
  const inhalt = PAKET_INHALT[produkt.toLowerCase()];
  const anpassungen = eingabe.anpassungen ?? {};

  function zeile(art: "paket" | "modul", schluessel: string): PositionsZeile {
    const preis = liste.find((p) => p.art === art && p.schluessel.toLowerCase() === schluessel.toLowerCase());
    const listenPreis = preis ? listenVk(preis, eingabe.aufschlaege) : 0;
    const eigener = anpassungen[schluessel];
    return {
      schluessel,
      art,
      bezeichnung: preis?.bezeichnung ?? schluessel,
      ek_cent: preis?.ek_cent ?? 0,
      uvp_cent: preis?.uvp_cent ?? 0,
      listen_vk_cent: listenPreis,
      vk_cent: eigener ?? listenPreis,
      ohnePreis: !preis && eigener === undefined,
      angepasst: eigener !== undefined,
    };
  }

  const zeilen: PositionsZeile[] = [zeile("paket", produkt || "Unbekanntes Produkt")];

  // Bei unbekanntem Paket ist nicht bekannt, was enthalten ist - dann keine
  // Module einzeln berechnen, sondern warnen.
  if (inhalt) {
    // Testversionen (z.B. "..._Trial30") werden nicht berechnet.
    let zusatz = eingabe.module.filter((m) => !inhalt.includes(m) && !IMMER_INKLUSIVE.includes(m) && !/_trial\d*$/i.test(m));
    // "Nesting" enthaelt "InCAD Nesting".
    if (zusatz.includes("NestingModule") || inhalt.includes("NestingModule")) {
      zusatz = zusatz.filter((m) => m !== "NestingInCADOnlyModule");
    }
    zusatz.sort((a, b) => a.localeCompare(b));
    zeilen.push(...zusatz.map((m) => zeile("modul", m)));
  }

  const ek_cent = zeilen.reduce((s, z) => s + z.ek_cent, 0);
  const liste_cent = zeilen.reduce((s, z) => s + z.vk_cent, 0);
  const rabatt_prozent = eingabe.rabattProzent ?? 0;
  const rabatt_cent = Math.round((liste_cent * rabatt_prozent) / 100);

  return {
    linie,
    modell,
    preisStand,
    zeilen,
    paketUnbekannt: !inhalt,
    ek_cent,
    liste_cent,
    rabatt_prozent,
    rabatt_cent,
    vk_cent: liste_cent - rabatt_cent,
  };
}

// Kunde mit USt-IdNr. im Ausland: die Steuer schuldet der Empfaenger. Eine
// USt-IdNr. allein genuegt nicht - deutsche Kunden zahlen trotzdem MwSt.
export function reverseCharge(ustId: string | null | undefined, land: string | null | undefined): boolean {
  const l = land?.trim();
  return !!ustId?.trim() && !!l && l !== "Deutschland";
}

export function formatEuro(cent: number): string {
  return (cent / 100).toLocaleString("de-DE", { style: "currency", currency: "EUR" });
}

// Liest "1.234,50", "1234.5" oder "€ 90". Leer/ungueltig -> null.
export function centAusEingabe(text: string): number | null {
  let t = text.replace(/[€\s]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  const zahl = Number(t);
  return Number.isFinite(zahl) && zahl >= 0 ? Math.round(zahl * 100) : null;
}
