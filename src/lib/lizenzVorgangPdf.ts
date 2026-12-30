// Holt Firmenprofil, rechtliche Angaben und Empfaengeranschrift zu einem
// Vorgang und erzeugt daraus das PDF.

import { supabase } from "./supabaseClient";
import { formatEuro, type Berechnung } from "./lizenzPreise";
import { logoLaden, pdfZeichnen, type PdfInhalt } from "./lizenzPdf";
import type { Uebersetzung } from "./uebersetzungen";

export interface VorgangFuerPdf {
  berechnung: Berechnung;
  empfaenger: { id: string; name: string; art: "kunde" | "subreseller" };
  kundeName: string | null;
  produkt: string | null;
  lizenzNr: string;
  dongleNr: string | null;
  mwst: number | null;
  reverseCharge: boolean;
  faelligAm: string;
  entwurf: boolean;
}

interface Anschrift {
  name?: string | null;
  firmenname?: string | null;
  strasse: string | null;
  hausnummer: string | null;
  plz: string | null;
  ort: string | null;
  land: string | null;
  ust_id: string | null;
}

export interface Briefkopf {
  firmierung: string | null;
  inhaber: string | null;
  ust_id: string | null;
  steuernummer: string | null;
  register: string | null;
  bank: string | null;
  iban: string | null;
  bic: string | null;
  zahlungshinweis: string | null;
  fusstext: string | null;
}

const zeilenVon = (text: string | null | undefined) =>
  (text ?? "").split(/\r?\n/).map((z) => z.trim()).filter(Boolean);

const datumAnzeige = (iso: string) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;

async function anschriftLaden(empfaenger: VorgangFuerPdf["empfaenger"]): Promise<Anschrift | null> {
  const felder = "strasse, hausnummer, plz, ort, land, ust_id";
  const { data, error } = empfaenger.art === "subreseller"
    ? await supabase.from("subreseller").select(`name, ${felder}`).eq("id", empfaenger.id).maybeSingle()
    : await supabase.from("profiles").select(`name, firmenname, ${felder}`).eq("id", empfaenger.id).maybeSingle();
  if (error) throw error;
  return data as Anschrift | null;
}

