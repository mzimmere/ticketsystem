// PDF zu einem einzelnen Vorgang der Lizenzabrechnung: Briefkopf mit Logo,
// Anschriftfeld, Positionen, Summen und Fusszeile mit den rechtlichen Angaben.
// Enthaelt nur Verkaufspreise - nie Einkaufspreise oder exocad-UVP. jsPDF wird
// erst beim Erzeugen nachgeladen.

export interface PdfLogo {
  daten: string; // data:image/jpeg;base64,...
  breite: number; // Pixel
  hoehe: number;
  breiteMm: number; // gewuenschte Druckbreite
}

export interface PdfInhalt {
  absenderName: string;
  absenderAnschrift: string[];
  logo: PdfLogo | null;
  empfaenger: string[]; // Anschriftfeld, eine Zeile je Eintrag
  angaben: [string, string][]; // Infoblock rechts
  titel: string;
  entwurf: string | null; // Kennzeichnung, solange nicht geprueft
  einleitung: string;
  spalten: [string, string, string];
  positionen: { bezeichnung: string; betrag: string }[];
  summen: { label: string; betrag: string; fett?: boolean }[];
  hinweise: string[];
  fusszeile: string[][]; // Spalten, je Zeilen
  seite: (nr: number, von: number) => string;
}

// Die Standardschriften im PDF koennen nur Windows-1252. Alles andere (z.B.
// "č" in Namen) wird auf den Grundbuchstaben zurueckgefuehrt statt als
// Zeichensalat zu erscheinen.
const CP1252_ZUSATZ = "€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ";
const ERSATZ: Record<string, string> = { "−": "-", "ł": "l", "Ł": "L", "đ": "d", "Đ": "D", "\u202f": " " };

function darstellbar(c: string): boolean {
  const code = c.codePointAt(0)!;
  return (code >= 32 && code <= 126) || (code >= 160 && code <= 255) || c === "\n" || CP1252_ZUSATZ.includes(c);
}

export function pdfText(text: string): string {
  return Array.from(text.normalize("NFC"))
    .map((c) => {
      if (darstellbar(c)) return c;
      if (ERSATZ[c]) return ERSATZ[c];
      const grund = c.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
      return grund && Array.from(grund).every(darstellbar) ? grund : "?";
    })
    .join("");
}

// Logo aus dem Firmenprofil laden und als JPEG auf weissem Grund einbetten.
// Liefert null, wenn das nicht klappt - das PDF entsteht dann ohne Logo.
export async function logoLaden(url: string | null, breitePx: number | null): Promise<PdfLogo | null> {
  if (!url) return null;
  try {
    const antwort = await fetch(url);
    if (!antwort.ok) return null;
    const objektUrl = URL.createObjectURL(await antwort.blob());
    try {
      const bild = new Image();
      bild.src = objektUrl;
      await bild.decode();
      const faktor = Math.min(1, 900 / Math.max(bild.naturalWidth, bild.naturalHeight));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(bild.naturalWidth * faktor);
      canvas.height = Math.round(bild.naturalHeight * faktor);
      const ctx = canvas.getContext("2d");
      if (!ctx || !canvas.width || !canvas.height) return null;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bild, 0, 0, canvas.width, canvas.height);
      return {
        daten: canvas.toDataURL("image/jpeg", 0.92),
        breite: canvas.width,
        hoehe: canvas.height,
        // wie in der Monatsabrechnung: eingestellte Breite in Pixeln
        breiteMm: Math.min(70, Math.max(15, ((breitePx ?? 80) * 25.4) / 96)),
      };
    } finally {
      URL.revokeObjectURL(objektUrl);
    }
  } catch (err) {
    console.error("[lizenzPdf] Logo nicht ladbar:", err);
    return null;
  }
}

const LINKS = 22;
const RECHTS = 190;
const FUSS_OBEN = 268;

