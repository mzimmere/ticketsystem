import type { Sprache } from "./SpracheContext";

// Uebersetzungswoerterbuch, aufgebaut als typisiertes Objekt (kein
// String-Key-Lookup) - Tippfehler in Uebersetzungs-Keys fallen so schon beim
// Bauen (tsc) auf statt erst zur Laufzeit. Bewusst nach Screen gruppiert
// statt eine riesige flache Liste, damit man beim Uebersetzen eines
// einzelnen Screens nur den jeweiligen Abschnitt braucht.
//
// Deckt bisher nur die wichtigsten/meistgenutzten Screens ab (Login,
// Startseite, Kunden-Portal, Status-Badges) - der Rest der App bleibt
// vorerst Deutsch und wird schrittweise ergaenzt.

export type Status = "offen" | "in_bearbeitung" | "wartet_auf_kunde" | "geloest" | "geschlossen";

export type Prioritaet = "niedrig" | "mittel" | "hoch" | "kritisch";

export interface Uebersetzung {
  status: Record<Status, string>;
  prioritaet: Record<Prioritaet, string>;
  login: {
    ladenStatusDatenbank: string;
    ladenStatusAuth: string;
    ladenStatusWhatsapp: string;
    zustandOnline: string;
    zustandVorbereitet: string;
    passwortFestlegen: string;
    anmelden: string;
    letzterSchritt: string;
    schoenDassDuDaBist: string;
    email: string;
    passwort: string;
    neuesPasswort: string;
    passwortSpeichernWeiter: string;
    fehlerLogin: string;
    fehlerMindestZeichen: string;
    fehlerPasswortSetzen: string;
    passwortVergessenLink: string;
    passwortVergessenTitel: string;
    passwortVergessenText: string;
    linkGesendetText: string;
    fehlerEmailErforderlich: string;
    sendet: string;
    linkSenden: string;
    zurueckZumLogin: string;
  };
  startseite: {
    lizenzAbrechnung: string;
    lizenzAbrechnungSub: string;
    gutenMorgen: string;
    gutenTag: string;
    gutenAbend: string;
    allesAufEinenBlick: string;
    hilfeFrage: string;
    offeneTickets: string;
    mirZugewiesen: string;
    wartetAufAntwort: string;
    slaVerletzt: string;
    neueAnfrageStellen: string;
    neueAnfrageSub: string;
    meineAnfragen: string;
    meineAnfragenSub: string;
    warenAnfragen: string;
    wartetAufMich: string;
    schnellzugriff: string;
    neuesTicketIntern: string;
    neuesTicketInternSub: string;
    alleTickets: string;
    alleTicketsSub: string;
    dashboard: string;
    dashboardSubAlleFirmen: string;
    dashboardSubKpi: string;
    abrechnung: string;
    abrechnungSub: string;
    team: string;
    teamSub: string;
    kunden: string;
    kundenSub: string;
    firmenprofil: string;
    firmenprofilSub: string;
    werkzeuge: string;
    werkzeugeSub: string;
    integrationen: string;
    integrationenSub: string;
    ueberUns: string;
    ueberUnsSub: string;
    ticketWartetEinzahl: string;
    ticketsWartenMehrzahl: string;
    aufAntwortVomKunden: string;
    zurTicketuebersicht: string;
    schnellNutzerAnlegen: string;
    firmaWaehlen: string;
    vornamePflicht: string;
    nachname: string;
    emailPflicht: string;
    rolleKunde: string;
    rolleTechniker: string;
    rolleAdmin: string;
    wirdAngelegt: string;
    nutzerAnlegen: string;
    fehlerPflichtfelder: string;
    fehlerUnbekannt: string;
    erfolgAngelegtVor: string;
    erfolgAngelegtNach: string;
  };
  neuesTicket: {
    titelUeberschrift: string;
    vorlageVerwenden: string;
    vorlageAuswaehlen: string;
    vorlageHinweis: string;
    titelLabel: string;
    titelPlatzhalter: string;
    beschreibungLabel: string;
    beschreibungPlatzhalter: string;
    prioritaetLabel: string;
    prioritaetNiedrig: string;
    prioritaetMittel: string;
    prioritaetHoch: string;
    prioritaetKritisch: string;
    anhaengeLabel: string;
    anhaengeAuswaehlen: string;
    fehlerTitel: string;
    fehlerAllgemein: string;
    wirdGesendet: string;
    absenden: string;
  };
  meinTicketDetail: {
    bearbeitetVon: string;
    antwortPlatzhalter: string;
    senden: string;
    wirdGesendet: string;
    ticketSchliessen: string;
    anhangFallback: string;
    anhangFehler: string;
    statusWartetAufDich: string;
  };
  csat: {
    frage: string;
    ja: string;
    nein: string;
    bereitsBewertetJa: string;
    bereitsBewertetNein: string;
    danke: string;
    kommentarFrage: string;
    kommentarPlatzhalter: string;
    kommentarSenden: string;
    kommentarGesendet: string;
  };
  csatListe: {
    titel: string;
    schliessen: string;
    alle: string;
    nurNegativ: string;
    nurPositiv: string;
    keine: string;
    lade: string;
    ticket: string;
    kunde: string;
    bearbeiter: string;
    nichtZugewiesen: string;
    keinKommentar: string;
    hinweis: string;
    kachelHinweis: string;
    positivLabel: string;
    negativLabel: string;
    ticketOeffnen: string;
  };
  meinProfil: {
    titel: string;
    mitleserTitel: string;
    mitleserKeineFirma: string;
    mitleserKeineKollegen: string;
    mitleserLaedt: string;
    mitleserBeschreibung: string;
    mitleserKeiner: string;
    mitleserGespeichert: string;
    mitleserFehler: string;
    bildAendern: string;
    verfuegbarkeit: string;
    verfuegbar: string;
    abwesend: string;
    urlaub: string;
    passwortAendern: string;
    neuesPasswort: string;
    passwortWiederholen: string;
    fehlerMindestZeichen: string;
    fehlerPasswoerterUngleich: string;
    fehlerPasswortAendern: string;
    erfolgPasswortGeaendert: string;
    aendert: string;
    offeneTicketsUebergeben: string;
    uebergabeBeschreibung: string;
    kollegeWaehlen: string;
    unbenannt: string;
    uebergeben: string;
    meineKontaktdaten: string;
    vornameLabel: string;
    nachnameLabel: string;
    telefonLabel: string;
    strassePlatzhalter: string;
    nrPlatzhalter: string;
    plzPlatzhalter: string;
    ortPlatzhalter: string;
    speichert: string;
    speichern: string;
    fehlerVornameErforderlich: string;
    fehlerSpeichern: string;
    erfolgProfilGespeichert: string;
    erfolgBildAktualisiert: string;
    fehlerHochladen: string;
    fehlerUebergabeFehlgeschlagen: string;
    ticketUebertragen: string;
    meineNutzung: string;
    nutzungLeer: string;
    minutenKuerzel: string;
  };
  dashboard: {
    titel: string;
    tage: string;
    laedt: string;
    ticketsGesamt: string;
    offenAktiv: string;
    kundenzufriedenheit: string;
    bewertungen: string;
    nochKeineBewertungen: string;
    slaEinhaltung: string;
    ticketsMitSla: string;
    keineSlaKonfiguriert: string;
    statusVerteilung: string;
    ticketVolumen: string;
    neu: string;
    reaktionszeitTrend: string;
    teamAuslastung: string;
    techniker: string;
    geloestZeitraum: string;
    oReaktion: string;
    unbenannt: string;
    csatTitel: string;
    positiv: string;
    negativ: string;
    zufriedenheit: string;
  };
  ticketUebersicht: {
    alleKunden: string;
    unbenannt: string;
    kundeSuchen: string;
    keineTreffer: string;
    tickets: string;
    eintragEinzahl: string;
    eintragMehrzahl: string;
    neuesTicketAnlegen: string;
    suchePlatzhalter: string;
    nurMeine: string;
    slaVerletzt: string;
    offene: string;
    alleStatus: string;
    alsStandardTitle: string;
    standardMarkiert: string;
    alsStandard: string;
    allePrioritaeten: string;
    waehleFirmaHinweis: string;
    keineTrefferTitel: string;
    keineOffenenTickets: string;
    keinTicketEnthaelt: string;
    keinTicketMitTag: string;
    allesErledigt: string;
    spalteNr: string;
    spalteBetreffKunde: string;
    spalteStatus: string;
    spalteZeit: string;
    neueNachrichtVomKunden: string;
    unbekannterKunde: string;
  };
  ticketDetail: {
    laedt: string;
    betrachterBannerSuffix: string;
    unbekannterKunde: string;
    telefonKopierenTitle: string;
    emailKopierenTitle: string;
    nichtZugewiesen: string;
    unbenannt: string;
    urlaub: string;
    abwesend: string;
    keinDongleZugeordnet: string;
    dongleTitle: string;
    reaktionLabel: string;
    ueberfaellig: string;
    loesungLabel: string;
    mailGesendetPrefix: string;
    mailGeoeffnetPrefix: string;
    mailNochNichtGeoeffnet: string;
    tagButton: string;
    betrachterSchautEinzahl: string;
    betrachterSchautMehrzahl: string;
    betrachterWarnungSuffix: string;
    verlauf: string;
    technikerFallback: string;
    statusGeaendertPrefix: string;
    kundeWhatsapp: string;
    kunde: string;
    anhangFallback: string;
    makroEinfuegen: string;
    aufnahmeLaeuft: string;
    diktieren: string;
    spracheingabeNichtMoeglich: string;
    notizPlatzhalter: string;
    fuerKundenSichtbar: string;
    wirdGesendet: string;
    senden: string;
    todoListeKunde: string;
    hardwareKunde: string;
    anhangFehler: string;
    minutenErfasstSuffix: string;
    manuellSuffix: string;
    loeschen: string;
    loeschenTitle: string;
    loeschenBestaetigen: string;
    loeschenFehlgeschlagen: string;
  };
  abrechnung: {
    titel: string;
    drucken: string;
    laedt: string;
    keineDaten: string;
    monatsuebersicht: string;
    spalteKunde: string;
    spalteMin: string;
    spalteNetto: string;
    spalteMwst: string;
    spalteBrutto: string;
    gesamt: string;
    alsCsvExportieren: string;
    unbenannt: string;
    csvHeader: string;
  };
  rechnungDetail: {
    laedt: string;
    zurueckZurAbrechnung: string;
    druckenSpeichern: string;
    titel: string;
    kunde: string;
    unbenannt: string;
    ustIdLabel: string;
    wartungsvertragHinweisVor: string;
    wartungsvertragHinweisMin: string;
    keineZeit: string;
    spalteDatum: string;
    spalteBeschreibung: string;
    spalteMin: string;
    spaltePreisMin: string;
    spalteBetrag: string;
    entfernenTitle: string;
    gesamtzeitOhneAbzug: string;
    freiminutenTemplate: string;
    berechneteZeit: string;
    netto: string;
    mwstTemplate: string;
    gesamtBrutto: string;
    steuerfreiHinweis: string;
    rechnungsdatumHinweis: string;
    positionHinzufuegenTitel: string;
    positionHinzufuegenBeschreibung: string;
    produktAuswaehlen: string;
    bezeichnungPlatzhalter: string;
    mengeLabel: string;
    einzelpreisLabel: string;
    positionButton: string;
    gesamtLabel: string;
    rabattTitel: string;
    rabattBeschreibung: string;
    beschreibungRabattPlatzhalter: string;
    hinzufuegenButton: string;
    fehlerUngueltigerBetrag: string;
    fehlerHinzufuegen: string;
    fehlerBezeichnungErforderlich: string;
    fehlerUngueltigerEinzelpreis: string;
    fehlerPositionFehlgeschlagen: string;
  };
  plattformAbrechnung: {
    titel: string;
    tabRechnungen: string;
    tabTarife: string;
    tabAbsender: string;
    tabLogin: string;
    absenderHinweis: string;
    feldFirmenname: string;
    feldAdresse: string;
    feldEmail: string;
    feldTelefon: string;
    feldUstId: string;
    feldSteuernummer: string;
    feldIban: string;
    rechnungsangaben: string;
    zahlungszielLabel: string;
    rechtlicherHinweisLabel: string;
    freitextLabel: string;
    freitextPlatzhalter: string;
    gespeichertHaken: string;
    speichern: string;
    loginHinweis: string;
    titelLabel: string;
    spruchLabel: string;
    laedt: string;
    nochKeineFirmen: string;
    spalteFirma: string;
    spalteTarif: string;
    spalteMa: string;
    spalteBetrag: string;
    spalteAktion: string;
    keinTarif: string;
    versendet: string;
    entwurfAnsehen: string;
    rechnungErstellen: string;
    keinTarifZugewiesen: string;
  };
  verwaltung: {
    briefkopfTitel: string;
    briefkopfHinweis: string;
    bkFirmierung: string;
    bkInhaber: string;
    bkRegister: string;
    bkUstId: string;
    bkSteuernummer: string;
    bkBank: string;
    bkZahlungshinweis: string;
    bkFusstext: string;
    titel: string;
    tabFirma: string;
    tabTeam: string;
    tabKunden: string;
    tabDongles: string;
    tabWerkzeuge: string;
    tabIntegrationen: string;
    bitteFirmaWaehlen: string;
    firmenprofil: string;
    logoAendern: string;
    logoHinweis: string;
    logoBreiteLabel: string;
    pxHinweis: string;
    slaReaktionszeitLabel: string;
    slaPlatzhalter: string;
    stunden: string;
    slaHinweis: string;
    firmennamePlatzhalter: string;
    adresseLabel: string;
    adressePlatzhalter: string;
    telefonLabel: string;
    telefonPlatzhalter: string;
    emailLabel: string;
    emailPlatzhalter: string;
    websiteLabel: string;
    oeffnungszeitenLabel: string;
    oeffnungszeitenPlatzhalter: string;
    standardpreisLabel: string;
    individualisierung: string;
    mottoLabel: string;
    mottoPlatzhalter: string;
    akzentfarbeLabel: string;
    akzentfarbeHinweis: string;
    heroBildLabel: string;
    heroBildAendern: string;
    heroBildHochladen: string;
    heroBildHinweis: string;
    registrierungslinkLabel: string;
    kopiert: string;
    kopieren: string;
    registrierungslinkHinweis: string;
    datenschutzLabel: string;
    datenschutzHinweis: string;
    datenschutzUrlPlatzhalter: string;
    datenschutzTextPlatzhalter: string;
    speichert: string;
    speichern: string;
    fehlerUngueltigerPreis: string;
    fehlerSlugVergeben: string;
    fehlerSpeichern: string;
    erfolgGespeichert: string;
    erfolgLogoAktualisiert: string;
    fehlerLogoUpload: string;
    erfolgBildAktualisiert: string;
    fehlerBildUpload: string;
    team: string;
    abbrechen: string;
    bestehendenNutzerZuweisen: string;
    mitarbeiterAnlegenPlus: string;
    zuweisenHinweis: string;
    emailBestehenderAccount: string;
    techniker: string;
    orgAdmin: string;
    wirdZugewiesen: string;
    zuweisen: string;
    emailEinladungPlatzhalter: string;
    vornamePlatzhalter: string;
    nachnamePlatzhalter: string;
    kundeFirmennamePlatzhalter: string;
    telefonOptionalPlatzhalter: string;
    passwortOptionalPlatzhalter: string;
    generieren: string;
    passwortHinweis: string;
    wirdAngelegt: string;
    mitarbeiterMitPasswort: string;
    mitarbeiterLinkErzeugen: string;
    abgebrochenNiemand: string;
    istJetztTeilDieserFirma: string;
    kunden: string;
    kundeAnlegenPlus: string;
    telefonWhatsappOptional: string;
    strasseOptional: string;
    nrLabel: string;
    plzLabel: string;
    ortLabel: string;
    mwstPlatzhalter: string;
    ustIdOptional: string;
    notizenOptional: string;
    kundeMitPasswort: string;
    kundeLinkErzeugen: string;
    fehlerAnlegenFehlgeschlagen: string;
    fehlerZuweisenFehlgeschlagen: string;
    trotzdemZuweisen: string;
  };
  mitarbeiterListe: {
    liestAllesMit: string;
    liestAllesMitHinweis: string;
    mitleserBadge: string;
    superAdmin: string;
    orgAdmin: string;
    techniker: string;
    kunde: string;
    fehlerLaden: string;
    fehlerAktion: string;
    fehlerSpeichern: string;
    fehlerEmailUngueltig: string;
    fehlerEmailAendern: string;
    erfolgEmailGeaendert: string;
    fehlerAvatarUpload: string;
    fehlerLinkFehlgeschlagen: string;
    fehlerNeuerLink: string;
    keineDeaktivierten: string;
    nochKeineTeamMitglieder: string;
    zurueckZumAktivenTeam: string;
    deaktivierteAnzeigen: string;
    online: string;
    unbenannt: string;
    urlaub: string;
    abwesend: string;
    profilbildAendern: string;
    vorname: string;
    nachname: string;
    telefon: string;
    rolle: string;
    verfuegbarkeitLabel: string;
    verfuegbar: string;
    speichern: string;
    emailAendernTitel: string;
    aktuellLabel: string;
    neueEmailPlatzhalter: string;
    aendern: string;
    neuenZugangslinkErzeugen: string;
    wiederAktivieren: string;
    ausFirmaEntfernen: string;
    ausFirmaEntfernenTitle: string;
  };
  kundenZeit: {
    titel: string;
    vormonat: string;
    summe: string;
    freiminuten: string;
    spalteMonat: string;
    spalteGesamt: string;
    spalteFrei: string;
    spalteBerechnet: string;
    spalteOhne: string;
    keineZeit: string;
    laedt: string;
    fehler: string;
  };
  kundenListe: {
    fehlerLaden: string;
    unbenannt: string;
    fehlerAktion: string;
    fehlerEmailVergeben: string;
    fehlerEmailHinzufuegen: string;
    fehlerZusammenfuehren: string;
    erfolgZusammengefuehrt: string;
    fehlerUngueltigerPreis: string;
    fehlerPreisHinzufuegen: string;
    fehlerSpeichern: string;
    fehlerAvatarUpload: string;
    fehlerDokumentUpload: string;
    fehlerDokumentOeffnen: string;
    fehlerLinkFehlgeschlagen: string;
    fehlerNeuerLink: string;
    suchePlatzhalter: string;
    zurueckAktive: string;
    archiv: string;
    nachHardwareFiltern: string;
    wertWaehlen: string;
    zuruecksetzen: string;
    keineDeaktiviertenKunden: string;
    nochKeineKunden: string;
    keineTreffer: string;
    online: string;
    profilbildAendern: string;
    vorname: string;
    nachname: string;
    firmenname: string;
    emailLoginLabel: string;
    neueEmailPlatzhalter: string;
    emailAendern: string;
    fehlerEmailUngueltig: string;
    fehlerEmailAendern: string;
    erfolgEmailGeaendert: string;
    weitereEmailsLabel: string;
    weitereEmailsHinweis: string;
    entfernen: string;
    weitereEmailPlatzhalter: string;
    zusatzEmailHinweis: string;
    telefonWhatsapp: string;
    telefonPlatzhalter: string;
    strassePlatzhalter: string;
    nrPlatzhalter: string;
    plzPlatzhalter: string;
    ortPlatzhalter: string;
    mwstPlatzhalter: string;
    mwstHinweis: string;
    ustIdLabel: string;
    ustIdPlatzhalter: string;
    ustIdHinweis: string;
    wartungsvertragLabel: string;
    wartungsvertragHinweis: string;
    subresellerLabel: string;
    subresellerHinweis: string;
    keinSubreseller: string;
    tabStammdaten: string;
    tabVertragPreise: string;
    tabDongles: string;
    tabHardware: string;
    tabDokumenteTodos: string;
    tabKonto: string;
    gruppeName: string;
    gruppeKontakt: string;
    gruppeAdresse: string;
    gruppeSteuer: string;
    gruppeBetreuung: string;
    gruppeZugang: string;
    gruppeStatus: string;
    zurueckZurListe: string;
    waehleKundeTitel: string;
    waehleKundeHinweis: string;
    erfolgGespeichert: string;
    badgeDonglesTitel: string;
    badgeRenewalTitel: string;
    badgeRenewalOffen: string;
    direkteKunden: string;
    kundenAnzahlTemplate: string;
    portalZuletzt: string;
    besucheTemplate: string;
    notizenLabel: string;
    notizenPlatzhalter: string;
    individuellerPreisLabel: string;
    keinPreisGesetzt: string;
    abPrefix: string;
    aktuell: string;
    geplant: string;
    preisPlatzhalter: string;
    preisHinweis: string;
    speichern: string;
    dokumenteLabel: string;
    loeschen: string;
    dokumentHochladen: string;
    todoListe: string;
    hardware: string;
    donglesLizenzen: string;
    lizenzvertraegeLabel: string;
    laufzeit: string;
    bisPrefix: string;
    tageSuffix: string;
    abgelaufen: string;
    kontenZusammenfuehrenLabel: string;
    mitAnderemKontoZusammenfuehren: string;
    zusammenfuehrenBeschreibungVor: string;
    zusammenfuehrenBeschreibungNach: string;
    diesemKunden: string;
    wirdZusammengefuehrt: string;
    zusammenfuehren: string;
    abbrechen: string;
    bitteAnderesKontoWaehlen: string;
    neuenZugangslinkErzeugen: string;
    kontoZusammengefuehrtInVor: string;
    kontoZusammengefuehrtInNach: string;
    einAnderesKonto: string;
    wiederAktivieren: string;
    kundeDeaktivieren: string;
    wenigerAnzeigen: string;
    alleAnzeigenTemplate: string;
  };
  tagVerwaltung: {
    titel: string;
    nameErforderlich: string;
    tagExistiertBereits: string;
    fehler: string;
    tagLoeschenConfirm: string;
    nochKeineTags: string;
    neuerTagPlatzhalter: string;
  };
  slaVerwaltung: {
    titel: string;
    slaAktivLabel: string;
    ersteReaktion: string;
    loesung: string;
    autoSchliessenLabel: string;
    autoSchliessenPlatzhalter: string;
    tage: string;
    autoSchliessenHinweis: string;
    fehlerSpeichern: string;
    gespeichert: string;
    speichert: string;
    speichern: string;
  };
  hardwareKategorienVerwaltung: {
    titel: string;
    beschreibung: string;
    nameErforderlich: string;
    kategorieExistiertBereits: string;
    fehler: string;
    loeschenConfirmTemplate: string;
    nochKeineKategorien: string;
    neueKategoriePlatzhalter: string;
  };
  dokumentKategorienVerwaltung: {
    titel: string;
    beschreibung: string;
    nameErforderlich: string;
    kategorieExistiertBereits: string;
    fehler: string;
    loeschenConfirmTemplate: string;
    nochKeineKategorien: string;
    neueKategoriePlatzhalter: string;
    umbenennen: string;
    speichern: string;
    abbrechen: string;
  };
  kundenDokumente: {
    ohneKategorie: string;
    dokumentHochladen: string;
    wirdHochgeladen: string;
    loeschen: string;
    fehlerUpload: string;
    fehlerOeffnen: string;
  };
  makroVerwaltung: {
    titelUndInhaltErforderlich: string;
    fehlerSpeichern: string;
    makroLoeschenConfirm: string;
    titel: string;
    neuesMakro: string;
    titelPlatzhalter: string;
    inhaltPlatzhalter: string;
    speichern: string;
    abbrechen: string;
    nochKeineMakros: string;
    loeschen: string;
  };
  vorlagenVerwaltung: {
    titelUndBeschreibungErforderlich: string;
    fehlerSpeichern: string;
    vorlageLoeschenConfirm: string;
    titel: string;
    neueVorlage: string;
    beschreibung: string;
    titelPlatzhalter: string;
    beschreibungPlatzhalter: string;
    speichern: string;
    abbrechen: string;
    nochKeineVorlagen: string;
    loeschen: string;
  };
  faqVerwaltung: {
    frageUndAntwortPflicht: string;
    loeschenConfirm: string;
    titel: string;
    neuerEintrag: string;
    oeffentlicherLink: string;
    kopiert: string;
    kopieren: string;
    vorschau: string;
    slugHinweisVor: string;
    firmaRegistrierungslink: string;
    slugHinweisNach: string;
    sichtbarkeitHinweis: string;
    fragePlatzhalter: string;
    antwortPlatzhalter: string;
    kategoriePlatzhalter: string;
    oeffentlich: string;
    speichern: string;
    abbrechen: string;
    nochKeineEintraege: string;
    intern: string;
    loeschen: string;
    kategorieLabel: string;
  };
  reportingExport: {
    titel: string;
    beschreibung: string;
    von: string;
    bis: string;
    ticketsLabel: string;
    ticketsSub: string;
    zeitLabel: string;
    zeitSub: string;
    csatLabel: string;
    csatSub: string;
    lizenzLabel: string;
    lizenzSub: string;
    lizenzPdfTitelTemplate: string;
    csvTicketsKopf: string[];
    csvZeitKopf: string[];
    csvCsatKopf: string[];
    csvLizenzKopf: string[];
    positiv: string;
    negativ: string;
    positivMitEmoji: string;
    negativMitEmoji: string;
    keinDongle: string;
  };
  tarifVerwaltung: {
    laedt: string;
    beschreibung: string;
    neuerTarif: string;
    namePflicht: string;
    anlegenFehlgeschlagen: string;
    tarifNamePlatzhalter: string;
    anlegen: string;
    nochKeineTarife: string;
    aktiv: string;
    loeschen: string;
    loeschenConfirm: string;
    loeschenFehlgeschlagen: string;
    grundgebuehr: string;
    inklusiveMitarbeiter: string;
    mwst: string;
    staffelnLabel: string;
    staffelHinzufuegen: string;
    keineStaffeln: string;
    von: string;
    bis: string;
    proMa: string;
  };
  plattformRechnungDetail: {
    laedt: string;
    nichtGefunden: string;
    zurueck: string;
    sende: string;
    perEmailVersenden: string;
    versendetAm: string;
    drucken: string;
    keineEmailHinterlegt: string;
    smtpNichtKonfiguriert: string;
    versandFehlgeschlagen: string;
    versandFehlgeschlagenNetzwerk: string;
    ustIdLabel: string;
    steuernummerLabel: string;
    rechnungTitel: string;
    leistungszeitraum: string;
    rechnungsdatum: string;
    faelligAm: string;
    tageSuffix: string;
    firma: string;
    tarifTemplate: string;
    positionSpalte: string;
    betragSpalte: string;
    netto: string;
    mwstTemplate: string;
    gesamtBrutto: string;
    ueberweisungVor: string;
    faelligkeitsdatum: string;
    ueberweisungNach: string;
  };
  integrationenVerwaltung: {
    kopieren: string;
    verbergen: string;
    anzeigen: string;
    titel: string;
    emailTitel: string;
    emailBeschreibung: string;
    versandLabel: string;
    versandEigenesPostfach: string;
    versandGemeinsam: string;
    empfangLabel: string;
    empfangAktiv: string;
    empfangNichtKonfiguriert: string;
    emailHinweis: string;
    smtpHost: string;
    smtpHostPlatzhalter: string;
    smtpPort: string;
    smtpPortHinweis: string;
    imapHost: string;
    imapHostPlatzhalter: string;
    imapPort: string;
    imapPortHinweis: string;
    benutzername: string;
    benutzernamePlatzhalter: string;
    benutzernameHinweis: string;
    absenderadresse: string;
    passwort: string;
    passwortPlatzhalter: string;
    passwortHinweis: string;
    supportEmailLabel: string;
    supportEmailKlammer: string;
    supportEmailPlatzhalter: string;
    supportEmailHinweis: string;
    fehlerSpeichern: string;
    gespeichert: string;
    speichert: string;
    emailZugangsdatenSpeichern: string;
    whatsappTitel: string;
    whatsappBeschreibung: string;
    aktiv: string;
    nichtKonfiguriert: string;
    phoneNumberId: string;
    phoneNumberIdHinweis: string;
    accessToken: string;
    appSecret: string;
    appSecretKlammer: string;
    appSecretPlatzhalter: string;
    appSecretHinweis: string;
    webhookVerifyToken: string;
    webhookTokenPlatzhalter: string;
    generieren: string;
    webhookUrlLabel: string;
    webhookUrlHinweis: string;
    bitteZuerstEintragen: string;
    tokenAbgelaufen: string;
    testFehlgeschlagen: string;
    verbundenTemplate: string;
    qualitaetTemplate: string;
    prueft: string;
    verbindungTesten: string;
    integrationenSpeichern: string;
    sperrlisteLabel: string;
    sperrlisteHinweis: string;
    sperrDomainPlatzhalter: string;
    sperrDomainVorhanden: string;
    entfernenDomain: string;
  };
  emailTexteVerwaltung: {
    betreffTextLeer: string;
    fehlerSpeichern: string;
    gespeichert: string;
    zurueckgesetzt: string;
    angepasst: string;
    platzhalterLabel: string;
    betreffLabel: string;
    textLabel: string;
    speichern: string;
    aufStandardZuruecksetzen: string;
    emailsAnKunden: string;
    emailsAnMitarbeiter: string;
    labelKundeStatusGeaendert: string;
    beschreibungKundeStatusGeaendert: string;
    labelKundeTicketGeschlossen: string;
    beschreibungKundeTicketGeschlossen: string;
    labelKundeNeueAntwort: string;
    beschreibungKundeNeueAntwort: string;
    labelMitarbeiterZugewiesen: string;
    beschreibungMitarbeiterZugewiesen: string;
    labelMitarbeiterStatusGeaendert: string;
    beschreibungMitarbeiterStatusGeaendert: string;
    labelMitarbeiterNeueKundenantwort: string;
    beschreibungMitarbeiterNeueKundenantwort: string;
    emailsSonstige: string;
    labelLizenzUpdateEinladung: string;
    beschreibungLizenzUpdateEinladung: string;
    labelLizenzUpdateEinladungMitMax: string;
    beschreibungLizenzUpdateEinladungMitMax: string;
  };
  dongleLizenzVerwaltung: {
    uebersichtTitel: string;
    trefferTemplate: string;
    mehrFilter: string;
    renewalFilterAlle: string;
    renewalFilterOffen: string;
    renewalFilterBezahlt: string;
    zuordnungFilterAlle: string;
    zuordnungOhneKunde: string;
    zuordnungOhneDongle: string;
    zuordnungOhneVertrag: string;
    zuordnungAbweichend: string;
    spalteDongle: string;
    spalteKunde: string;
    spaltePaket: string;
    spalteEnde: string;
    spalteStatus: string;
    spalteRenewal: string;
    renewalKurzOffen: string;
    renewalKurzBezahlt: string;
    ohneDongle: string;
    ohneVertrag: string;
    kundeAbweichendText: string;
    beideAufTemplate: string;
    kundeBeideConfirmTemplate: string;
    kundeBeideAufhebenConfirmTemplate: string;
    paketFilterAlle: string;
    moduleFilter: string;
    moduleFilterHinweis: string;
    filterZuruecksetzen: string;
    brokenAnzeigenTemplate: string;
    autoRenewalBadge: string;
    autoRenewalBadgeTitel: string;
    keinAutoRenewal: string;
    keinAutoRenewalTitel: string;
    importAutoRenewalListe: string;
    exportExcel: string;
    exportExcelTitel: string;
    exportFehler: string;
    exportBlattDongles: string;
    exportBlattVertraege: string;
    exportDateiDongles: string;
    exportDateiVertraege: string;
    exportSpalteDongle: string;
    exportSpalteSoftware: string;
    exportSpalteGruppe: string;
    exportSpalteLizenznummern: string;
    exportSpalteLizenznummer: string;
    exportSpalteProdukt: string;
    exportSpalteVertragsende: string;
    exportSpalteStatus: string;
    exportSpalteDongleStatus: string;
    exportDongleFehlt: string;
    exportDongleOhneKunde: string;
    exportBlattAlleDongles: string;
    exportDateiAlleDongles: string;
    exportSpaltePaket: string;
    exportSpalteKunde: string;
    exportSpalteFirma: string;
    exportSpalteModule: string;
    exportSpalteRenewalBezahlt: string;
    exportSpalteAutoRenewal: string;
    exportSpalteBuild: string;
    exportJa: string;
    exportNein: string;
    nichtZugeordneteLizenzenTemplate: string;
    seriennummerFilterPlatzhalter: string;
    keineTrefferFilter: string;
    kundeWaehlen: string;
    unbenannt: string;
    zuweisen: string;
    wenigerAnzeigen: string;
    alleAnzeigenTemplate: string;
    nichtZugeordneteVertraegeTemplate: string;
    bisPrefix: string;
    keineTreffer: string;
    nichtZugeordnet: string;
    softwareFilterAlle: string;
    kennzahlDongles: string;
    kennzahlNichtZugeordnet: string;
    kennzahlNichtZugeordnetHinweisTemplate: string;
    kennzahlImport: string;
    kennzahlImportHinweisTemplate: string;
    importNie: string;
    importGeschaetzt: string;
    importStandTitel: string;
    importDongleListe: string;
    importLizenzListe: string;
    importZuletzt: string;
    importNochNie: string;
    importStatusAktuell: string;
    importStatusAelter: string;
    importStatusVeraltet: string;
    importStatusNie: string;
    importHandlung: string;
    kennzahlLaeuftAb: string;
    kennzahlLaeuftAbHinweis: string;
    kennzahlRenewalOffen: string;
    kennzahlRenewalOffenHinweis: string;
    filterAufheben: string;
    kachelFilterLabel: string;
    ablaufAbgelaufen: string;
    ablaufInTagenTemplate: string;
    untertabUebersicht: string;
    untertabMitteilungen: string;
    untertabZuordnung: string;
    mitteilungSoftwareWaehlen: string;
    mitteilungHinweis: string;
    mitteilungKeineEmpfaenger: string;
    softwareAendernTitle: string;
    zuordnungAufheben: string;
    zuordnungAufhebenConfirmTemplate: string;
    zuordnungAendernConfirmTemplate: string;
    fehlerDongleZuordnen: string;
    sucheSeriennummerProduktKunde: string;
    buildLabel: string;
    buildFilterAlle: string;
    statusFilterAlle: string;
    buildFilterLabelTemplate: string;
    updateEinladenButtonTemplate: string;
    updateEinladenLaedt: string;
    updateEinladenConfirmTemplate: string;
    updateEinladenErgebnisTemplate: string;
  };
  dongleVerwaltung: {
    wartungAktiv: string;
    wartungInaktiv: string;
    wartungNichtGewuenscht: string;
    seriennummerKopieren: string;
    fehlerLaden: string;
    seriennummerVergeben: string;
    fehlerAnlegen: string;
    loeschenConfirmTemplate: string;
    fehlerLoeschen: string;
    modulExistiertBereits: string;
    fehlerModulAnlegen: string;
    nochKeineDongles: string;
    filterPlatzhalterTemplate: string;
    keineTrefferFilter: string;
    bisPrefix: string;
    buildLabel: string;
    importHinweis: string;
    wartungsvertragLabel: string;
    freiminutenLabel: string;
    lizenzvertragLabel: string;
    verknuepfungLoesen: string;
    renewalBezahlt: string;
    renewalOffen: string;
    renewalBezahltHinweis: string;
    historieAnzeigen: string;
    historieAusblenden: string;
    historieLaedt: string;
    historieLeer: string;
    laufzeit: string;
    tageSuffix: string;
    abgelaufen: string;
    lizenzvertragWaehlen: string;
    bisTemplate: string;
    verknuepfen: string;
    keineUnverknuepftenVertraege: string;
    softwareModuleLabel: string;
    reinInformativ: string;
    entfernen: string;
    neuesModulPlatzhalter: string;
    dongleLoeschen: string;
    wenigerAnzeigen: string;
    alleAnzeigenTemplate: string;
    seriennummerPlatzhalter: string;
    softwarePlatzhalter: string;
    anlegen: string;
    abbrechen: string;
    dongleHinzufuegen: string;
  };
  autoRenewal: {
    letzterImport: string;
    reportVom: string;
    nochNie: string;
    label: string;
    sub: string;
    dateiWaehlen: string;
    liest: string;
    fehlerLesen: string;
    fehlerSpalten: string;
    fehlerLeer: string;
    fehlerSpeichern: string;
    sumImReport: string;
    sumNeu: string;
    sumUnveraendert: string;
    sumFehlt: string;
    zeitraum: string;
    fehltTitel: string;
    fehltHinweis: string;
    nichtImSystemTitel: string;
    abweichungTitel: string;
    entfernenHinweis: string;
    uebernehmen: string;
    speichert: string;
    abbrechen: string;
    fertig: string;
    ergebnis: string;
    ende: string;
    start: string;
    system: string;
    report: string;
    autoRenewal: string;
    ohneKunde: string;
    renewalBezahlt: string;
    renewalOffen: string;
  };
  dongleImport: {
    feldSeriennummerDongle: string;
    feldModulname: string;
    feldLieferdatum: string;
    feldActivationKey: string;
    feldArtikelnummer: string;
    feldGruppenhinweis: string;
    feldSeriennummerLizenz: string;
    feldProduktname: string;
    feldLizenztyp: string;
    feldVertragsbeginn: string;
    feldVertragsende: string;
    feldAktiviertAm: string;
    feldStatus: string;
    feldFreierZeitraumBis: string;
    feldLizenzAttribut: string;
    feldAktuelleBuild: string;
    feldMaxErlaubteBuild: string;
    dateiLeerFehler: string;
    spalteZuordnenFehlerTemplate: string;
    importFehlgeschlagen: string;
    oeffnenButton: string;
    titel: string;
    schliessen: string;
    ergebnisDongleTemplate: string;
    ergebnisLizenzTemplate: string;
    weitereDateiImportieren: string;
    dateiAuswaehlenLabel: string;
    dateiInfoTemplate: string;
    erkanntAlsLizenz: string;
    erkanntAlsDongle: string;
    spaltenZuordnen: string;
    nichtZuordnen: string;
    prueft: string;
    vorschauBerechnen: string;
    vorschauDongleTemplate: string;
    vorschauDongleHinweis: string;
    vorschauLizenzTemplate: string;
    vorschauLizenzHinweis: string;
    uebersprungenTemplate: string;
    importiert: string;
    jetztImportieren: string;
  };
  datenschutzSeite: {
    titelTemplate: string;
    keinTextHinterlegt: string;
  };
  changelog: {
    wasIstNeu: string;
    aenderungsverlauf: string;
  };
  zugangsBestaetigen: {
    linkUngueltig: string;
    fastGeschafft: string;
    zwischenschrittHinweis: string;
    oeffne: string;
    zugangAktivieren: string;
  };
  kundenHardware: {
    fehlerHinzufuegen: string;
    keineKategorien: string;
    eigenerWertPlatzhalter: string;
  };
  kundenTodoListe: {
    fehlerHinzufuegen: string;
    offeneTodosTemplate: string;
    weitereTemplate: string;
    loeschen: string;
    neuesTodoPlatzhalter: string;
  };
  zugangsdatenBox: {
    accountAngelegtTitel: string;
    linkErzeugtTitel: string;
    linkBestaetigungHinweis: string;
    perWhatsapp: string;
    perEmail: string;
    kopiertHaken: string;
    kopieren: string;
    ausblenden: string;
    keineTelefonnummerHinweis: string;
  };
  meineTickets: {
    laedt: string;
    nochKeineAnfragen: string;
    suchePlatzhalter: string;
    keineTrefferTemplate: string;
    wartetAufDich: string;
  };
  faqSeite: {
    titel: string;
    beschreibung: string;
    suchePlatzhalter: string;
    alle: string;
    keineTrefferTemplate: string;
  };
  faqOeffentlich: {
    seiteExistiertNicht: string;
    titel: string;
    beschreibung: string;
    suchePlatzhalter: string;
    alle: string;
    keineTrefferTemplate: string;
    nochKeineEintraege: string;
    keineAntwortGefunden: string;
    anfrageStellen: string;
  };
  kundenAuswahl: {
    kundeWaehlen: string;
    kundeSuchen: string;
    unbenannt: string;
    keineTreffer: string;
    neuerKunde: string;
    neuenKundenAnlegen: string;
    vornamePflicht: string;
    nachname: string;
    emailPflicht: string;
    telefonOptional: string;
    vornameEmailPflichtFehler: string;
    anlegenFehlgeschlagen: string;
    wirdAngelegt: string;
    anlegenUndAuswaehlen: string;
    zurueck: string;
    nochKeineKunden: string;
  };
  ticketMerge: {
    zusammenfuehrenTitle: string;
    zusammenfuehrenButton: string;
    zielTicketWaehlenFehler: string;
    fehlerZusammenfuehren: string;
    titelTemplate: string;
    beschreibung: string;
    zielTicketWaehlen: string;
    fuehreZusammen: string;
    zusammenfuehren: string;
    abbrechen: string;
  };
  zusammengefuehrteTickets: {
    titel: string;
    zusammengefuehrtAmPrefix: string;
    laedt: string;
    keineNachrichten: string;
    kunde: string;
  };
  lizenzVerlaengerungen: {
    titel: string;
    fristLabel: string;
    tageVorVertragsende: string;
    erinnerungSendenAn: string;
    erinnerungEmailPlatzhalter: string;
    erinnerungHinweis: string;
    monatsberichtLabel: string;
    monatsberichtHinweis: string;
    speichert: string;
    speichern: string;
    fehlerSpeichern: string;
    gespeichert: string;
    baldFaelligTemplate: string;
    keineFaelligenLizenzen: string;
    unbenannt: string;
    bisPrefix: string;
    tageSuffix: string;
    abgelaufen: string;
  };
  kiAssistent: {
    fehlerFallback: string;
    titel: string;
    stimmungLabel: string;
    stimmungPositiv: string;
    stimmungNeutral: string;
    stimmungFrustriert: string;
    stimmungDringend: string;
    zusammenfassungTitel: string;
    zusammenfassungUebernehmen: string;
    stimmungAnalysieren: string;
    zusammenfassen: string;
    antwortVorschlagen: string;
    tagsVorschlagen: string;
    analysiere: string;
    hinweis: string;
  };
  neuesTicketIntern: {
    fehlerKundeUndTitel: string;
    fehlerAnlegen: string;
    titel: string;
    kunde: string;
    dongleLabel: string;
    optional: string;
    keinDongle: string;
    dongleHinweis: string;
    vorlageVerwenden: string;
    vorlageAuswaehlen: string;
    vorlageHinweis: string;
    titelLabel: string;
    titelPlatzhalter: string;
    beschreibungLabel: string;
    beschreibungPlatzhalter: string;
    zuweisenAn: string;
    nichtZugewiesen: string;
    unbenannt: string;
    ich: string;
    prioritaetLabel: string;
    wirdAngelegt: string;
    ticketAnlegen: string;
    abbrechen: string;
    renewalOffenWarnung: string;
  };
  dateiAuswahl: {
    dateiAnhaengen: string;
    hierherZiehen: string;
    hierLoslassen: string;
  };
  firmenInfo: {
    laedt: string;
    unserTeam: string;
    unbenannt: string;
    rolleTechniker: string;
    rolleAdmin: string;
  };
  zeiterfassung: {
    titel: string;
    laeuftSeitTemplate: string;
    gestartetTemplate: string;
    uhr: string;
    stop: string;
    start: string;
    beschreibungLaeuftPlatzhalter: string;
    manuelleEingabeAusblenden: string;
    zeitManuellEintragen: string;
    minutenPlatzhalter: string;
    beschreibungPlatzhalter: string;
  };
  buzzerSoundEinstellung: {
    titel: string;
    beschreibung: string;
    presetKlassisch: string;
    presetArcade: string;
    presetGlocke: string;
    presetHorn: string;
    presetEigene: string;
    fehlerZuGross: string;
    fehlerKeinAudio: string;
    startSound: string;
    stopSound: string;
    hochgeladen: string;
    nochKeiner: string;
    laedtKurz: string;
    hochladen: string;
    startSoundHochgeladen: string;
    stopSoundHochgeladen: string;
    fehlerUploadTemplate: string;
    formatHinweis: string;
  };
  lizenzAbrechnung: {
    pdf: string;
    pdfFehler: string;
    pdfTitel: string;
    pdfEntwurf: string;
    pdfEinleitung: (produkt: string, datum: string) => string;
    pdfDatum: string;
    pdfVertragsende: string;
    pdfEndkunde: string;
    pdfIhreUstId: string;
    pdfPos: string;
    pdfLeistung: string;
    pdfBetrag: string;
    pdfZwischensumme: string;
    pdfReverse: string;
    pdfZzglUst: string;
    pdfKeineRechnung: string;
    pdfSeite: (nr: number, von: number) => string;
    pdfUstId: string;
    pdfSteuernr: string;
    pdfDatei: string;
    pdfFehltPreis: string;
    pdfFehltAnschrift: string;
    pdfFehltAngaben: string;
    pdfTrotzdem: string;
    preisExportDatei: string;
    preisExport: string;
    spalteArt: string;
    spalteArtikelNr: string;
    spalteAufschlag: string;
    paketEinzahl: string;
    modulEinzahl: string;
    hilfe6Titel: string;
    hilfe6Text: string;
    titel: string;
    untertitel: string;
    tabRenewals: string;
    tabPreise: string;
    laedt: string;
    anleitungTitel: string;
    hilfe1Titel: string;
    hilfe1Text: string;
    hilfe2Titel: string;
    hilfe2Text: string;
    hilfe3Titel: string;
    hilfe3Text: string;
    hilfe4Titel: string;
    hilfe4Text: string;
    hilfe5Titel: string;
    hilfe5Text: string;
    hilfeHinweis: string;
    horizont30: string;
    horizont90: string;
    horizont365: string;
    statusZuErledigen: string;
    statusOffen: string;
    statusGeprueft: string;
    statusAbgerechnet: string;
    statusEntfaellt: string;
    statusAlle: string;
    ohneStatus: string;
    alleEmpfaenger: string;
    suchePlatzhalter: string;
    excel: string;
    mitEk: string;
    kpiVerkauf: string;
    kpiEinkauf: string;
    kpiMarge: string;
    keineEintraege: string;
    spalteEmpfaenger: string;
    spalteKunde: string;
    spalteLizenz: string;
    spalteDongle: string;
    spalteLizenzNr: string;
    spalteProdukt: string;
    spalteModell: string;
    spalteFaellig: string;
    spalteStand: string;
    spaltePositionen: string;
    spaltePosition: string;
    spalteEk: string;
    spalteUvp: string;
    spalteVk: string;
    spalteListe: string;
    spalteRabatt: string;
    spalteMarge: string;
    spalteArtikel: string;
    spalteMeinVk: string;
    exportBlatt: string;
    exportDatei: string;
    details: string;
    fuerKunde: (name: string) => string;
    plusModule: (n: number) => string;
    keinKunde: string;
    warnOhnePreis: string;
    warnPaket: string;
    warnDongle: string;
    paketUnbekanntText: string;
    ohneDongleText: string;
    ueberfaellig: string;
    angepasst: string;
    preisliste: (datum: string) => string;
    entfaelltStatus: (grund: string) => string;
    abgerechnetAm: (datum: string) => string;
    rabattZeile: (prozent: number) => string;
    netto: string;
    mwst: (prozent: number) => string;
    brutto: string;
    keineMwst: string;
    rabattFeld: string;
    alsGeprueft: string;
    alsAbgerechnet: string;
    nichtBerechnen: string;
    zurueckAufOffen: string;
    bestaetigeAbrechnen: (betrag: string, empfaenger: string) => string;
    bestaetigeOhnePreis: string;
    bestaetigeZurueck: string;
    fehlerSpeichern: string;
    testHinweis: (n: number) => string;
    produktlinie: string;
    gueltigAb: string;
    gueltigAbHinweis: string;
    aktuell: string;
    neueListeAb: string;
    neueListe: string;
    alleLinien: string;
    listeGibtEsSchon: string;
    bestaetigeNeueListe: (datum: string, linien: string) => string;
    aufschlag: (linie: string) => string;
    aufschlagHinweis: string;
    jaehrlich: string;
    pakete: string;
    zusatzmodule: string;
    keinePreisliste: string;
    ohnePreisTitel: string;
    ohnePreisText: string;
    preisAnlegen: string;
    rabattTitel: string;
    rabattText: string;
    empfaengerWaehlen: string;
    subreseller: string;
  };
  howTo: {
    internTitelLizenz: string;
    internTextLizenz: string;
    internTitel1: string;
    internText1: string;
    internTitel2: string;
    internText2: string;
    internTitel3: string;
    internText3: string;
    internTitel4: string;
    internText4: string;
    internTitel5: string;
    internText5: string;
    internTitel6: string;
    internText6: string;
    kundeTitel1: string;
    kundeText1: string;
    kundeTitel2: string;
    kundeText2: string;
    kundeTitel3: string;
    kundeText3: string;
    kundeTitel4: string;
    kundeText4: string;
    alsAppInstallieren: string;
    installHinweisText: string;
    wirdInstalliert: string;
    jetztInstallieren: string;
    abgebrochenHinweis: string;
    anleitungTooltip: string;
    dialogTitel: string;
    verstanden: string;
    iosVor: string;
    iosSafari: string;
    iosMid1: string;
    iosMid2: string;
    iosZumHome: string;
    iosNach: string;
    andereVor: string;
    andereAppInstallieren: string;
    andereOder: string;
    andereZumStartbildschirm: string;
    andereNach: string;
  };
  superAdminUebersicht: {
    titel: string;
    neueFirmaAnlegen: string;
    firmaNamePlatzhalter: string;
    anlegen: string;
    fehlerAnlegen: string;
    erfolgAngelegt: string;
    kopiert: string;
    kopieren: string;
    hinweisNaechsterSchritt: string;
    anleitungAdminAnlegen: string;
    keinAdminZugewiesen: string;
    unbenannt: string;
  };
  superAdminDashboard: {
    titel: string;
    firmen: string;
    ticketsGesamt: string;
    aktiveNutzer: string;
    firmenUebersicht: string;
    laedt: string;
    nutzer: string;
    letzteAktivitaet: string;
    tickets: string;
    offen: string;
    keineFirmen: string;
  };
  produktVerwaltung: {
    titel: string;
    neu: string;
    hinweisText: string;
    bezeichnungPlatzhalter: string;
    beschreibungPlatzhalter: string;
    einzelpreis: string;
    einheit: string;
    fehlerPflichtfelder: string;
    fehlerPreis: string;
    fehlerSpeichern: string;
    speichern: string;
    abbrechen: string;
    keineProdukte: string;
    inaktiv: string;
    beschreibungOptional: string;
    aktivHinweis: string;
    loeschen: string;
    loeschenBestaetigen: string;
  };
  adminPostfach: {
    titelSuperAdmin: string;
    titelOrg: string;
    betreffPlatzhalter: string;
    inhaltPlatzhalter: string;
    wirdGesendet: string;
    senden: string;
    fehlerSenden: string;
    erfolgGesendet: string;
    fehlerAntworten: string;
    keineNachrichtenSuperAdmin: string;
    keineNachrichtenOrg: string;
    neu: string;
    von: string;
    antwort: string;
    antwortPlatzhalter: string;
    antworten: string;
  };
  kundenRegistrierung: {
    fehlerPflichtfelder: string;
    fehlerDatenschutz: string;
    fehlerExistiertSchon: string;
    fehlerAllgemein: string;
    linkUngueltig: string;
    fertigSofort: string;
    fertigBestaetigung: string;
    einladungstext: string;
    beschreibungstext: string;
    faqAnsehen: string;
    neuerAccount: string;
    vorname: string;
    nachname: string;
    telefonOptional: string;
    strasseOptional: string;
    hausnummerKurz: string;
    plz: string;
    ort: string;
    email: string;
    passwortPlatzhalter: string;
    datenschutzVor: string;
    datenschutzLink: string;
    datenschutzNach: string;
    wirdAngelegt: string;
    accountErstellen: string;
  };
  apiVerwaltung: {
    berechtigungTicketsLesen: string;
    berechtigungTicketsErstellen: string;
    berechtigungTicketsAktualisieren: string;
    berechtigungKundenLesen: string;
    ereignisTicketErstellt: string;
    ereignisTicketAktualisiert: string;
    ereignisTicketGeschlossen: string;
    titel: string;
    beschreibung: string;
    apiBasisUrl: string;
    kopieren: string;
    endpointTicketsAbrufen: string;
    endpointTicketEinzeln: string;
    endpointTicketErstellen: string;
    endpointTicketAktualisieren: string;
    endpointNachrichtHinzufuegen: string;
    endpointKundenAbrufen: string;
    headerHinweis: string;
    neuerKeyHinweis: string;
    neuerKeyKopieren: string;
    neuerKeyAusblenden: string;
    apiKeysUeberschrift: string;
    zuletzt: string;
    deaktivieren: string;
    aktivieren: string;
    loeschen: string;
    neuenKeyErstellen: string;
    keyNamePlatzhalter: string;
    keyGenerieren: string;
    loeschenKeyBestaetigen: string;
    webhooksUeberschrift: string;
    pause: string;
    letzterCall: string;
    neuenWebhookHinzufuegen: string;
    webhookNamePlatzhalter: string;
    webhookHinzufuegen: string;
    loeschenWebhookBestaetigen: string;
    kopiert: string;
  };
  konfigurationsHilfe: {
    anleitung: string;
    schliessen: string;
    anzeigen: string;
  };
  avatar: {
    profilbild: string;
  };
  allgemein: {
    unbenannt: string;
  };
  wartungsvertragStufenVerwaltung: {
    titel: string;
    beschreibung: string;
    nameErforderlich: string;
    maxErreicht: string;
    fehler: string;
    loeschenConfirm: string;
    nochKeineStufen: string;
    neueStufePlatzhalter: string;
  };
  subresellerVerwaltung: {
    anschrift: string;
    anschriftFehlt: string;
    strasse: string;
    hausnummer: string;
    plz: string;
    ort: string;
    land: string;
    ustId: string;
    speichern: string;
    titel: string;
    beschreibung: string;
    nameErforderlich: string;
    emailErforderlich: string;
    fehler: string;
    loeschenConfirm: string;
    nochKeineSubreseller: string;
    neuerNamePlatzhalter: string;
    neueEmailPlatzhalter: string;
  };
  kundenExport: {
    button: string;
    buttonTitel: string;
    laedt: string;
    fehler: string;
    keineKunden: string;
    dateiAktiv: string;
    dateiArchiv: string;
    blattKunden: string;
    blattLizenzen: string;
    name: string;
    firma: string;
    vorname: string;
    nachname: string;
    emailLogin: string;
    weitereEmails: string;
    telefon: string;
    strasse: string;
    hausnummer: string;
    plz: string;
    ort: string;
    land: string;
    mwst: string;
    ustId: string;
    wartungsvertrag: string;
    minutenabrechnung: string;
    subreseller: string;
    anzahlDongles: string;
    anzahlLizenzen: string;
    naechstesVertragsende: string;
    renewalOffen: string;
    zuletztImPortal: string;
    status: string;
    statusAktiv: string;
    statusArchiviert: string;
    notizen: string;
    dongleSeriennummer: string;
    software: string;
    lizenzSeriennummer: string;
    produkt: string;
    vertragStatus: string;
    vertragsende: string;
    renewalBezahlt: string;
    build: string;
    ja: string;
    nein: string;
    exportLabel: string;
    exportSub: string;
    exportMitArchiv: string;
    exportButton: string;
    id: string;
    hinweiseBlatt: string;
    hinweise: string[];
  };
  ticketMassen: {
    ausgewaehltTemplate: string;
    statusAendern: string;
    zuweisen: string;
    zuweisungEntfernen: string;
    benachrichtigen: string;
    benachrichtigenHinweis: string;
    anwendenTemplate: string;
    auswahlAufheben: string;
    ticketAuswaehlen: string;
    alleSichtbar: string;
    bestaetigungTemplate: string;
    statusZeileTemplate: string;
    zuweisungZeileTemplate: string;
    zuweisungEntferntZeile: string;
    benachrichtigungAn: string;
    benachrichtigungAus: string;
    speichert: string;
    erfolgTemplate: string;
    fehler: string;
    ohneZuweisung: string;
  };
  kundenUebersicht: {
    kunden: string;
    kundenHinweisTemplate: string;
    meisteTickets: string;
    aktivster: string;
    aktivsterHinweisTemplate: string;
    offeneTickets: string;
    offeneHinweisTemplate: string;
    ohneTicket: string;
    ohneTicketHinweis: string;
    keineDaten: string;
    gefiltertNach: string;
    filterAufheben: string;
    meisteHinweisTemplate: string;
  };
  topKunden: {
    titel: string;
    hinweis: string;
    tabTickets: string;
    tabZeit: string;
    tabBesuche: string;
    kunde: string;
    keineDaten: string;
    laedt: string;
    besuchHinweis: string;
    ticketsEinheit: string;
    besucheEinheit: string;
    offen: string;
    letzterBesuch: string;
  };
  dongleDetail: {
    detailsTitel: string;
    kunde: string;
    keinKunde: string;
    software: string;
    wartungsvertrag: string;
    freiminuten: string;
    vertraege: string;
    keinVertrag: string;
    nichtVerknuepft: string;
    vertragKunde: string;
    module: string;
    keineModule: string;
    offeneTickets: string;
    dongle: string;
    dongleKunde: string;
    passenderDongleTemplate: string;
    keinDongle: string;
    laedt: string;
  };
  kundenImport: {
    label: string;
    sub: string;
    dateiWaehlen: string;
    liest: string;
    speichert: string;
    fehlerLesen: string;
    fehlerKeinBlatt: string;
    fehlerKeineZuordnung: string;
    fehlerLaden: string;
    sumAendern: string;
    sumUnveraendert: string;
    sumFehler: string;
    leereZellenHinweis: string;
    fehlerUebersprungen: string;
    nichtsZuTun: string;
    kunde: string;
    zeile: string;
    feld: string;
    alt: string;
    neu: string;
    leer: string;
    fehlerUnbekannterKunde: string;
    fehlerNeuerKunde: string;
    fehlerDoppelt: string;
    fehlerMwst: string;
    fehlerWartung: string;
    fehlerSubreseller: string;
    fehlerStatus: string;
    fehlerLand: string;
    fehlerSpeichern: string;
    anwenden: string;
    abbrechen: string;
    ergebnisErfolg: string;
    ergebnisFehler: string;
    fertig: string;
  };
  mitarbeiterAuswertung: {
    titel: string;
    hinweis: string;
    mitarbeiter: string;
    tickets: string;
    geloest: string;
    offen: string;
    zeit: string;
    abrechenbar: string;
    antworten: string;
    erstantwort: string;
    zufriedenheit: string;
    summe: string;
    keineDaten: string;
    unbenannt: string;
    laedt: string;
    stundenKurz: string;
    minKurz: string;
    tageKurz: string;
    spaltenHinweis: string;
    aktiveTage: string;
    zuletztAktiv: string;
    sitzungenTitelTemplate: string;
  };
  kundenAktivitaet: {
    titel: string;
    hinweis: string;
    aktiveKunden: string;
    besuche: string;
    nochNieErfasst: string;
    kunde: string;
    aktiveTage: string;
    besucheSpalte: string;
    zuletzt: string;
    inaktivTemplate: string;
    zeigen: string;
    verbergen: string;
    keineDaten: string;
    laedt: string;
    unbenannt: string;
    erfassungsHinweis: string;
  };
  werkzeugeNav: {
    gruppen: { ticketsSupport: string; kundenVertraege: string; auswertung: string };
    items: {
      vorlagen: string; makros: string; tags: string; sla: string; emailtexte: string; faq: string;
      hardware: string; dokumente: string; wartung: string; subreseller: string; lizenzerinnerung: string;
      export: string;
    };
  };
  produktNachricht: {
    oeffnenButtonTemplate: string;
    titelTemplate: string;
    schliessen: string;
    keineVorlage: string;
    betreffPlatzhalter: string;
    textPlatzhalter: string;
    platzhalterHinweis: string;
    vorlageNamePlatzhalter: string;
    vorlageSpeichern: string;
    vorlageLoeschen: string;
    vorlageLoeschenConfirm: string;
    vorlageNameErforderlich: string;
    vorlageFehler: string;
    vorlagenLadenFehler: string;
    empfaengerLabelTemplate: string;
    unbenannt: string;
    senden: string;
    sendenLaedt: string;
    pflichtFehler: string;
    keineEmpfaenger: string;
    sendenConfirmTemplate: string;
    ergebnisTemplate: string;
    alsHtml: string;
    htmlPlatzhalter: string;
    htmlHinweis: string;
    vorschau: string;
    dateiAnhaengen: string;
    anhangHinweis: string;
    anhangZuGross: string;
    sendenFehler: string;
  };
  gesendeteNachrichten: {
    titel: string;
    keine: string;
    empfaengerTemplate: string;
    gelesenTemplate: string;
    anhaengeLabel: string;
    gesendetAn: string;
    gelesenAm: string;
    nochNichtGeoeffnet: string;
    keinVersandProtokolliert: string;
    lesestatusHinweis: string;
    unbenannt: string;
    laedt: string;
  };
  ticketArt: {
    label: string;
    keine: string;
    servicesupport: string;
    softwareFehler: string;
    softwareFrage: string;
    schulung: string;
    titel: string;
    serviceSupportWarnung: string;
    nichtAbrechenbarHinweisTemplate: string;
  };
  wartungsvertrag: {
    minutenpreis: string;
    label: string;
  };
}