export async function vorgangPdfErzeugen(
  organisationId: string,
  v: VorgangFuerPdf,
  txt: Uebersetzung["lizenzAbrechnung"],
) {
  const [org, kopf, anschrift] = await Promise.all([
    supabase.from("organisationen")
      .select("name, adresse, telefon, email, website, logo_url, rechnungslogo_breite")
      .eq("id", organisationId).single(),
    supabase.from("firma_briefkopf").select("*").eq("organisation_id", organisationId).maybeSingle(),
    anschriftLaden(v.empfaenger),
  ]);
  if (org.error) throw org.error;
  if (kopf.error) throw kopf.error;
  const firma = org.data;
  const angaben = kopf.data as Briefkopf | null;
  const b = v.berechnung;

  // Vor dem Verschicken sichtbar machen, was noch fehlt.
  const fehlt = [
    b.zeilen.some((z) => z.ohnePreis) && txt.pdfFehltPreis,
    !(anschrift?.strasse && anschrift.ort) && txt.pdfFehltAnschrift,
    !(angaben?.ust_id || angaben?.steuernummer) && txt.pdfFehltAngaben,
  ].filter(Boolean);
  if (fehlt.length > 0 && !window.confirm(`${fehlt.join("\n")}\n\n${txt.pdfTrotzdem}`)) return;

  const empfaengerName = anschrift?.firmenname || anschrift?.name || v.empfaenger.name;
  const ansprechperson = anschrift?.firmenname && anschrift.name !== anschrift.firmenname ? anschrift.name : null;
  const land = anschrift?.land?.trim();

  const angabenRechts: [string, string][] = [
    [txt.pdfDatum, datumAnzeige(new Date().toLocaleDateString("sv-SE"))],
    [txt.pdfVertragsende, datumAnzeige(v.faelligAm)],
    ...(v.dongleNr ? [[txt.spalteDongle, v.dongleNr] as [string, string]] : []),
    [txt.spalteLizenzNr, v.lizenzNr],
    ...(v.empfaenger.art === "subreseller" && v.kundeName ? [[txt.pdfEndkunde, v.kundeName] as [string, string]] : []),
    ...(anschrift?.ust_id ? [[txt.pdfIhreUstId, anschrift.ust_id] as [string, string]] : []),
  ];

  const summen: PdfInhalt["summen"] = [];
  if (b.rabatt_cent !== 0) {
    summen.push({ label: txt.pdfZwischensumme, betrag: formatEuro(b.liste_cent) });
    summen.push({ label: txt.rabattZeile(b.rabatt_prozent), betrag: `-${formatEuro(b.rabatt_cent)}` });
  }
  if (v.mwst === null) {
    summen.push({ label: txt.netto, betrag: formatEuro(b.vk_cent), fett: true });
  } else {
    const steuer = Math.round((b.vk_cent * Number(v.mwst)) / 100);
    summen.push({ label: txt.netto, betrag: formatEuro(b.vk_cent) });
    summen.push({ label: txt.mwst(Number(v.mwst)), betrag: formatEuro(steuer) });
    summen.push({ label: txt.brutto, betrag: formatEuro(b.vk_cent + steuer), fett: true });
  }

  const hinweise = [
    ...(v.reverseCharge ? [txt.pdfReverse] : []),
    ...(v.mwst === null ? [txt.pdfZzglUst] : []),
    ...zeilenVon(angaben?.zahlungshinweis),
    ...zeilenVon(angaben?.fusstext),
    txt.pdfKeineRechnung,
  ];

  const absenderName = angaben?.firmierung?.trim() || firma.name;
  const mit = (label: string, wert: string | null | undefined) => (wert?.trim() ? [`${label} ${wert.trim()}`] : []);

  const doc = await pdfZeichnen({
    absenderName,
    absenderAnschrift: zeilenVon(firma.adresse),
    logo: await logoLaden(firma.logo_url, firma.rechnungslogo_breite),
    empfaenger: [
      empfaengerName,
      ...(ansprechperson ? [ansprechperson] : []),
      ...[[anschrift?.strasse, anschrift?.hausnummer], [anschrift?.plz, anschrift?.ort]]
        .map((teile) => teile.filter(Boolean).join(" "))
        .filter(Boolean),
      ...(land && land !== "Deutschland" ? [land] : []),
    ],
    angaben: angabenRechts,
    titel: txt.pdfTitel,
    entwurf: v.entwurf ? txt.pdfEntwurf : null,
    einleitung: txt.pdfEinleitung(v.produkt ?? "", datumAnzeige(v.faelligAm)),
    spalten: [txt.pdfPos, txt.pdfLeistung, txt.pdfBetrag],
    positionen: b.zeilen.map((z) => ({ bezeichnung: z.bezeichnung, betrag: formatEuro(z.vk_cent) })),
    summen,
    hinweise,
    fusszeile: [
      [absenderName, ...zeilenVon(firma.adresse)],
      [firma.telefon, firma.email, firma.website].filter((w): w is string => !!w?.trim()),
      [
        ...zeilenVon(angaben?.inhaber),
        ...zeilenVon(angaben?.register),
        ...mit(txt.pdfUstId, angaben?.ust_id),
        ...mit(txt.pdfSteuernr, angaben?.steuernummer),
      ],
      [...zeilenVon(angaben?.bank), ...mit("IBAN", angaben?.iban), ...mit("BIC", angaben?.bic)],
    ],
    seite: txt.pdfSeite,
  });
  doc.save(`${txt.pdfDatei}_${v.dongleNr ?? v.lizenzNr}_${v.faelligAm}.pdf`.replace(/[\\/:*?"<>|]+/g, "-"));
}