export async function pdfZeichnen(inhalt: PdfInhalt) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const t = pdfText;

  function schrift(groesse: number, fett = false, grau = 0) {
    doc.setFont("helvetica", fett ? "bold" : "normal");
    doc.setFontSize(groesse);
    doc.setTextColor(grau, grau, grau);
  }

  // Briefkopf
  if (inhalt.logo) {
    const { daten, breite, hoehe, breiteMm } = inhalt.logo;
    let b = breiteMm;
    let h = (b * hoehe) / breite;
    if (h > 34) { h = 34; b = (h * breite) / hoehe; }
    doc.addImage(daten, "JPEG", RECHTS - b, 12, b, h);
  }
  schrift(15, true);
  doc.text(t(inhalt.absenderName), LINKS, 20);
  schrift(9, false, 90);
  inhalt.absenderAnschrift.forEach((z, i) => doc.text(t(z), LINKS, 26 + i * 4.2));

  // Ruecksendezeile und Anschriftfeld (passt in ein Fensterkuvert)
  schrift(7, false, 110);
  const absender = t([inhalt.absenderName, ...inhalt.absenderAnschrift].join(" · "));
  // lieber kleiner setzen als hinten abschneiden
  for (let g = 6.5; g >= 5 && doc.getTextWidth(absender) > 95; g -= 0.5) doc.setFontSize(g);
  const absenderZeile = doc.splitTextToSize(absender, 95)[0] as string;
  doc.text(absenderZeile, LINKS, 52);
  doc.setDrawColor(170);
  doc.line(LINKS, 53, LINKS + doc.getTextWidth(absenderZeile), 53);
  schrift(10.5);
  let y = 59;
  for (const zeile of inhalt.empfaenger) {
    for (const teil of doc.splitTextToSize(t(zeile), 85) as string[]) {
      doc.text(teil, LINKS, y);
      y += 5;
    }
  }

  // Infoblock rechts
  let iy = 59;
  for (const [label, wert] of inhalt.angaben) {
    schrift(8.5, false, 110);
    doc.text(t(label), 122, iy);
    schrift(9);
    for (const teil of doc.splitTextToSize(t(wert), 40) as string[]) {
      doc.text(teil, RECHTS, iy, { align: "right" });
      iy += 4.6;
    }
  }

  y = Math.max(y + 8, iy + 8, 100);
  schrift(14, true);
  doc.text(t(inhalt.titel), LINKS, y);
  if (inhalt.entwurf) {
    schrift(14, true);
    doc.setTextColor(190, 40, 40);
    doc.text(t(inhalt.entwurf), RECHTS, y, { align: "right" });
  }
  y += 8;
  schrift(10);
  const einleitung = doc.splitTextToSize(t(inhalt.einleitung), RECHTS - LINKS) as string[];
  doc.text(einleitung, LINKS, y);
  y += einleitung.length * 4.8 + 2;

  autoTable(doc, {
    startY: y,
    margin: { left: LINKS, right: 210 - RECHTS, bottom: 297 - FUSS_OBEN + 4 },
    head: [inhalt.spalten.map(t)],
    body: inhalt.positionen.map((p, i) => [String(i + 1), t(p.bezeichnung), t(p.betrag)]),
    theme: "plain",
    styles: { font: "helvetica", fontSize: 9.5, cellPadding: { top: 1.8, bottom: 1.8, left: 1, right: 1 } },
    headStyles: { fontStyle: "bold", fontSize: 8.5, textColor: 90, lineWidth: { bottom: 0.3 }, lineColor: 120 },
    bodyStyles: { lineWidth: { bottom: 0.1 }, lineColor: 210 },
    columnStyles: { 0: { cellWidth: 12 }, 2: { cellWidth: 34, halign: "right" } },
    didParseCell: (d) => { if (d.section === "head" && d.column.index === 2) d.cell.styles.halign = "right"; },
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 7;

  function platz(hoehe: number) {
    if (y + hoehe > FUSS_OBEN - 4) { doc.addPage(); y = 22; }
  }

  platz(inhalt.summen.length * 5.5);
  for (const s of inhalt.summen) {
    if (s.fett) {
      doc.setDrawColor(90);
      doc.line(115, y - 4, RECHTS, y - 4);
      y += 0.8;
    }
    schrift(s.fett ? 11 : 9.5, s.fett);
    doc.text(t(s.label), 115, y);
    doc.text(t(s.betrag), RECHTS - 1, y, { align: "right" });
    y += 5.5;
  }

  y += 6;
  schrift(9, false, 60);
  for (const hinweis of inhalt.hinweise) {
    const zeilen = doc.splitTextToSize(t(hinweis), RECHTS - LINKS) as string[];
    platz(zeilen.length * 4.4 + 2.5);
    doc.text(zeilen, LINKS, y);
    y += zeilen.length * 4.4 + 2.5;
  }

  // Fusszeile mit den rechtlichen Angaben auf jeder Seite
  const seiten = doc.getNumberOfPages();
  const spalten = inhalt.fusszeile.filter((s) => s.length > 0);
  // Breite nach dem laengsten Eintrag je Spalte, damit z.B. die IBAN nicht umbricht.
  schrift(7, false, 100);
  const bedarf = spalten.map((s) => Math.max(...s.map((z) => doc.getTextWidth(t(z)))) + 3);
  const faktor = (RECHTS - LINKS) / bedarf.reduce((a, b) => a + b, 0);
  const breiten = bedarf.map((b) => b * faktor);
  for (let nr = 1; nr <= seiten; nr++) {
    doc.setPage(nr);
    doc.setDrawColor(190);
    doc.line(LINKS, FUSS_OBEN, RECHTS, FUSS_OBEN);
    schrift(7, false, 100);
    let x = LINKS;
    spalten.forEach((spalte, i) => {
      let fy = FUSS_OBEN + 4;
      for (const zeile of spalte) {
        for (const teil of doc.splitTextToSize(t(zeile), breiten[i] - 2) as string[]) {
          doc.text(teil, x, fy);
          fy += 3.2;
        }
      }
      x += breiten[i];
    });
    if (seiten > 1) doc.text(t(inhalt.seite(nr, seiten)), RECHTS, 292, { align: "right" });
  }

  return doc;
}