const de: Uebersetzung = {
  status: {
    offen: "Offen",
    in_bearbeitung: "In Bearbeitung",
    wartet_auf_kunde: "Wartet auf Kunde",
    geloest: "Gelöst",
    geschlossen: "Geschlossen",
  },
  prioritaet: {
    niedrig: "Niedrig",
    mittel: "Mittel",
    hoch: "Hoch",
    kritisch: "Kritisch",
  },
  login: {
    ladenStatusDatenbank: "Datenbank",
    ladenStatusAuth: "Authentifizierung",
    ladenStatusWhatsapp: "WhatsApp-Anbindung",
    zustandOnline: "online",
    zustandVorbereitet: "vorbereitet",
    passwortFestlegen: "Passwort festlegen",
    anmelden: "Anmelden",
    letzterSchritt: "Letzter Schritt, dann bist du drin.",
    schoenDassDuDaBist: "Schön, dass du da bist.",
    email: "E-Mail",
    passwort: "Passwort",
    neuesPasswort: "Neues Passwort",
    passwortSpeichernWeiter: "Passwort speichern & weiter",
    fehlerLogin: "E-Mail oder Passwort stimmt nicht.",
    fehlerMindestZeichen: "Mindestens 8 Zeichen.",
    fehlerPasswortSetzen: "Konnte das Passwort nicht setzen. Bitte Link erneut anfordern.",
    passwortVergessenLink: "Passwort vergessen?",
    passwortVergessenTitel: "Passwort vergessen",
    passwortVergessenText: "Wir schicken dir einen Link zum Zurücksetzen.",
    linkGesendetText: "Falls ein Konto mit dieser Adresse existiert, wurde ein Link zum Zurücksetzen verschickt.",
    fehlerEmailErforderlich: "Bitte E-Mail-Adresse eingeben.",
    sendet: "Sendet…",
    linkSenden: "Link senden",
    zurueckZumLogin: "← Zurück zum Login",
  },
  startseite: {
    lizenzAbrechnung: "Lizenzabrechnung",
    lizenzAbrechnungSub: "Fällige exocad-Renewals",
    gutenMorgen: "Guten Morgen",
    gutenTag: "Guten Tag",
    gutenAbend: "Guten Abend",
    allesAufEinenBlick: "Hier findest du alles auf einen Blick.",
    hilfeFrage: "Wie können wir dir heute helfen?",
    offeneTickets: "Offene Tickets",
    mirZugewiesen: "Mir zugewiesen",
    wartetAufAntwort: "Wartet auf Antwort",
    slaVerletzt: "SLA verletzt",
    neueAnfrageStellen: "Neue Anfrage stellen",
    neueAnfrageSub: "Beschreibe dein Anliegen – wir melden uns",
    meineAnfragen: "Meine Anfragen",
    meineAnfragenSub: "Status und Verlauf aller deiner Tickets",
    warenAnfragen: "Meine Anfragen",
    wartetAufMich: "Warten auf mich",
    schnellzugriff: "Schnellzugriff",
    neuesTicketIntern: "Neues Ticket",
    neuesTicketInternSub: "Ticket direkt anlegen",
    alleTickets: "Alle Tickets",
    alleTicketsSub: "Übersicht, Suche und Filter",
    dashboard: "Dashboard",
    dashboardSubAlleFirmen: "Alle Firmen im Überblick",
    dashboardSubKpi: "Auswertungen & KPIs",
    abrechnung: "Abrechnung",
    abrechnungSub: "Rechnungen & Zeiterfassung",
    team: "Team",
    teamSub: "Mitarbeiter & Techniker",
    kunden: "Kunden",
    kundenSub: "Kundenstamm verwalten",
    firmenprofil: "Firmenprofil",
    firmenprofilSub: "Einstellungen & Branding",
    werkzeuge: "Werkzeuge",
    werkzeugeSub: "Makros, Tags, SLA, FAQ",
    integrationen: "Integrationen",
    integrationenSub: "E-Mail, WhatsApp",
    ueberUns: "Über uns",
    ueberUnsSub: "Kontakt & Öffnungszeiten",
    ticketWartetEinzahl: "Ticket wartet",
    ticketsWartenMehrzahl: "Tickets warten",
    aufAntwortVomKunden: "auf eine Antwort vom Kunden",
    zurTicketuebersicht: "Zur Ticketübersicht →",
    schnellNutzerAnlegen: "Nutzer schnell anlegen",
    firmaWaehlen: "Firma wählen…",
    vornamePflicht: "Vorname *",
    nachname: "Nachname",
    emailPflicht: "E-Mail *",
    rolleKunde: "Kunde",
    rolleTechniker: "Techniker",
    rolleAdmin: "Admin",
    wirdAngelegt: "Wird angelegt…",
    nutzerAnlegen: "Nutzer anlegen",
    fehlerPflichtfelder: "Firma, Vorname und E-Mail sind Pflichtfelder.",
    fehlerUnbekannt: "Unbekannter Fehler",
    erfolgAngelegtVor: "wurde als",
    erfolgAngelegtNach: " angelegt.",
  },
  neuesTicket: {
    titelUeberschrift: "Neue Anfrage",
    vorlageVerwenden: "Vorlage verwenden (optional)",
    vorlageAuswaehlen: "📋 Vorlage auswählen…",
    vorlageHinweis: "Füllt das Formular vor – bleibt danach bearbeitbar.",
    titelLabel: "Titel",
    titelPlatzhalter: 'Kurz zusammengefasst, z.B. "Drucker im Büro offline"',
    beschreibungLabel: "Beschreibung",
    beschreibungPlatzhalter: "Was genau ist das Problem?",
    prioritaetLabel: "Priorität",
    prioritaetNiedrig: "Niedrig",
    prioritaetMittel: "Mittel",
    prioritaetHoch: "Hoch",
    prioritaetKritisch: "Kritisch",
    anhaengeLabel: "Anhänge (Screenshots, Dokumente)",
    anhaengeAuswaehlen: "Anhänge auswählen",
    fehlerTitel: "Bitte einen Titel angeben.",
    fehlerAllgemein: "Da ist etwas schiefgelaufen. Bitte nochmal versuchen.",
    wirdGesendet: "Wird gesendet…",
    absenden: "Anfrage absenden",
  },
  meinTicketDetail: {
    bearbeitetVon: "Bearbeitet von",
    antwortPlatzhalter: "Antworten…",
    senden: "Senden",
    wirdGesendet: "Wird gesendet…",
    ticketSchliessen: "Für mich erledigt – Ticket schließen",
    anhangFallback: "Anhang",
    anhangFehler: "Mindestens ein Anhang konnte nicht gespeichert werden. Details siehe Browser-Konsole (F12).",
    statusWartetAufDich: "Wartet auf dich",
  },
  csat: {
    frage: "War diese Hilfe nützlich?",
    ja: "Ja, danke",
    nein: "Nicht wirklich",
    bereitsBewertetJa: "Du hast dieses Ticket bewertet: 👍 Hilfreich – Danke!",
    bereitsBewertetNein: "Du hast dieses Ticket bewertet: 👎 Nicht hilfreich – Danke!",
    danke: "Danke für dein Feedback! 🙏",
    kommentarFrage: "Möchtest du uns noch etwas mitteilen? (optional)",
    kommentarPlatzhalter: "Was hat gut funktioniert, was können wir besser machen?",
    kommentarSenden: "Senden",
    kommentarGesendet: "Danke, deine Nachricht ist angekommen!",
  },
  csatListe: {
    titel: "Bewertungen im Zeitraum",
    schliessen: "Schließen",
    alle: "Alle",
    nurNegativ: "Nur 👎",
    nurPositiv: "Nur 👍",
    keine: "Keine Bewertungen in dieser Auswahl.",
    lade: "Bewertungen werden geladen…",
    ticket: "Ticket",
    kunde: "Kunde",
    bearbeiter: "Bearbeiter",
    nichtZugewiesen: "nicht zugewiesen",
    keinKommentar: "kein Text",
    hinweis: "👍 = hilfreich, 👎 = nicht hilfreich. Eine Bewertung zählt in dem Zeitraum, in dem sie abgegeben wurde; die Zufriedenheit ist der Anteil von 👍 an allen Bewertungen.",
    kachelHinweis: "Details anzeigen",
    positivLabel: "Hilfreich",
    negativLabel: "Nicht hilfreich",
    ticketOeffnen: "Ticket öffnen",
  },
  meinProfil: {
    titel: "Mein Profil",
    mitleserTitel: "E-Mails mitlesen",
    mitleserKeineFirma: "Keine Firma ausgewählt – bitte oben zuerst eine Firma wählen.",
    mitleserKeineKollegen: "Keine Kollegen in dieser Firma gefunden.",
    mitleserLaedt: "Kollegen werden geladen …",
    mitleserBeschreibung: "Mitleser für meine Tickets: Diese Person bekommt eine Kopie aller Mails zu Tickets, die mir zugewiesen sind (Zuweisung, Statusänderung, neue Kundenantwort). Wer alle Tickets der Firma mitlesen soll, wird unter Team festgelegt.",
    mitleserKeiner: "Kein Mitleser",
    mitleserGespeichert: "Gespeichert.",
    mitleserFehler: "Speichern fehlgeschlagen.",
    bildAendern: "Bild ändern",
    verfuegbarkeit: "Verfügbarkeit",
    verfuegbar: "Verfügbar",
    abwesend: "Abwesend",
    urlaub: "Urlaub",
    passwortAendern: "Passwort ändern",
    neuesPasswort: "Neues Passwort",
    passwortWiederholen: "Passwort wiederholen",
    fehlerMindestZeichen: "Mindestens 8 Zeichen.",
    fehlerPasswoerterUngleich: "Passwörter stimmen nicht überein.",
    fehlerPasswortAendern: "Passwort konnte nicht geändert werden.",
    erfolgPasswortGeaendert: "Passwort geändert.",
    aendert: "Ändert…",
    offeneTicketsUebergeben: "Offene Tickets übergeben",
    uebergabeBeschreibung: "Übergibt alle dir zugewiesenen, noch offenen Tickets an eine Kollegin/einen Kollegen – z.B. bei Urlaub oder Abwesenheit.",
    kollegeWaehlen: "Kollege wählen…",
    unbenannt: "Unbenannt",
    uebergeben: "Übergeben",
    meineKontaktdaten: "Meine Kontaktdaten",
    vornameLabel: "Vorname *",
    nachnameLabel: "Nachname",
    telefonLabel: "Telefon / WhatsApp",
    strassePlatzhalter: "Straße",
    nrPlatzhalter: "Nr.",
    plzPlatzhalter: "PLZ",
    ortPlatzhalter: "Ort",
    speichert: "Speichert…",
    speichern: "Speichern",
    fehlerVornameErforderlich: "Vorname ist erforderlich.",
    fehlerSpeichern: "Fehler beim Speichern.",
    erfolgProfilGespeichert: "Profil gespeichert.",
    erfolgBildAktualisiert: "Profilbild aktualisiert.",
    fehlerHochladen: "Hochladen fehlgeschlagen.",
    fehlerUebergabeFehlgeschlagen: "Übergabe fehlgeschlagen.",
    ticketUebertragen: "Ticket(s) übertragen.",
    meineNutzung: "Meine Nutzung",
    nutzungLeer: "Noch keine erfasste Zeit – hier siehst du, sobald Arbeit an deinen Tickets erfasst wurde, wie viele Minuten und Kosten das pro Monat ausmacht.",
    minutenKuerzel: "Min.",
  },
  dashboard: {
    titel: "Dashboard",
    tage: "Tage",
    laedt: "Lädt…",
    ticketsGesamt: "Tickets gesamt",
    offenAktiv: "Offen / aktiv",
    kundenzufriedenheit: "Kundenzufriedenheit",
    bewertungen: "Bewertungen",
    nochKeineBewertungen: "Noch keine Bewertungen",
    slaEinhaltung: "SLA-Einhaltung",
    ticketsMitSla: "Tickets mit SLA",
    keineSlaKonfiguriert: "Keine SLA konfiguriert",
    statusVerteilung: "Status-Verteilung",
    ticketVolumen: "Ticket-Volumen",
    neu: "Neu",
    reaktionszeitTrend: "Ø Reaktionszeit (Minuten)",
    teamAuslastung: "Team-Auslastung",
    techniker: "Techniker",
    geloestZeitraum: "Gelöst",
    oReaktion: "Ø Reaktion",
    unbenannt: "Unbenannt",
    csatTitel: "Kundenzufriedenheit (CSAT)",
    positiv: "Positiv",
    negativ: "Negativ",
    zufriedenheit: "Zufriedenheit",
  },
  ticketUebersicht: {
    alleKunden: "Alle Kunden",
    unbenannt: "Unbenannt",
    kundeSuchen: "Kunde suchen…",
    keineTreffer: "Keine Treffer.",
    tickets: "Tickets",
    eintragEinzahl: "Eintrag",
    eintragMehrzahl: "Einträge",
    neuesTicketAnlegen: "+ Neues Ticket anlegen",
    suchePlatzhalter: "Suche nach Titel, Kunde, Nr., Bearbeiter oder Verlauf…",
    nurMeine: "Nur meine",
    slaVerletzt: "SLA verletzt",
    offene: "Offene",
    alleStatus: "Alle Status",
    alsStandardTitle: "Diesen Status-Filter als deinen Standard speichern",
    standardMarkiert: "★ Standard",
    alsStandard: "☆ Als Standard",
    allePrioritaeten: "Alle Prioritäten",
    waehleFirmaHinweis: 'Wähle zuerst über das Zahnrad-Icon → "Alle Firmen" eine Firma aus, um deren Tickets zu sehen.',
    keineTrefferTitel: "Keine Treffer",
    keineOffenenTickets: "Keine offenen Tickets",
    keinTicketEnthaelt: "Kein Ticket enthält „{begriff}“ – weder im Titel noch im Verlauf.",
    keinTicketMitTag: "Kein Ticket ist mit dem Tag „{tag}“ versehen.",
    allesErledigt: "Alles erledigt! Neue Tickets erscheinen hier sobald Kunden eine Anfrage stellen.",
    spalteNr: "Nr.",
    spalteBetreffKunde: "Betreff & Kunde",
    spalteStatus: "Status",
    spalteZeit: "Zeit",
    neueNachrichtVomKunden: "Neue Nachricht vom Kunden",
    unbekannterKunde: "Unbekannter Kunde",
  },
  ticketDetail: {
    laedt: "Lädt…",
    betrachterBannerSuffix: "schaut sich dieses Ticket gerade auch an.",
    unbekannterKunde: "Unbekannter Kunde",
    telefonKopierenTitle: "Telefonnummer kopieren",
    emailKopierenTitle: "E-Mail-Adresse kopieren",
    nichtZugewiesen: "Nicht zugewiesen",
    unbenannt: "Unbenannt",
    urlaub: "Urlaub",
    abwesend: "abwesend",
    keinDongleZugeordnet: "Kein Dongle zugeordnet",
    dongleTitle: "Dongle / Lizenz",
    reaktionLabel: "Reaktion:",
    ueberfaellig: "ÜBERFÄLLIG",
    loesungLabel: "Lösung:",
    mailGesendetPrefix: "Mail gesendet",
    mailGeoeffnetPrefix: "gelesen",
    mailNochNichtGeoeffnet: "noch nicht geöffnet",
    tagButton: "+ Tag",
    betrachterSchautEinzahl: "schaut",
    betrachterSchautMehrzahl: "schauen",
    betrachterWarnungSuffix: "gerade auch auf dieses Ticket.",
    verlauf: "Verlauf",
    technikerFallback: "Techniker",
    statusGeaendertPrefix: "änderte den Status:",
    kundeWhatsapp: "Kunde (WhatsApp)",
    kunde: "Kunde",
    anhangFallback: "Anhang",
    makroEinfuegen: "📋 Makro einfügen…",
    aufnahmeLaeuft: "Aufnahme läuft… (klicken zum Stoppen)",
    diktieren: "Diktieren",
    spracheingabeNichtMoeglich: "Spracheingabe hier nicht möglich – geht mit Chrome, Edge oder Safari",
    notizPlatzhalter: "Notiz oder Antwort schreiben…",
    fuerKundenSichtbar: "Für Kunden sichtbar",
    wirdGesendet: "Wird gesendet…",
    senden: "Senden",
    todoListeKunde: "Todo-Liste dieses Kunden",
    hardwareKunde: "Hardware dieses Kunden",
    anhangFehler: "Mindestens ein Anhang konnte nicht gespeichert werden. Details siehe Browser-Konsole (F12).",
    minutenErfasstSuffix: "Min. erfasst",
    manuellSuffix: " (manuell)",
    loeschen: "Löschen",
    loeschenTitle: "Ticket löschen",
    loeschenBestaetigen: "Ticket wirklich unwiderruflich löschen? Alle Nachrichten und Anhänge gehen dabei ebenfalls verloren.",
    loeschenFehlgeschlagen: "Löschen fehlgeschlagen.",
  },
  abrechnung: {
    titel: "Abrechnung",
    drucken: "Drucken / Als PDF",
    laedt: "Lädt…",
    keineDaten: "Keine erfassten Zeiten oder Anpassungen in diesem Monat.",
    monatsuebersicht: "Monatsübersicht –",
    spalteKunde: "Kunde",
    spalteMin: "Min.",
    spalteNetto: "Netto",
    spalteMwst: "MwSt.",
    spalteBrutto: "Brutto",
    gesamt: "Gesamt",
    alsCsvExportieren: "Als CSV exportieren",
    unbenannt: "Unbenannt",
    csvHeader: "Kunde;Minuten;Netto (EUR);MwSt (EUR);Brutto (EUR)",
  },
  rechnungDetail: {
    laedt: "Lädt…",
    zurueckZurAbrechnung: "← Zurück zur Abrechnung",
    druckenSpeichern: "Drucken / Als PDF speichern",
    titel: "Abrechnung",
    kunde: "Kunde",
    unbenannt: "Unbenannt",
    ustIdLabel: "USt-IdNr.:",
    wartungsvertragHinweisVor: "Hinweis: Davon",
    wartungsvertragHinweisMin: "Minuten unter Wartungsvertrag",
    keineZeit: "Keine erfasste Zeit in diesem Monat.",
    spalteDatum: "Datum",
    spalteBeschreibung: "Beschreibung",
    spalteMin: "Min.",
    spaltePreisMin: "Preis/Min.",
    spalteBetrag: "Betrag",
    entfernenTitle: "Entfernen",
    gesamtzeitOhneAbzug: "Gesamtzeit (ohne Abzug)",
    freiminutenTemplate: "− {n} Freiminuten (Dongle {seriennummer})",
    berechneteZeit: "Berechnete Zeit",
    netto: "Netto",
    mwstTemplate: "MwSt. ({prozent} %)",
    gesamtBrutto: "Gesamt (Brutto)",
    steuerfreiHinweis: "Steuerfreie innergemeinschaftliche Lieferung / Tax-free intra-Community supply (Art. 138 MwStSystRL)",
    rechnungsdatumHinweis: "Rechnungsdatum ist Lieferdatum.",
    positionHinzufuegenTitel: "Rechnungsposition hinzufügen",
    positionHinzufuegenBeschreibung: "Produkt/Leistung aus deiner Liste wählen oder frei eingeben. Menge × Einzelpreis wird als Position verrechnet.",
    produktAuswaehlen: "🛒 Produkt auswählen…",
    bezeichnungPlatzhalter: "Bezeichnung",
    mengeLabel: "Menge",
    einzelpreisLabel: "Einzelpreis (€, netto)",
    positionButton: "+ Position",
    gesamtLabel: "Gesamt:",
    rabattTitel: "Rabatt / Gutschrift / Zuschlag hinzufügen",
    rabattBeschreibung: "Negativer Betrag = Rabatt/Gutschrift, positiver Betrag = zusätzliche Position.",
    beschreibungRabattPlatzhalter: "Beschreibung, z.B. Treuerabatt",
    hinzufuegenButton: "Hinzufügen",
    fehlerUngueltigerBetrag: "Ungültiger Betrag.",
    fehlerHinzufuegen: "Hinzufügen fehlgeschlagen.",
    fehlerBezeichnungErforderlich: "Bitte eine Bezeichnung angeben.",
    fehlerUngueltigerEinzelpreis: "Ungültiger Einzelpreis.",
    fehlerPositionFehlgeschlagen: "Position konnte nicht hinzugefügt werden.",
  },
  plattformAbrechnung: {
    titel: "Plattform-Abrechnung",
    tabRechnungen: "Rechnungen",
    tabTarife: "Tarife",
    tabAbsender: "Absender",
    tabLogin: "Anmeldeseite",
    absenderHinweis: "Diese Angaben erscheinen als Absender auf den Rechnungen an die Firmen.",
    feldFirmenname: "Firmenname",
    feldAdresse: "Adresse",
    feldEmail: "E-Mail",
    feldTelefon: "Telefon",
    feldUstId: "USt-IdNr.",
    feldSteuernummer: "Steuernummer (falls keine USt-IdNr. vorhanden)",
    feldIban: "IBAN",
    rechnungsangaben: "Rechnungsangaben",
    zahlungszielLabel: "Zahlungsziel (Tage)",
    rechtlicherHinweisLabel: 'Rechtlicher Hinweis (z.B. "Rechnungsdatum ist Lieferdatum")',
    freitextLabel: "Freitext / Wunschtext (optional, z.B. Gruß oder Skonto-Hinweis)",
    freitextPlatzhalter: "Vielen Dank für die gute Zusammenarbeit!",
    gespeichertHaken: "Gespeichert ✓",
    speichern: "Speichern",
    loginHinweis: "Titel und Spruch, die auf der Anmeldeseite (vor dem Login) angezeigt werden.",
    titelLabel: "Titel",
    spruchLabel: "Spruch",
    laedt: "Lädt…",
    nochKeineFirmen: "Noch keine Firmen angelegt.",
    spalteFirma: "Firma",
    spalteTarif: "Tarif",
    spalteMa: "MA",
    spalteBetrag: "Betrag",
    spalteAktion: "Aktion",
    keinTarif: "– kein Tarif –",
    versendet: "✓ Versendet",
    entwurfAnsehen: "Entwurf ansehen",
    rechnungErstellen: "Rechnung erstellen",
    keinTarifZugewiesen: "Kein Tarif zugewiesen",
  },
  verwaltung: {
    briefkopfTitel: "Briefkopf & rechtliche Angaben",
    briefkopfHinweis: "Erscheint auf den PDF-Abrechnungen. Logo, Anschrift, Telefon, E-Mail und Website kommen aus dem Firmenprofil darüber. Nur für Admins sichtbar.",
    bkFirmierung: "Firmierung (falls abweichend vom Firmennamen)",
    bkInhaber: "Inhaber / Geschäftsführer",
    bkRegister: "Registergericht und -nummer",
    bkUstId: "USt-IdNr.",
    bkSteuernummer: "Steuernummer",
    bkBank: "Bank",
    bkZahlungshinweis: "Zahlungshinweis (z.B. Zahlungsziel)",
    bkFusstext: "Weiterer rechtlicher Hinweis",
    titel: "Verwaltung",
    tabFirma: "🏢 Firma",
    tabTeam: "👥 Team",
    tabKunden: "🤝 Kunden",
    tabDongles: "🔑 Dongles & Lizenzen",
    tabWerkzeuge: "🔧 Werkzeuge",
    tabIntegrationen: "🔌 Integrationen",
    bitteFirmaWaehlen: "Bitte zuerst eine Firma auswählen.",
    firmenprofil: "Firmenprofil",
    logoAendern: "Logo ändern",
    logoHinweis: "Empfohlen: quadratisch, mind. 400×400px, max. 3 MB. Wird auf der Registrierungsseite bis zu 192×192px groß angezeigt.",
    logoBreiteLabel: "Logo-Breite auf der Rechnung",
    pxHinweis: "px (20–300, Standard 80)",
    slaReaktionszeitLabel: "SLA-Reaktionszeit (optional)",
    slaPlatzhalter: "leer = kein SLA",
    stunden: "Stunden",
    slaHinweis: "Tickets ohne Antwort innerhalb dieser Frist werden in der Übersicht als überfällig markiert.",
    firmennamePlatzhalter: "Firmenname",
    adresseLabel: "Adresse",
    adressePlatzhalter: "Straße, PLZ, Ort",
    telefonLabel: "Telefon",
    telefonPlatzhalter: "+49 ...",
    emailLabel: "E-Mail",
    emailPlatzhalter: "support@firma.de",
    websiteLabel: "Website",
    oeffnungszeitenLabel: "Öffnungs- / Erreichbarkeitszeiten",
    oeffnungszeitenPlatzhalter: "z.B. Mo–Fr 8–17 Uhr",
    standardpreisLabel: "Standard-Minutenpreis in Euro (für die Abrechnung)",
    individualisierung: "Individualisierung",
    mottoLabel: "Motto / Begrüßungszeile",
    mottoPlatzhalter: 'z.B. "Schnelle Hilfe, persönlich betreut"',
    akzentfarbeLabel: "Akzentfarbe",
    akzentfarbeHinweis: "Ersetzt die Button- und Akzentfarbe überall in der App für eure Mitarbeiter und Kunden.",
    heroBildLabel: "Bild für die Startseite (optional)",
    heroBildAendern: "Bild ändern",
    heroBildHochladen: "+ Bild hochladen",
    heroBildHinweis: "Empfohlen: Querformat, mind. 800px breit, max. 5 MB.",
    registrierungslinkLabel: "Registrierungslink für Kunden",
    kopiert: "Kopiert ✓",
    kopieren: "Kopieren",
    registrierungslinkHinweis: "Diesen Link auf eurer Website verlinken – Kunden können sich darüber selbst registrieren und landen direkt bei eurer Firma.",
    datenschutzLabel: "Datenschutzerklärung",
    datenschutzHinweis: "Wird Kunden bei der Registrierung als Pflicht-Link angezeigt. Entweder eine bestehende Seite verlinken, oder euren eigenen Text einfügen (z.B. von einem Generator wie eRecht24 oder Datenschutz-Generator.de erstellt) – dann zeigen wir ihn als eigene Seite innerhalb der App an. Link hat Vorrang, falls beides ausgefüllt ist.",
    datenschutzUrlPlatzhalter: "https://eure-firma.de/datenschutz (optional)",
    datenschutzTextPlatzhalter: "Oder hier den vollständigen Text eurer Datenschutzerklärung einfügen…",
    speichert: "Speichert…",
    speichern: "Speichern",
    fehlerUngueltigerPreis: "Ungültiger Standardpreis – andere Felder wurden trotzdem gespeichert.",
    fehlerSlugVergeben: "Dieser Link-Name ist schon vergeben, bitte einen anderen wählen.",
    fehlerSpeichern: "Speichern fehlgeschlagen.",
    erfolgGespeichert: "Gespeichert.",
    erfolgLogoAktualisiert: "Logo aktualisiert.",
    fehlerLogoUpload: "Logo-Upload fehlgeschlagen.",
    erfolgBildAktualisiert: "Bild aktualisiert.",
    fehlerBildUpload: "Bild-Upload fehlgeschlagen.",
    team: "Team",
    abbrechen: "Abbrechen",
    bestehendenNutzerZuweisen: "Bestehenden Nutzer zuweisen",
    mitarbeiterAnlegenPlus: "+ Mitarbeiter anlegen",
    zuweisenHinweis: "Für Personen, die schon einen Account haben – kein neuer Account nötig. Als Techniker/Org-Admin arbeitet die Person danach zusätzlich hier, bestehende Mitgliedschaften bei anderen Firmen bleiben bestehen. Nur als Kunde ist ein Account weiterhin nur einer Firma zugeordnet (du bekommst dort vorher eine Warnung, falls die Person schon Kunde woanders ist).",
    emailBestehenderAccount: "E-Mail des bestehenden Accounts",
    techniker: "Techniker",
    orgAdmin: "Org-Admin",
    wirdZugewiesen: "Wird zugewiesen…",
    zuweisen: "Zuweisen",
    emailEinladungPlatzhalter: "E-Mail (für die Einladung)",
    vornamePlatzhalter: "Vorname",
    nachnamePlatzhalter: "Nachname",
    kundeFirmennamePlatzhalter: "Firmenname (optional)",
    telefonOptionalPlatzhalter: "Telefon (optional)",
    passwortOptionalPlatzhalter: "Passwort (optional, statt Mail-Einladung)",
    generieren: "Generieren",
    passwortHinweis: "Leer lassen, um einen Einladungslink zu erzeugen. Mit Passwort: Account ist sofort nutzbar, keine Mail wird verschickt – du gibst die Zugangsdaten selbst weiter. Für WhatsApp empfehlenswert (Links können dort vorab verbraucht werden).",
    wirdAngelegt: "Wird angelegt…",
    mitarbeiterMitPasswort: "Mitarbeiter mit Passwort anlegen",
    mitarbeiterLinkErzeugen: "Mitarbeiter anlegen & Link erzeugen",
    abgebrochenNiemand: "Abgebrochen – niemand wurde umgezogen.",
    istJetztTeilDieserFirma: "ist jetzt Teil dieser Firma.",
    kunden: "Kunden",
    kundeAnlegenPlus: "+ Kunde anlegen",
    telefonWhatsappOptional: "Telefon / WhatsApp (optional)",
    strasseOptional: "Straße (optional)",
    nrLabel: "Nr.",
    plzLabel: "PLZ",
    ortLabel: "Ort",
    mwstPlatzhalter: "MwSt.",
    ustIdOptional: "USt-IdNr. (optional, z.B. ATU12345678)",
    notizenOptional: "Notizen / Besonderheiten (optional)",
    kundeMitPasswort: "Kunde mit Passwort anlegen",
    kundeLinkErzeugen: "Kunde anlegen & Link erzeugen",
    fehlerAnlegenFehlgeschlagen: "Anlegen fehlgeschlagen.",
    fehlerZuweisenFehlgeschlagen: "Zuweisen fehlgeschlagen.",
    trotzdemZuweisen: "Trotzdem zuweisen?",
  },
  mitarbeiterListe: {
    liestAllesMit: "Liest alle Ticket-Mails mit",
    liestAllesMitHinweis: "Diese Person bekommt Mails zu allen Tickets der Firma (Zuweisung, Statusänderung, neue Kundenantwort), auch wenn sie jemand anderem zugewiesen oder nicht zugewiesen sind. Eigene Aktionen ausgenommen.",
    mitleserBadge: "Liest mit",
    superAdmin: "Super-Admin",
    orgAdmin: "Org-Admin",
    techniker: "Techniker",
    kunde: "Kunde",
    fehlerLaden: "Team konnte nicht geladen werden (Details in der Browser-Konsole).",
    fehlerAktion: "Aktion fehlgeschlagen.",
    fehlerSpeichern: "Speichern fehlgeschlagen.",
    fehlerEmailUngueltig: "Bitte eine gültige E-Mail-Adresse eingeben.",
    fehlerEmailAendern: "E-Mail-Änderung fehlgeschlagen.",
    erfolgEmailGeaendert: "E-Mail geändert.",
    fehlerAvatarUpload: "Profilbild-Upload fehlgeschlagen.",
    fehlerLinkFehlgeschlagen: "Fehlgeschlagen",
    fehlerNeuerLink: "Neuer Link konnte nicht erzeugt werden. Ist resend-zugang deployt?",
    keineDeaktivierten: "Keine deaktivierten Mitglieder.",
    nochKeineTeamMitglieder: "Noch keine Team-Mitglieder.",
    zurueckZumAktivenTeam: "← Zurück zum aktiven Team",
    deaktivierteAnzeigen: "Deaktivierte Mitglieder anzeigen",
    online: "Online",
    unbenannt: "Unbenannt",
    urlaub: "Urlaub",
    abwesend: "Abwesend",
    profilbildAendern: "Profilbild ändern",
    vorname: "Vorname",
    nachname: "Nachname",
    telefon: "Telefon",
    rolle: "Rolle",
    verfuegbarkeitLabel: "Verfügbarkeit",
    verfuegbar: "Verfügbar",
    speichern: "Speichern",
    emailAendernTitel: "E-Mail-Adresse ändern",
    aktuellLabel: "Aktuell:",
    neueEmailPlatzhalter: "neue@email.de",
    aendern: "Ändern",
    neuenZugangslinkErzeugen: "Neuen Zugangslink erzeugen",
    wiederAktivieren: "Wieder aktivieren",
    ausFirmaEntfernen: "Aus dieser Firma entfernen",
    ausFirmaEntfernenTitle: "Entfernt die Person nur aus DIESER Firma - andere Mitgliedschaften bleiben bestehen.",
  },
  kundenZeit: {
    titel: "Verbrauchte Ticketzeit",
    vormonat: "Vormonat",
    summe: "{n} Monate",
    freiminuten: "Freiminuten {x} von {y}",
    spalteMonat: "Monat",
    spalteGesamt: "Gesamt",
    spalteFrei: "Freiminuten",
    spalteBerechnet: "Berechnet",
    spalteOhne: "Nicht abrechenbar",
    keineZeit: "In den letzten 12 Monaten wurde keine Zeit erfasst.",
    laedt: "Ticketzeit wird geladen …",
    fehler: "Ticketzeit konnte nicht geladen werden.",
  },
  kundenListe: {
    fehlerLaden: "Kunden konnten nicht geladen werden (Details in der Browser-Konsole).",
    unbenannt: "Unbenannt",
    fehlerAktion: "Aktion fehlgeschlagen.",
    fehlerEmailVergeben: "Diese E-Mail-Adresse ist bereits einem Kunden zugeordnet.",
    fehlerEmailHinzufuegen: "E-Mail-Adresse konnte nicht hinzugefügt werden.",
    fehlerZusammenfuehren: "Zusammenführen fehlgeschlagen.",
    erfolgZusammengefuehrt: "Konten zusammengeführt.",
    fehlerUngueltigerPreis: "Ungültiger Preis – bitte z.B. 1,99 eingeben.",
    fehlerPreisHinzufuegen: "Preis konnte nicht hinzugefügt werden.",
    fehlerSpeichern: "Speichern fehlgeschlagen.",
    fehlerAvatarUpload: "Profilbild-Upload fehlgeschlagen.",
    fehlerDokumentUpload: "Dokument-Upload fehlgeschlagen.",
    fehlerDokumentOeffnen: "Konnte Dokument nicht öffnen.",
    fehlerLinkFehlgeschlagen: "Fehlgeschlagen",
    fehlerNeuerLink: "Neuer Link konnte nicht erzeugt werden. Ist resend-zugang deployt?",
    suchePlatzhalter: "Suche nach Name, Telefon, Straße, PLZ oder Ort…",
    zurueckAktive: "← Aktive",
    archiv: "Archiv",
    nachHardwareFiltern: "Nach Hardware filtern…",
    wertWaehlen: "Wert wählen…",
    zuruecksetzen: "Zurücksetzen",
    keineDeaktiviertenKunden: "Keine deaktivierten Kunden.",
    nochKeineKunden: "Noch keine Kunden vorhanden.",
    keineTreffer: "Keine Treffer für diese Suche.",
    online: "Online",
    profilbildAendern: "Profilbild ändern",
    vorname: "Vorname",
    nachname: "Nachname",
    firmenname: "Firmenname (optional)",
    emailLoginLabel: "E-Mail (Login)",
    neueEmailPlatzhalter: "neue@email.de",
    emailAendern: "Ändern",
    fehlerEmailUngueltig: "Bitte eine gültige E-Mail-Adresse eingeben.",
    fehlerEmailAendern: "E-Mail-Änderung fehlgeschlagen.",
    erfolgEmailGeaendert: "E-Mail geändert.",
    weitereEmailsLabel: "Weitere E-Mail-Adressen",
    weitereEmailsHinweis: "– z.B. wenn per Mail von einer anderen Adresse geschrieben wird",
    entfernen: "Entfernen",
    weitereEmailPlatzhalter: "weitere.adresse@beispiel.de",
    zusatzEmailHinweis: "Mails von hinterlegten Adressen landen automatisch bei diesem Kunden (statt einen neuen Account anzulegen).",
    telefonWhatsapp: "Telefon / WhatsApp",
    telefonPlatzhalter: "z.B. 4915112345678",
    strassePlatzhalter: "Straße",
    nrPlatzhalter: "Nr.",
    plzPlatzhalter: "PLZ",
    ortPlatzhalter: "Ort",
    mwstPlatzhalter: "MwSt.",
    mwstHinweis: "Vorschlagswert nach Land, Steuersatz bleibt frei änderbar (z.B. Kleinunternehmer, Reverse-Charge).",
    ustIdLabel: "USt-IdNr. (für steuerfreie innergemeinschaftliche Lieferung)",
    ustIdPlatzhalter: "z.B. ATU12345678",
    ustIdHinweis: 'Wenn ausgefüllt, weist die Rechnung automatisch 0% MwSt. aus und vermerkt "Steuerfreie innergemeinschaftliche Lieferung / Tax-free intra-Community supply".',
    wartungsvertragLabel: "Wartungsvertrag",
    wartungsvertragHinweis: "Legt fest, ob der Kunde den Minutenpreis zahlt oder einen Wartungsvertrag hat – wird direkt im Ticket angezeigt. Stufen werden unter Verwaltung → Werkzeuge festgelegt.",
    subresellerLabel: "Subreseller",
    subresellerHinweis: "Wird der Kunde über einen Subreseller betreut, gehen automatische Mails (Ticket-Status/-Antwort, Lizenz-Update-Einladung) nur noch an ihn – der Endkunde erhält dann nichts mehr direkt. Subreseller werden unter Verwaltung → Werkzeuge angelegt.",
    keinSubreseller: "Direkt (kein Subreseller)",
    tabStammdaten: "Stammdaten",
    tabVertragPreise: "Vertrag & Preise",
    tabDongles: "Dongles & Lizenzen",
    tabHardware: "Hardware",
    tabDokumenteTodos: "Dokumente & To-dos",
    tabKonto: "Konto",
    gruppeName: "Name",
    gruppeKontakt: "Kontakt",
    gruppeAdresse: "Adresse",
    gruppeSteuer: "Steuer",
    gruppeBetreuung: "Betreuung",
    gruppeZugang: "Zugang",
    gruppeStatus: "Status",
    zurueckZurListe: "Zurück zur Liste",
    waehleKundeTitel: "Kunde auswählen",
    waehleKundeHinweis: "Wähle links einen Kunden, um Stammdaten, Verträge, Dongles, Hardware und Dokumente zu sehen und zu bearbeiten.",
    erfolgGespeichert: "Gespeichert.",
    badgeDonglesTitel: "Anzahl Dongles",
    badgeRenewalTitel: "Lizenzvertrag läuft in ≤ 30 Tagen ab und das Renewal ist noch nicht bezahlt",
    badgeRenewalOffen: "Renewal offen",
    direkteKunden: "Direkte Kunden",
    kundenAnzahlTemplate: "Kunden: {n}",
    portalZuletzt: "Zuletzt im Portal",
    besucheTemplate: "{n} Besuche (90 Tage)",
    notizenLabel: "Notizen / Besonderheiten",
    notizenPlatzhalter: "z.B. bevorzugte Erreichbarkeit, technische Besonderheiten…",
    individuellerPreisLabel: "Individueller Minutenpreis (Verlauf, optional)",
    keinPreisGesetzt: "Noch kein individueller Preis gesetzt – es gilt der Standardpreis der Firma.",
    abPrefix: "ab",
    aktuell: "Aktuell",
    geplant: "Geplant",
    preisPlatzhalter: "z.B. 1,99",
    preisHinweis: "Gilt automatisch ab dem gewählten Datum – ältere Zeiterfassungen bleiben mit ihrem damaligen Preis unangetastet.",
    speichern: "Speichern",
    dokumenteLabel: "Dokumente (unabhängig von Tickets)",
    loeschen: "Löschen",
    dokumentHochladen: "+ Dokument hochladen",
    todoListe: "Todo-Liste",
    hardware: "Hardware",
    donglesLizenzen: "Dongles / Lizenzen",
    lizenzvertraegeLabel: "Lizenzverträge (Ablauf/Verlängerung)",
    laufzeit: "Laufzeit",
    bisPrefix: "bis",
    tageSuffix: "Tage",
    abgelaufen: "(abgelaufen)",
    kontenZusammenfuehrenLabel: "Konten zusammenführen",
    mitAnderemKontoZusammenfuehren: "Mit anderem Kundenkonto zusammenführen…",
    zusammenfuehrenBeschreibungVor: "Wähle das doppelte/ältere Konto (z.B. weil der Kunde von einer anderen Mail-Adresse geschrieben hat). Alle Tickets, Zeiteinträge, Dokumente, Preise, Todos, Dongles, Lizenzverträge und Hardware wandern zu",
    zusammenfuehrenBeschreibungNach: ", dessen Login-Mail wird als zusätzliche Adresse hinterlegt und das doppelte Konto anschließend deaktiviert.",
    diesemKunden: "diesem Kunden",
    wirdZusammengefuehrt: "Wird zusammengeführt…",
    zusammenfuehren: "Zusammenführen",
    abbrechen: "Abbrechen",
    bitteAnderesKontoWaehlen: "Bitte ein anderes Konto wählen.",
    neuenZugangslinkErzeugen: "Neuen Zugangslink erzeugen",
    kontoZusammengefuehrtInVor: "Dieses Konto wurde in",
    kontoZusammengefuehrtInNach: " zusammengeführt. Alle Tickets und Daten liegen dort – ein erneutes Aktivieren würde die Zuordnung nicht rückgängig machen.",
    einAnderesKonto: "ein anderes Konto",
    wiederAktivieren: "Wieder aktivieren",
    kundeDeaktivieren: "Kunde deaktivieren",
    wenigerAnzeigen: "Weniger anzeigen",
    alleAnzeigenTemplate: "Alle {n} anzeigen",
  },
  tagVerwaltung: {
    titel: "Tags / Kategorien",
    nameErforderlich: "Name erforderlich.",
    tagExistiertBereits: "Dieser Tag existiert bereits.",
    fehler: "Fehler.",
    tagLoeschenConfirm: "Tag löschen? Er wird auch von allen Tickets entfernt.",
    nochKeineTags: "Noch keine Tags.",
    neuerTagPlatzhalter: "Neuer Tag…",
  },
  slaVerwaltung: {
    titel: "SLA & Automatisierung",
    slaAktivLabel: "SLA-Fristen aktiv (werden beim Anlegen neuer Tickets berechnet)",
    ersteReaktion: "Erste Reaktion (Stunden)",
    loesung: "Lösung (Stunden)",
    autoSchliessenLabel: "Auto-Schließen (Tage ohne Kunden-Antwort, leer = deaktiviert)",
    autoSchliessenPlatzhalter: "z.B. 7",
    tage: "Tage",
    autoSchliessenHinweis: 'Tickets im Status "Wartet auf Kunde" werden nach dieser Zeit automatisch geschlossen.',
    fehlerSpeichern: "Fehler beim Speichern.",
    gespeichert: "Gespeichert.",
    speichert: "Speichert…",
    speichern: "Speichern",
  },
  hardwareKategorienVerwaltung: {
    titel: "Hardware-Kategorien",
    beschreibung: "Frei definierbare Kategorien, z.B. Intraoral-Scanner, Desktop-Scanner, Exocad-Datenbank, Fräsmaschine, Drucker. Erscheinen dann bei jedem Kunden zur schnellen Erfassung per Klick.",
    nameErforderlich: "Name erforderlich.",
    kategorieExistiertBereits: "Diese Kategorie existiert bereits.",
    fehler: "Fehler.",
    loeschenConfirmTemplate: 'Kategorie "{name}" löschen? Alle dazu erfassten Werte bei Kunden werden mitgelöscht.',
    nochKeineKategorien: "Noch keine Kategorien.",
    neueKategoriePlatzhalter: "Neue Kategorie, z.B. Intraoral-Scanner…",
  },
  dokumentKategorienVerwaltung: {
    titel: "Dokument-Kategorien",
    beschreibung: "Frei definierbare Kategorien für Kunden-Dokumente, z.B. Wartungsvertrag, Rechnung, Datenschutz, Sonstiges. Auf den Namen klicken, um ihn umzubenennen.",
    nameErforderlich: "Name erforderlich.",
    kategorieExistiertBereits: "Diese Kategorie existiert bereits.",
    fehler: "Fehler.",
    loeschenConfirmTemplate: 'Kategorie "{name}" löschen? Zugeordnete Dokumente bleiben erhalten, gelten danach als unkategorisiert.',
    nochKeineKategorien: "Noch keine Kategorien.",
    neueKategoriePlatzhalter: "Neue Kategorie, z.B. Wartungsvertrag…",
    umbenennen: "Klicken zum Umbenennen",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
  },
  kundenDokumente: {
    ohneKategorie: "Ohne Kategorie",
    dokumentHochladen: "+ Dokument hochladen",
    wirdHochgeladen: "Wird hochgeladen…",
    loeschen: "Löschen",
    fehlerUpload: "Dokument-Upload fehlgeschlagen.",
    fehlerOeffnen: "Konnte Dokument nicht öffnen.",
  },
  makroVerwaltung: {
    titelUndInhaltErforderlich: "Titel und Inhalt sind erforderlich.",
    fehlerSpeichern: "Fehler beim Speichern.",
    makroLoeschenConfirm: "Makro wirklich löschen?",
    titel: "Makros (Textbausteine)",
    neuesMakro: "+ Neues Makro",
    titelPlatzhalter: "Titel (z.B. Passwort zurücksetzen)",
    inhaltPlatzhalter: "Inhalt der Antwort…",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
    nochKeineMakros: "Noch keine Makros angelegt.",
    loeschen: "Löschen",
  },
  vorlagenVerwaltung: {
    titelUndBeschreibungErforderlich: "Titel und Beschreibung sind erforderlich.",
    fehlerSpeichern: "Fehler beim Speichern.",
    vorlageLoeschenConfirm: "Vorlage wirklich löschen?",
    titel: "Ticket-Vorlagen",
    neueVorlage: "+ Neue Vorlage",
    beschreibung: "Vorlagen füllen beim Anlegen eines neuen Tickets Titel, Beschreibung und Priorität automatisch aus.",
    titelPlatzhalter: "Titel (z.B. VPN funktioniert nicht)",
    beschreibungPlatzhalter: "Beschreibung, die das Ticket vorausfüllt…",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
    nochKeineVorlagen: "Noch keine Vorlagen angelegt.",
    loeschen: "Löschen",
  },
  faqVerwaltung: {
    frageUndAntwortPflicht: "Frage und Antwort sind Pflichtfelder.",
    loeschenConfirm: "FAQ-Eintrag wirklich löschen?",
    titel: "FAQ / Wissensdatenbank",
    neuerEintrag: "+ Neuer Eintrag",
    oeffentlicherLink: "🔗 Öffentlicher Link:",
    kopiert: "✓ Kopiert",
    kopieren: "Kopieren",
    vorschau: "↗ Vorschau",
    slugHinweisVor: "Trage unter",
    firmaRegistrierungslink: "Firma → Registrierungslink",
    slugHinweisNach: "einen Slug ein, damit der öffentliche FAQ-Link aktiviert wird.",
    sichtbarkeitHinweis: "Öffentliche Einträge sind für Kunden im Portal sichtbar. Interne Einträge nur für dein Team.",
    fragePlatzhalter: "Frage (z.B. Wie setze ich mein Passwort zurück?)",
    antwortPlatzhalter: "Antwort…",
    kategoriePlatzhalter: "Kategorie (optional)",
    oeffentlich: "Öffentlich",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
    nochKeineEintraege: "Noch keine Einträge. Füge häufig gestellte Fragen hinzu, damit Kunden sich selbst helfen können.",
    intern: "Intern",
    loeschen: "Löschen",
    kategorieLabel: "Kategorie",
  },
  reportingExport: {
    titel: "Daten exportieren",
    beschreibung: "Alle Exporte als CSV-Datei (UTF-8, Komma-getrennt) – direkt in Excel oder Google Sheets öffenbar.",
    von: "Von",
    bis: "Bis",
    ticketsLabel: "🎫 Tickets exportieren",
    ticketsSub: "Alle Tickets mit Status, SLA, CSAT",
    zeitLabel: "⏱ Zeiterfassung exportieren",
    zeitSub: "Alle Zeiteinträge mit Minuten und Beschreibung",
    csatLabel: "⭐ CSAT-Bewertungen exportieren",
    csatSub: "Nur Tickets mit Kundenbewertung",
    lizenzLabel: "🔑 Lizenz-Verlängerungen exportieren",
    lizenzSub: "Alle Lizenzverträge mit Vertragsende im gewählten Zeitraum – als CSV, XLSX oder PDF",
    lizenzPdfTitelTemplate: "Lizenz-Verlängerungen {von} – {bis}",
    csvTicketsKopf: ["Ticket-Nr", "Titel", "Status", "Priorität", "Erstellt", "Erste Antwort", "Reaktion fällig", "Lösung fällig", "CSAT", "Kunde", "Zugewiesen"],
    csvZeitKopf: ["Datum", "Minuten", "Stunden", "Beschreibung", "Art", "Ticket-Nr", "Ticket", "Techniker", "Kunde"],
    csvCsatKopf: ["Ticket-Nr", "Titel", "Bewertung", "Bewertet am", "Kunde", "Techniker", "Kommentar"],
    csvLizenzKopf: ["Kunde", "Firmenname", "Dongle-Seriennummer", "Lizenz-Seriennummer", "Produkt", "Lizenztyp", "Vertragsende", "Status"],
    positiv: "Positiv",
    negativ: "Negativ",
    positivMitEmoji: "Positiv 👍",
    negativMitEmoji: "Negativ 👎",
    keinDongle: "Nicht verknüpft",
  },
  tarifVerwaltung: {
    laedt: "Lädt…",
    beschreibung: "Grundgebühr deckt eine bestimmte Mitarbeiterzahl ab. Darüber hinaus greifen die Staffeln (nach absoluter Mitarbeiterzahl gestaffelt).",
    neuerTarif: "+ Neuer Tarif",
    namePflicht: "Bitte einen Namen angeben.",
    anlegenFehlgeschlagen: "Anlegen fehlgeschlagen.",
    tarifNamePlatzhalter: "Tarifname (z.B. Starter, Business)",
    anlegen: "Anlegen",
    nochKeineTarife: "Noch keine Tarife angelegt.",
    aktiv: "Aktiv",
    loeschen: "Löschen",
    loeschenConfirm: "Tarif wirklich löschen? Geht nur, wenn er keiner Firma zugewiesen ist.",
    loeschenFehlgeschlagen: "Löschen fehlgeschlagen – Tarif ist noch mindestens einer Firma zugewiesen.",
    grundgebuehr: "Grundgebühr (€/Monat)",
    inklusiveMitarbeiter: "Inklusive Mitarbeiter",
    mwst: "MwSt. (%)",
    staffelnLabel: "Staffeln (ab Mitarbeiter #)",
    staffelHinzufuegen: "+ Staffel",
    keineStaffeln: "Keine Staffeln – über die Inklusivzahl hinaus wird nichts berechnet.",
    von: "von",
    bis: "bis",
    proMa: "€/MA",
  },
  plattformRechnungDetail: {
    laedt: "Lädt…",
    nichtGefunden: "Rechnung nicht gefunden.",
    zurueck: "← Zurück",
    sende: "Sende…",
    perEmailVersenden: "Per E-Mail versenden",
    versendetAm: "✓ Versendet",
    drucken: "Drucken / Als PDF",
    keineEmailHinterlegt: "Diese Firma hat keine E-Mail-Adresse hinterlegt.",
    smtpNichtKonfiguriert: "Mail-Versand ist noch nicht eingerichtet (SMTP_HOST/SMTP_USER/SMTP_PASSWORD fehlen).",
    versandFehlgeschlagen: "Versand fehlgeschlagen.",
    versandFehlgeschlagenNetzwerk: "Versand fehlgeschlagen (Netzwerkfehler).",
    ustIdLabel: "USt-IdNr.:",
    steuernummerLabel: "Steuernummer:",
    rechnungTitel: "Rechnung",
    leistungszeitraum: "Leistungszeitraum:",
    rechnungsdatum: "Rechnungsdatum:",
    faelligAm: "Fällig am:",
    tageSuffix: "Tage",
    firma: "Firma",
    tarifTemplate: 'Tarif "{name}" · {n} aktive Mitarbeiter',
    positionSpalte: "Position",
    betragSpalte: "Betrag",
    netto: "Netto",
    mwstTemplate: "MwSt. ({satz} %)",
    gesamtBrutto: "Gesamt (Brutto)",
    ueberweisungVor: "Bitte überweise den Betrag bis zum",
    faelligkeitsdatum: "Fälligkeitsdatum",
    ueberweisungNach: "auf IBAN {iban}.",
  },
  integrationenVerwaltung: {
    kopieren: "Kopieren",
    verbergen: "Verbergen",
    anzeigen: "Anzeigen",
    titel: "Integrationen",
    emailTitel: "E-Mail (Senden & Empfangen)",
    emailBeschreibung: "Ein Postfach für Kunden-Benachrichtigungen (SMTP) und automatische Tickets aus eingehenden Mails (IMAP)",
    versandLabel: "Versand:",
    versandEigenesPostfach: "Eigenes Postfach",
    versandGemeinsam: "Gemeinsam",
    empfangLabel: "Empfang:",
    empfangAktiv: "Aktiv",
    empfangNichtKonfiguriert: "Nicht konfiguriert",
    emailHinweis: "Ohne eigene Angaben hier wird für den Versand das zentrale, gemeinsame Postfach der Plattform verwendet. Trage die Zugangsdaten eines eigenen Postfachs dieser Firma ein, damit Kunden Mails von der eigenen Adresse erhalten und Antworten an diese Adresse automatisch zu Tickets werden.",
    smtpHost: "SMTP-Host (Versand)",
    smtpHostPlatzhalter: "smtp-mail.outlook.com",
    smtpPort: "SMTP-Port",
    smtpPortHinweis: "587 = STARTTLS (üblich), 465 = TLS",
    imapHost: "IMAP-Host (Empfang)",
    imapHostPlatzhalter: "imap-mail.outlook.com",
    imapPort: "IMAP-Port",
    imapPortHinweis: "993 = IMAP über TLS (üblich)",
    benutzername: "Benutzername",
    benutzernamePlatzhalter: "firma@ihre-domain.de",
    benutzernameHinweis: "Gilt für SMTP und IMAP – ein Postfach-Login.",
    absenderadresse: "Absenderadresse",
    passwort: "Passwort",
    passwortPlatzhalter: "Postfach-Passwort oder App-Passwort…",
    passwortHinweis: "Zu finden in den SMTP-/IMAP-/E-Mail-Client-Einstellungen des E-Mail-Anbieters. Bei manchen Anbietern (z.B. Outlook, Gmail) wird ein separat generiertes App-Passwort benötigt statt des normalen Login-Passworts.",
    supportEmailLabel: "Support-E-Mail-Adresse",
    supportEmailKlammer: "(für automatische Tickets)",
    supportEmailPlatzhalter: "support@deine-firma.de",
    supportEmailHinweis: 'Diese Adresse gibst du Kunden als Support-Kontakt – meist identisch mit der Absenderadresse oben. Alle paar Minuten wird das Postfach automatisch nach neuen Mails durchsucht und daraus Tickets angelegt (kleine Verzögerung statt sofortiger Zustellung, dafür ohne Drittanbieter-Konto/Domain-Einrichtung). Unbekannte Absenderadressen erzeugen automatisch einen neuen Kunden-Account; antwortet jemand auf eine Ticket-Mail mit "#123" im Betreff (unverändert), wird die Antwort dem bestehenden Ticket zugeordnet statt ein neues zu öffnen.',
    fehlerSpeichern: "Fehler beim Speichern.",
    gespeichert: "Gespeichert.",
    speichert: "Speichert…",
    emailZugangsdatenSpeichern: "E-Mail-Zugangsdaten speichern",
    whatsappTitel: "WhatsApp → Ticket",
    whatsappBeschreibung: "WhatsApp-Nachrichten als Ticket anlegen (Meta Cloud API)",
    aktiv: "Aktiv",
    nichtKonfiguriert: "Nicht konfiguriert",
    phoneNumberId: "Phone Number ID",
    phoneNumberIdHinweis: "Meta → Anwendungsfall → Schritt 2: Produktionseinrichtung → Telefonnummer (oder im WhatsApp Manager bei deiner Nummer)",
    accessToken: "Access Token",
    appSecret: "App Secret",
    appSecretKlammer: "(optional)",
    appSecretPlatzhalter: "App-Geheimnis aus Meta…",
    appSecretHinweis: 'Nur nötig, wenn Meta "API calls require an appsecret_proof" meldet. Zu finden unter Meta → App-Einstellungen → Allgemein → App-Geheimnis.',
    webhookVerifyToken: "Webhook Verify Token",
    webhookTokenPlatzhalter: "Selbst gewählter geheimer Wert…",
    generieren: "Generieren",
    webhookUrlLabel: "Webhook-URL – bei Meta eintragen:",
    webhookUrlHinweis: 'Bei Meta unter "Schritt 2: Produktionseinrichtung" → Webhooks: diese URL + deinen Verify Token eintragen und das Feld "messages" abonnieren.',
    bitteZuerstEintragen: "Bitte zuerst Phone Number ID und Access Token eintragen und speichern.",
    tokenAbgelaufen: "Access Token ist ungültig/abgelaufen. Bitte einen permanenten System-User-Token erstellen (siehe Anleitung unten).",
    testFehlgeschlagen: "Test fehlgeschlagen.",
    verbundenTemplate: "Verbunden: {name}",
    qualitaetTemplate: " · Qualität: {qualitaet}",
    prueft: "Prüft…",
    verbindungTesten: "Verbindung testen",
    integrationenSpeichern: "Integrationen speichern",
    sperrlisteLabel: "Absender-Domain-Sperrliste",
    sperrlisteHinweis: "Mails von diesen Domains werden beim Import komplett ignoriert (kein Kunde, kein Ticket) – nützlich gegen Spam an die Support-Adresse oder Bounce-Meldungen von der eigenen Absenderdomain.",
    sperrDomainPlatzhalter: "z.B. beispiel-spam.de",
    sperrDomainVorhanden: "Diese Domain ist bereits gesperrt.",
    entfernenDomain: "Entfernen",
  },
  emailTexteVerwaltung: {
    betreffTextLeer: "Betreff und Text dürfen nicht leer sein.",
    fehlerSpeichern: "Speichern fehlgeschlagen.",
    gespeichert: "Gespeichert.",
    zurueckgesetzt: "Auf Standardtext zurückgesetzt.",
    angepasst: "Angepasst",
    platzhalterLabel: "Platzhalter:",
    betreffLabel: "Betreff",
    textLabel: "Text",
    speichern: "Speichern",
    aufStandardZuruecksetzen: "Auf Standard zurücksetzen",
    emailsAnKunden: "E-Mails an Kunden",
    emailsAnMitarbeiter: "E-Mails an Mitarbeiter",
    labelKundeStatusGeaendert: "Status geändert",
    beschreibungKundeStatusGeaendert: "An den Kunden, wenn sich der Ticket-Status ändert (außer bei Abschluss, siehe unten).",
    labelKundeTicketGeschlossen: "Ticket geschlossen (mit Bewertung)",
    beschreibungKundeTicketGeschlossen: "An den Kunden beim Schließen des Tickets – enthält zwei anklickbare Bewertungslinks ohne Login.",
    labelKundeNeueAntwort: "Neue Antwort",
    beschreibungKundeNeueAntwort: "An den Kunden, wenn ein Mitarbeiter im Ticket antwortet.",
    labelMitarbeiterZugewiesen: "Ticket zugewiesen",
    beschreibungMitarbeiterZugewiesen: "An den Mitarbeiter, dem ein Ticket zugewiesen wurde.",
    labelMitarbeiterStatusGeaendert: "Status geändert",
    beschreibungMitarbeiterStatusGeaendert: "An den zuständigen Mitarbeiter, wenn jemand anderes den Status ändert.",
    labelMitarbeiterNeueKundenantwort: "Neue Kundenantwort",
    beschreibungMitarbeiterNeueKundenantwort: "An den zuständigen Mitarbeiter, wenn der Kunde im Portal antwortet.",
    emailsSonstige: "Sonstige Texte",
    labelLizenzUpdateEinladung: "Lizenz-Update-Einladung (Ticket)",
    beschreibungLizenzUpdateEinladung: "Titel und Nachricht des Tickets, das über Verwaltung → Dongles & Lizenzen beim Einladen zum Software-Update angelegt wird – wenn kein neueres erlaubtes Build bekannt ist.",
    labelLizenzUpdateEinladungMitMax: "Lizenz-Update-Einladung, neueres Build bekannt (Ticket)",
    beschreibungLizenzUpdateEinladungMitMax: "Wie oben, aber wenn zusätzlich ein neueres bereits erlaubtes Build bekannt ist.",
  },
  dongleLizenzVerwaltung: {
    uebersichtTitel: "Dongles & Lizenzverträge",
    trefferTemplate: "{n} von {gesamt}",
    mehrFilter: "Mehr",
    renewalFilterAlle: "Renewal: alle",
    renewalFilterOffen: "Renewal offen",
    renewalFilterBezahlt: "Renewal bezahlt",
    zuordnungFilterAlle: "Zuordnung: alle",
    zuordnungOhneKunde: "Ohne Kunde",
    zuordnungOhneDongle: "Vertrag ohne Dongle",
    zuordnungOhneVertrag: "Dongle ohne Vertrag",
    zuordnungAbweichend: "Kunde weicht ab",
    spalteDongle: "Dongle",
    spalteKunde: "Kunde",
    spaltePaket: "Paket",
    spalteEnde: "Ende",
    spalteStatus: "Status",
    spalteRenewal: "Renewal",
    renewalKurzOffen: "offen",
    renewalKurzBezahlt: "bezahlt",
    ohneDongle: "kein Dongle",
    ohneVertrag: "kein Vertrag",
    kundeAbweichendText: "Kunde am Dongle ({d}) und am Vertrag ({v}) stimmen nicht überein.",
    beideAufTemplate: "Beide auf {name}",
    kundeBeideConfirmTemplate: "Dongle {seriennummer} und den zugehörigen Lizenzvertrag {neu} zuordnen?",
    kundeBeideAufhebenConfirmTemplate: "Kundenzuordnung von Dongle {seriennummer} und dem zugehörigen Lizenzvertrag aufheben?",
    paketFilterAlle: "Alle Pakete",
    moduleFilter: "Module",
    moduleFilterHinweis: "Angezeigt werden Dongles, auf denen alle gewählten Module freigeschaltet sind.",
    filterZuruecksetzen: "Filter zurücksetzen",
    brokenAnzeigenTemplate: "Defekte Dongles (Broken) anzeigen ({n} ausgeblendet)",
    autoRenewalBadge: "Auto-Renewal {datum}",
    autoRenewalBadgeTitel: "Verlängert sich laut Auto-Renewal-Report automatisch",
    keinAutoRenewal: "Kein Auto-Renewal",
    keinAutoRenewalTitel: "Endet im Zeitraum des Auto-Renewal-Reports, steht aber nicht darin – verlängert sich nicht automatisch",
    importAutoRenewalListe: "Auto-Renewal-Report",
    exportExcel: "Excel",
    exportExcelTitel: "Angezeigte Einträge als Excel-Datei herunterladen",
    exportFehler: "Export fehlgeschlagen.",
    exportBlattDongles: "Nicht zugeordnete Dongles",
    exportBlattVertraege: "Nicht zugeordnete Verträge",
    exportDateiDongles: "nicht-zugeordnete-dongles",
    exportDateiVertraege: "nicht-zugeordnete-lizenzvertraege",
    exportSpalteDongle: "Dongle-Nummer",
    exportSpalteSoftware: "Software",
    exportSpalteGruppe: "Gruppe",
    exportSpalteLizenznummern: "Zugehörige Lizenznummern",
    exportSpalteLizenznummer: "Lizenznummer",
    exportSpalteProdukt: "Produkt",
    exportSpalteVertragsende: "Vertragsende",
    exportSpalteStatus: "Status",
    exportSpalteDongleStatus: "Dongle",
    exportDongleFehlt: "Kein Dongle vorhanden",
    exportDongleOhneKunde: "Dongle ohne Kunde",
    exportBlattAlleDongles: "Dongles",
    exportDateiAlleDongles: "dongles",
    exportSpaltePaket: "Paket",
    exportSpalteKunde: "Kunde",
    exportSpalteFirma: "Firma",
    exportSpalteModule: "Module",
    exportSpalteRenewalBezahlt: "Renewal bezahlt",
    exportSpalteAutoRenewal: "Auto-Renewal",
    exportSpalteBuild: "Build",
    exportJa: "Ja",
    exportNein: "Nein",
    nichtZugeordneteLizenzenTemplate: "Nicht zugeordnete Lizenzen ({gefiltert}/{gesamt})",
    seriennummerFilterPlatzhalter: "Nach Seriennummer filtern…",
    keineTrefferFilter: "Keine Treffer für diesen Filter.",
    kundeWaehlen: "Kunde wählen…",
    unbenannt: "Unbenannt",
    zuweisen: "Zuweisen",
    wenigerAnzeigen: "Weniger anzeigen",
    alleAnzeigenTemplate: "Alle {n} anzeigen",
    nichtZugeordneteVertraegeTemplate: "Nicht zugeordnete Lizenzverträge ({gefiltert}/{gesamt})",
    bisPrefix: "bis",
    keineTreffer: "Keine Treffer.",
    nichtZugeordnet: "Nicht zugeordnet",
    softwareFilterAlle: "Alle Softwaretypen",
    kennzahlDongles: "Dongles",
    kennzahlNichtZugeordnet: "Nicht zugeordnet",
    kennzahlNichtZugeordnetHinweisTemplate: "{d} Dongles · {v} Verträge",
    kennzahlImport: "Letzter Datenimport",
    kennzahlImportHinweisTemplate: "Dongles {d} · Lizenzen {l}",
    importNie: "nie",
    importGeschaetzt: "geschätzt (aus älteren Daten abgeleitet)",
    importStandTitel: "Wie aktuell sind die Daten aus dem exocad-Portal?",
    importDongleListe: "Dongle-Liste",
    importLizenzListe: "Lizenzverträge (Ablaufdaten, Renewals)",
    importZuletzt: "Zuletzt importiert am",
    importNochNie: "Noch nie importiert",
    importStatusAktuell: "Aktuell",
    importStatusAelter: "Schon etwas älter",
    importStatusVeraltet: "Veraltet – bitte neu importieren",
    importStatusNie: "Fehlt",
    importHandlung: "So aktualisierst du die Daten: Im exocad-Portal die Exporte neu herunterladen und weiter unten über „Dongles/Module/Lizenzen aus Portal-Export importieren“ hochladen. Gelb heißt: älter als 14 Tage, rot: älter als 30 Tage.",
    kennzahlLaeuftAb: "Läuft ab / abgelaufen",
    kennzahlLaeuftAbHinweis: "aktiv, Ende in ≤ 30 Tagen oder überfällig",
    kennzahlRenewalOffen: "Renewal offen",
    kennzahlRenewalOffenHinweis: "davon noch nicht bezahlt",
    filterAufheben: "Filter aufheben",
    kachelFilterLabel: "Gefiltert nach Kennzahl",
    ablaufAbgelaufen: "abgelaufen",
    ablaufInTagenTemplate: "in {n} Tagen",
    untertabUebersicht: "Übersicht",
    untertabMitteilungen: "Mitteilungen",
    untertabZuordnung: "Import & Zuordnung",
    mitteilungSoftwareWaehlen: "Softwaretyp wählen…",
    mitteilungHinweis: "Wähle einen Softwaretyp (z.B. exoplan), um alle Kunden mit einem passenden Dongle anzuschreiben.",
    mitteilungKeineEmpfaenger: "Für diesen Softwaretyp sind keinem Kunden Dongles zugeordnet.",
    softwareAendernTitle: "Softwaretyp dieses Dongles ändern (z.B. exocad ↔ exoplan) – ein erneuter Import überschreibt das nicht",
    zuordnungAufheben: "Zuordnung aufheben",
    zuordnungAufhebenConfirmTemplate: "Zuordnung von Lizenz {seriennummer} zu {kunde} wirklich aufheben? Der Vertrag landet wieder im Pool \"Nicht zugeordnet\".",
    zuordnungAendernConfirmTemplate: "Lizenz {seriennummer} von {alt} zu {neu} umhängen?",
    fehlerDongleZuordnen: "Die Zuordnung konnte nicht gespeichert werden.",
    sucheSeriennummerProduktKunde: "Suche nach Seriennummer, Produkt oder Kunde…",
    buildLabel: "Build",
    buildFilterAlle: "Alle Softwarestände",
    statusFilterAlle: "Alle Status",
    buildFilterLabelTemplate: "Build {build}",
    updateEinladenButtonTemplate: "{n} Kunden zum Update einladen",
    updateEinladenLaedt: "Wird angelegt…",
    updateEinladenConfirmTemplate: "Für {n} Kunden je ein Ticket mit Update-Einladung anlegen?",
    updateEinladenErgebnisTemplate: "{n} Tickets angelegt.",
  },
  dongleVerwaltung: {
    wartungAktiv: "Wartungsvertrag aktiv",
    wartungInaktiv: "Wartungsvertrag inaktiv",
    wartungNichtGewuenscht: "Nicht gewünscht",
    seriennummerKopieren: "Seriennummer kopieren",
    fehlerLaden: "Dongles konnten nicht geladen werden.",
    seriennummerVergeben: "Diese Seriennummer ist in dieser Firma bereits vergeben.",
    fehlerAnlegen: "Dongle konnte nicht angelegt werden.",
    loeschenConfirmTemplate: 'Dongle "{seriennummer}" wirklich löschen? Zugehörige Module werden mitgelöscht, verknüpfte Tickets bleiben erhalten (verlieren nur den Link).',
    fehlerLoeschen: "Löschen fehlgeschlagen (Details in der Browser-Konsole).",
    modulExistiertBereits: "Dieses Modul gibt es bei diesem Dongle schon.",
    fehlerModulAnlegen: "Modul konnte nicht angelegt werden.",
    nochKeineDongles: "Noch keine Dongles/Lizenzen hinterlegt.",
    filterPlatzhalterTemplate: "Nach Seriennummer filtern… ({n} Dongles)",
    keineTrefferFilter: "Keine Treffer für diesen Filter.",
    bisPrefix: "bis",
    buildLabel: "Build",
    importHinweis: "Import-Hinweis:",
    wartungsvertragLabel: "Wartungsvertrag",
    freiminutenLabel: "Ticket-Freiminuten/Monat",
    lizenzvertragLabel: "Lizenzvertrag (Laufzeit)",
    verknuepfungLoesen: "Verknüpfung lösen",
    renewalBezahlt: "✓ Renewal bezahlt",
    renewalOffen: "✗ Renewal offen",
    renewalBezahltHinweis: "Klicken zum Umschalten – ob das exocad-Renewal für die aktuelle Laufzeit bezahlt wurde (Voraussetzung für Support). Wird automatisch zurückgesetzt, sobald ein Import ein neues Vertragsende einträgt.",
    historieAnzeigen: "Historie anzeigen",
    historieAusblenden: "Historie ausblenden",
    historieLaedt: "Lädt…",
    historieLeer: "Noch keine früheren Renewal-Perioden erfasst.",
    laufzeit: "Laufzeit",
    tageSuffix: "Tage",
    abgelaufen: "(abgelaufen)",
    lizenzvertragWaehlen: "Lizenzvertrag wählen…",
    bisTemplate: " – bis {datum}",
    verknuepfen: "Verknüpfen",
    keineUnverknuepftenVertraege: "Keine (noch nicht verknüpften) Lizenzverträge bei diesem Kunden hinterlegt. Diese kommen aus dem zweiten exocad-Import (license_history) und werden getrennt von den Dongles importiert.",
    softwareModuleLabel: "Software-Module",
    reinInformativ: "(rein informativ)",
    entfernen: "Entfernen",
    neuesModulPlatzhalter: "z.B. ImplantModule",
    dongleLoeschen: "Dongle löschen",
    wenigerAnzeigen: "Weniger anzeigen",
    alleAnzeigenTemplate: "Alle {n} anzeigen",
    seriennummerPlatzhalter: "Seriennummer",
    softwarePlatzhalter: "Software",
    anlegen: "Anlegen",
    abbrechen: "Abbrechen",
    dongleHinzufuegen: "+ Dongle/Lizenz hinzufügen",
  },
  autoRenewal: {
    letzterImport: "Letzter Import",
    reportVom: "Report vom {d}",
    nochNie: "Noch kein Report importiert.",
    label: "Auto-Renewal-Report abgleichen",
    sub: "exocad-Portal → Auto-Renewal-Report (.xlsx). Zeigt vorab, welche Verträge sich automatisch verlängern und welche nicht.",
    dateiWaehlen: "Report-Datei wählen …",
    liest: "Datei wird geprüft …",
    fehlerLesen: "Die Datei konnte nicht gelesen werden. Bitte die .xlsx aus dem exocad-Portal verwenden.",
    fehlerSpalten: "Die Spalten „Serial Number“ und „Auto-renewal Date“ wurden nicht gefunden.",
    fehlerLeer: "Die Datei enthält keine Zeilen mit Seriennummer und Auto-Renewal-Datum.",
    fehlerSpeichern: "Speichern fehlgeschlagen. Bitte erneut versuchen.",
    sumImReport: "Im Report",
    sumNeu: "Datum wird gesetzt",
    sumUnveraendert: "Schon aktuell",
    sumFehlt: "Fehlen im Report",
    zeitraum: "Der Report deckt Auto-Renewals vom {von} bis {bis} ab.",
    fehltTitel: "Aktive Verträge ohne Auto-Renewal",
    fehltHinweis: "Diese Verträge enden im Zeitraum des Reports, stehen aber nicht darin – sie verlängern sich nicht automatisch.",
    nichtImSystemTitel: "Im Report, aber nicht im System (werden übersprungen)",
    abweichungTitel: "Abweichende Vertragsdaten (werden nicht geändert)",
    entfernenHinweis: "{n} Verträge hatten bisher ein Auto-Renewal-Datum und stehen im neuen Report nicht mehr – das Datum wird entfernt.",
    uebernehmen: "Report übernehmen ({n} Änderungen)",
    speichert: "Speichert …",
    abbrechen: "Abbrechen",
    fertig: "Fertig",
    ergebnis: "Report übernommen: {n} Verträge aktualisiert, {f} aktive Verträge ohne Auto-Renewal markiert.",
    ende: "Ende",
    start: "Start",
    system: "System",
    report: "Report",
    autoRenewal: "Auto-Renewal",
    ohneKunde: "ohne Kunde",
    renewalBezahlt: "Renewal bezahlt",
    renewalOffen: "Renewal offen",
  },
  dongleImport: {
    feldSeriennummerDongle: "Seriennummer (Dongle)",
    feldModulname: "Modulname",
    feldLieferdatum: "Lieferdatum",
    feldActivationKey: "Activation Key",
    feldArtikelnummer: "Artikelnummer",
    feldGruppenhinweis: "Kunden-/Gruppenhinweis",
    feldSeriennummerLizenz: "Seriennummer (Lizenz)",
    feldProduktname: "Produktname",
    feldLizenztyp: "Lizenztyp",
    feldVertragsbeginn: "Vertragsbeginn",
    feldVertragsende: "Vertragsende / Ablauf",
    feldAktiviertAm: "Aktiviert am",
    feldStatus: "Status",
    feldFreierZeitraumBis: "Freier Zeitraum bis",
    feldLizenzAttribut: "Lizenz-Attribut",
    feldAktuelleBuild: "Aktuelle Engine-Build",
    feldMaxErlaubteBuild: "Maximal erlaubte Engine-Build",
    dateiLeerFehler: "Datei konnte nicht gelesen werden oder ist leer.",
    spalteZuordnenFehlerTemplate: 'Bitte Spalte für "{label}" zuordnen.',
    importFehlgeschlagen: "Import fehlgeschlagen (Details in der Browser-Konsole).",
    oeffnenButton: "Dongles/Module/Lizenzen aus Portal-Export importieren",
    titel: "Portal-Export importieren",
    schliessen: "Schließen",
    ergebnisDongleTemplate: '✓ Import abgeschlossen: {neu} neue Dongles angelegt (im Pool „Nicht zugeordnet"), {bestehend} bestehende Dongles unverändert, {module} Module verarbeitet.',
    ergebnisLizenzTemplate: '✓ Import abgeschlossen: {neu} neue Lizenzverträge angelegt (im Pool „Nicht zugeordnet"), {aktualisiert} bestehende Lizenzverträge aktualisiert (Vertragsende/Status).',
    weitereDateiImportieren: "Weitere Datei importieren",
    dateiAuswaehlenLabel: "CSV-Datei auswählen",
    dateiInfoTemplate: "{dateiname} · {n} Zeilen erkannt ·",
    erkanntAlsLizenz: "erkannt als Lizenzvertrags-Export",
    erkanntAlsDongle: "erkannt als Dongle-/Modul-Export",
    spaltenZuordnen: "Spalten zuordnen",
    nichtZuordnen: "— nicht zuordnen —",
    prueft: "Prüft…",
    vorschauBerechnen: "Vorschau berechnen",
    vorschauDongleTemplate: "{n} Dongles ({neu} neu, {bestehend} bestehend), {module} Modul-Zeilen werden verarbeitet.",
    vorschauDongleHinweis: "Neue Dongles landen zunächst unzugeordnet und müssen einem Kunden zugewiesen werden. Bestehende Dongles (Wartungsvertrag, Freiminuten) bleiben unverändert.",
    vorschauLizenzTemplate: "{n} Lizenzverträge ({neu} neu, {bestehend} bestehend/aktualisiert).",
    vorschauLizenzHinweis: "Neue Lizenzverträge landen zunächst unzugeordnet. Bestehende Verträge werden mit Vertragsende/Status aus dem Export aktualisiert; eine bereits erfolgte Kundenzuordnung bleibt erhalten.",
    uebersprungenTemplate: "{n} Zeilen übersprungen (Pflichtfeld fehlt).",
    importiert: "Importiert…",
    jetztImportieren: "Jetzt importieren",
  },
  datenschutzSeite: {
    titelTemplate: "Datenschutzerklärung{firma}",
    keinTextHinterlegt: "Für diese Firma wurde noch keine Datenschutzerklärung hinterlegt.",
  },
  changelog: {
    wasIstNeu: "Was ist neu?",
    aenderungsverlauf: "Änderungsverlauf",
  },
  zugangsBestaetigen: {
    linkUngueltig: "Dieser Link ist ungültig.",
    fastGeschafft: "Fast geschafft – ein letzter Klick, um deinen Zugang zu aktivieren.",
    zwischenschrittHinweis: "Dieser Zwischenschritt sorgt dafür, dass WhatsApp & Co. deinen Link nicht schon beim Erzeugen einer Vorschau verbrauchen.",
    oeffne: "Öffne…",
    zugangAktivieren: "Zugang aktivieren",
  },
  kundenHardware: {
    fehlerHinzufuegen: "Konnte nicht hinzugefügt werden.",
    keineKategorien: "Noch keine Hardware-Kategorien definiert (Verwaltung → Werkzeuge → Hardware-Kategorien).",
    eigenerWertPlatzhalter: "Eigener Wert…",
  },
  kundenTodoListe: {
    fehlerHinzufuegen: "Todo konnte nicht hinzugefügt werden.",
    offeneTodosTemplate: "Offene Todos dieses Kunden ({n})",
    weitereTemplate: "+{n} weitere…",
    loeschen: "Löschen",
    neuesTodoPlatzhalter: "Neues Todo…",
  },
  zugangsdatenBox: {
    accountAngelegtTitel: "Account angelegt – Zugangsdaten weitergeben:",
    linkErzeugtTitel: "Link erzeugt – weitergeben:",
    linkBestaetigungHinweis: "Der Link öffnet zuerst eine Bestätigungsseite – so verbraucht eine WhatsApp-Vorschau ihn nicht versehentlich, bevor die Person selbst klickt.",
    perWhatsapp: "Per WhatsApp senden",
    perEmail: "Per E-Mail senden",
    kopiertHaken: "Kopiert ✓",
    kopieren: "Kopieren",
    ausblenden: "Ausblenden",
    keineTelefonnummerHinweis: "Keine Telefonnummer hinterlegt – WhatsApp öffnet sich ohne vorausgewählten Empfänger, Nummer dann manuell eintragen.",
  },
  meineTickets: {
    laedt: "Lädt…",
    nochKeineAnfragen: "Du hast noch keine Anfragen gestellt.",
    suchePlatzhalter: "Anfragen durchsuchen…",
    keineTrefferTemplate: 'Keine Treffer für „{begriff}".',
    wartetAufDich: "Wartet auf dich",
  },
  faqSeite: {
    titel: "Häufige Fragen",
    beschreibung: "Finde schnell Antworten auf häufige Fragen.",
    suchePlatzhalter: "Frage suchen…",
    alle: "Alle",
    keineTrefferTemplate: 'Keine Treffer für „{begriff}".',
  },
  faqOeffentlich: {
    seiteExistiertNicht: "Diese Seite existiert nicht.",
    titel: "Häufige Fragen",
    beschreibung: "Hier findest du Antworten auf die häufigsten Fragen.",
    suchePlatzhalter: "Frage suchen…",
    alle: "Alle",
    keineTrefferTemplate: 'Keine Treffer für „{begriff}".',
    nochKeineEintraege: "Noch keine FAQ-Einträge vorhanden.",
    keineAntwortGefunden: "Keine Antwort gefunden?",
    anfrageStellen: "Anfrage stellen →",
  },
  kundenAuswahl: {
    kundeWaehlen: "Kunde wählen…",
    kundeSuchen: "Kunde suchen…",
    unbenannt: "Unbenannt",
    keineTreffer: "Keine Treffer.",
    neuerKunde: "+ Neuer Kunde",
    neuenKundenAnlegen: "Neuen Kunden anlegen",
    vornamePflicht: "Vorname*",
    nachname: "Nachname",
    emailPflicht: "E-Mail*",
    telefonOptional: "Telefon (optional)",
    vornameEmailPflichtFehler: "Bitte mindestens Vorname und E-Mail angeben.",
    anlegenFehlgeschlagen: "Anlegen fehlgeschlagen",
    wirdAngelegt: "Wird angelegt…",
    anlegenUndAuswaehlen: "Anlegen & auswählen",
    zurueck: "Zurück",
    nochKeineKunden: 'Noch keine Kunden vorhanden – über "Kunde wählen" → "+ Neuer Kunde" direkt anlegen.',
  },
  ticketMerge: {
    zusammenfuehrenTitle: "Mit anderem Ticket zusammenführen",
    zusammenfuehrenButton: "🔗 Zusammenführen",
    zielTicketWaehlenFehler: "Bitte ein Ziel-Ticket auswählen.",
    fehlerZusammenfuehren: "Fehler beim Zusammenführen.",
    titelTemplate: "Ticket #{nr} zusammenführen",
    beschreibung: "Das aktuelle Ticket wird geschlossen und als Duplikat des gewählten Ziel-Tickets markiert. Nachrichten bleiben erhalten.",
    zielTicketWaehlen: "Ziel-Ticket wählen…",
    fuehreZusammen: "Führe zusammen…",
    zusammenfuehren: "Zusammenführen",
    abbrechen: "Abbrechen",
  },
  zusammengefuehrteTickets: {
    titel: "Zusammengeführte Tickets",
    zusammengefuehrtAmPrefix: "zusammengeführt am",
    laedt: "Lädt…",
    keineNachrichten: "Keine Nachrichten.",
    kunde: "Kunde",
  },
  lizenzVerlaengerungen: {
    titel: "Lizenz-Ablauf-Erinnerungen",
    fristLabel: "Frist für die Erinnerung",
    tageVorVertragsende: "Tage vor Vertragsende",
    erinnerungSendenAn: "Erinnerung senden an",
    erinnerungEmailPlatzhalter: "leer = alle Org-Admins dieser Firma",
    erinnerungHinweis: "Aktive Lizenzverträge, deren Vertragsende innerhalb der Frist liegt, erscheinen unten und werden per E-Mail-Erinnerung gemeldet (kein automatischer Rechnungsversand, Kunden werden nie kontaktiert). Leer lassen = an alle Org-Admins; sonst nur an diese eine Adresse (z.B. Support-Postfach oder eine bestimmte Person).",
    monatsberichtLabel: "Zusätzlich monatlichen Sammelbericht senden",
    monatsberichtHinweis: "Am 1. jeden Monats geht eine Mail mit allen Lizenz-Verlängerungen des laufenden Monats raus (an dieselbe Adresse wie oben, sonst alle Org-Admins) – zusätzlich zu den einzelnen Ablauf-Erinnerungen oben.",
    speichert: "Speichert…",
    speichern: "Speichern",
    fehlerSpeichern: "Fehler beim Speichern.",
    gespeichert: "Gespeichert.",
    baldFaelligTemplate: "Bald fällige Lizenzverlängerungen ({n})",
    keineFaelligenLizenzen: "Aktuell keine Lizenzen, die innerhalb der Frist ablaufen.",
    unbenannt: "Unbenannt",
    bisPrefix: "bis",
    tageSuffix: "Tage",
    abgelaufen: "(abgelaufen)",
  },
  kiAssistent: {
    fehlerFallback: "KI-Aufruf fehlgeschlagen.",
    titel: "KI-Assistent",
    stimmungLabel: "Stimmung:",
    stimmungPositiv: "positiv",
    stimmungNeutral: "neutral",
    stimmungFrustriert: "frustriert",
    stimmungDringend: "dringend",
    zusammenfassungTitel: "📋 Zusammenfassung",
    zusammenfassungUebernehmen: "Ins Notizfeld übernehmen",
    stimmungAnalysieren: "Stimmung analysieren",
    zusammenfassen: "Zusammenfassen",
    antwortVorschlagen: "Antwort vorschlagen",
    tagsVorschlagen: "Tags vorschlagen",
    analysiere: "Analysiere…",
    hinweis: "Powered by Claude · Vorschläge immer prüfen bevor sie gesendet werden",
  },
  neuesTicketIntern: {
    fehlerKundeUndTitel: "Bitte Kunde und Titel angeben.",
    fehlerAnlegen: "Anlegen fehlgeschlagen.",
    titel: "Neues Ticket anlegen",
    kunde: "Kunde",
    dongleLabel: "Dongle / Lizenz",
    optional: "(optional)",
    keinDongle: "Kein Dongle zugeordnet",
    dongleHinweis: "Hilft später bei der Abrechnung (Freiminuten pro Lizenz).",
    vorlageVerwenden: "Vorlage verwenden (optional)",
    vorlageAuswaehlen: "📋 Vorlage auswählen…",
    vorlageHinweis: "Füllt Titel, Beschreibung und Priorität vor – alles bleibt danach bearbeitbar.",
    titelLabel: "Titel",
    titelPlatzhalter: 'z.B. "Drucker im Büro offline"',
    beschreibungLabel: "Beschreibung",
    beschreibungPlatzhalter: "z.B. was am Telefon berichtet wurde",
    zuweisenAn: "Zuweisen an",
    nichtZugewiesen: "Nicht zugewiesen",
    unbenannt: "Unbenannt",
    ich: " (ich)",
    prioritaetLabel: "Priorität",
    wirdAngelegt: "Wird angelegt…",
    ticketAnlegen: "Ticket anlegen",
    abbrechen: "Abbrechen",
    renewalOffenWarnung: "⚠ Renewal offen – Kunde hat für die aktuelle Lizenzperiode dieses Dongles noch nicht bezahlt.",
  },
  dateiAuswahl: {
    dateiAnhaengen: "Datei anhängen",
    hierherZiehen: "(oder hierher ziehen)",
    hierLoslassen: "Datei hier loslassen zum Anhängen…",
  },
  firmenInfo: {
    laedt: "Lädt…",
    unserTeam: "Unser Team",
    unbenannt: "Unbenannt",
    rolleTechniker: "Techniker",
    rolleAdmin: "Admin",
  },
  zeiterfassung: {
    titel: "Zeiterfassung",
    laeuftSeitTemplate: "läuft seit {n} Min.",
    gestartetTemplate: "gestartet {zeit}",
    uhr: "Uhr",
    stop: "Stop",
    start: "Start",
    beschreibungLaeuftPlatzhalter: "Was wird gerade gemacht? (optional)",
    manuelleEingabeAusblenden: "▲ Manuelle Eingabe ausblenden",
    zeitManuellEintragen: "▼ Zeit manuell eintragen",
    minutenPlatzhalter: "Min.",
    beschreibungPlatzhalter: "Beschreibung",
  },
  buzzerSoundEinstellung: {
    titel: "🔊 Buzzer-Sound",
    beschreibung: "Der Sound beim Starten/Stoppen der Zeiterfassung. Klick auf ein Preset spielt es direkt vor.",
    presetKlassisch: "🎵 Klassisch (Dreiklang)",
    presetArcade: "👾 Arcade (Retro-Blips)",
    presetGlocke: "🔔 Glocke",
    presetHorn: "📯 Horn",
    presetEigene: "📁 Eigene Sounds",
    fehlerZuGross: "Datei zu groß – maximal 1 MB.",
    fehlerKeinAudio: "Bitte eine Audio-Datei wählen (MP3, WAV, OGG).",
    startSound: "Start-Sound",
    stopSound: "Stop-Sound",
    hochgeladen: "✓ Hochgeladen",
    nochKeiner: "Noch keiner",
    laedtKurz: "…",
    hochladen: "Hochladen",
    startSoundHochgeladen: "Start-Sound hochgeladen.",
    stopSoundHochgeladen: "Stop-Sound hochgeladen.",
    fehlerUploadTemplate: "Upload fehlgeschlagen: {fehler}",
    formatHinweis: "MP3, WAV oder OGG · max. 1 MB · am besten kurz (unter 2 Sekunden)",
  },
  lizenzAbrechnung: {
    pdf: "PDF erstellen",
    pdfFehler: "Das PDF konnte nicht erstellt werden.",
    pdfTitel: "Abrechnungsübersicht Lizenz-Renewal",
    pdfEntwurf: "ENTWURF",
    pdfEinleitung: (produkt, datum) => `Verlängerung von ${produkt} um 12 Monate zum ${datum}:`,
    pdfDatum: "Datum",
    pdfVertragsende: "Renewal zum",
    pdfEndkunde: "Endkunde",
    pdfIhreUstId: "Ihre USt-IdNr.",
    pdfPos: "Pos.",
    pdfLeistung: "Leistung",
    pdfBetrag: "Betrag netto",
    pdfZwischensumme: "Zwischensumme",
    pdfReverse: "Steuerschuldnerschaft des Leistungsempfängers (Reverse Charge).",
    pdfZzglUst: "Alle Beträge netto, zuzüglich der gesetzlichen Umsatzsteuer, soweit diese anfällt.",
    pdfKeineRechnung: "Diese Übersicht ist keine Rechnung im Sinne des § 14 UStG.",
    pdfSeite: (nr, von) => `Seite ${nr} von ${von}`,
    pdfUstId: "USt-IdNr.",
    pdfSteuernr: "Steuernr.",
    pdfDatei: "Abrechnung",
    pdfFehltPreis: "• Mindestens eine Position hat keinen Preis und erscheint mit 0,00 €.",
    pdfFehltAnschrift: "• Für den Empfänger ist keine vollständige Anschrift hinterlegt.",
    pdfFehltAngaben: "• Steuernummer bzw. USt-IdNr. fehlen (Verwaltung → Firma → Briefkopf).",
    pdfTrotzdem: "PDF trotzdem erstellen?",
    preisExportDatei: "Preisliste",
    preisExport: "Excel-Export",
    spalteArt: "Art",
    spalteArtikelNr: "Artikelnummer",
    spalteAufschlag: "Aufschlag %",
    paketEinzahl: "Paket",
    modulEinzahl: "Zusatzmodul",
    hilfe6Titel: "PDF und Excel",
    hilfe6Text: "In der aufgeklappten Zeile erzeugt „PDF erstellen“ eine Abrechnungsübersicht mit deinem Logo, deiner Anschrift und den rechtlichen Angaben – nur Verkaufspreise, keine Einkaufspreise. Die Angaben pflegst du unter Verwaltung → Firma → Briefkopf, die Anschrift von Subresellern unter Verwaltung → 🔧 Werkzeuge. Solange ein Vorgang offen ist, steht „Entwurf“ darauf. Die Preisliste eines Jahres exportierst du im Reiter „Preisliste & Rabatte“ als Excel.",
    titel: "Lizenzabrechnung",
    untertitel: "Jährliche exocad-Renewals: was fällig wird und was du dafür verrechnest. Alle Beträge netto.",
    tabRenewals: "Fällige Renewals",
    tabPreise: "Preisliste & Rabatte",
    laedt: "Lädt…",
    anleitungTitel: "So funktioniert die Lizenzabrechnung",
    hilfe1Titel: "Was in der Liste erscheint",
    hilfe1Text: "Jeder aktive Lizenzvertrag erscheint 30 Tage vor seinem Vertragsende; mit der Auswahl oben schaust du weiter voraus. Überfällige bleiben sichtbar, auch wenn der Import den Vertrag schon verlängert hat. Test-Lizenzen werden nicht berechnet, „Test (fee-based)“ schon. Gekündigte, defekte oder inaktive Verträge entfallen.",
    hilfe2Titel: "So wird gerechnet",
    hilfe2Text: "Jahresbetrag = Paket (Core oder Bundle) plus jedes am Dongle aktive Zusatzmodul, das nicht im Paket steckt. Perpetual wird mit dem Upgrade-Vertrag berechnet, Flex mit der Jahresgebühr. Es gilt die Preisliste, die am Fälligkeitstag gültig ist (Datum „Gültig ab“).",
    hilfe3Titel: "Rechnungsempfänger und Verkaufspreis",
    hilfe3Text: "Hat der Kunde einen Subreseller (Verwaltung → Kunden), geht die Rechnung an diesen. Ausgangspunkt ist der empfohlene Verkaufspreis (UVP). Anpassen kannst du in vier Stufen, die genauere gewinnt: Aufschlag je Produktlinie, fester Preis je Artikel, Rabatt je Empfänger, Änderung an der einzelnen Position.",
    hilfe4Titel: "Abarbeiten",
    hilfe4Text: "Zeile aufklappen, prüfen, bei Bedarf Preis oder Rabatt ändern. „Als geprüft“ merkt sie vor, „Als abgerechnet“ friert Empfänger und Preise ein, „Nicht berechnen“ nimmt sie heraus. Alles lässt sich wieder öffnen. Der Excel-Export enthält Einkaufspreise nur mit dem Haken „mit Einkaufspreisen“.",
    hilfe5Titel: "Preisliste pflegen",
    hilfe5Text: "Im Reiter „Preisliste & Rabatte“ änderst du Einkaufspreis, UVP und „Mein VK“ (leer = UVP plus Aufschlag). Kommt eine neue exocad-Liste, unter „Neue Preisliste gültig ab“ das Startdatum wählen, anlegen und dann die Preise eintragen. Das Startdatum lässt sich auch nachträglich ändern. Unter „Ohne Listenpreis“ steht, was noch keinen Preis hat.",
    hilfeHinweis: "Dies ist eine Rechnungsvorbereitung: Es wird keine Rechnung erzeugt oder verschickt. Einkaufspreise sind nur für Admins sichtbar. Bei exocad kann nur bis einen Monat vor Vertragsende gekündigt werden – willst du den Kunden vorher fragen, wähle „Nächste 90 Tage“.",
    horizont30: "Nächste 30 Tage",
    horizont90: "Nächste 90 Tage",
    horizont365: "Nächste 12 Monate",
    statusZuErledigen: "Zu erledigen",
    statusOffen: "offen",
    statusGeprueft: "geprüft",
    statusAbgerechnet: "abgerechnet",
    statusEntfaellt: "entfällt",
    statusAlle: "Alle",
    ohneStatus: "ohne Status",
    alleEmpfaenger: "Alle Empfänger",
    suchePlatzhalter: "Kunde, Dongle, Lizenznummer …",
    excel: "Excel-Export",
    mitEk: "mit Einkaufspreisen",
    kpiVerkauf: "Verkauf (netto)",
    kpiEinkauf: "Einkauf bei exocad",
    kpiMarge: "Marge",
    keineEintraege: "Für diese Auswahl ist nichts fällig.",
    spalteEmpfaenger: "Rechnung an",
    spalteKunde: "Kunde",
    spalteLizenz: "Lizenz",
    spalteDongle: "Dongle",
    spalteLizenzNr: "Lizenznummer",
    spalteProdukt: "Produkt",
    spalteModell: "Lizenzmodell",
    spalteFaellig: "Fällig",
    spalteStand: "Stand",
    spaltePositionen: "Positionen",
    spaltePosition: "Position",
    spalteEk: "EK",
    spalteUvp: "UVP",
    spalteVk: "VK netto",
    spalteListe: "Summe vor Rabatt",
    spalteRabatt: "Rabatt %",
    spalteMarge: "Marge",
    spalteArtikel: "Artikel",
    spalteMeinVk: "Mein VK",
    exportBlatt: "Lizenzabrechnung",
    exportDatei: "lizenzabrechnung",
    details: "Details",
    fuerKunde: (name) => `für ${name}`,
    plusModule: (n) => (n === 1 ? "+ 1 Modul" : `+ ${n} Module`),
    keinKunde: "Kein Kunde zugeordnet",
    warnOhnePreis: "Ohne Listenpreis",
    warnPaket: "Paket unbekannt",
    warnDongle: "Module unbekannt",
    paketUnbekanntText: "Der Inhalt dieses Pakets steht in keiner Preisliste. Zusatzmodule werden deshalb nicht einzeln berechnet.",
    ohneDongleText: "Dem Vertrag ist kein Dongle zugeordnet, Zusatzmodule fehlen deshalb.",
    ueberfaellig: "überfällig",
    angepasst: "angepasst",
    preisliste: (datum) => `Preisliste ab ${datum}`,
    entfaelltStatus: (grund) => `Wird nicht berechnet: Vertrag ist „${grund}“.`,
    abgerechnetAm: (datum) => `Abgerechnet am ${datum} – Preise eingefroren.`,
    rabattZeile: (prozent) => `Rabatt ${prozent} %`,
    netto: "Netto",
    mwst: (prozent) => `MwSt. ${prozent} %`,
    brutto: "Brutto",
    keineMwst: "Für Subreseller ist kein MwSt.-Satz hinterlegt, daher nur netto.",
    rabattFeld: "Rabatt %",
    alsGeprueft: "Als geprüft",
    alsAbgerechnet: "Als abgerechnet",
    nichtBerechnen: "Nicht berechnen",
    zurueckAufOffen: "Wieder öffnen",
    bestaetigeAbrechnen: (betrag, empfaenger) => `${betrag} netto an ${empfaenger} als abgerechnet markieren? Die Preise werden dabei eingefroren.`,
    bestaetigeOhnePreis: "Achtung: Mindestens eine Position hat keinen Preis und geht mit 0 € ein.",
    bestaetigeZurueck: "Abrechnung wieder öffnen? Die eingefrorenen Preise werden verworfen und neu berechnet.",
    fehlerSpeichern: "Speichern fehlgeschlagen.",
    testHinweis: (n) => `Test-Lizenzen im Zeitraum, die nicht berechnet werden: ${n}`,
    produktlinie: "Produktlinie",
    gueltigAb: "Gültig ab",
    gueltigAbHinweis: "Maßgeblich ist der Fälligkeitstag des Renewals: Ab diesem Tag gilt die neue Liste, davor die bisherige. Bereits abgerechnete Vorgänge ändern sich nicht.",
    aktuell: "aktuell",
    neueListeAb: "Neue Preisliste gültig ab",
    neueListe: "Anlegen",
    alleLinien: "für alle Produktlinien",
    listeGibtEsSchon: "Für dieses Datum gibt es schon eine Preisliste.",
    bestaetigeNeueListe: (datum, linien) => `Neue Preisliste ab ${datum} für ${linien} anlegen? Sie beginnt als Kopie der davor gültigen Liste.`,
    aufschlag: (linie) => `Aufschlag auf UVP für ${linie}`,
    aufschlagHinweis: "Negativ = Nachlass. Feste Preise unter „Mein VK“ bleiben unverändert.",
    jaehrlich: "Jahrespreise ab dem 2. Jahr (Renewal).",
    pakete: "Pakete",
    zusatzmodule: "Zusatzmodule",
    keinePreisliste: "Noch keine Preisliste hinterlegt.",
    ohnePreisTitel: "Ohne Listenpreis",
    ohnePreisText: "Kommt bei fälligen Lizenzen vor, steht aber in keiner Preisliste und zählt derzeit 0 €.",
    preisAnlegen: "Preis anlegen",
    rabattTitel: "Rabatt je Rechnungsempfänger",
    rabattText: "Gilt für jede Abrechnung dieses Empfängers, solange an der Position nichts anderes eingetragen ist.",
    empfaengerWaehlen: "Empfänger hinzufügen …",
    subreseller: "Subreseller",
  },
  howTo: {
    internTitelLizenz: "Lizenzabrechnung (Admins)",
    internTextLizenz: "Das Lizenzabrechnungs-Symbol in der linken Leiste zeigt die fälligen exocad-Renewals (30 Tage im Voraus) mit berechnetem Verkaufspreis, Einkaufspreis und Marge. Zeile aufklappen, prüfen, als abgerechnet markieren, als PDF mit deinem Briefkopf erstellen oder als Excel exportieren. Die rechtlichen Angaben für den Briefkopf trägst du unter Verwaltung → Firma ein. Preise und Rabatte pflegst du im Reiter „Preisliste & Rabatte“ (auch als Excel exportierbar); die ausführliche Anleitung steht oben auf der Seite.",
    internTitel1: "Ticketübersicht",
    internText1: "Alle Anfragen der Firma auf einen Blick. Über die Chips oben filtern (Nur meine, SLA verletzt, Status, Priorität) und über die Suche nach Titel, Kunde, Nr. oder direkt im Nachrichtenverlauf suchen.",
    internTitel2: "Ticket bearbeiten",
    internText2: "Status ändern, einem Techniker zuweisen, öffentlich (für den Kunden sichtbar) oder intern (nur fürs Team) antworten. Dateien können per Drag & Drop angehängt werden.",
    internTitel3: "Schnelle Antworten",
    internText3: "Unter Verwaltung → Werkzeuge stehen Vorlagen (fertige Antworttexte) und Makros (mehrere Aktionen auf einmal, z.B. Status + Antwort) bereit.",
    internTitel4: "SLA & Eskalation",
    internText4: "Ist für die Firma eine SLA-Frist hinterlegt, zeigt das Ticket eine Reaktions- und Lösungsfrist. Wird eine Frist gerissen, erscheint automatisch eine Warnung im Ticket und eine E-Mail geht an den zuständigen Techniker bzw. die Admins.",
    internTitel5: "Dashboard",
    internText5: "Kennzahlen zu Ticketaufkommen, Reaktionszeiten und SLA-Einhaltung – zu finden über das Balken-Symbol in der linken Leiste.",
    internTitel6: "Kunden-Dokumente",
    internText6: "In der Kundenverwaltung lassen sich pro Kunde Dokumente hochladen (unabhängig von Tickets), z.B. Wartungsverträge oder Rechnungen. Kategorien dafür legt man unter Verwaltung → Werkzeuge frei an und kann sie jederzeit umbenennen.",
    kundeTitel1: "Neue Anfrage stellen",
    kundeText1: 'Über "+ Neue Anfrage" ein Anliegen kurz beschreiben. Das Team meldet sich direkt im Ticket zurück.',
    kundeTitel2: "Status verfolgen",
    kundeText2: "Der Bearbeitungsstand (Offen, In Bearbeitung, Wartet auf dich, Gelöst) ist jederzeit live sichtbar – keine Nachfrage per Telefon nötig.",
    kundeTitel3: "Antworten & Dateien",
    kundeText3: "Auf Rückfragen direkt im Ticket antworten, auch Dateien (z.B. Fotos) lassen sich anhängen.",
    kundeTitel4: "Häufige Fragen",
    kundeText4: "Unter dem FAQ-Bereich stehen Antworten auf die häufigsten Fragen – oft schneller als eine neue Anfrage zu stellen.",
    alsAppInstallieren: "Als App installieren",
    installHinweisText: "Das Ticketsystem lässt sich wie eine normale App auf dem Gerät ablegen – eigenes Symbol, Vollbild, kein Suchen im Browser. Die Daten sind dieselben wie hier.",
    wirdInstalliert: "Wird installiert…",
    jetztInstallieren: "Jetzt installieren",
    abgebrochenHinweis: "Abgebrochen – du kannst es hier jederzeit erneut versuchen.",
    anleitungTooltip: "Anleitung: So funktioniert das Ticketsystem",
    dialogTitel: "So funktioniert das Ticketsystem",
    verstanden: "Verstanden",
    iosVor: "Auf iPhone/iPad in",
    iosSafari: "Safari",
    iosMid1: "unten auf das Teilen-Symbol",
    iosMid2: "tippen, dann",
    iosZumHome: '„Zum Home-Bildschirm"',
    iosNach: "wählen. Danach startet das Ticketsystem wie eine normale App – mit denselben Daten wie hier.",
    andereVor: "Im Browser-Menü (⋮ bzw. ···) gibt es den Eintrag",
    andereAppInstallieren: '„App installieren"',
    andereOder: "oder",
    andereZumStartbildschirm: '„Zum Startbildschirm hinzufügen"',
    andereNach: "– am Computer oft auch als kleines Symbol rechts in der Adressleiste. Danach startet das Ticketsystem wie eine normale App, mit denselben Daten wie hier.",
  },
  superAdminUebersicht: {
    titel: "Alle Firmen",
    neueFirmaAnlegen: "Neue Firma anlegen",
    firmaNamePlatzhalter: "Name der neuen Firma",
    anlegen: "Anlegen",
    fehlerAnlegen: "Anlegen fehlgeschlagen.",
    erfolgAngelegt: "Firma angelegt. Lege als Nächstes einen Org-Admin für sie an.",
    kopiert: "✓",
    kopieren: "Kopieren",
    hinweisNaechsterSchritt: "Lege als Nächstes einen Org-Admin für die neue Firma an, damit sie sich einloggen kann.",
    anleitungAdminAnlegen: 'Nach dem Anlegen: Firma unten öffnen → Verwaltung → "+ Mitarbeiter anlegen" mit Rolle "Org-Admin", um der Firma einen eigenen Admin zu geben.',
    keinAdminZugewiesen: "Noch kein Admin zugewiesen",
    unbenannt: "Unbenannt",
  },
  superAdminDashboard: {
    titel: "Super-Admin Dashboard",
    firmen: "Firmen",
    ticketsGesamt: "Tickets gesamt",
    aktiveNutzer: "Aktive Nutzer",
    firmenUebersicht: "Firmen-Übersicht",
    laedt: "Lädt…",
    nutzer: "Nutzer",
    letzteAktivitaet: "letzte Aktivität",
    tickets: "Tickets",
    offen: "Offen",
    keineFirmen: "Noch keine Firmen angelegt.",
  },
  produktVerwaltung: {
    titel: "🛒 Meine Produkte & Leistungen",
    neu: "+ Neu",
    hinweisText: "Hinterlege häufig abgerechnete Produkte und Leistungen – bei der Rechnung wählst du sie dann direkt aus.",
    bezeichnungPlatzhalter: "Bezeichnung (z.B. SSD 500GB, Vor-Ort-Einsatz)",
    beschreibungPlatzhalter: "Beschreibung (optional)",
    einzelpreis: "Einzelpreis (€, netto)",
    einheit: "Einheit",
    fehlerPflichtfelder: "Bezeichnung und Preis sind Pflichtfelder.",
    fehlerPreis: "Ungültiger Preis.",
    fehlerSpeichern: "Fehler beim Speichern.",
    speichern: "Speichern",
    abbrechen: "Abbrechen",
    keineProdukte: "Noch keine Produkte angelegt.",
    inaktiv: "inaktiv",
    beschreibungOptional: "Beschreibung",
    aktivHinweis: "Aktiv (bei der Rechnung auswählbar)",
    loeschen: "Löschen",
    loeschenBestaetigen: "Produkt wirklich löschen?",
  },
  adminPostfach: {
    titelSuperAdmin: "Nachrichten von Firmen",
    titelOrg: "Nachricht an Super-Admin",
    betreffPlatzhalter: "Betreff",
    inhaltPlatzhalter: "Worum geht's?",
    wirdGesendet: "Wird gesendet…",
    senden: "Senden",
    fehlerSenden: "Senden fehlgeschlagen.",
    erfolgGesendet: "Nachricht gesendet.",
    fehlerAntworten: "Antwort fehlgeschlagen.",
    keineNachrichtenSuperAdmin: "Keine Nachrichten vorhanden.",
    keineNachrichtenOrg: "Noch keine Nachrichten gesendet.",
    neu: "Neu",
    von: "Von",
    antwort: "Antwort",
    antwortPlatzhalter: "Antworten…",
    antworten: "Antworten",
  },
  kundenRegistrierung: {
    fehlerPflichtfelder: "Bitte mindestens Vor- und Nachname, E-Mail und ein Passwort mit 8+ Zeichen angeben.",
    fehlerDatenschutz: "Bitte die Datenschutzerklärung akzeptieren.",
    fehlerExistiertSchon: "Für diese E-Mail existiert schon ein Account. Bitte normal einloggen.",
    fehlerAllgemein: "Registrierung fehlgeschlagen. Bitte später erneut versuchen.",
    linkUngueltig: "Dieser Registrierungslink ist ungültig oder nicht mehr aktiv.",
    fertigSofort: "Account erstellt! Du wirst gleich weitergeleitet.",
    fertigBestaetigung: "Fast geschafft – wir haben dir eine Bestätigungsmail geschickt. Bitte klicke den Link darin an, dann kannst du dich einloggen.",
    einladungstext: "lädt dich ein, ihr Ticketsystem zu nutzen.",
    beschreibungstext: "Hier stellst du Anfragen, siehst den Bearbeitungsstand live und musst nie wieder nachfragen, ob deine Mail überhaupt angekommen ist – kein Zettel, kein Anrufbeantworter, keine Warteschleife.",
    faqAnsehen: "❓ Häufige Fragen ansehen",
    neuerAccount: "Neuen Account anlegen",
    vorname: "Vorname",
    nachname: "Nachname",
    telefonOptional: "Telefon / WhatsApp (optional)",
    strasseOptional: "Straße (optional)",
    hausnummerKurz: "Nr.",
    plz: "PLZ",
    ort: "Ort",
    email: "E-Mail",
    passwortPlatzhalter: "Passwort (mind. 8 Zeichen)",
    datenschutzVor: "Ich habe die",
    datenschutzLink: "Datenschutzerklärung",
    datenschutzNach: "gelesen und akzeptiere sie.",
    wirdAngelegt: "Wird angelegt…",
    accountErstellen: "Account erstellen",
  },
  apiVerwaltung: {
    berechtigungTicketsLesen: "Tickets lesen",
    berechtigungTicketsErstellen: "Tickets erstellen",
    berechtigungTicketsAktualisieren: "Tickets aktualisieren",
    berechtigungKundenLesen: "Kunden lesen",
    ereignisTicketErstellt: "Ticket erstellt",
    ereignisTicketAktualisiert: "Ticket aktualisiert",
    ereignisTicketGeschlossen: "Ticket geschlossen",
    titel: "API & Webhooks",
    beschreibung: "Verbinde externe Systeme mit dem Ticketsystem – eingehend per API-Key, ausgehend per Webhook.",
    apiBasisUrl: "API-Basis-URL",
    kopieren: "Kopieren",
    endpointTicketsAbrufen: "Tickets abrufen (?status=offen&limit=50)",
    endpointTicketEinzeln: "Einzelnes Ticket mit Nachrichten",
    endpointTicketErstellen: "Ticket erstellen (titel, kunde_email, beschreibung, prioritaet)",
    endpointTicketAktualisieren: "Ticket aktualisieren (status, prioritaet, titel)",
    endpointNachrichtHinzufuegen: "Nachricht hinzufügen (inhalt)",
    endpointKundenAbrufen: "Kunden abrufen",
    headerHinweis: "Header:",
    neuerKeyHinweis: "✓ Neuer API-Key – jetzt kopieren, wird danach nicht mehr angezeigt!",
    neuerKeyKopieren: "Kopiert ✓",
    neuerKeyAusblenden: "Ich habe den Key gespeichert – ausblenden",
    apiKeysUeberschrift: "API-Keys (eingehend)",
    zuletzt: "Zuletzt",
    deaktivieren: "Deaktivieren",
    aktivieren: "Aktivieren",
    loeschen: "Löschen",
    neuenKeyErstellen: "Neuen API-Key erstellen",
    keyNamePlatzhalter: 'Name (z.B. "Monitoring" oder "CRM")',
    keyGenerieren: "API-Key generieren",
    loeschenKeyBestaetigen: "API-Key wirklich löschen? Dieser Vorgang kann nicht rückgängig gemacht werden.",
    webhooksUeberschrift: "Webhook-Endpunkte (ausgehend)",
    pause: "Pause",
    letzterCall: "Letzter Call",
    neuenWebhookHinzufuegen: "Neuen Webhook hinzufügen",
    webhookNamePlatzhalter: 'Name (z.B. "Slack", "Teams", "Zapier")',
    webhookHinzufuegen: "Webhook hinzufügen",
    loeschenWebhookBestaetigen: "Webhook-Endpunkt wirklich löschen?",
    kopiert: "Kopiert ✓",
  },
  konfigurationsHilfe: {
    anleitung: "Anleitung",
    schliessen: "▲ Schließen",
    anzeigen: "▼ Anzeigen",
  },
  avatar: {
    profilbild: "Profilbild",
  },
  allgemein: {
    unbenannt: "Unbenannt",
  },
  wartungsvertragStufenVerwaltung: {
    titel: "Wartungsvertrag-Stufen",
    beschreibung: "Bis zu 3 eigene Vertragsstufen definieren – zusätzlich zur normalen Minutenabrechnung.",
    nameErforderlich: "Name ist erforderlich.",
    maxErreicht: "Maximal 3 Stufen möglich.",
    fehler: "Anlegen fehlgeschlagen.",
    loeschenConfirm: "Diese Stufe wirklich löschen? Kunden mit dieser Stufe werden auf Minutenabrechnung zurückgesetzt.",
    nochKeineStufen: "Noch keine Stufen angelegt.",
    neueStufePlatzhalter: "Neue Stufe (z.B. Premium)",
  },
  subresellerVerwaltung: {
    anschrift: "Anschrift",
    anschriftFehlt: "Anschrift ergänzen",
    strasse: "Straße",
    hausnummer: "Nr.",
    plz: "PLZ",
    ort: "Ort",
    land: "Land",
    ustId: "USt-IdNr.",
    speichern: "Anschrift speichern",
    titel: "Subreseller",
    beschreibung: "Firmen, die Dongles von euch weiterverkaufen und deren Endkunden ihr betreut. Einem Kunden zuordenbar (Kundenverwaltung) – automatische Mails an diesen Kunden gehen dann an den Subreseller statt an den Endkunden direkt.",
    nameErforderlich: "Name ist erforderlich.",
    emailErforderlich: "E-Mail-Adresse ist erforderlich.",
    fehler: "Anlegen fehlgeschlagen.",
    loeschenConfirm: "Diesen Subreseller wirklich löschen? Kunden mit diesem Subreseller werden wieder direkt benachrichtigt.",
    nochKeineSubreseller: "Noch keine Subreseller angelegt.",
    neuerNamePlatzhalter: "Name (z.B. Firma des Subresellers)",
    neueEmailPlatzhalter: "E-Mail-Adresse",
  },
  kundenExport: {
    button: "Excel",
    buttonTitel: "Die aktuell angezeigten Kunden (inkl. Suche und Filter) als Excel-Datei herunterladen",
    laedt: "Exportiert…",
    fehler: "Der Export ist fehlgeschlagen.",
    keineKunden: "Keine Kunden zum Exportieren.",
    dateiAktiv: "kunden-export",
    dateiArchiv: "kunden-archiv-export",
    blattKunden: "Kunden",
    blattLizenzen: "Dongles & Lizenzen",
    name: "Name",
    firma: "Firma",
    vorname: "Vorname",
    nachname: "Nachname",
    emailLogin: "E-Mail (Login)",
    weitereEmails: "Weitere E-Mails",
    telefon: "Telefon",
    strasse: "Straße",
    hausnummer: "Nr.",
    plz: "PLZ",
    ort: "Ort",
    land: "Land",
    mwst: "MwSt. %",
    ustId: "USt-IdNr.",
    wartungsvertrag: "Wartungsvertrag",
    minutenabrechnung: "Minutenabrechnung",
    subreseller: "Subreseller",
    anzahlDongles: "Dongles",
    anzahlLizenzen: "Lizenzverträge",
    naechstesVertragsende: "Nächstes Vertragsende",
    renewalOffen: "Renewals offen (aktive Verträge)",
    zuletztImPortal: "Zuletzt im Portal",
    status: "Status",
    statusAktiv: "Aktiv",
    statusArchiviert: "Archiviert",
    notizen: "Notizen",
    dongleSeriennummer: "Dongle-Seriennummer",
    software: "Software",
    lizenzSeriennummer: "Lizenz-Seriennummer",
    produkt: "Produkt",
    vertragStatus: "Vertragsstatus",
    vertragsende: "Vertragsende",
    renewalBezahlt: "Renewal bezahlt",
    build: "Build",
    ja: "Ja",
    nein: "Nein",
    exportLabel: "Kundendaten (Excel)",
    exportSub: "Alle Kunden mit Stammdaten, Dongles und Lizenzverträgen – zwei Tabellenblätter in einer Datei.",
    exportMitArchiv: "Archivierte Kunden mit exportieren",
    exportButton: "Excel herunterladen",
    id: "ID",
    hinweiseBlatt: "Hinweise",
    hinweise: [
      "So funktioniert der Re-Import dieser Datei (Verwaltung → Werkzeuge → Daten exportieren → Kundendaten importieren):",
      "Blaue Spaltenüberschriften sind änderbar, graue Spalten sind nur zur Information, gesperrt und werden beim Import ignoriert.",
      "Das Blatt ist ohne Passwort geschützt: Filtern und Spaltenbreite gehen weiter. Zum Sortieren oder um Sperren aufzuheben: Überprüfen → Blattschutz aufheben.",
      "Die Spalte „ID“ ordnet jede Zeile einem Kunden zu – bitte nicht ändern oder löschen. Ohne ID wird ersatzweise die E-Mail (Login) verwendet.",
      "Leere Zellen ändern nichts. Um ein Feld wirklich zu leeren, „-“ eintragen.",
      "Der Name ergibt sich aus Vor- und Nachname. Die Login-E-Mail, Dongles und Lizenzverträge lassen sich hier nicht ändern.",
      "Wartungsvertrag und Subreseller müssen exakt so heißen wie in der Verwaltung. Status: „Aktiv“ oder „Archiviert“.",
      "Neue Kunden werden nicht aus Zeilen ohne ID angelegt – dafür bitte „Neuer Kunde“ (Einladung) nutzen.",
      "Vor dem Speichern zeigt das System alle Änderungen in einer Vorschau an.",
    ],
  },
  ticketMassen: {
    ausgewaehltTemplate: "{n} ausgewählt",
    statusAendern: "Status ändern…",
    zuweisen: "Mitarbeiter zuweisen…",
    zuweisungEntfernen: "Zuweisung entfernen",
    benachrichtigen: "Benachrichtigungen an Kunden und Mitarbeiter versenden",
    benachrichtigenHinweis: "Aus = die Tickets werden still umgestellt, es gehen keine Mails raus (bei vielen Tickets empfohlen).",
    anwendenTemplate: "Auf {n} Tickets anwenden",
    auswahlAufheben: "Auswahl aufheben",
    ticketAuswaehlen: "Ticket auswählen",
    alleSichtbar: "Alle sichtbaren Tickets auswählen bzw. abwählen",
    bestaetigungTemplate: "{n} Tickets ändern:\n{aenderungen}\n\nBenachrichtigungen: {benachrichtigung}\n\nFortfahren?",
    statusZeileTemplate: "• Status → {status}",
    zuweisungZeileTemplate: "• Zuständig → {name}",
    zuweisungEntferntZeile: "• Zuweisung entfernen",
    benachrichtigungAn: "werden versendet",
    benachrichtigungAus: "werden nicht versendet",
    speichert: "Wird gespeichert…",
    erfolgTemplate: "{n} Tickets aktualisiert.",
    fehler: "Die Änderung konnte nicht gespeichert werden.",
    ohneZuweisung: "ohne Zuweisung",
  },
  kundenUebersicht: {
    kunden: "Kunden",
    kundenHinweisTemplate: "{n} mit Wartungsvertrag",
    meisteTickets: "Meiste Tickets",
    aktivster: "Aktivster Kunde",
    aktivsterHinweisTemplate: "{name} · Besuche, 30 Tage",
    offeneTickets: "Mit offenen Tickets",
    offeneHinweisTemplate: "{n} Tickets offen",
    ohneTicket: "Ohne Ticket (90 Tage)",
    ohneTicketHinweis: "Kunden, die sich nicht gemeldet haben",
    keineDaten: "—",
    gefiltertNach: "Gefiltert nach",
    filterAufheben: "Filter aufheben",
    meisteHinweisTemplate: "{name} · Tickets, 30 Tage",
  },
  topKunden: {
    titel: "Top-Kunden",
    hinweis: "Rangliste im gewählten Zeitraum",
    tabTickets: "Tickets",
    tabZeit: "Erfasste Zeit",
    tabBesuche: "Portal-Besuche",
    kunde: "Kunde",
    keineDaten: "Keine Daten im gewählten Zeitraum.",
    laedt: "Wird geladen…",
    besuchHinweis: "Portal-Besuche werden erst seit Einführung der Besuchserfassung gezählt.",
    ticketsEinheit: "Tickets",
    besucheEinheit: "Besuche",
    offen: "offen",
    letzterBesuch: "zuletzt",
  },
  dongleDetail: {
    detailsTitel: "Details ein-/ausklappen",
    kunde: "Kunde",
    keinKunde: "Keinem Kunden zugeordnet",
    software: "Software",
    wartungsvertrag: "Wartungsvertrag",
    freiminuten: "Freiminuten / Monat",
    vertraege: "Lizenzverträge",
    keinVertrag: "Kein Lizenzvertrag verknüpft.",
    nichtVerknuepft: "nicht verknüpft",
    vertragKunde: "Kunde des Vertrags",
    module: "Module",
    keineModule: "Keine Module erfasst.",
    offeneTickets: "Offene Tickets",
    dongle: "Dongle",
    dongleKunde: "Dongle gehört zu",
    passenderDongleTemplate: "Passender Dongle {serial} vorhanden, aber nicht mit diesem Vertrag verknüpft.",
    keinDongle: "Kein passender Dongle gefunden.",
    laedt: "Lädt…",
  },
  kundenImport: {
    label: "Kundendaten importieren (Excel)",
    sub: "Eine exportierte und in Excel ergänzte Kundenliste wieder einlesen. Du siehst vorher eine Vorschau aller Änderungen.",
    dateiWaehlen: "Excel-Datei auswählen",
    liest: "Datei wird geprüft…",
    speichert: "Speichert…",
    fehlerLesen: "Die Datei konnte nicht gelesen werden. Bitte die exportierte Excel-Datei (.xlsx) verwenden.",
    fehlerKeinBlatt: "In der Datei wurde kein Tabellenblatt mit Kundendaten gefunden.",
    fehlerKeineZuordnung: "Weder die Spalte „ID“ noch „E-Mail (Login)“ gefunden – bitte eine aktuelle Export-Datei verwenden.",
    fehlerLaden: "Die aktuellen Kundendaten konnten nicht geladen werden.",
    sumAendern: "werden geändert",
    sumUnveraendert: "unverändert",
    sumFehler: "Fehler / nicht unterstützt",
    leereZellenHinweis: "Leere Zellen ändern nichts. Zum Leeren eines Feldes „-“ eintragen. Zeilen mit Fehlern werden übersprungen.",
    fehlerUebersprungen: "Übersprungene Zeilen",
    nichtsZuTun: "Es wurden keine Änderungen gefunden.",
    kunde: "Kunde",
    zeile: "Zeile",
    feld: "Feld",
    alt: "Bisher",
    neu: "Neu",
    leer: "(leer)",
    fehlerUnbekannterKunde: "Kein Kunde zur ID bzw. E-Mail gefunden.",
    fehlerNeuerKunde: "Neue Kunden werden nicht angelegt – bitte über „Neuer Kunde“ einladen.",
    fehlerDoppelt: "Kunde kommt in der Datei mehrfach vor.",
    fehlerMwst: "MwSt. ungültig:",
    fehlerWartung: "Wartungsvertrag unbekannt:",
    fehlerSubreseller: "Subreseller unbekannt:",
    fehlerStatus: "Status unbekannt:",
    fehlerLand: "Land unbekannt:",
    fehlerSpeichern: "Speichern fehlgeschlagen",
    anwenden: "{n} Kunden aktualisieren",
    abbrechen: "Verwerfen",
    ergebnisErfolg: "{n} Kunden aktualisiert.",
    ergebnisFehler: "{n} Kunden konnten nicht gespeichert werden:",
    fertig: "Fertig",
  },
  mitarbeiterAuswertung: {
    titel: "Mitarbeiter-Auswertung",
    hinweis: "Nur für Admins sichtbar. Zeitraum wie oben gewählt; Spaltenköpfe anklicken zum Sortieren.",
    mitarbeiter: "Mitarbeiter",
    tickets: "Tickets",
    geloest: "Gelöst",
    offen: "Offen jetzt",
    zeit: "Zeit erfasst",
    abrechenbar: "davon abrechenbar",
    antworten: "Antworten",
    erstantwort: "Ø Erstantwort",
    zufriedenheit: "Zufrieden",
    summe: "Gesamt",
    keineDaten: "Im gewählten Zeitraum gibt es noch keine Auswertungsdaten.",
    unbenannt: "Unbenannt",
    laedt: "Lädt…",
    stundenKurz: "Std.",
    minKurz: "Min.",
    tageKurz: "Tage",
    spaltenHinweis: "Tickets = dem Mitarbeiter zugewiesen und im Zeitraum angelegt · Antworten = an Kunden sichtbare Nachrichten · Zufrieden = positive Bewertungen · Aktive Tage = Tage mit mindestens einem Besuch (erst ab Einführung der Besuchserfassung)",
    aktiveTage: "Aktive Tage",
    zuletztAktiv: "Zuletzt aktiv",
    sitzungenTitelTemplate: "{n} Besuche im Zeitraum",
  },
  kundenAktivitaet: {
    titel: "Kunden-Aktivität im Portal",
    hinweis: "Wer schaut wie oft vorbei – Zeitraum wie oben gewählt.",
    aktiveKunden: "Aktive Kunden",
    besuche: "Besuche gesamt",
    nochNieErfasst: "Noch kein Besuch erfasst",
    kunde: "Kunde",
    aktiveTage: "Aktive Tage",
    besucheSpalte: "Besuche",
    zuletzt: "Zuletzt",
    inaktivTemplate: "Nicht aktiv im Zeitraum ({n})",
    zeigen: "anzeigen",
    verbergen: "ausblenden",
    keineDaten: "Im gewählten Zeitraum hat noch kein Kunde das Portal besucht.",
    laedt: "Lädt…",
    unbenannt: "Unbenannt",
    erfassungsHinweis: "Ein Besuch = neue Browser-Sitzung oder neuer Tag. Gezählt wird erst seit Einführung der Besuchserfassung – ältere Zugriffe sind nicht enthalten.",
  },
  werkzeugeNav: {
    gruppen: { ticketsSupport: "Tickets & Support", kundenVertraege: "Kunden & Verträge", auswertung: "Auswertung" },
    items: {
      vorlagen: "Ticket-Vorlagen", makros: "Antwort-Makros", tags: "Tags", sla: "SLA & Automatik",
      emailtexte: "E-Mail-Texte", faq: "FAQ", hardware: "Kunden-Hardware", dokumente: "Dokument-Kategorien",
      wartung: "Wartungsverträge", subreseller: "Subreseller", lizenzerinnerung: "Lizenz-Erinnerungen",
      export: "Daten exportieren",
    },
  },
  produktNachricht: {
    oeffnenButtonTemplate: "Nachricht an {n} Kunden mit {software}-Dongle senden…",
    titelTemplate: "Nachricht an {n} Kunden mit {software}-Dongle",
    schliessen: "Schließen",
    keineVorlage: "– Neue Nachricht (ohne Vorlage) –",
    betreffPlatzhalter: "Betreff",
    textPlatzhalter: "Nachrichtentext",
    platzhalterHinweis: "Platzhalter: {{kunde_name}} und {{software}}. Pro Kunde wird ein Ticket angelegt und eine Mail verschickt (bei Kunden mit Subreseller geht die Mail an diesen).",
    vorlageNamePlatzhalter: "Name der Vorlage",
    vorlageSpeichern: "Als Vorlage speichern",
    vorlageLoeschen: "Vorlage löschen",
    vorlageLoeschenConfirm: "Diese Vorlage wirklich löschen?",
    vorlageNameErforderlich: "Bitte einen Namen für die Vorlage angeben.",
    vorlageFehler: "Vorlage konnte nicht gespeichert werden.",
    vorlagenLadenFehler: "Vorlagen konnten nicht geladen werden.",
    empfaengerLabelTemplate: "Empfänger ({n} von {gesamt})",
    unbenannt: "Unbenannt",
    senden: "Senden",
    sendenLaedt: "Wird gesendet…",
    pflichtFehler: "Betreff und Text sind erforderlich.",
    keineEmpfaenger: "Bitte mindestens einen Empfänger auswählen.",
    sendenConfirmTemplate: "Nachricht an {n} Kunden senden? Pro Kunde wird ein Ticket angelegt und eine Mail verschickt.",
    ergebnisTemplate: "{n} Nachrichten versendet.",
    alsHtml: "Als HTML senden (für Links, Bilder, Formatierung)",
    htmlPlatzhalter: '<p>Hallo {{kunde_name}},</p>\n<p>mehr dazu <a href="https://...">hier</a>.</p>',
    htmlHinweis: "HTML-Code eingeben. Bilder nur per Web-Adresse (<img src=\"https://…\">). Platzhalter {{kunde_name}} und {{software}}. Skripte werden entfernt; im Ticket erscheint eine Textfassung.",
    vorschau: "Vorschau (erster Empfänger)",
    dateiAnhaengen: "📎 Datei anhängen (PDF, Bild, Office)",
    anhangHinweis: "Anhänge gehen als Dateianhang per Mail raus und hängen am Ticket. Insgesamt maximal 3 MB.",
    anhangZuGross: "Die Anhänge sind zusammen größer als 3 MB.",
    sendenFehler: "Nachricht konnte nicht angelegt werden.",
  },
  gesendeteNachrichten: {
    titel: "Gesendete Nachrichten",
    keine: "Noch keine Nachrichten gesendet.",
    empfaengerTemplate: "{n} Empfänger",
    gelesenTemplate: "{gelesen} von {gesamt} gelesen",
    anhaengeLabel: "Anhänge:",
    gesendetAn: "gesendet an",
    gelesenAm: "gelesen am",
    nochNichtGeoeffnet: "noch nicht geöffnet",
    keinVersandProtokolliert: "kein Mailversand protokolliert",
    lesestatusHinweis: "Der Lesestatus beruht auf einem unsichtbaren Bild in der Mail – manche Mailprogramme laden es nicht, „noch nicht geöffnet“ heißt also nicht zwingend ungelesen.",
    unbenannt: "Unbenannt",
    laedt: "Lädt…",
  },
  ticketArt: {
    label: "Ticketart",
    keine: "Ticketart: nicht eingeordnet",
    servicesupport: "Service-Support (Reseller)",
    softwareFehler: "Software-Fehler / Reseller-Auftrag",
    softwareFrage: "Software-Frage",
    schulung: "Schulung",
    titel: "Worum ging es? Service-Support und Software-Fehler werden nicht abgerechnet, Software-Fragen und Schulungen über Freiminuten pro Dongle bzw. kostenpflichtig.",
    serviceSupportWarnung: "⚠ Service-Support muss immer vom Reseller erbracht werden – nicht von uns.",
    nichtAbrechenbarHinweisTemplate: "{min} Min. aus Tickets der Art Service-Support / Software-Fehler sind erfasst, werden aber nicht abgerechnet.",
  },
  wartungsvertrag: {
    minutenpreis: "Minutenabrechnung",
    label: "Wartungsvertrag",
  },
};

const en: Uebersetzung = {
  status: {
    offen: "Open",
    in_bearbeitung: "In progress",
    wartet_auf_kunde: "Waiting for customer",
    geloest: "Resolved",
    geschlossen: "Closed",
  },
  prioritaet: {
    niedrig: "Low",
    mittel: "Medium",
    hoch: "High",
    kritisch: "Critical",
  },
  login: {
    ladenStatusDatenbank: "Database",
    ladenStatusAuth: "Authentication",
    ladenStatusWhatsapp: "WhatsApp integration",
    zustandOnline: "online",
    zustandVorbereitet: "ready",
    passwortFestlegen: "Set password",
    anmelden: "Sign in",
    letzterSchritt: "Last step, then you're in.",
    schoenDassDuDaBist: "Great to have you here.",
    email: "Email",
    passwort: "Password",
    neuesPasswort: "New password",
    passwortSpeichernWeiter: "Save password & continue",
    fehlerLogin: "Email or password is incorrect.",
    fehlerMindestZeichen: "At least 8 characters.",
    fehlerPasswortSetzen: "Could not set the password. Please request a new link.",
    passwortVergessenLink: "Forgot password?",
    passwortVergessenTitel: "Forgot password",
    passwortVergessenText: "We'll send you a reset link.",
    linkGesendetText: "If an account with this address exists, a reset link has been sent.",
    fehlerEmailErforderlich: "Please enter an email address.",
    sendet: "Sending…",
    linkSenden: "Send link",
    zurueckZumLogin: "← Back to login",
  },
  startseite: {
    lizenzAbrechnung: "License billing",
    lizenzAbrechnungSub: "Due exocad renewals",
    gutenMorgen: "Good morning",
    gutenTag: "Good afternoon",
    gutenAbend: "Good evening",
    allesAufEinenBlick: "Here's everything at a glance.",
    hilfeFrage: "How can we help you today?",
    offeneTickets: "Open tickets",
    mirZugewiesen: "Assigned to me",
    wartetAufAntwort: "Waiting for reply",
    slaVerletzt: "SLA breached",
    neueAnfrageStellen: "Submit new request",
    neueAnfrageSub: "Describe your issue – we'll get back to you",
    meineAnfragen: "My requests",
    meineAnfragenSub: "Status and history of all your tickets",
    warenAnfragen: "My requests",
    wartetAufMich: "Waiting on me",
    schnellzugriff: "Quick access",
    neuesTicketIntern: "New ticket",
    neuesTicketInternSub: "Create a ticket directly",
    alleTickets: "All tickets",
    alleTicketsSub: "Overview, search and filters",
    dashboard: "Dashboard",
    dashboardSubAlleFirmen: "Overview of all companies",
    dashboardSubKpi: "Analytics & KPIs",
    abrechnung: "Billing",
    abrechnungSub: "Invoices & time tracking",
    team: "Team",
    teamSub: "Staff & technicians",
    kunden: "Customers",
    kundenSub: "Manage customer records",
    firmenprofil: "Company profile",
    firmenprofilSub: "Settings & branding",
    werkzeuge: "Tools",
    werkzeugeSub: "Macros, tags, SLA, FAQ",
    integrationen: "Integrations",
    integrationenSub: "Email, WhatsApp",
    ueberUns: "About us",
    ueberUnsSub: "Contact & opening hours",
    ticketWartetEinzahl: "ticket is",
    ticketsWartenMehrzahl: "tickets are",
    aufAntwortVomKunden: "waiting for a reply from the customer",
    zurTicketuebersicht: "Go to ticket overview →",
    schnellNutzerAnlegen: "Quickly create a user",
    firmaWaehlen: "Select company…",
    vornamePflicht: "First name *",
    nachname: "Last name",
    emailPflicht: "Email *",
    rolleKunde: "Customer",
    rolleTechniker: "Technician",
    rolleAdmin: "Admin",
    wirdAngelegt: "Creating…",
    nutzerAnlegen: "Create user",
    fehlerPflichtfelder: "Company, first name, and email are required.",
    fehlerUnbekannt: "Unknown error",
    erfolgAngelegtVor: "was created as",
    erfolgAngelegtNach: ".",
  },
  neuesTicket: {
    titelUeberschrift: "New request",
    vorlageVerwenden: "Use template (optional)",
    vorlageAuswaehlen: "📋 Select template…",
    vorlageHinweis: "Pre-fills the form – stays editable afterwards.",
    titelLabel: "Title",
    titelPlatzhalter: 'Short summary, e.g. "Printer in the office offline"',
    beschreibungLabel: "Description",
    beschreibungPlatzhalter: "What exactly is the problem?",
    prioritaetLabel: "Priority",
    prioritaetNiedrig: "Low",
    prioritaetMittel: "Medium",
    prioritaetHoch: "High",
    prioritaetKritisch: "Critical",
    anhaengeLabel: "Attachments (screenshots, documents)",
    anhaengeAuswaehlen: "Select attachments",
    fehlerTitel: "Please enter a title.",
    fehlerAllgemein: "Something went wrong. Please try again.",
    wirdGesendet: "Sending…",
    absenden: "Submit request",
  },
  meinTicketDetail: {
    bearbeitetVon: "Handled by",
    antwortPlatzhalter: "Reply…",
    senden: "Send",
    wirdGesendet: "Sending…",
    ticketSchliessen: "Resolved for me – close ticket",
    anhangFallback: "Attachment",
    anhangFehler: "At least one attachment could not be saved. See browser console (F12) for details.",
    statusWartetAufDich: "Waiting for you",
  },
  csat: {
    frage: "Was this helpful?",
    ja: "Yes, thanks",
    nein: "Not really",
    bereitsBewertetJa: "You've rated this ticket: 👍 Helpful – thank you!",
    bereitsBewertetNein: "You've rated this ticket: 👎 Not helpful – thank you!",
    danke: "Thanks for your feedback! 🙏",
    kommentarFrage: "Would you like to tell us more? (optional)",
    kommentarPlatzhalter: "What worked well, what could we do better?",
    kommentarSenden: "Send",
    kommentarGesendet: "Thanks, your message has arrived!",
  },
  csatListe: {
    titel: "Ratings in this period",
    schliessen: "Close",
    alle: "All",
    nurNegativ: "Only 👎",
    nurPositiv: "Only 👍",
    keine: "No ratings in this selection.",
    lade: "Loading ratings…",
    ticket: "Ticket",
    kunde: "Customer",
    bearbeiter: "Assignee",
    nichtZugewiesen: "not assigned",
    keinKommentar: "no text",
    hinweis: "👍 = helpful, 👎 = not helpful. A rating counts in the period in which it was given; satisfaction is the share of 👍 among all ratings.",
    kachelHinweis: "Show details",
    positivLabel: "Helpful",
    negativLabel: "Not helpful",
    ticketOeffnen: "Open ticket",
  },
  meinProfil: {
    titel: "My Profile",
    mitleserTitel: "Read along by email",
    mitleserKeineFirma: "No company selected – please choose a company first.",
    mitleserKeineKollegen: "No colleagues found in this company.",
    mitleserLaedt: "Loading colleagues …",
    mitleserBeschreibung: "Reader for my tickets: this person gets a copy of all emails about tickets assigned to me (assignment, status change, new customer reply). Who reads along on all tickets of the company is set under Team.",
    mitleserKeiner: "No reader",
    mitleserGespeichert: "Saved.",
    mitleserFehler: "Saving failed.",
    bildAendern: "Change picture",
    verfuegbarkeit: "Availability",
    verfuegbar: "Available",
    abwesend: "Away",
    urlaub: "On vacation",
    passwortAendern: "Change password",
    neuesPasswort: "New password",
    passwortWiederholen: "Repeat password",
    fehlerMindestZeichen: "At least 8 characters.",
    fehlerPasswoerterUngleich: "Passwords don't match.",
    fehlerPasswortAendern: "Could not change the password.",
    erfolgPasswortGeaendert: "Password changed.",
    aendert: "Changing…",
    offeneTicketsUebergeben: "Hand over open tickets",
    uebergabeBeschreibung: "Transfers all open tickets assigned to you to a colleague – e.g. during vacation or absence.",
    kollegeWaehlen: "Select colleague…",
    unbenannt: "Unnamed",
    uebergeben: "Hand over",
    meineKontaktdaten: "My contact details",
    vornameLabel: "First name *",
    nachnameLabel: "Last name",
    telefonLabel: "Phone / WhatsApp",
    strassePlatzhalter: "Street",
    nrPlatzhalter: "No.",
    plzPlatzhalter: "ZIP",
    ortPlatzhalter: "City",
    speichert: "Saving…",
    speichern: "Save",
    fehlerVornameErforderlich: "First name is required.",
    fehlerSpeichern: "Error saving.",
    erfolgProfilGespeichert: "Profile saved.",
    erfolgBildAktualisiert: "Profile picture updated.",
    fehlerHochladen: "Upload failed.",
    fehlerUebergabeFehlgeschlagen: "Transfer failed.",
    ticketUebertragen: "ticket(s) transferred.",
    meineNutzung: "My usage",
    nutzungLeer: "No time tracked yet – as soon as work on your tickets is logged, you'll see how many minutes and costs that adds up to per month.",
    minutenKuerzel: "min.",
  },
  dashboard: {
    titel: "Dashboard",
    tage: "days",
    laedt: "Loading…",
    ticketsGesamt: "Total tickets",
    offenAktiv: "Open / active",
    kundenzufriedenheit: "Customer satisfaction",
    bewertungen: "ratings",
    nochKeineBewertungen: "No ratings yet",
    slaEinhaltung: "SLA compliance",
    ticketsMitSla: "tickets with SLA",
    keineSlaKonfiguriert: "No SLA configured",
    statusVerteilung: "Status distribution",
    ticketVolumen: "Ticket volume",
    neu: "New",
    reaktionszeitTrend: "Avg. response time (minutes)",
    teamAuslastung: "Team workload",
    techniker: "Technician",
    geloestZeitraum: "Resolved",
    oReaktion: "Avg. response",
    unbenannt: "Unnamed",
    csatTitel: "Customer satisfaction (CSAT)",
    positiv: "Positive",
    negativ: "Negative",
    zufriedenheit: "satisfaction",
  },
  ticketUebersicht: {
    alleKunden: "All customers",
    unbenannt: "Unnamed",
    kundeSuchen: "Search customer…",
    keineTreffer: "No matches.",
    tickets: "Tickets",
    eintragEinzahl: "entry",
    eintragMehrzahl: "entries",
    neuesTicketAnlegen: "+ Create new ticket",
    suchePlatzhalter: "Search by title, customer, number, assignee, or history…",
    nurMeine: "Only mine",
    slaVerletzt: "SLA breached",
    offene: "Open",
    alleStatus: "All statuses",
    alsStandardTitle: "Save this status filter as your default",
    standardMarkiert: "★ Default",
    alsStandard: "☆ Set as default",
    allePrioritaeten: "All priorities",
    waehleFirmaHinweis: 'First choose a company via the gear icon → "All companies" to see its tickets.',
    keineTrefferTitel: "No matches",
    keineOffenenTickets: "No open tickets",
    keinTicketEnthaelt: "No ticket contains “{begriff}” – neither in the title nor in the history.",
    keinTicketMitTag: "No ticket is tagged with “{tag}”.",
    allesErledigt: "All done! New tickets will appear here as soon as customers submit a request.",
    spalteNr: "No.",
    spalteBetreffKunde: "Subject & customer",
    spalteStatus: "Status",
    spalteZeit: "Time",
    neueNachrichtVomKunden: "New message from customer",
    unbekannterKunde: "Unknown customer",
  },
  ticketDetail: {
    laedt: "Loading…",
    betrachterBannerSuffix: "is also viewing this ticket right now.",
    unbekannterKunde: "Unknown customer",
    telefonKopierenTitle: "Copy phone number",
    emailKopierenTitle: "Copy email address",
    nichtZugewiesen: "Not assigned",
    unbenannt: "Unnamed",
    urlaub: "on vacation",
    abwesend: "away",
    keinDongleZugeordnet: "No dongle assigned",
    dongleTitle: "Dongle / License",
    reaktionLabel: "Response:",
    ueberfaellig: "OVERDUE",
    loesungLabel: "Resolution:",
    mailGesendetPrefix: "Email sent",
    mailGeoeffnetPrefix: "read",
    mailNochNichtGeoeffnet: "not opened yet",
    tagButton: "+ Tag",
    betrachterSchautEinzahl: "is",
    betrachterSchautMehrzahl: "are",
    betrachterWarnungSuffix: "also currently viewing this ticket.",
    verlauf: "History",
    technikerFallback: "Technician",
    statusGeaendertPrefix: "changed the status:",
    kundeWhatsapp: "Customer (WhatsApp)",
    kunde: "Customer",
    anhangFallback: "Attachment",
    makroEinfuegen: "📋 Insert macro…",
    aufnahmeLaeuft: "Recording… (click to stop)",
    diktieren: "Dictate",
    spracheingabeNichtMoeglich: "Voice input not available here – works with Chrome, Edge, or Safari",
    notizPlatzhalter: "Write a note or reply…",
    fuerKundenSichtbar: "Visible to customer",
    wirdGesendet: "Sending…",
    senden: "Send",
    todoListeKunde: "This customer's to-do list",
    hardwareKunde: "This customer's hardware",
    anhangFehler: "At least one attachment could not be saved. See browser console (F12) for details.",
    minutenErfasstSuffix: "min logged",
    manuellSuffix: " (manual)",
    loeschen: "Delete",
    loeschenTitle: "Delete ticket",
    loeschenBestaetigen: "Really delete this ticket permanently? All messages and attachments will be lost as well.",
    loeschenFehlgeschlagen: "Deletion failed.",
  },
  abrechnung: {
    titel: "Billing",
    drucken: "Print / Save as PDF",
    laedt: "Loading…",
    keineDaten: "No tracked time or adjustments this month.",
    monatsuebersicht: "Monthly overview –",
    spalteKunde: "Customer",
    spalteMin: "Min.",
    spalteNetto: "Net",
    spalteMwst: "VAT",
    spalteBrutto: "Gross",
    gesamt: "Total",
    alsCsvExportieren: "Export as CSV",
    unbenannt: "Unnamed",
    csvHeader: "Customer;Minutes;Net (EUR);VAT (EUR);Gross (EUR)",
  },
  rechnungDetail: {
    laedt: "Loading…",
    zurueckZurAbrechnung: "← Back to billing",
    druckenSpeichern: "Print / Save as PDF",
    titel: "Invoice",
    kunde: "Customer",
    unbenannt: "Unnamed",
    ustIdLabel: "VAT ID:",
    wartungsvertragHinweisVor: "Note: Of that,",
    wartungsvertragHinweisMin: "minutes are covered under a maintenance contract",
    keineZeit: "No time tracked this month.",
    spalteDatum: "Date",
    spalteBeschreibung: "Description",
    spalteMin: "Min.",
    spaltePreisMin: "Price/min",
    spalteBetrag: "Amount",
    entfernenTitle: "Remove",
    gesamtzeitOhneAbzug: "Total time (before deduction)",
    freiminutenTemplate: "− {n} free minutes (dongle {seriennummer})",
    berechneteZeit: "Billed time",
    netto: "Net",
    mwstTemplate: "VAT ({prozent} %)",
    gesamtBrutto: "Total (gross)",
    steuerfreiHinweis: "Steuerfreie innergemeinschaftliche Lieferung / Tax-free intra-Community supply (Art. 138 MwStSystRL)",
    rechnungsdatumHinweis: "Invoice date equals delivery date.",
    positionHinzufuegenTitel: "Add invoice line item",
    positionHinzufuegenBeschreibung: "Choose a product/service from your list or enter one freely. Quantity × unit price is billed as a line item.",
    produktAuswaehlen: "🛒 Select product…",
    bezeichnungPlatzhalter: "Description",
    mengeLabel: "Quantity",
    einzelpreisLabel: "Unit price (€, net)",
    positionButton: "+ Line item",
    gesamtLabel: "Total:",
    rabattTitel: "Add discount / credit / surcharge",
    rabattBeschreibung: "Negative amount = discount/credit, positive amount = additional charge.",
    beschreibungRabattPlatzhalter: "Description, e.g. loyalty discount",
    hinzufuegenButton: "Add",
    fehlerUngueltigerBetrag: "Invalid amount.",
    fehlerHinzufuegen: "Failed to add.",
    fehlerBezeichnungErforderlich: "Please enter a description.",
    fehlerUngueltigerEinzelpreis: "Invalid unit price.",
    fehlerPositionFehlgeschlagen: "Could not add the line item.",
  },
  plattformAbrechnung: {
    titel: "Platform billing",
    tabRechnungen: "Invoices",
    tabTarife: "Plans",
    tabAbsender: "Sender",
    tabLogin: "Login page",
    absenderHinweis: "This information appears as the sender on invoices sent to companies.",
    feldFirmenname: "Company name",
    feldAdresse: "Address",
    feldEmail: "Email",
    feldTelefon: "Phone",
    feldUstId: "VAT ID",
    feldSteuernummer: "Tax number (if no VAT ID available)",
    feldIban: "IBAN",
    rechnungsangaben: "Invoice details",
    zahlungszielLabel: "Payment term (days)",
    rechtlicherHinweisLabel: 'Legal notice (e.g. "Invoice date equals delivery date")',
    freitextLabel: "Free text / custom note (optional, e.g. thank-you or early-payment discount note)",
    freitextPlatzhalter: "Thank you for the great collaboration!",
    gespeichertHaken: "Saved ✓",
    speichern: "Save",
    loginHinweis: "Title and tagline shown on the login page (before signing in).",
    titelLabel: "Title",
    spruchLabel: "Tagline",
    laedt: "Loading…",
    nochKeineFirmen: "No companies created yet.",
    spalteFirma: "Company",
    spalteTarif: "Plan",
    spalteMa: "Staff",
    spalteBetrag: "Amount",
    spalteAktion: "Action",
    keinTarif: "– no plan –",
    versendet: "✓ Sent",
    entwurfAnsehen: "View draft",
    rechnungErstellen: "Create invoice",
    keinTarifZugewiesen: "No plan assigned",
  },
  verwaltung: {
    briefkopfTitel: "Letterhead & legal details",
    briefkopfHinweis: "Printed on the PDF statements. Logo, address, phone, e-mail and website come from the company profile above. Visible to admins only.",
    bkFirmierung: "Legal name (if different from company name)",
    bkInhaber: "Owner / managing director",
    bkRegister: "Commercial register and number",
    bkUstId: "VAT ID",
    bkSteuernummer: "Tax number",
    bkBank: "Bank",
    bkZahlungshinweis: "Payment note (e.g. payment term)",
    bkFusstext: "Further legal note",
    titel: "Administration",
    tabFirma: "🏢 Company",
    tabTeam: "👥 Team",
    tabKunden: "🤝 Customers",
    tabDongles: "🔑 Dongles & Licenses",
    tabWerkzeuge: "🔧 Tools",
    tabIntegrationen: "🔌 Integrations",
    bitteFirmaWaehlen: "Please choose a company first.",
    firmenprofil: "Company profile",
    logoAendern: "Change logo",
    logoHinweis: "Recommended: square, at least 400×400px, max. 3 MB. Displayed up to 192×192px on the registration page.",
    logoBreiteLabel: "Logo width on the invoice",
    pxHinweis: "px (20–300, default 80)",
    slaReaktionszeitLabel: "SLA response time (optional)",
    slaPlatzhalter: "empty = no SLA",
    stunden: "hours",
    slaHinweis: "Tickets without a reply within this deadline are marked as overdue in the overview.",
    firmennamePlatzhalter: "Company name",
    adresseLabel: "Address",
    adressePlatzhalter: "Street, ZIP, city",
    telefonLabel: "Phone",
    telefonPlatzhalter: "+1 ...",
    emailLabel: "Email",
    emailPlatzhalter: "support@company.com",
    websiteLabel: "Website",
    oeffnungszeitenLabel: "Opening / availability hours",
    oeffnungszeitenPlatzhalter: "e.g. Mon–Fri 8am–5pm",
    standardpreisLabel: "Default price per minute in EUR (for billing)",
    individualisierung: "Customization",
    mottoLabel: "Motto / greeting line",
    mottoPlatzhalter: 'e.g. "Fast help, personal service"',
    akzentfarbeLabel: "Accent color",
    akzentfarbeHinweis: "Replaces the button and accent color throughout the app for your staff and customers.",
    heroBildLabel: "Homepage image (optional)",
    heroBildAendern: "Change image",
    heroBildHochladen: "+ Upload image",
    heroBildHinweis: "Recommended: landscape, at least 800px wide, max. 5 MB.",
    registrierungslinkLabel: "Registration link for customers",
    kopiert: "Copied ✓",
    kopieren: "Copy",
    registrierungslinkHinweis: "Link this on your website – customers can register through it themselves and land directly at your company.",
    datenschutzLabel: "Privacy policy",
    datenschutzHinweis: "Shown to customers as a required link during registration. Either link an existing page, or paste your own text (e.g. generated by a tool like eRecht24 or a privacy policy generator) – we'll then show it as its own page within the app. The link takes precedence if both are filled in.",
    datenschutzUrlPlatzhalter: "https://your-company.com/privacy (optional)",
    datenschutzTextPlatzhalter: "Or paste the full text of your privacy policy here…",
    speichert: "Saving…",
    speichern: "Save",
    fehlerUngueltigerPreis: "Invalid default price – other fields were saved anyway.",
    fehlerSlugVergeben: "This link name is already taken, please choose another.",
    fehlerSpeichern: "Failed to save.",
    erfolgGespeichert: "Saved.",
    erfolgLogoAktualisiert: "Logo updated.",
    fehlerLogoUpload: "Logo upload failed.",
    erfolgBildAktualisiert: "Image updated.",
    fehlerBildUpload: "Image upload failed.",
    team: "Team",
    abbrechen: "Cancel",
    bestehendenNutzerZuweisen: "Assign existing user",
    mitarbeiterAnlegenPlus: "+ Add staff member",
    zuweisenHinweis: "For people who already have an account – no new account needed. As a technician/org admin, the person will then also work here; existing memberships at other companies remain. Only as a customer is an account still limited to a single company (you'll get a warning beforehand if the person is already a customer elsewhere).",
    emailBestehenderAccount: "Email of the existing account",
    techniker: "Technician",
    orgAdmin: "Org admin",
    wirdZugewiesen: "Assigning…",
    zuweisen: "Assign",
    emailEinladungPlatzhalter: "Email (for the invitation)",
    vornamePlatzhalter: "First name",
    nachnamePlatzhalter: "Last name",
    kundeFirmennamePlatzhalter: "Company name (optional)",
    telefonOptionalPlatzhalter: "Phone (optional)",
    passwortOptionalPlatzhalter: "Password (optional, instead of email invite)",
    generieren: "Generate",
    passwortHinweis: "Leave empty to generate an invite link. With a password: the account is usable immediately, no email is sent – you pass on the credentials yourself. Recommended for WhatsApp (links can get consumed there in advance).",
    wirdAngelegt: "Creating…",
    mitarbeiterMitPasswort: "Create staff member with password",
    mitarbeiterLinkErzeugen: "Create staff member & generate link",
    abgebrochenNiemand: "Cancelled – nobody was moved.",
    istJetztTeilDieserFirma: "is now part of this company.",
    kunden: "Customers",
    kundeAnlegenPlus: "+ Add customer",
    telefonWhatsappOptional: "Phone / WhatsApp (optional)",
    strasseOptional: "Street (optional)",
    nrLabel: "No.",
    plzLabel: "ZIP",
    ortLabel: "City",
    mwstPlatzhalter: "VAT",
    ustIdOptional: "VAT ID (optional, e.g. ATU12345678)",
    notizenOptional: "Notes / special details (optional)",
    kundeMitPasswort: "Create customer with password",
    kundeLinkErzeugen: "Create customer & generate link",
    fehlerAnlegenFehlgeschlagen: "Failed to create.",
    fehlerZuweisenFehlgeschlagen: "Assignment failed.",
    trotzdemZuweisen: "Assign anyway?",
  },
  mitarbeiterListe: {
    liestAllesMit: "Reads all ticket emails",
    liestAllesMitHinweis: "This person gets emails for all tickets of the company (assignment, status change, new customer reply), even if assigned to someone else or unassigned. Own actions are excluded.",
    mitleserBadge: "Reads along",
    superAdmin: "Super admin",
    orgAdmin: "Org admin",
    techniker: "Technician",
    kunde: "Customer",
    fehlerLaden: "Could not load the team (see browser console for details).",
    fehlerAktion: "Action failed.",
    fehlerSpeichern: "Failed to save.",
    fehlerEmailUngueltig: "Please enter a valid email address.",
    fehlerEmailAendern: "Failed to change email.",
    erfolgEmailGeaendert: "Email changed.",
    fehlerAvatarUpload: "Profile picture upload failed.",
    fehlerLinkFehlgeschlagen: "Failed",
    fehlerNeuerLink: "Could not generate a new link. Is resend-zugang deployed?",
    keineDeaktivierten: "No deactivated members.",
    nochKeineTeamMitglieder: "No team members yet.",
    zurueckZumAktivenTeam: "← Back to active team",
    deaktivierteAnzeigen: "Show deactivated members",
    online: "Online",
    unbenannt: "Unnamed",
    urlaub: "On vacation",
    abwesend: "Away",
    profilbildAendern: "Change profile picture",
    vorname: "First name",
    nachname: "Last name",
    telefon: "Phone",
    rolle: "Role",
    verfuegbarkeitLabel: "Availability",
    verfuegbar: "Available",
    speichern: "Save",
    emailAendernTitel: "Change email address",
    aktuellLabel: "Current:",
    neueEmailPlatzhalter: "new@email.com",
    aendern: "Change",
    neuenZugangslinkErzeugen: "Generate new access link",
    wiederAktivieren: "Reactivate",
    ausFirmaEntfernen: "Remove from this company",
    ausFirmaEntfernenTitle: "Removes the person only from THIS company - other memberships remain.",
  },
  kundenZeit: {
    titel: "Ticket time used",
    vormonat: "Last month",
    summe: "{n} months",
    freiminuten: "Free minutes {x} of {y}",
    spalteMonat: "Month",
    spalteGesamt: "Total",
    spalteFrei: "Free",
    spalteBerechnet: "Billed",
    spalteOhne: "Not billable",
    keineZeit: "No time recorded in the last 12 months.",
    laedt: "Loading ticket time …",
    fehler: "Could not load ticket time.",
  },
  kundenListe: {
    fehlerLaden: "Customers could not be loaded (details in the browser console).",
    unbenannt: "Unnamed",
    fehlerAktion: "Action failed.",
    fehlerEmailVergeben: "This email address is already assigned to a customer.",
    fehlerEmailHinzufuegen: "Could not add email address.",
    fehlerZusammenfuehren: "Merge failed.",
    erfolgZusammengefuehrt: "Accounts merged.",
    fehlerUngueltigerPreis: "Invalid price – please enter e.g. 1.99.",
    fehlerPreisHinzufuegen: "Could not add price.",
    fehlerSpeichern: "Save failed.",
    fehlerAvatarUpload: "Profile picture upload failed.",
    fehlerDokumentUpload: "Document upload failed.",
    fehlerDokumentOeffnen: "Could not open document.",
    fehlerLinkFehlgeschlagen: "Failed",
    fehlerNeuerLink: "Could not generate new link. Is resend-zugang deployed?",
    suchePlatzhalter: "Search by name, phone, street, zip code, or city…",
    zurueckAktive: "← Active",
    archiv: "Archive",
    nachHardwareFiltern: "Filter by hardware…",
    wertWaehlen: "Select value…",
    zuruecksetzen: "Reset",
    keineDeaktiviertenKunden: "No deactivated customers.",
    nochKeineKunden: "No customers yet.",
    keineTreffer: "No matches for this search.",
    online: "Online",
    profilbildAendern: "Change profile picture",
    vorname: "First name",
    nachname: "Last name",
    firmenname: "Company name (optional)",
    emailLoginLabel: "Email (login)",
    neueEmailPlatzhalter: "new@email.com",
    emailAendern: "Change",
    fehlerEmailUngueltig: "Please enter a valid email address.",
    fehlerEmailAendern: "Email change failed.",
    erfolgEmailGeaendert: "Email changed.",
    weitereEmailsLabel: "Additional email addresses",
    weitereEmailsHinweis: "– e.g. when writing in from a different address",
    entfernen: "Remove",
    weitereEmailPlatzhalter: "additional.address@example.com",
    zusatzEmailHinweis: "Emails from saved addresses are automatically assigned to this customer (instead of creating a new account).",
    telefonWhatsapp: "Phone / WhatsApp",
    telefonPlatzhalter: "e.g. 4915112345678",
    strassePlatzhalter: "Street",
    nrPlatzhalter: "No.",
    plzPlatzhalter: "Zip code",
    ortPlatzhalter: "City",
    mwstPlatzhalter: "VAT",
    mwstHinweis: "Suggested value based on country, tax rate remains freely adjustable (e.g. small business, reverse charge).",
    ustIdLabel: "VAT ID (for tax-exempt intra-Community supply)",
    ustIdPlatzhalter: "e.g. ATU12345678",
    ustIdHinweis: 'If filled in, the invoice automatically shows 0% VAT and notes "Steuerfreie innergemeinschaftliche Lieferung / Tax-free intra-Community supply".',
    wartungsvertragLabel: "Maintenance contract",
    wartungsvertragHinweis: "Defines whether the customer pays per-minute or has a maintenance contract – shown directly in the ticket. Tiers are set under Management → Tools.",
    subresellerLabel: "Subreseller",
    subresellerHinweis: "If the customer is managed through a subreseller, automatic emails (ticket status/reply, license update invitation) go only to them – the end customer no longer receives anything directly. Subresellers are created under Management → Tools.",
    keinSubreseller: "Direct (no subreseller)",
    tabStammdaten: "Details",
    tabVertragPreise: "Contract & prices",
    tabDongles: "Dongles & licenses",
    tabHardware: "Hardware",
    tabDokumenteTodos: "Documents & to-dos",
    tabKonto: "Account",
    gruppeName: "Name",
    gruppeKontakt: "Contact",
    gruppeAdresse: "Address",
    gruppeSteuer: "Tax",
    gruppeBetreuung: "Support",
    gruppeZugang: "Access",
    gruppeStatus: "Status",
    zurueckZurListe: "Back to list",
    waehleKundeTitel: "Select a customer",
    waehleKundeHinweis: "Select a customer on the left to view and edit details, contracts, dongles, hardware and documents.",
    erfolgGespeichert: "Saved.",
    badgeDonglesTitel: "Number of dongles",
    badgeRenewalTitel: "License contract expires in ≤ 30 days and the renewal is not paid yet",
    badgeRenewalOffen: "Renewal unpaid",
    direkteKunden: "Direct customers",
    kundenAnzahlTemplate: "Customers: {n}",
    portalZuletzt: "Last in portal",
    besucheTemplate: "{n} visits (90 days)",
    notizenLabel: "Notes / special notes",
    notizenPlatzhalter: "e.g. preferred availability, technical specifics…",
    individuellerPreisLabel: "Individual per-minute price (history, optional)",
    keinPreisGesetzt: "No individual price set yet – the company's standard price applies.",
    abPrefix: "from",
    aktuell: "Current",
    geplant: "Planned",
    preisPlatzhalter: "e.g. 1.99",
    preisHinweis: "Applies automatically from the selected date – older time entries remain unaffected at their price at the time.",
    speichern: "Save",
    dokumenteLabel: "Documents (independent of tickets)",
    loeschen: "Delete",
    dokumentHochladen: "+ Upload document",
    todoListe: "Todo list",
    hardware: "Hardware",
    donglesLizenzen: "Dongles / Licenses",
    lizenzvertraegeLabel: "License contracts (expiry/renewal)",
    laufzeit: "Term",
    bisPrefix: "until",
    tageSuffix: "days",
    abgelaufen: "(expired)",
    kontenZusammenfuehrenLabel: "Merge accounts",
    mitAnderemKontoZusammenfuehren: "Merge with another customer account…",
    zusammenfuehrenBeschreibungVor: "Choose the duplicate/older account (e.g. because the customer wrote from a different email address). All tickets, time entries, documents, prices, todos, dongles, license contracts, and hardware will move to",
    zusammenfuehrenBeschreibungNach: ", whose login email will be saved as an additional address and the duplicate account will then be deactivated.",
    diesemKunden: "this customer",
    wirdZusammengefuehrt: "Merging…",
    zusammenfuehren: "Merge",
    abbrechen: "Cancel",
    bitteAnderesKontoWaehlen: "Please select a different account.",
    neuenZugangslinkErzeugen: "Generate new access link",
    kontoZusammengefuehrtInVor: "This account was merged into",
    kontoZusammengefuehrtInNach: ". All tickets and data are located there – reactivating it would not undo the assignment.",
    einAnderesKonto: "another account",
    wiederAktivieren: "Reactivate",
    kundeDeaktivieren: "Deactivate customer",
    wenigerAnzeigen: "Show less",
    alleAnzeigenTemplate: "Show all {n}",
  },
  tagVerwaltung: {
    titel: "Tags / Categories",
    nameErforderlich: "Name required.",
    tagExistiertBereits: "This tag already exists.",
    fehler: "Error.",
    tagLoeschenConfirm: "Delete tag? It will also be removed from all tickets.",
    nochKeineTags: "No tags yet.",
    neuerTagPlatzhalter: "New tag…",
  },
  slaVerwaltung: {
    titel: "SLA & automation",
    slaAktivLabel: "SLA deadlines active (calculated when new tickets are created)",
    ersteReaktion: "First response (hours)",
    loesung: "Resolution (hours)",
    autoSchliessenLabel: "Auto-close (days without customer reply, empty = disabled)",
    autoSchliessenPlatzhalter: "e.g. 7",
    tage: "days",
    autoSchliessenHinweis: 'Tickets with status "Waiting for customer" are automatically closed after this time.',
    fehlerSpeichern: "Error saving.",
    gespeichert: "Saved.",
    speichert: "Saving…",
    speichern: "Save",
  },
  hardwareKategorienVerwaltung: {
    titel: "Hardware categories",
    beschreibung: "Freely definable categories, e.g. intraoral scanner, desktop scanner, exocad database, milling machine, printer. They then appear for every customer for quick one-click entry.",
    nameErforderlich: "Name required.",
    kategorieExistiertBereits: "This category already exists.",
    fehler: "Error.",
    loeschenConfirmTemplate: 'Delete category "{name}"? All values recorded for customers will also be deleted.',
    nochKeineKategorien: "No categories yet.",
    neueKategoriePlatzhalter: "New category, e.g. intraoral scanner…",
  },
  dokumentKategorienVerwaltung: {
    titel: "Document categories",
    beschreibung: "Freely definable categories for customer documents, e.g. maintenance contract, invoice, privacy, other. Click the name to rename it.",
    nameErforderlich: "Name required.",
    kategorieExistiertBereits: "This category already exists.",
    fehler: "Error.",
    loeschenConfirmTemplate: 'Delete category "{name}"? Assigned documents are kept, but become uncategorized.',
    nochKeineKategorien: "No categories yet.",
    neueKategoriePlatzhalter: "New category, e.g. maintenance contract…",
    umbenennen: "Click to rename",
    speichern: "Save",
    abbrechen: "Cancel",
  },
  kundenDokumente: {
    ohneKategorie: "Uncategorized",
    dokumentHochladen: "+ Upload document",
    wirdHochgeladen: "Uploading…",
    loeschen: "Delete",
    fehlerUpload: "Document upload failed.",
    fehlerOeffnen: "Could not open document.",
  },
  makroVerwaltung: {
    titelUndInhaltErforderlich: "Title and content are required.",
    fehlerSpeichern: "Error saving.",
    makroLoeschenConfirm: "Really delete this macro?",
    titel: "Macros (text snippets)",
    neuesMakro: "+ New macro",
    titelPlatzhalter: "Title (e.g. Reset password)",
    inhaltPlatzhalter: "Reply content…",
    speichern: "Save",
    abbrechen: "Cancel",
    nochKeineMakros: "No macros created yet.",
    loeschen: "Delete",
  },
  vorlagenVerwaltung: {
    titelUndBeschreibungErforderlich: "Title and description are required.",
    fehlerSpeichern: "Error saving.",
    vorlageLoeschenConfirm: "Really delete this template?",
    titel: "Ticket templates",
    neueVorlage: "+ New template",
    beschreibung: "Templates automatically fill in the title, description, and priority when creating a new ticket.",
    titelPlatzhalter: "Title (e.g. VPN not working)",
    beschreibungPlatzhalter: "Description that pre-fills the ticket…",
    speichern: "Save",
    abbrechen: "Cancel",
    nochKeineVorlagen: "No templates created yet.",
    loeschen: "Delete",
  },
  faqVerwaltung: {
    frageUndAntwortPflicht: "Question and answer are required fields.",
    loeschenConfirm: "Really delete this FAQ entry?",
    titel: "FAQ / Knowledge base",
    neuerEintrag: "+ New entry",
    oeffentlicherLink: "🔗 Public link:",
    kopiert: "✓ Copied",
    kopieren: "Copy",
    vorschau: "↗ Preview",
    slugHinweisVor: "Enter a slug under",
    firmaRegistrierungslink: "Company → Registration link",
    slugHinweisNach: "to activate the public FAQ link.",
    sichtbarkeitHinweis: "Public entries are visible to customers in the portal. Internal entries are only visible to your team.",
    fragePlatzhalter: "Question (e.g. How do I reset my password?)",
    antwortPlatzhalter: "Answer…",
    kategoriePlatzhalter: "Category (optional)",
    oeffentlich: "Public",
    speichern: "Save",
    abbrechen: "Cancel",
    nochKeineEintraege: "No entries yet. Add frequently asked questions so customers can help themselves.",
    intern: "Internal",
    loeschen: "Delete",
    kategorieLabel: "Category",
  },
  reportingExport: {
    titel: "Export data",
    beschreibung: "All exports as CSV files (UTF-8, comma-separated) – can be opened directly in Excel or Google Sheets.",
    von: "From",
    bis: "To",
    ticketsLabel: "🎫 Export tickets",
    ticketsSub: "All tickets with status, SLA, CSAT",
    zeitLabel: "⏱ Export time tracking",
    zeitSub: "All time entries with minutes and description",
    csatLabel: "⭐ Export CSAT ratings",
    csatSub: "Only tickets with customer rating",
    lizenzLabel: "🔑 Export license renewals",
    lizenzSub: "All license contracts with a contract end date in the selected period – as CSV, XLSX, or PDF",
    lizenzPdfTitelTemplate: "License renewals {von} – {bis}",
    csvTicketsKopf: ["Ticket no.", "Title", "Status", "Priority", "Created", "First response", "Response due", "Resolution due", "CSAT", "Customer", "Assigned"],
    csvZeitKopf: ["Date", "Minutes", "Hours", "Description", "Type", "Ticket no.", "Ticket", "Technician", "Customer"],
    csvCsatKopf: ["Ticket no.", "Title", "Rating", "Rated on", "Customer", "Technician", "Comment"],
    csvLizenzKopf: ["Customer", "Company name", "Dongle serial number", "License serial number", "Product", "License type", "Contract end", "Status"],
    positiv: "Positive",
    negativ: "Negative",
    positivMitEmoji: "Positive 👍",
    negativMitEmoji: "Negative 👎",
    keinDongle: "Not linked",
  },
  tarifVerwaltung: {
    laedt: "Loading…",
    beschreibung: "The base fee covers a certain number of employees. Beyond that, the tiers apply (staggered by absolute employee count).",
    neuerTarif: "+ New plan",
    namePflicht: "Please enter a name.",
    anlegenFehlgeschlagen: "Failed to create.",
    tarifNamePlatzhalter: "Plan name (e.g. Starter, Business)",
    anlegen: "Create",
    nochKeineTarife: "No plans created yet.",
    aktiv: "Active",
    loeschen: "Delete",
    loeschenConfirm: "Really delete this plan? Only possible if it isn't assigned to any company.",
    loeschenFehlgeschlagen: "Delete failed – this plan is still assigned to at least one company.",
    grundgebuehr: "Base fee (€/month)",
    inklusiveMitarbeiter: "Included employees",
    mwst: "VAT (%)",
    staffelnLabel: "Tiers (from employee #)",
    staffelHinzufuegen: "+ Tier",
    keineStaffeln: "No tiers – nothing is charged beyond the included number.",
    von: "from",
    bis: "to",
    proMa: "€/employee",
  },
  plattformRechnungDetail: {
    laedt: "Loading…",
    nichtGefunden: "Invoice not found.",
    zurueck: "← Back",
    sende: "Sending…",
    perEmailVersenden: "Send by email",
    versendetAm: "✓ Sent",
    drucken: "Print / Save as PDF",
    keineEmailHinterlegt: "This company has no email address on file.",
    smtpNichtKonfiguriert: "Mail sending is not set up yet (SMTP_HOST/SMTP_USER/SMTP_PASSWORD missing).",
    versandFehlgeschlagen: "Sending failed.",
    versandFehlgeschlagenNetzwerk: "Sending failed (network error).",
    ustIdLabel: "VAT ID:",
    steuernummerLabel: "Tax number:",
    rechnungTitel: "Invoice",
    leistungszeitraum: "Billing period:",
    rechnungsdatum: "Invoice date:",
    faelligAm: "Due on:",
    tageSuffix: "days",
    firma: "Company",
    tarifTemplate: 'Plan "{name}" · {n} active employees',
    positionSpalte: "Item",
    betragSpalte: "Amount",
    netto: "Net",
    mwstTemplate: "VAT ({satz} %)",
    gesamtBrutto: "Total (gross)",
    ueberweisungVor: "Please transfer the amount by",
    faelligkeitsdatum: "the due date",
    ueberweisungNach: "to IBAN {iban}.",
  },
  integrationenVerwaltung: {
    kopieren: "Copy",
    verbergen: "Hide",
    anzeigen: "Show",
    titel: "Integrations",
    emailTitel: "Email (send & receive)",
    emailBeschreibung: "One mailbox for customer notifications (SMTP) and automatic tickets from incoming mail (IMAP)",
    versandLabel: "Sending:",
    versandEigenesPostfach: "Own mailbox",
    versandGemeinsam: "Shared",
    empfangLabel: "Receiving:",
    empfangAktiv: "Active",
    empfangNichtKonfiguriert: "Not configured",
    emailHinweis: "Without your own settings here, the platform's central shared mailbox is used for sending. Enter this company's own mailbox credentials so customers receive mail from your own address and replies to that address automatically become tickets.",
    smtpHost: "SMTP host (sending)",
    smtpHostPlatzhalter: "smtp-mail.outlook.com",
    smtpPort: "SMTP port",
    smtpPortHinweis: "587 = STARTTLS (common), 465 = TLS",
    imapHost: "IMAP host (receiving)",
    imapHostPlatzhalter: "imap-mail.outlook.com",
    imapPort: "IMAP port",
    imapPortHinweis: "993 = IMAP over TLS (common)",
    benutzername: "Username",
    benutzernamePlatzhalter: "company@your-domain.com",
    benutzernameHinweis: "Applies to both SMTP and IMAP – one mailbox login.",
    absenderadresse: "Sender address",
    passwort: "Password",
    passwortPlatzhalter: "Mailbox password or app password…",
    passwortHinweis: "Found in the email provider's SMTP/IMAP/email client settings. Some providers (e.g. Outlook, Gmail) require a separately generated app password instead of the normal login password.",
    supportEmailLabel: "Support email address",
    supportEmailKlammer: "(for automatic tickets)",
    supportEmailPlatzhalter: "support@your-company.com",
    supportEmailHinweis: 'You give this address to customers as the support contact – usually identical to the sender address above. Every few minutes, the mailbox is automatically checked for new mail and tickets are created from it (small delay instead of instant delivery, but without a third-party account/domain setup). Unknown sender addresses automatically create a new customer account; if someone replies to a ticket email with "#123" in the subject (unchanged), the reply is assigned to the existing ticket instead of opening a new one.',
    fehlerSpeichern: "Error saving.",
    gespeichert: "Saved.",
    speichert: "Saving…",
    emailZugangsdatenSpeichern: "Save email credentials",
    whatsappTitel: "WhatsApp → Ticket",
    whatsappBeschreibung: "Create tickets from WhatsApp messages (Meta Cloud API)",
    aktiv: "Active",
    nichtKonfiguriert: "Not configured",
    phoneNumberId: "Phone Number ID",
    phoneNumberIdHinweis: "Meta → Use case → Step 2: Production setup → Phone number (or in WhatsApp Manager under your number)",
    accessToken: "Access Token",
    appSecret: "App Secret",
    appSecretKlammer: "(optional)",
    appSecretPlatzhalter: "App secret from Meta…",
    appSecretHinweis: 'Only needed if Meta reports "API calls require an appsecret_proof". Found under Meta → App settings → Basic → App secret.',
    webhookVerifyToken: "Webhook Verify Token",
    webhookTokenPlatzhalter: "Your own secret value…",
    generieren: "Generate",
    webhookUrlLabel: "Webhook URL – enter at Meta:",
    webhookUrlHinweis: 'At Meta under "Step 2: Production setup" → Webhooks: enter this URL + your verify token and subscribe to the "messages" field.',
    bitteZuerstEintragen: "Please enter and save the Phone Number ID and Access Token first.",
    tokenAbgelaufen: "Access Token is invalid/expired. Please create a permanent system-user token (see instructions below).",
    testFehlgeschlagen: "Test failed.",
    verbundenTemplate: "Connected: {name}",
    qualitaetTemplate: " · Quality: {qualitaet}",
    prueft: "Checking…",
    verbindungTesten: "Test connection",
    integrationenSpeichern: "Save integrations",
    sperrlisteLabel: "Sender domain blocklist",
    sperrlisteHinweis: "Emails from these domains are completely ignored during import (no customer, no ticket) – useful against spam to the support address or bounce notifications from your own sender domain.",
    sperrDomainPlatzhalter: "e.g. example-spam.com",
    sperrDomainVorhanden: "This domain is already blocked.",
    entfernenDomain: "Remove",
  },
  emailTexteVerwaltung: {
    betreffTextLeer: "Subject and text must not be empty.",
    fehlerSpeichern: "Save failed.",
    gespeichert: "Saved.",
    zurueckgesetzt: "Reset to default text.",
    angepasst: "Customized",
    platzhalterLabel: "Placeholders:",
    betreffLabel: "Subject",
    textLabel: "Text",
    speichern: "Save",
    aufStandardZuruecksetzen: "Reset to default",
    emailsAnKunden: "Emails to customers",
    emailsAnMitarbeiter: "Emails to staff",
    labelKundeStatusGeaendert: "Status changed",
    beschreibungKundeStatusGeaendert: "To the customer when the ticket status changes (except on closing, see below).",
    labelKundeTicketGeschlossen: "Ticket closed (with rating)",
    beschreibungKundeTicketGeschlossen: "To the customer when the ticket is closed – contains two clickable rating links, no login required.",
    labelKundeNeueAntwort: "New reply",
    beschreibungKundeNeueAntwort: "To the customer when a staff member replies to the ticket.",
    labelMitarbeiterZugewiesen: "Ticket assigned",
    beschreibungMitarbeiterZugewiesen: "To the staff member a ticket was assigned to.",
    labelMitarbeiterStatusGeaendert: "Status changed",
    beschreibungMitarbeiterStatusGeaendert: "To the responsible staff member when someone else changes the status.",
    labelMitarbeiterNeueKundenantwort: "New customer reply",
    beschreibungMitarbeiterNeueKundenantwort: "To the responsible staff member when the customer replies in the portal.",
    emailsSonstige: "Other texts",
    labelLizenzUpdateEinladung: "License update invitation (ticket)",
    beschreibungLizenzUpdateEinladung: "Title and message of the ticket created via Management → Dongles & Licenses when inviting a customer to update – used when no newer allowed build is known.",
    labelLizenzUpdateEinladungMitMax: "License update invitation, newer build known (ticket)",
    beschreibungLizenzUpdateEinladungMitMax: "Same as above, but used when a newer already-allowed build is also known.",
  },
  dongleLizenzVerwaltung: {
    uebersichtTitel: "Dongles & license contracts",
    trefferTemplate: "{n} of {gesamt}",
    mehrFilter: "More",
    renewalFilterAlle: "Renewal: all",
    renewalFilterOffen: "Renewal open",
    renewalFilterBezahlt: "Renewal paid",
    zuordnungFilterAlle: "Assignment: all",
    zuordnungOhneKunde: "Without customer",
    zuordnungOhneDongle: "Contract without dongle",
    zuordnungOhneVertrag: "Dongle without contract",
    zuordnungAbweichend: "Customer mismatch",
    spalteDongle: "Dongle",
    spalteKunde: "Customer",
    spaltePaket: "Package",
    spalteEnde: "End",
    spalteStatus: "Status",
    spalteRenewal: "Renewal",
    renewalKurzOffen: "open",
    renewalKurzBezahlt: "paid",
    ohneDongle: "no dongle",
    ohneVertrag: "no contract",
    kundeAbweichendText: "Customer on dongle ({d}) and on contract ({v}) differ.",
    beideAufTemplate: "Set both to {name}",
    kundeBeideConfirmTemplate: "Assign dongle {seriennummer} and its license contract to {neu}?",
    kundeBeideAufhebenConfirmTemplate: "Remove the customer from dongle {seriennummer} and its license contract?",
    paketFilterAlle: "All packages",
    moduleFilter: "Modules",
    moduleFilterHinweis: "Shows dongles that have all selected modules enabled.",
    filterZuruecksetzen: "Reset filters",
    brokenAnzeigenTemplate: "Show broken dongles ({n} hidden)",
    autoRenewalBadge: "Auto-renewal {datum}",
    autoRenewalBadgeTitel: "Renews automatically according to the auto-renewal report",
    keinAutoRenewal: "No auto-renewal",
    keinAutoRenewalTitel: "Ends within the auto-renewal report period but is not listed – does not renew automatically",
    importAutoRenewalListe: "Auto-renewal report",
    exportExcel: "Excel",
    exportExcelTitel: "Download the listed entries as an Excel file",
    exportFehler: "Export failed.",
    exportBlattDongles: "Unassigned dongles",
    exportBlattVertraege: "Unassigned contracts",
    exportDateiDongles: "unassigned-dongles",
    exportDateiVertraege: "unassigned-license-contracts",
    exportSpalteDongle: "Dongle number",
    exportSpalteSoftware: "Software",
    exportSpalteGruppe: "Group",
    exportSpalteLizenznummern: "Related license numbers",
    exportSpalteLizenznummer: "License number",
    exportSpalteProdukt: "Product",
    exportSpalteVertragsende: "Contract end",
    exportSpalteStatus: "Status",
    exportSpalteDongleStatus: "Dongle",
    exportDongleFehlt: "No dongle",
    exportDongleOhneKunde: "Dongle without customer",
    exportBlattAlleDongles: "Dongles",
    exportDateiAlleDongles: "dongles",
    exportSpaltePaket: "Package",
    exportSpalteKunde: "Customer",
    exportSpalteFirma: "Company",
    exportSpalteModule: "Modules",
    exportSpalteRenewalBezahlt: "Renewal paid",
    exportSpalteAutoRenewal: "Auto-renewal",
    exportSpalteBuild: "Build",
    exportJa: "Yes",
    exportNein: "No",
    nichtZugeordneteLizenzenTemplate: "Unassigned licenses ({gefiltert}/{gesamt})",
    seriennummerFilterPlatzhalter: "Filter by serial number…",
    keineTrefferFilter: "No matches for this filter.",
    kundeWaehlen: "Select customer…",
    unbenannt: "Unnamed",
    zuweisen: "Assign",
    wenigerAnzeigen: "Show less",
    alleAnzeigenTemplate: "Show all {n}",
    nichtZugeordneteVertraegeTemplate: "Unassigned license contracts ({gefiltert}/{gesamt})",
    bisPrefix: "until",
    keineTreffer: "No matches.",
    nichtZugeordnet: "Not assigned",
    softwareFilterAlle: "All software types",
    kennzahlDongles: "Dongles",
    kennzahlNichtZugeordnet: "Not assigned",
    kennzahlNichtZugeordnetHinweisTemplate: "{d} dongles · {v} contracts",
    kennzahlImport: "Last data import",
    kennzahlImportHinweisTemplate: "Dongles {d} · Licenses {l}",
    importNie: "never",
    importGeschaetzt: "estimated (derived from older data)",
    importStandTitel: "How up to date is the data from the exocad portal?",
    importDongleListe: "Dongle list",
    importLizenzListe: "License contracts (expiry dates, renewals)",
    importZuletzt: "Last imported on",
    importNochNie: "Never imported",
    importStatusAktuell: "Up to date",
    importStatusAelter: "Getting old",
    importStatusVeraltet: "Outdated – please re-import",
    importStatusNie: "Missing",
    importHandlung: "How to update: download the exports again in the exocad portal and upload them below via \"Import dongles/modules/licenses from portal export\". Yellow means older than 14 days, red older than 30 days.",
    kennzahlLaeuftAb: "Expiring / expired",
    kennzahlLaeuftAbHinweis: "active, ends within 30 days or overdue",
    kennzahlRenewalOffen: "Renewal unpaid",
    kennzahlRenewalOffenHinweis: "of those, not yet paid",
    filterAufheben: "Remove filter",
    kachelFilterLabel: "Filtered by metric",
    ablaufAbgelaufen: "expired",
    ablaufInTagenTemplate: "in {n} days",
    untertabUebersicht: "Overview",
    untertabMitteilungen: "Messages",
    untertabZuordnung: "Import & assignment",
    mitteilungSoftwareWaehlen: "Select software type…",
    mitteilungHinweis: "Select a software type (e.g. exoplan) to write to all customers with a matching dongle.",
    mitteilungKeineEmpfaenger: "No dongles of this software type are assigned to any customer.",
    softwareAendernTitle: "Change this dongle's software type (e.g. exocad ↔ exoplan) – a re-import does not overwrite it",
    zuordnungAufheben: "Remove assignment",
    zuordnungAufhebenConfirmTemplate: "Really remove license {seriennummer} from {kunde}? The contract returns to the \"Not assigned\" pool.",
    zuordnungAendernConfirmTemplate: "Move license {seriennummer} from {alt} to {neu}?",
    fehlerDongleZuordnen: "The assignment could not be saved.",
    sucheSeriennummerProduktKunde: "Search by serial number, product, or customer…",
    buildLabel: "Build",
    buildFilterAlle: "All software versions",
    statusFilterAlle: "All statuses",
    buildFilterLabelTemplate: "Build {build}",
    updateEinladenButtonTemplate: "Invite {n} customers to update",
    updateEinladenLaedt: "Creating…",
    updateEinladenErgebnisTemplate: "{n} tickets created.",
    updateEinladenConfirmTemplate: "Create one ticket each for {n} customers with an update invitation?",
  },
  dongleVerwaltung: {
    wartungAktiv: "Maintenance contract active",
    wartungInaktiv: "Maintenance contract inactive",
    wartungNichtGewuenscht: "Not desired",
    seriennummerKopieren: "Copy serial number",
    fehlerLaden: "Dongles could not be loaded.",
    seriennummerVergeben: "This serial number is already in use at this company.",
    fehlerAnlegen: "Could not create dongle.",
    loeschenConfirmTemplate: 'Really delete dongle "{seriennummer}"? Associated modules will also be deleted; linked tickets remain (they just lose the link).',
    fehlerLoeschen: "Delete failed (details in the browser console).",
    modulExistiertBereits: "This module already exists on this dongle.",
    fehlerModulAnlegen: "Could not create module.",
    nochKeineDongles: "No dongles/licenses on file yet.",
    filterPlatzhalterTemplate: "Filter by serial number… ({n} dongles)",
    keineTrefferFilter: "No matches for this filter.",
    bisPrefix: "until",
    buildLabel: "Build",
    importHinweis: "Import note:",
    wartungsvertragLabel: "Maintenance contract",
    freiminutenLabel: "Free ticket minutes/month",
    lizenzvertragLabel: "License contract (term)",
    verknuepfungLoesen: "Unlink",
    renewalBezahlt: "✓ Renewal paid",
    renewalOffen: "✗ Renewal unpaid",
    renewalBezahltHinweis: "Click to toggle – whether the exocad renewal for the current term has been paid (required for support). Automatically resets once an import records a new contract end date.",
    historieAnzeigen: "Show history",
    historieAusblenden: "Hide history",
    historieLaedt: "Loading…",
    historieLeer: "No earlier renewal periods recorded yet.",
    laufzeit: "Term",
    tageSuffix: "days",
    abgelaufen: "(expired)",
    lizenzvertragWaehlen: "Select license contract…",
    bisTemplate: " – until {datum}",
    verknuepfen: "Link",
    keineUnverknuepftenVertraege: "No (not yet linked) license contracts on file for this customer. These come from the second exocad import (license_history) and are imported separately from the dongles.",
    softwareModuleLabel: "Software modules",
    reinInformativ: "(informational only)",
    entfernen: "Remove",
    neuesModulPlatzhalter: "e.g. ImplantModule",
    dongleLoeschen: "Delete dongle",
    wenigerAnzeigen: "Show less",
    alleAnzeigenTemplate: "Show all {n}",
    seriennummerPlatzhalter: "Serial number",
    softwarePlatzhalter: "Software",
    anlegen: "Create",
    abbrechen: "Cancel",
    dongleHinzufuegen: "+ Add dongle/license",
  },
  autoRenewal: {
    letzterImport: "Last import",
    reportVom: "Report dated {d}",
    nochNie: "No report imported yet.",
    label: "Reconcile auto-renewal report",
    sub: "exocad portal → auto-renewal report (.xlsx). Shows beforehand which contracts renew automatically and which do not.",
    dateiWaehlen: "Choose report file …",
    liest: "Checking file …",
    fehlerLesen: "The file could not be read. Please use the .xlsx from the exocad portal.",
    fehlerSpalten: "The columns “Serial Number” and “Auto-renewal Date” were not found.",
    fehlerLeer: "The file has no rows with a serial number and auto-renewal date.",
    fehlerSpeichern: "Saving failed. Please try again.",
    sumImReport: "In report",
    sumNeu: "Date will be set",
    sumUnveraendert: "Already up to date",
    sumFehlt: "Missing in report",
    zeitraum: "The report covers auto-renewals from {von} to {bis}.",
    fehltTitel: "Active contracts without auto-renewal",
    fehltHinweis: "These contracts end within the report period but are not listed – they do not renew automatically.",
    nichtImSystemTitel: "In report but not in the system (skipped)",
    abweichungTitel: "Differing contract dates (not changed)",
    entfernenHinweis: "{n} contracts had an auto-renewal date and are no longer in the new report – the date will be removed.",
    uebernehmen: "Apply report ({n} changes)",
    speichert: "Saving …",
    abbrechen: "Cancel",
    fertig: "Done",
    ergebnis: "Report applied: {n} contracts updated, {f} active contracts marked without auto-renewal.",
    ende: "End",
    start: "Start",
    system: "System",
    report: "Report",
    autoRenewal: "Auto-renewal",
    ohneKunde: "no customer",
    renewalBezahlt: "Renewal paid",
    renewalOffen: "Renewal unpaid",
  },
  dongleImport: {
    feldSeriennummerDongle: "Serial number (dongle)",
    feldModulname: "Module name",
    feldLieferdatum: "Delivery date",
    feldActivationKey: "Activation Key",
    feldArtikelnummer: "Article number",
    feldGruppenhinweis: "Customer/group hint",
    feldSeriennummerLizenz: "Serial number (license)",
    feldProduktname: "Product name",
    feldLizenztyp: "License type",
    feldVertragsbeginn: "Contract start",
    feldVertragsende: "Contract end / expiry",
    feldAktiviertAm: "Activated on",
    feldStatus: "Status",
    feldFreierZeitraumBis: "Free period until",
    feldLizenzAttribut: "License attribute",
    feldAktuelleBuild: "Current engine build",
    feldMaxErlaubteBuild: "Max allowed engine build",
    dateiLeerFehler: "File could not be read or is empty.",
    spalteZuordnenFehlerTemplate: 'Please map a column for "{label}".',
    importFehlgeschlagen: "Import failed (details in the browser console).",
    oeffnenButton: "Import dongles/modules/licenses from portal export",
    titel: "Import portal export",
    schliessen: "Close",
    ergebnisDongleTemplate: '✓ Import complete: {neu} new dongles created (in the "Unassigned" pool), {bestehend} existing dongles unchanged, {module} modules processed.',
    ergebnisLizenzTemplate: '✓ Import complete: {neu} new license contracts created (in the "Unassigned" pool), {aktualisiert} existing license contracts updated (end date/status).',
    weitereDateiImportieren: "Import another file",
    dateiAuswaehlenLabel: "Select CSV file",
    dateiInfoTemplate: "{dateiname} · {n} rows detected ·",
    erkanntAlsLizenz: "detected as license contract export",
    erkanntAlsDongle: "detected as dongle/module export",
    spaltenZuordnen: "Map columns",
    nichtZuordnen: "— don't map —",
    prueft: "Checking…",
    vorschauBerechnen: "Compute preview",
    vorschauDongleTemplate: "{n} dongles ({neu} new, {bestehend} existing), {module} module rows will be processed.",
    vorschauDongleHinweis: "New dongles are initially unassigned and must be assigned to a customer. Existing dongles (maintenance contract, free minutes) remain unchanged.",
    vorschauLizenzTemplate: "{n} license contracts ({neu} new, {bestehend} existing/updated).",
    vorschauLizenzHinweis: "New license contracts are initially unassigned. Existing contracts are updated with the end date/status from the export; an existing customer assignment is preserved.",
    uebersprungenTemplate: "{n} rows skipped (required field missing).",
    importiert: "Importing…",
    jetztImportieren: "Import now",
  },
  datenschutzSeite: {
    titelTemplate: "Privacy Policy{firma}",
    keinTextHinterlegt: "No privacy policy has been provided for this company yet.",
  },
  changelog: {
    wasIstNeu: "What's new?",
    aenderungsverlauf: "Change log",
  },
  zugangsBestaetigen: {
    linkUngueltig: "This link is invalid.",
    fastGeschafft: "Almost there – one last click to activate your access.",
    zwischenschrittHinweis: "This intermediate step ensures WhatsApp & co. don't use up your link just by generating a preview.",
    oeffne: "Opening…",
    zugangAktivieren: "Activate access",
  },
  kundenHardware: {
    fehlerHinzufuegen: "Could not add.",
    keineKategorien: "No hardware categories defined yet (Administration → Tools → Hardware Categories).",
    eigenerWertPlatzhalter: "Custom value…",
  },
  kundenTodoListe: {
    fehlerHinzufuegen: "Could not add todo.",
    offeneTodosTemplate: "Open todos for this customer ({n})",
    weitereTemplate: "+{n} more…",
    loeschen: "Delete",
    neuesTodoPlatzhalter: "New todo…",
  },
  zugangsdatenBox: {
    accountAngelegtTitel: "Account created – share the credentials:",
    linkErzeugtTitel: "Link generated – share it:",
    linkBestaetigungHinweis: "The link opens a confirmation page first – this way a WhatsApp preview doesn't accidentally use it up before the person clicks it themselves.",
    perWhatsapp: "Send via WhatsApp",
    perEmail: "Send via email",
    kopiertHaken: "Copied ✓",
    kopieren: "Copy",
    ausblenden: "Hide",
    keineTelefonnummerHinweis: "No phone number on file – WhatsApp will open without a preselected recipient; enter the number manually.",
  },
  meineTickets: {
    laedt: "Loading…",
    nochKeineAnfragen: "You haven't submitted any requests yet.",
    suchePlatzhalter: "Search requests…",
    keineTrefferTemplate: 'No matches for "{begriff}".',
    wartetAufDich: "Waiting for you",
  },
  faqSeite: {
    titel: "Frequently asked questions",
    beschreibung: "Quickly find answers to common questions.",
    suchePlatzhalter: "Search questions…",
    alle: "All",
    keineTrefferTemplate: 'No matches for "{begriff}".',
  },
  faqOeffentlich: {
    seiteExistiertNicht: "This page doesn't exist.",
    titel: "Frequently asked questions",
    beschreibung: "Find answers to the most common questions here.",
    suchePlatzhalter: "Search questions…",
    alle: "All",
    keineTrefferTemplate: 'No matches for "{begriff}".',
    nochKeineEintraege: "No FAQ entries yet.",
    keineAntwortGefunden: "Didn't find an answer?",
    anfrageStellen: "Submit a request →",
  },
  kundenAuswahl: {
    kundeWaehlen: "Select customer…",
    kundeSuchen: "Search customer…",
    unbenannt: "Unnamed",
    keineTreffer: "No matches.",
    neuerKunde: "+ New customer",
    neuenKundenAnlegen: "Create new customer",
    vornamePflicht: "First name*",
    nachname: "Last name",
    emailPflicht: "Email*",
    telefonOptional: "Phone (optional)",
    vornameEmailPflichtFehler: "Please provide at least a first name and email.",
    anlegenFehlgeschlagen: "Creation failed",
    wirdAngelegt: "Creating…",
    anlegenUndAuswaehlen: "Create & select",
    zurueck: "Back",
    nochKeineKunden: 'No customers yet – create one directly via "Select customer" → "+ New customer".',
  },
  ticketMerge: {
    zusammenfuehrenTitle: "Merge with another ticket",
    zusammenfuehrenButton: "🔗 Merge",
    zielTicketWaehlenFehler: "Please select a target ticket.",
    fehlerZusammenfuehren: "Error merging.",
    titelTemplate: "Merge ticket #{nr}",
    beschreibung: "The current ticket will be closed and marked as a duplicate of the selected target ticket. Messages are preserved.",
    zielTicketWaehlen: "Select target ticket…",
    fuehreZusammen: "Merging…",
    zusammenfuehren: "Merge",
    abbrechen: "Cancel",
  },
  zusammengefuehrteTickets: {
    titel: "Merged tickets",
    zusammengefuehrtAmPrefix: "merged on",
    laedt: "Loading…",
    keineNachrichten: "No messages.",
    kunde: "Customer",
  },
  lizenzVerlaengerungen: {
    titel: "License expiry reminders",
    fristLabel: "Reminder threshold",
    tageVorVertragsende: "days before contract end",
    erinnerungSendenAn: "Send reminder to",
    erinnerungEmailPlatzhalter: "empty = all org admins of this company",
    erinnerungHinweis: "Active license contracts whose end date falls within the threshold appear below and are reported via email reminder (no automatic invoicing, customers are never contacted). Leave empty to notify all org admins; otherwise only this one address (e.g. a support mailbox or a specific person).",
    monatsberichtLabel: "Also send a monthly summary report",
    monatsberichtHinweis: "On the 1st of each month, an email goes out listing all license renewals for the current month (to the same address as above, otherwise all org admins) – in addition to the individual expiry reminders above.",
    speichert: "Saving…",
    speichern: "Save",
    fehlerSpeichern: "Error saving.",
    gespeichert: "Saved.",
    baldFaelligTemplate: "License renewals due soon ({n})",
    keineFaelligenLizenzen: "No licenses currently expiring within the threshold.",
    unbenannt: "Unnamed",
    bisPrefix: "until",
    tageSuffix: "days",
    abgelaufen: "(expired)",
  },
  kiAssistent: {
    fehlerFallback: "AI request failed.",
    titel: "AI Assistant",
    stimmungLabel: "Sentiment:",
    stimmungPositiv: "positive",
    stimmungNeutral: "neutral",
    stimmungFrustriert: "frustrated",
    stimmungDringend: "urgent",
    zusammenfassungTitel: "📋 Summary",
    zusammenfassungUebernehmen: "Insert into note field",
    stimmungAnalysieren: "Analyze sentiment",
    zusammenfassen: "Summarize",
    antwortVorschlagen: "Suggest reply",
    tagsVorschlagen: "Suggest tags",
    analysiere: "Analyzing…",
    hinweis: "Powered by Claude · Always review suggestions before sending",
  },
  neuesTicketIntern: {
    fehlerKundeUndTitel: "Please provide a customer and title.",
    fehlerAnlegen: "Failed to create.",
    titel: "Create new ticket",
    kunde: "Customer",
    dongleLabel: "Dongle / License",
    optional: "(optional)",
    keinDongle: "No dongle assigned",
    dongleHinweis: "Helps later with billing (free minutes per license).",
    vorlageVerwenden: "Use template (optional)",
    vorlageAuswaehlen: "📋 Select template…",
    vorlageHinweis: "Pre-fills title, description, and priority – everything remains editable afterward.",
    titelLabel: "Title",
    titelPlatzhalter: 'e.g. "Printer in the office offline"',
    beschreibungLabel: "Description",
    beschreibungPlatzhalter: "e.g. what was reported on the phone",
    zuweisenAn: "Assign to",
    nichtZugewiesen: "Unassigned",
    unbenannt: "Unnamed",
    ich: " (me)",
    prioritaetLabel: "Priority",
    wirdAngelegt: "Creating…",
    ticketAnlegen: "Create ticket",
    abbrechen: "Cancel",
    renewalOffenWarnung: "⚠ Renewal unpaid – the customer has not yet paid for this dongle's current license period.",
  },
  dateiAuswahl: {
    dateiAnhaengen: "Attach file",
    hierherZiehen: "(or drag it here)",
    hierLoslassen: "Drop file here to attach…",
  },
  firmenInfo: {
    laedt: "Loading…",
    unserTeam: "Our team",
    unbenannt: "Unnamed",
    rolleTechniker: "Technician",
    rolleAdmin: "Admin",
  },
  zeiterfassung: {
    titel: "Time tracking",
    laeuftSeitTemplate: "running for {n} min.",
    gestartetTemplate: "started {zeit}",
    uhr: "",
    stop: "Stop",
    start: "Start",
    beschreibungLaeuftPlatzhalter: "What are you working on? (optional)",
    manuelleEingabeAusblenden: "▲ Hide manual entry",
    zeitManuellEintragen: "▼ Enter time manually",
    minutenPlatzhalter: "Min.",
    beschreibungPlatzhalter: "Description",
  },
  buzzerSoundEinstellung: {
    titel: "🔊 Buzzer sound",
    beschreibung: "The sound played when starting/stopping time tracking. Click a preset to play it back immediately.",
    presetKlassisch: "🎵 Classic (triad)",
    presetArcade: "👾 Arcade (retro blips)",
    presetGlocke: "🔔 Bell",
    presetHorn: "📯 Horn",
    presetEigene: "📁 Custom sounds",
    fehlerZuGross: "File too large – 1 MB maximum.",
    fehlerKeinAudio: "Please choose an audio file (MP3, WAV, OGG).",
    startSound: "Start sound",
    stopSound: "Stop sound",
    hochgeladen: "✓ Uploaded",
    nochKeiner: "None yet",
    laedtKurz: "…",
    hochladen: "Upload",
    startSoundHochgeladen: "Start sound uploaded.",
    stopSoundHochgeladen: "Stop sound uploaded.",
    fehlerUploadTemplate: "Upload failed: {fehler}",
    formatHinweis: "MP3, WAV, or OGG · max. 1 MB · ideally short (under 2 seconds)",
  },
  lizenzAbrechnung: {
    pdf: "Create PDF",
    pdfFehler: "The PDF could not be created.",
    pdfTitel: "License renewal statement",
    pdfEntwurf: "DRAFT",
    pdfEinleitung: (produkt, datum) => `Renewal of ${produkt} for 12 months as of ${datum}:`,
    pdfDatum: "Date",
    pdfVertragsende: "Renewal date",
    pdfEndkunde: "End customer",
    pdfIhreUstId: "Your VAT ID",
    pdfPos: "No.",
    pdfLeistung: "Item",
    pdfBetrag: "Net amount",
    pdfZwischensumme: "Subtotal",
    pdfReverse: "Reverse charge: VAT is to be accounted for by the recipient.",
    pdfZzglUst: "All amounts net, plus statutory VAT where applicable.",
    pdfKeineRechnung: "This statement is not a VAT invoice.",
    pdfSeite: (nr, von) => `Page ${nr} of ${von}`,
    pdfUstId: "VAT ID",
    pdfSteuernr: "Tax no.",
    pdfDatei: "Statement",
    pdfFehltPreis: "• At least one item has no price and will show as 0.00 €.",
    pdfFehltAnschrift: "• The recipient has no complete postal address.",
    pdfFehltAngaben: "• Tax number or VAT ID is missing (Management → Company → Letterhead).",
    pdfTrotzdem: "Create the PDF anyway?",
    preisExportDatei: "Price_list",
    preisExport: "Excel export",
    spalteArt: "Type",
    spalteArtikelNr: "Item number",
    spalteAufschlag: "Markup %",
    paketEinzahl: "Package",
    modulEinzahl: "Add-on module",
    hilfe6Titel: "PDF and Excel",
    hilfe6Text: "In the expanded row, “Create PDF” produces a statement with your logo, address and legal details – selling prices only, no purchase prices. Maintain these details under Management → Company → Letterhead, and subreseller addresses under Management → 🔧 Tools. While an entry is open it is marked “Draft”. Export a year's price list to Excel in the “Price list & discounts” tab.",
    titel: "License billing",
    untertitel: "Annual exocad renewals: what is due and what you charge for it. All amounts net.",
    tabRenewals: "Due renewals",
    tabPreise: "Price list & discounts",
    laedt: "Loading…",
    anleitungTitel: "How license billing works",
    hilfe1Titel: "What appears in the list",
    hilfe1Text: "Every active license contract appears 30 days before it ends; use the selection above to look further ahead. Overdue ones stay visible, even if the import has already extended the contract. Test licenses are not charged, “Test (fee-based)” ones are. Cancelled, broken or inactive contracts drop out.",
    hilfe2Titel: "How amounts are calculated",
    hilfe2Text: "Annual amount = package (Core or bundle) plus every add-on module active on the dongle that is not part of the package. Perpetual is charged with the upgrade contract, Flex with the yearly fee. The price list valid on the due date applies (“Valid from” date).",
    hilfe3Titel: "Recipient and selling price",
    hilfe3Text: "If the customer has a subreseller (Management → Customers), the invoice goes to them. The starting point is the recommended retail price (RRP). You can adjust it on four levels, the more specific one wins: markup per product line, fixed price per item, discount per recipient, change on a single position.",
    hilfe4Titel: "Working through the list",
    hilfe4Text: "Expand a row, check it, change price or discount if needed. “Mark as checked” flags it, “Mark as billed” freezes recipient and prices, “Do not charge” removes it. Everything can be reopened. The Excel export includes purchase prices only with “include purchase prices” ticked.",
    hilfe5Titel: "Maintaining the price list",
    hilfe5Text: "In the “Price list & discounts” tab you change purchase price, RRP and “My price” (empty = RRP plus markup). When exocad publishes a new list, pick its start date under “New price list valid from”, create it, then enter the prices. You can also change the start date later. “Without list price” shows what has no price yet.",
    hilfeHinweis: "This prepares billing only: no invoice is created or sent. Purchase prices are visible to admins only. exocad contracts can only be cancelled up to one month before they end – to ask the customer in time, choose “Next 90 days”.",
    horizont30: "Next 30 days",
    horizont90: "Next 90 days",
    horizont365: "Next 12 months",
    statusZuErledigen: "To do",
    statusOffen: "open",
    statusGeprueft: "checked",
    statusAbgerechnet: "billed",
    statusEntfaellt: "not charged",
    statusAlle: "All",
    ohneStatus: "no status",
    alleEmpfaenger: "All recipients",
    suchePlatzhalter: "Customer, dongle, license number …",
    excel: "Excel export",
    mitEk: "include purchase prices",
    kpiVerkauf: "Sales (net)",
    kpiEinkauf: "Purchase from exocad",
    kpiMarge: "Margin",
    keineEintraege: "Nothing is due for this selection.",
    spalteEmpfaenger: "Invoice to",
    spalteKunde: "Customer",
    spalteLizenz: "License",
    spalteDongle: "Dongle",
    spalteLizenzNr: "License number",
    spalteProdukt: "Product",
    spalteModell: "License model",
    spalteFaellig: "Due",
    spalteStand: "State",
    spaltePositionen: "Items",
    spaltePosition: "Item",
    spalteEk: "Purchase",
    spalteUvp: "RRP",
    spalteVk: "Price net",
    spalteListe: "Total before discount",
    spalteRabatt: "Discount %",
    spalteMarge: "Margin",
    spalteArtikel: "Item",
    spalteMeinVk: "My price",
    exportBlatt: "License billing",
    exportDatei: "license-billing",
    details: "Details",
    fuerKunde: (name) => `for ${name}`,
    plusModule: (n) => (n === 1 ? "+ 1 module" : `+ ${n} modules`),
    keinKunde: "No customer assigned",
    warnOhnePreis: "No list price",
    warnPaket: "Unknown package",
    warnDongle: "Modules unknown",
    paketUnbekanntText: "This package is in no price list, so add-on modules are not charged separately.",
    ohneDongleText: "No dongle is linked to this contract, so add-on modules are missing.",
    ueberfaellig: "overdue",
    angepasst: "adjusted",
    preisliste: (datum) => `Price list from ${datum}`,
    entfaelltStatus: (grund) => `Not charged: contract is “${grund}”.`,
    abgerechnetAm: (datum) => `Billed on ${datum} – prices frozen.`,
    rabattZeile: (prozent) => `Discount ${prozent} %`,
    netto: "Net",
    mwst: (prozent) => `VAT ${prozent} %`,
    brutto: "Gross",
    keineMwst: "No VAT rate is stored for subresellers, so amounts are net only.",
    rabattFeld: "Discount %",
    alsGeprueft: "Mark as checked",
    alsAbgerechnet: "Mark as billed",
    nichtBerechnen: "Do not charge",
    zurueckAufOffen: "Reopen",
    bestaetigeAbrechnen: (betrag, empfaenger) => `Mark ${betrag} net to ${empfaenger} as billed? This freezes the prices.`,
    bestaetigeOhnePreis: "Note: at least one item has no price and counts as €0.",
    bestaetigeZurueck: "Reopen this billed item? Frozen prices are discarded and recalculated.",
    fehlerSpeichern: "Saving failed.",
    testHinweis: (n) => `Test licenses in this period that are not charged: ${n}`,
    produktlinie: "Product line",
    gueltigAb: "Valid from",
    gueltigAbHinweis: "The due date of the renewal decides: from this day the new list applies, before it the previous one. Billed entries do not change.",
    aktuell: "current",
    neueListeAb: "New price list valid from",
    neueListe: "Create",
    alleLinien: "for all product lines",
    listeGibtEsSchon: "There is already a price list for this date.",
    bestaetigeNeueListe: (datum, linien) => `Create a new price list from ${datum} for ${linien}? It starts as a copy of the list valid before.`,
    aufschlag: (linie) => `Markup on RRP for ${linie}`,
    aufschlagHinweis: "Negative = reduction. Fixed prices under “My price” stay unchanged.",
    jaehrlich: "Yearly prices from year 2 (renewal).",
    pakete: "Packages",
    zusatzmodule: "Add-on modules",
    keinePreisliste: "No price list yet.",
    ohnePreisTitel: "Without list price",
    ohnePreisText: "Occurs on due licenses but is in no price list and currently counts as €0.",
    preisAnlegen: "Add price",
    rabattTitel: "Discount per recipient",
    rabattText: "Applies to every item for this recipient unless the item states otherwise.",
    empfaengerWaehlen: "Add recipient …",
    subreseller: "Subreseller",
  },
  howTo: {
    internTitelLizenz: "License billing (admins)",
    internTextLizenz: "The license billing icon in the left bar shows the exocad renewals due (30 days ahead) with calculated selling price, purchase price and margin. Expand a row, check it, mark it as billed, create a PDF with your letterhead or export to Excel. Enter the legal details for the letterhead under Management → Company. Maintain prices and discounts in the “Price list & discounts” tab (also exportable to Excel); the detailed guide is at the top of the page.",
    internTitel1: "Ticket overview",
    internText1: "All requests for the company at a glance. Filter using the chips at the top (Mine only, SLA breached, status, priority) and search by title, customer, number, or directly within message history.",
    internTitel2: "Editing a ticket",
    internText2: "Change status, assign to a technician, reply publicly (visible to the customer) or internally (team only). Files can be attached via drag & drop.",
    internTitel3: "Quick replies",
    internText3: "Under Administration → Tools you'll find templates (ready-made reply texts) and macros (several actions at once, e.g. status + reply).",
    internTitel4: "SLA & escalation",
    internText4: "If an SLA deadline is configured for the company, the ticket shows a response and resolution deadline. If a deadline is missed, a warning automatically appears on the ticket and an email goes to the responsible technician or the admins.",
    internTitel5: "Dashboard",
    internText5: "Metrics on ticket volume, response times, and SLA compliance – found via the bar-chart icon in the left sidebar.",
    internTitel6: "Customer documents",
    internText6: "Customer management lets you upload documents per customer (independent of tickets), e.g. maintenance contracts or invoices. Categories for these are freely defined under Management → Tools and can be renamed anytime.",
    kundeTitel1: "Submit a new request",
    kundeText1: 'Use "+ New request" to briefly describe an issue. The team will reply directly within the ticket.',
    kundeTitel2: "Track status",
    kundeText2: "The current status (Open, In progress, Waiting for you, Resolved) is always visible live – no need to call and ask.",
    kundeTitel3: "Replies & files",
    kundeText3: "Reply to follow-up questions directly in the ticket; files (e.g. photos) can be attached too.",
    kundeTitel4: "Frequently asked questions",
    kundeText4: "The FAQ section has answers to the most common questions – often faster than submitting a new request.",
    alsAppInstallieren: "Install as app",
    installHinweisText: "The ticket system can be installed on your device like a regular app – its own icon, full screen, no searching in the browser. The data is the same as here.",
    wirdInstalliert: "Installing…",
    jetztInstallieren: "Install now",
    abgebrochenHinweis: "Cancelled – you can try again here anytime.",
    anleitungTooltip: "Guide: How the ticket system works",
    dialogTitel: "How the ticket system works",
    verstanden: "Got it",
    iosVor: "On iPhone/iPad in",
    iosSafari: "Safari",
    iosMid1: "tap the share icon",
    iosMid2: "at the bottom, then choose",
    iosZumHome: '"Add to Home Screen"',
    iosNach: ". The ticket system will then launch like a regular app – with the same data as here.",
    andereVor: "In the browser menu (⋮ or ···) there's an entry called",
    andereAppInstallieren: '"Install app"',
    andereOder: "or",
    andereZumStartbildschirm: '"Add to Home screen"',
    andereNach: "– on a computer often also as a small icon on the right side of the address bar. The ticket system will then launch like a regular app, with the same data as here.",
  },
  superAdminUebersicht: {
    titel: "All Companies",
    neueFirmaAnlegen: "Create new company",
    firmaNamePlatzhalter: "Name of the new company",
    anlegen: "Create",
    fehlerAnlegen: "Creation failed.",
    erfolgAngelegt: "Company created. Next, create an org admin for it.",
    kopiert: "✓",
    kopieren: "Copy",
    hinweisNaechsterSchritt: "Next, create an org admin for the new company so it can log in.",
    anleitungAdminAnlegen: 'After creating it: open the company below → Management → "+ Create employee" with role "Org admin" to give the company its own admin.',
    keinAdminZugewiesen: "No admin assigned yet",
    unbenannt: "Unnamed",
  },
  superAdminDashboard: {
    titel: "Super Admin Dashboard",
    firmen: "Companies",
    ticketsGesamt: "Tickets total",
    aktiveNutzer: "Active users",
    firmenUebersicht: "Company overview",
    laedt: "Loading…",
    nutzer: "users",
    letzteAktivitaet: "last activity",
    tickets: "Tickets",
    offen: "Open",
    keineFirmen: "No companies created yet.",
  },
  produktVerwaltung: {
    titel: "🛒 My Products & Services",
    neu: "+ New",
    hinweisText: "Save frequently billed products and services – you can then select them directly when creating an invoice.",
    bezeichnungPlatzhalter: "Name (e.g. SSD 500GB, on-site visit)",
    beschreibungPlatzhalter: "Description (optional)",
    einzelpreis: "Unit price (€, net)",
    einheit: "Unit",
    fehlerPflichtfelder: "Name and price are required.",
    fehlerPreis: "Invalid price.",
    fehlerSpeichern: "Error while saving.",
    speichern: "Save",
    abbrechen: "Cancel",
    keineProdukte: "No products created yet.",
    inaktiv: "inactive",
    beschreibungOptional: "Description",
    aktivHinweis: "Active (selectable on invoices)",
    loeschen: "Delete",
    loeschenBestaetigen: "Really delete this product?",
  },
  adminPostfach: {
    titelSuperAdmin: "Messages from companies",
    titelOrg: "Message to super admin",
    betreffPlatzhalter: "Subject",
    inhaltPlatzhalter: "What's this about?",
    wirdGesendet: "Sending…",
    senden: "Send",
    fehlerSenden: "Sending failed.",
    erfolgGesendet: "Message sent.",
    fehlerAntworten: "Reply failed.",
    keineNachrichtenSuperAdmin: "No messages yet.",
    keineNachrichtenOrg: "No messages sent yet.",
    neu: "New",
    von: "From",
    antwort: "Reply",
    antwortPlatzhalter: "Reply…",
    antworten: "Reply",
  },
  kundenRegistrierung: {
    fehlerPflichtfelder: "Please provide at least first and last name, email, and a password with 8+ characters.",
    fehlerDatenschutz: "Please accept the privacy policy.",
    fehlerExistiertSchon: "An account already exists for this email. Please log in normally.",
    fehlerAllgemein: "Registration failed. Please try again later.",
    linkUngueltig: "This registration link is invalid or no longer active.",
    fertigSofort: "Account created! You'll be redirected shortly.",
    fertigBestaetigung: "Almost done – we've sent you a confirmation email. Please click the link in it, then you can log in.",
    einladungstext: "invites you to use their ticket system.",
    beschreibungstext: "Here you can submit requests, see the processing status live, and never have to wonder again whether your message even arrived – no paper notes, no answering machine, no hold music.",
    faqAnsehen: "❓ View frequently asked questions",
    neuerAccount: "Create new account",
    vorname: "First name",
    nachname: "Last name",
    telefonOptional: "Phone / WhatsApp (optional)",
    strasseOptional: "Street (optional)",
    hausnummerKurz: "No.",
    plz: "ZIP",
    ort: "City",
    email: "Email",
    passwortPlatzhalter: "Password (min. 8 characters)",
    datenschutzVor: "I have read the",
    datenschutzLink: "privacy policy",
    datenschutzNach: "and accept it.",
    wirdAngelegt: "Creating…",
    accountErstellen: "Create account",
  },
  apiVerwaltung: {
    berechtigungTicketsLesen: "Read tickets",
    berechtigungTicketsErstellen: "Create tickets",
    berechtigungTicketsAktualisieren: "Update tickets",
    berechtigungKundenLesen: "Read customers",
    ereignisTicketErstellt: "Ticket created",
    ereignisTicketAktualisiert: "Ticket updated",
    ereignisTicketGeschlossen: "Ticket closed",
    titel: "API & Webhooks",
    beschreibung: "Connect external systems to the ticket system – incoming via API key, outgoing via webhook.",
    apiBasisUrl: "API base URL",
    kopieren: "Copy",
    endpointTicketsAbrufen: "Fetch tickets (?status=offen&limit=50)",
    endpointTicketEinzeln: "Single ticket with messages",
    endpointTicketErstellen: "Create ticket (titel, kunde_email, beschreibung, prioritaet)",
    endpointTicketAktualisieren: "Update ticket (status, prioritaet, titel)",
    endpointNachrichtHinzufuegen: "Add message (inhalt)",
    endpointKundenAbrufen: "Fetch customers",
    headerHinweis: "Header:",
    neuerKeyHinweis: "✓ New API key – copy it now, it won't be shown again!",
    neuerKeyKopieren: "Copied ✓",
    neuerKeyAusblenden: "I've saved the key – hide",
    apiKeysUeberschrift: "API keys (incoming)",
    zuletzt: "Last used",
    deaktivieren: "Deactivate",
    aktivieren: "Activate",
    loeschen: "Delete",
    neuenKeyErstellen: "Create new API key",
    keyNamePlatzhalter: 'Name (e.g. "Monitoring" or "CRM")',
    keyGenerieren: "Generate API key",
    loeschenKeyBestaetigen: "Really delete this API key? This cannot be undone.",
    webhooksUeberschrift: "Webhook endpoints (outgoing)",
    pause: "Pause",
    letzterCall: "Last call",
    neuenWebhookHinzufuegen: "Add new webhook",
    webhookNamePlatzhalter: 'Name (e.g. "Slack", "Teams", "Zapier")',
    webhookHinzufuegen: "Add webhook",
    loeschenWebhookBestaetigen: "Really delete this webhook endpoint?",
    kopiert: "Copied ✓",
  },
  konfigurationsHilfe: {
    anleitung: "Guide",
    schliessen: "▲ Hide",
    anzeigen: "▼ Show",
  },
  avatar: {
    profilbild: "Profile picture",
  },
  allgemein: {
    unbenannt: "Unnamed",
  },
  wartungsvertragStufenVerwaltung: {
    titel: "Maintenance contract tiers",
    beschreibung: "Define up to 3 of your own contract tiers – in addition to regular per-minute billing.",
    nameErforderlich: "Name is required.",
    maxErreicht: "Maximum of 3 tiers reached.",
    fehler: "Creation failed.",
    loeschenConfirm: "Really delete this tier? Customers on this tier will be reset to per-minute billing.",
    nochKeineStufen: "No tiers created yet.",
    neueStufePlatzhalter: "New tier (e.g. Premium)",
  },
  subresellerVerwaltung: {
    anschrift: "Address",
    anschriftFehlt: "Add address",
    strasse: "Street",
    hausnummer: "No.",
    plz: "Postcode",
    ort: "City",
    land: "Country",
    ustId: "VAT ID",
    speichern: "Save address",
    titel: "Subresellers",
    beschreibung: "Companies that resell your dongles and manage their own end customers. Assignable to a customer (customer management) – automatic emails to that customer then go to the subreseller instead of directly to the end customer.",
    nameErforderlich: "Name is required.",
    emailErforderlich: "Email address is required.",
    fehler: "Creation failed.",
    loeschenConfirm: "Really delete this subreseller? Customers assigned to it will be notified directly again.",
    nochKeineSubreseller: "No subresellers created yet.",
    neuerNamePlatzhalter: "Name (e.g. subreseller's company)",
    neueEmailPlatzhalter: "Email address",
  },
  kundenExport: {
    button: "Excel",
    buttonTitel: "Download the currently shown customers (incl. search and filters) as an Excel file",
    laedt: "Exporting…",
    fehler: "The export failed.",
    keineKunden: "No customers to export.",
    dateiAktiv: "customer-export",
    dateiArchiv: "customer-archive-export",
    blattKunden: "Customers",
    blattLizenzen: "Dongles & licenses",
    name: "Name",
    firma: "Company",
    vorname: "First name",
    nachname: "Last name",
    emailLogin: "Email (login)",
    weitereEmails: "Additional emails",
    telefon: "Phone",
    strasse: "Street",
    hausnummer: "No.",
    plz: "ZIP",
    ort: "City",
    land: "Country",
    mwst: "VAT %",
    ustId: "VAT ID",
    wartungsvertrag: "Maintenance contract",
    minutenabrechnung: "Per-minute billing",
    subreseller: "Subreseller",
    anzahlDongles: "Dongles",
    anzahlLizenzen: "License contracts",
    naechstesVertragsende: "Next contract end",
    renewalOffen: "Renewals unpaid (active contracts)",
    zuletztImPortal: "Last in portal",
    status: "Status",
    statusAktiv: "Active",
    statusArchiviert: "Archived",
    notizen: "Notes",
    dongleSeriennummer: "Dongle serial number",
    software: "Software",
    lizenzSeriennummer: "License serial number",
    produkt: "Product",
    vertragStatus: "Contract status",
    vertragsende: "Contract end",
    renewalBezahlt: "Renewal paid",
    build: "Build",
    ja: "Yes",
    nein: "No",
    exportLabel: "Customer data (Excel)",
    exportSub: "All customers with master data, dongles and license contracts – two sheets in one file.",
    exportMitArchiv: "Include archived customers",
    exportButton: "Download Excel",
    id: "ID",
    hinweiseBlatt: "Notes",
    hinweise: [
      "How re-importing this file works (Administration → Tools → Export data → Import customer data):",
      "Blue column headers can be edited, grey columns are for information only, locked and ignored on import.",
      "The sheet is protected without a password: filtering and column width still work. To sort or lift the locks: Review → Unprotect Sheet.",
      "The “ID” column assigns each row to a customer – please do not change or delete it. Without an ID the email (login) is used instead.",
      "Empty cells change nothing. To really clear a field, enter “-”.",
      "The name is derived from first and last name. Login email, dongles and license contracts cannot be changed here.",
      "Maintenance contract and subreseller must be named exactly as in the administration. Status: “Active” or “Archived”.",
      "New customers are not created from rows without an ID – please use “New customer” (invitation) instead.",
      "Before saving, the system shows all changes in a preview.",
    ],
  },
  ticketMassen: {
    ausgewaehltTemplate: "{n} selected",
    statusAendern: "Change status…",
    zuweisen: "Assign to…",
    zuweisungEntfernen: "Remove assignment",
    benachrichtigen: "Send notifications to customers and staff",
    benachrichtigenHinweis: "Off = tickets are changed silently, no emails are sent (recommended for many tickets).",
    anwendenTemplate: "Apply to {n} tickets",
    auswahlAufheben: "Clear selection",
    ticketAuswaehlen: "Select ticket",
    alleSichtbar: "Select or deselect all visible tickets",
    bestaetigungTemplate: "Change {n} tickets:\n{aenderungen}\n\nNotifications: {benachrichtigung}\n\nContinue?",
    statusZeileTemplate: "• Status → {status}",
    zuweisungZeileTemplate: "• Assignee → {name}",
    zuweisungEntferntZeile: "• Remove assignment",
    benachrichtigungAn: "will be sent",
    benachrichtigungAus: "will not be sent",
    speichert: "Saving…",
    erfolgTemplate: "{n} tickets updated.",
    fehler: "The change could not be saved.",
    ohneZuweisung: "unassigned",
  },
  kundenUebersicht: {
    kunden: "Customers",
    kundenHinweisTemplate: "{n} with maintenance contract",
    meisteTickets: "Most tickets",
    aktivster: "Most active customer",
    aktivsterHinweisTemplate: "{name} · visits, 30 days",
    offeneTickets: "With open tickets",
    offeneHinweisTemplate: "{n} tickets open",
    ohneTicket: "No ticket (90 days)",
    ohneTicketHinweis: "Customers who have not been in touch",
    keineDaten: "—",
    gefiltertNach: "Filtered by",
    filterAufheben: "Remove filter",
    meisteHinweisTemplate: "{name} · tickets, 30 days",
  },
  topKunden: {
    titel: "Top customers",
    hinweis: "Ranking for the selected period",
    tabTickets: "Tickets",
    tabZeit: "Tracked time",
    tabBesuche: "Portal visits",
    kunde: "Customer",
    keineDaten: "No data in the selected period.",
    laedt: "Loading…",
    besuchHinweis: "Portal visits have only been counted since visit tracking was introduced.",
    ticketsEinheit: "Tickets",
    besucheEinheit: "Visits",
    offen: "open",
    letzterBesuch: "last",
  },
  dongleDetail: {
    detailsTitel: "Expand/collapse details",
    kunde: "Customer",
    keinKunde: "Not assigned to a customer",
    software: "Software",
    wartungsvertrag: "Maintenance contract",
    freiminuten: "Free minutes / month",
    vertraege: "License contracts",
    keinVertrag: "No license contract linked.",
    nichtVerknuepft: "not linked",
    vertragKunde: "Customer of the contract",
    module: "Modules",
    keineModule: "No modules recorded.",
    offeneTickets: "Open tickets",
    dongle: "Dongle",
    dongleKunde: "Dongle belongs to",
    passenderDongleTemplate: "Matching dongle {serial} exists but is not linked to this contract.",
    keinDongle: "No matching dongle found.",
    laedt: "Loading…",
  },
  kundenImport: {
    label: "Import customer data (Excel)",
    sub: "Re-import an exported customer list after editing it in Excel. You see a preview of all changes first.",
    dateiWaehlen: "Choose Excel file",
    liest: "Checking file…",
    speichert: "Saving…",
    fehlerLesen: "The file could not be read. Please use the exported Excel file (.xlsx).",
    fehlerKeinBlatt: "No sheet with customer data was found in the file.",
    fehlerKeineZuordnung: "Neither the “ID” nor the “Email (login)” column was found – please use a current export file.",
    fehlerLaden: "The current customer data could not be loaded.",
    sumAendern: "will be changed",
    sumUnveraendert: "unchanged",
    sumFehler: "errors / not supported",
    leereZellenHinweis: "Empty cells change nothing. To clear a field, enter “-”. Rows with errors are skipped.",
    fehlerUebersprungen: "Skipped rows",
    nichtsZuTun: "No changes were found.",
    kunde: "Customer",
    zeile: "Row",
    feld: "Field",
    alt: "Before",
    neu: "New",
    leer: "(empty)",
    fehlerUnbekannterKunde: "No customer found for this ID or email.",
    fehlerNeuerKunde: "New customers are not created – please invite them via “New customer”.",
    fehlerDoppelt: "Customer appears more than once in the file.",
    fehlerMwst: "Invalid VAT:",
    fehlerWartung: "Unknown maintenance contract:",
    fehlerSubreseller: "Unknown subreseller:",
    fehlerStatus: "Unknown status:",
    fehlerLand: "Unknown country:",
    fehlerSpeichern: "Saving failed",
    anwenden: "Update {n} customers",
    abbrechen: "Discard",
    ergebnisErfolg: "{n} customers updated.",
    ergebnisFehler: "{n} customers could not be saved:",
    fertig: "Done",
  },
  mitarbeiterAuswertung: {
    titel: "Staff overview",
    hinweis: "Visible to admins only. Period as selected above; click column headers to sort.",
    mitarbeiter: "Employee",
    tickets: "Tickets",
    geloest: "Resolved",
    offen: "Open now",
    zeit: "Time logged",
    abrechenbar: "of which billable",
    antworten: "Replies",
    erstantwort: "Avg. first reply",
    zufriedenheit: "Satisfied",
    summe: "Total",
    keineDaten: "No data for the selected period yet.",
    unbenannt: "Unnamed",
    laedt: "Loading…",
    stundenKurz: "h",
    minKurz: "min",
    tageKurz: "d",
    spaltenHinweis: "Tickets = assigned to the employee and created in the period · Replies = customer-visible messages · Satisfied = positive ratings · Active days = days with at least one visit (only since visit tracking was introduced)",
    aktiveTage: "Active days",
    zuletztAktiv: "Last active",
    sitzungenTitelTemplate: "{n} visits in the period",
  },
  kundenAktivitaet: {
    titel: "Customer activity in the portal",
    hinweis: "Who visits how often – period as selected above.",
    aktiveKunden: "Active customers",
    besuche: "Total visits",
    nochNieErfasst: "No visit recorded yet",
    kunde: "Customer",
    aktiveTage: "Active days",
    besucheSpalte: "Visits",
    zuletzt: "Last",
    inaktivTemplate: "Not active in the period ({n})",
    zeigen: "show",
    verbergen: "hide",
    keineDaten: "No customer has visited the portal in the selected period yet.",
    laedt: "Loading…",
    unbenannt: "Unnamed",
    erfassungsHinweis: "One visit = new browser session or new day. Counting only started when visit tracking was introduced – earlier visits are not included.",
  },
  werkzeugeNav: {
    gruppen: { ticketsSupport: "Tickets & support", kundenVertraege: "Customers & contracts", auswertung: "Reporting" },
    items: {
      vorlagen: "Ticket templates", makros: "Reply macros", tags: "Tags", sla: "SLA & automation",
      emailtexte: "Email texts", faq: "FAQ", hardware: "Customer hardware", dokumente: "Document categories",
      wartung: "Maintenance contracts", subreseller: "Subresellers", lizenzerinnerung: "License reminders",
      export: "Export data",
    },
  },
  produktNachricht: {
    oeffnenButtonTemplate: "Send message to {n} customers with a {software} dongle…",
    titelTemplate: "Message to {n} customers with a {software} dongle",
    schliessen: "Close",
    keineVorlage: "– New message (no template) –",
    betreffPlatzhalter: "Subject",
    textPlatzhalter: "Message text",
    platzhalterHinweis: "Placeholders: {{kunde_name}} and {{software}}. One ticket is created and one email sent per customer (for customers with a subreseller the email goes to the subreseller).",
    vorlageNamePlatzhalter: "Template name",
    vorlageSpeichern: "Save as template",
    vorlageLoeschen: "Delete template",
    vorlageLoeschenConfirm: "Really delete this template?",
    vorlageNameErforderlich: "Please enter a name for the template.",
    vorlageFehler: "Template could not be saved.",
    vorlagenLadenFehler: "Templates could not be loaded.",
    empfaengerLabelTemplate: "Recipients ({n} of {gesamt})",
    unbenannt: "Unnamed",
    senden: "Send",
    sendenLaedt: "Sending…",
    pflichtFehler: "Subject and text are required.",
    keineEmpfaenger: "Please select at least one recipient.",
    sendenConfirmTemplate: "Send message to {n} customers? One ticket is created and one email sent per customer.",
    ergebnisTemplate: "{n} messages sent.",
    alsHtml: "Send as HTML (for links, images, formatting)",
    htmlPlatzhalter: '<p>Hello {{kunde_name}},</p>\n<p>more details <a href="https://...">here</a>.</p>',
    htmlHinweis: "Enter HTML code. Images by web address only (<img src=\"https://…\">). Placeholders {{kunde_name}} and {{software}}. Scripts are removed; the ticket shows a plain-text version.",
    vorschau: "Preview (first recipient)",
    dateiAnhaengen: "📎 Attach file (PDF, image, Office)",
    anhangHinweis: "Attachments are sent as email attachments and attached to the ticket. 3 MB in total at most.",
    anhangZuGross: "The attachments together exceed 3 MB.",
    sendenFehler: "Message could not be created.",
  },
  gesendeteNachrichten: {
    titel: "Sent messages",
    keine: "No messages sent yet.",
    empfaengerTemplate: "{n} recipients",
    gelesenTemplate: "{gelesen} of {gesamt} read",
    anhaengeLabel: "Attachments:",
    gesendetAn: "sent to",
    gelesenAm: "read on",
    nochNichtGeoeffnet: "not opened yet",
    keinVersandProtokolliert: "no email delivery logged",
    lesestatusHinweis: "The read status relies on an invisible image in the email – some mail clients don't load it, so \"not opened yet\" doesn't necessarily mean unread.",
    unbenannt: "Unnamed",
    laedt: "Loading…",
  },
  ticketArt: {
    label: "Ticket type",
    keine: "Ticket type: not classified",
    servicesupport: "Service support (reseller)",
    softwareFehler: "Software error / reseller order",
    softwareFrage: "Software question",
    schulung: "Training",
    titel: "What was it about? Service support and software errors are not billed; software questions and training use free minutes per dongle, otherwise billable.",
    serviceSupportWarnung: "⚠ Service support must always be provided by the reseller – not by us.",
    nichtAbrechenbarHinweisTemplate: "{min} min from service support / software error tickets are recorded but not billed.",
  },
  wartungsvertrag: {
    minutenpreis: "Per-minute billing",
    label: "Maintenance contract",
  },
};

const WOERTERBUCH: Record<Sprache, Uebersetzung> = { de, en };

export function texte(sprache: Sprache): Uebersetzung {
  return WOERTERBUCH[sprache];
}
