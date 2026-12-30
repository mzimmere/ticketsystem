-- ============================================================
-- IT-Ticketsystem – Multi-Tenant Schema (ENTWURF)
-- Für Supabase/Postgres. Vor Produktiveinsatz verfeinern,
-- besonders die RLS-Policies (siehe Hinweise unten).
-- ============================================================

-- ----------------------------------------------------------
-- 1. Organisationen (Mandanten = deine verwalteten Firmen)
-- ----------------------------------------------------------
create table organisationen (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  whatsapp_phone_number_id text,   -- Meta phone_number_id, für Webhook-Routing
  whatsapp_business_number text,   -- z.B. +49...
  erstellt_am timestamptz default now()
);

-- ----------------------------------------------------------
-- 2. Rollen & Profile
-- ----------------------------------------------------------
create type user_rolle as enum ('super_admin', 'org_admin', 'techniker', 'kunde');

-- Erweitert Supabase auth.users um Rolle + Organisation
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  organisation_id uuid references organisationen(id),  -- null bei super_admin
  rolle user_rolle not null default 'kunde',
  name text,
  telefonnummer text,                -- Schlüssel für WhatsApp-Zuordnung
  erstellt_am timestamptz default now()
);

create index idx_profiles_telefonnummer on profiles(telefonnummer);
create index idx_profiles_org on profiles(organisation_id);

-- ----------------------------------------------------------
-- 3. Tickets
-- ----------------------------------------------------------
create type ticket_status as enum
  ('offen', 'in_bearbeitung', 'wartet_auf_kunde', 'geloest', 'geschlossen');

create type ticket_prioritaet as enum
  ('niedrig', 'mittel', 'hoch', 'kritisch');

create table tickets (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid references profiles(id),
  zugewiesen_an uuid references profiles(id),
  titel text not null,
  status ticket_status not null default 'offen',
  prioritaet ticket_prioritaet not null default 'mittel',
  quelle text not null default 'portal',   -- 'whatsapp' | 'portal'
  erstellt_am timestamptz default now(),
  aktualisiert_am timestamptz default now()
);

create index idx_tickets_org on tickets(organisation_id);
create index idx_tickets_status on tickets(organisation_id, status);
create index idx_tickets_zugewiesen on tickets(zugewiesen_an);

-- ----------------------------------------------------------
-- 4. Nachrichten / Verlauf je Ticket
-- ----------------------------------------------------------
create table ticket_nachrichten (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references tickets(id) on delete cascade,
  autor_id uuid references profiles(id),
  quelle text not null,               -- 'whatsapp' | 'portal' | 'intern'
  inhalt text,
  whatsapp_message_id text,           -- für Dedupe bei Webhook-Retries
  erstellt_am timestamptz default now()
);

create index idx_nachrichten_ticket on ticket_nachrichten(ticket_id);
create unique index idx_nachrichten_wa_dedupe
  on ticket_nachrichten(whatsapp_message_id)
  where whatsapp_message_id is not null;

-- ----------------------------------------------------------
-- 5. Anhänge (Fotos/Screenshots aus WhatsApp oder Portal-Upload)
-- ----------------------------------------------------------
create table anhaenge (
  id uuid primary key default gen_random_uuid(),
  nachricht_id uuid references ticket_nachrichten(id) on delete cascade,
  storage_path text not null,
  dateityp text,
  erstellt_am timestamptz default now()
);

-- ============================================================
-- RLS – ENTWURF
-- Hinweis: Mehrere "permissive" Policies auf derselben Tabelle
-- werden von Postgres mit OR verknüpft. Vor dem Go-Live mit
-- echten Testnutzern (je Rolle) durchtesten!
-- ============================================================

alter table organisationen enable row level security;
alter table profiles enable row level security;
alter table tickets enable row level security;
alter table ticket_nachrichten enable row level security;
alter table anhaenge enable row level security;

-- Helper-Funktionen: Rolle/Org des eingeloggten Users
create or replace function current_user_org() returns uuid as $$
  select organisation_id from profiles where id = auth.uid();
$$ language sql stable security definer set search_path = public;

create or replace function current_user_rolle() returns user_rolle as $$
  select rolle from profiles where id = auth.uid();
$$ language sql stable security definer set search_path = public;

-- Organisationen: nur super_admin sieht/verwaltet die Liste
create policy organisationen_select on organisationen for select
  using (
    current_user_rolle() = 'super_admin'
    or id = current_user_org()
  );

-- Tickets: super_admin & org_admin/techniker sehen ihre Organisation
create policy tickets_select_intern on tickets for select
  using (
    current_user_rolle() = 'super_admin'
    or (
      current_user_rolle() in ('org_admin', 'techniker')
      and organisation_id = current_user_org()
    )
  );

-- Tickets: Kunden sehen nur ihre eigenen
create policy tickets_select_kunde on tickets for select
  using (
    current_user_rolle() = 'kunde'
    and kunde_id = auth.uid()
  );

-- Nachrichten: interne Notizen ('intern') sind für Kunden nie sichtbar
create policy nachrichten_select on ticket_nachrichten for select
  using (
    quelle <> 'intern'
    or current_user_rolle() in ('super_admin', 'org_admin', 'techniker')
  );

-- TODO vor Produktiveinsatz:
-- - INSERT/UPDATE/DELETE-Policies analog ergänzen
-- - Prüfen, ob org_admin auch andere Profiles seiner Organisation
--   anlegen/bearbeiten darf
-- - Storage-Bucket-Policies für "anhaenge" passend zur RLS-Logik oben

-- ============================================================
-- 6. Zeiterfassung & Abrechnung (Ergänzung)
-- ============================================================

-- Minutenpreis: Standard pro Organisation, optionaler Override pro Kunde
alter table organisationen
  add column standard_preis_pro_minute_cent integer not null default 0;

alter table profiles
  add column preis_pro_minute_cent integer;  -- nur bei rolle='kunde' relevant, überschreibt Organisations-Standard

create type abrechnungsstatus as enum
  ('nicht_abgerechnet', 'in_rechnung', 'abgerechnet');

create table zeiteintraege (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  ticket_id uuid references tickets(id),            -- optional: auch Zeit ohne konkretes Ticket erfassbar
  kunde_id uuid not null references profiles(id),    -- der einzelne Endkunde (nicht die Firma)
  techniker_id uuid not null references profiles(id),
  minuten integer not null check (minuten > 0),
  beschreibung text,
  preis_pro_minute_cent_snapshot integer not null,   -- zum Erfassungszeitpunkt gültiger Satz
                                                       -- (Historie bleibt korrekt bei späteren Preisänderungen)
  abrechenbar boolean not null default true,
  abrechnungsstatus abrechnungsstatus not null default 'nicht_abgerechnet',
  erstellt_am timestamptz default now()
);

create index idx_zeit_ticket on zeiteintraege(ticket_id);
create index idx_zeit_kunde on zeiteintraege(kunde_id);
create index idx_zeit_org_status on zeiteintraege(organisation_id, abrechnungsstatus);

-- Zeit-/Kostensumme pro Ticket
create view ticket_zeitsumme with (security_invoker = true) as
select
  ticket_id,
  sum(minuten) as gesamt_minuten,
  sum(minuten * preis_pro_minute_cent_snapshot) as gesamt_cent
from zeiteintraege
where ticket_id is not null
group by ticket_id;

-- Zeit-/Kostensumme pro einzelnem Kunden (über alle dessen Tickets)
create view kunde_zeitsumme with (security_invoker = true) as
select
  kunde_id,
  organisation_id,
  sum(minuten) as gesamt_minuten,
  sum(minuten * preis_pro_minute_cent_snapshot) as gesamt_cent,
  sum(case when abrechnungsstatus = 'nicht_abgerechnet' then minuten else 0 end) as offene_minuten,
  sum(case when abrechnungsstatus = 'nicht_abgerechnet'
           then minuten * preis_pro_minute_cent_snapshot else 0 end) as offener_betrag_cent
from zeiteintraege
group by kunde_id, organisation_id;

alter table zeiteintraege enable row level security;

-- Zeiteinträge: nur intern sichtbar (super_admin/org_admin/techniker der eigenen Organisation)
create policy zeiteintraege_select on zeiteintraege for select
  using (
    current_user_rolle() = 'super_admin'
    or (
      current_user_rolle() in ('org_admin', 'techniker')
      and organisation_id = current_user_org()
    )
  );

-- TODO Zeiterfassung:
-- - INSERT-Policy: nur Techniker/Admin der eigenen Organisation dürfen Einträge anlegen
-- - Beim Anlegen eines Eintrags preis_pro_minute_cent_snapshot serverseitig befüllen:
--   coalesce(kunde.preis_pro_minute_cent, organisation.standard_preis_pro_minute_cent)
-- - Bei Bedarf: Kunden-Sicht freigeben, die NUR die Summen-Views zeigt (kein Einzeleintrag-Detail)

-- ============================================================
-- 7. Start/Stop-Timer (Ergänzung zu Zeiterfassung)
-- ============================================================

alter table zeiteintraege
  add column erfassungsart text not null default 'manuell',  -- 'manuell' | 'timer'
  add column start_zeit timestamptz,
  add column end_zeit timestamptz;

-- Minuten dürfen NULL sein, solange ein Timer noch läuft
-- (wird beim Stoppen von der App berechnet und nachgetragen)
alter table zeiteintraege alter column minuten drop not null;

-- Verhindert, dass ein Techniker zwei Timer gleichzeitig laufen hat
create unique index idx_zeit_aktiver_timer
  on zeiteintraege(techniker_id)
  where erfassungsart = 'timer' and end_zeit is null;

-- TODO Timer:
-- - Beim Start: insert mit erfassungsart='timer', start_zeit=now(), minuten=null
-- - Beim Stop: update end_zeit=now(), minuten=round(extract(epoch from (end_zeit-start_zeit))/60)
-- - UI: "läuft gerade ein Timer?" einfach über idx_zeit_aktiver_timer / WHERE-Abfrage prüfen

-- ============================================================
-- 8. Automatischer Preis-Snapshot (Trigger statt Client-Eingabe)
-- ============================================================

create or replace function set_preis_snapshot() returns trigger as $$
declare
  v_preis integer;
begin
  if new.preis_pro_minute_cent_snapshot is null then
    select kp.preis_pro_minute_cent into v_preis
    from kunden_preise kp
    where kp.kunde_id = new.kunde_id
      and kp.gueltig_ab <= new.erstellt_am::date
    order by kp.gueltig_ab desc
    limit 1;

    if v_preis is null then
      select o.standard_preis_pro_minute_cent into v_preis
      from profiles p
      join organisationen o on o.id = p.organisation_id
      where p.id = new.kunde_id;
    end if;

    new.preis_pro_minute_cent_snapshot := v_preis;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_set_preis_snapshot
  before insert on zeiteintraege
  for each row execute function set_preis_snapshot();

-- Damit muss der Client preis_pro_minute_cent_snapshot beim Insert
-- gar nicht mehr mitschicken – der Trigger befüllt ihn automatisch.

-- ============================================================
-- 9. Automatisches Profil bei Einladung/Registrierung
-- ============================================================
-- Wenn ein Kunde per Einladung (invite-kunde Edge Function) einen
-- echten Login bekommt, legt dieser Trigger automatisch die passende
-- profiles-Zeile an – organisation_id und rolle kommen aus den
-- user_metadata, die beim Einladen mitgegeben werden.

create or replace function handle_new_user() returns trigger as $$
begin
  insert into public.profiles (
    id, organisation_id, rolle, vorname, nachname, telefonnummer,
    strasse, hausnummer, plz, ort
  )
  values (
    new.id,
    (new.raw_user_meta_data->>'organisation_id')::uuid,
    coalesce((new.raw_user_meta_data->>'rolle')::public.user_rolle, 'kunde'),
    new.raw_user_meta_data->>'vorname',
    new.raw_user_meta_data->>'nachname',
    new.raw_user_meta_data->>'telefonnummer',
    new.raw_user_meta_data->>'strasse',
    new.raw_user_meta_data->>'hausnummer',
    new.raw_user_meta_data->>'plz',
    new.raw_user_meta_data->>'ort'
  );
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_handle_new_user
  after insert on auth.users
  for each row execute function handle_new_user();

-- ============================================================
-- 10. Branding, Avatare, Verfügbarkeit, Ticket-Übergabe
-- ============================================================

alter table organisationen
  add column logo_url text;

alter table profiles
  add column avatar_url text,
  add column verfuegbarkeit text not null default 'verfuegbar';
  -- Werte: 'verfuegbar' | 'abwesend' | 'urlaub'

-- Übergibt alle offenen Tickets eines Technikers an einen anderen
-- (z.B. bei Urlaub/Abwesenheit). Gibt die Anzahl übertragener Tickets zurück.
create or replace function tickets_uebertragen(von_techniker_id uuid, an_techniker_id uuid)
returns integer as $$
declare
  anzahl integer;
begin
  update tickets
  set zugewiesen_an = an_techniker_id
  where zugewiesen_an = von_techniker_id
    and status not in ('geloest', 'geschlossen');
  get diagnostics anzahl = row_count;
  return anzahl;
end;
$$ language plpgsql security definer set search_path = public;

-- TODO Storage-Buckets in Supabase anlegen:
-- - "avatare" (öffentlich lesbar, damit Profilbilder einfach angezeigt werden können)
-- - "logos" (öffentlich lesbar, für Firmenlogos)

-- ============================================================
-- 11. Bugfix: fehlende SELECT-Policy für profiles
-- ============================================================
-- Ohne diese Policy wären Namen/Avatare (Kunde, zugewiesener Techniker,
-- Kollegen) nirgends sichtbar gewesen, da RLS ohne Policy alles sperrt.

create policy profiles_select on profiles for select
  using (
    id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (
      organisation_id = current_user_org()
      and current_user_rolle() in ('org_admin', 'techniker')
    )
    or (
      organisation_id = current_user_org()
      and current_user_rolle() = 'kunde'
      and rolle in ('techniker', 'org_admin')
    )
  );
-- Kunden sehen damit sich selbst + Techniker/Admins ihrer Organisation
-- (um z.B. den Bearbeiter ihres Tickets zu sehen), aber keine anderen Kunden.

-- ============================================================
-- 12. Storage-RLS-Policies (avatare, anhaenge, logos)
-- ============================================================
-- Voraussetzung: Buckets "avatare", "anhaenge", "logos" im Storage-Dashboard
-- anlegen, dann diese Policies ausführen.

create policy avatare_insert on storage.objects for insert
  with check (
    bucket_id = 'avatare'
    and (
      (storage.foldername(storage.objects.name))[1] = auth.uid()::text
      or exists (
        select 1 from profiles p
        where p.id::text = (storage.foldername(storage.objects.name))[1]
          and (
            current_user_rolle() = 'super_admin'
            or (p.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          )
      )
    )
  );

create policy avatare_update on storage.objects for update
  using (
    bucket_id = 'avatare'
    and (
      (storage.foldername(storage.objects.name))[1] = auth.uid()::text
      or exists (
        select 1 from profiles p
        where p.id::text = (storage.foldername(storage.objects.name))[1]
          and (
            current_user_rolle() = 'super_admin'
            or (p.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          )
      )
    )
  );

create policy avatare_select on storage.objects for select
  using (bucket_id = 'avatare');

create policy anhaenge_insert on storage.objects for insert
  with check (
    bucket_id = 'anhaenge'
    and exists (
      select 1 from tickets t
      where t.id::text = (storage.foldername(storage.objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or t.kunde_id = auth.uid()
        )
    )
  );

create policy anhaenge_select on storage.objects for select
  using (
    bucket_id = 'anhaenge'
    and exists (
      select 1 from tickets t
      where t.id::text = (storage.foldername(storage.objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or t.kunde_id = auth.uid()
        )
    )
  );

create policy logos_insert on storage.objects for insert
  with check (
    bucket_id = 'logos'
    and current_user_rolle() in ('super_admin', 'org_admin')
  );

create policy logos_select on storage.objects for select
  using (bucket_id = 'logos');

-- ============================================================
-- 13. Fehlende Schreib-Policies (INSERT/UPDATE)
-- ============================================================
-- Bugfix: bisher gab es fast überall nur SELECT-Policies, das blockierte
-- Ticket anlegen, Status ändern, Zeit erfassen, Nachricht schreiben,
-- Firmenprofil bearbeiten usw.

create policy organisationen_update on organisationen for update
  using (
    current_user_rolle() = 'super_admin'
    or (id = current_user_org() and current_user_rolle() = 'org_admin')
  );

create policy organisationen_insert on organisationen for insert
  with check (current_user_rolle() = 'super_admin');

create policy profiles_update on profiles for update
  using (
    id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
  );

create policy tickets_insert on tickets for insert
  with check (
    organisation_id = current_user_org()
    or current_user_rolle() = 'super_admin'
  );

create policy tickets_update on tickets for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy nachrichten_insert on ticket_nachrichten for insert
  with check (
    exists (
      select 1 from tickets t
      where t.id = ticket_nachrichten.ticket_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or (t.kunde_id = auth.uid() and ticket_nachrichten.quelle <> 'intern')
        )
    )
  );

create policy zeiteintraege_insert on zeiteintraege for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy zeiteintraege_update on zeiteintraege for update
  using (
    techniker_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
  );

create policy anhaenge_select on anhaenge for select
  using (
    exists (
      select 1 from ticket_nachrichten n
      join tickets t on t.id = n.ticket_id
      where n.id = anhaenge.nachricht_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or t.kunde_id = auth.uid()
        )
    )
  );

create policy anhaenge_insert on anhaenge for insert
  with check (
    exists (
      select 1 from ticket_nachrichten n
      join tickets t on t.id = n.ticket_id
      where n.id = anhaenge.nachricht_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or t.kunde_id = auth.uid()
        )
    )
  );

-- ============================================================
-- 14. Kundendaten: Adresse + Notizen/Besonderheiten
-- ============================================================
alter table profiles
  add column adresse text,
  add column notizen text;

-- ============================================================
-- 15. Kundendokumente (ticket-unabhängig) + erweiterte
-- Avatar-Upload-Rechte
-- ============================================================
-- Voraussetzung: Storage-Bucket "kundendokumente" anlegen (privat).

create table kunden_dokumente (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid not null references profiles(id),
  storage_path text not null,
  dateiname text not null,
  dateityp text,
  hochgeladen_von uuid references profiles(id),
  erstellt_am timestamptz default now()
);

create index idx_kunden_dokumente_kunde on kunden_dokumente(kunde_id);

alter table kunden_dokumente enable row level security;

create policy kunden_dokumente_select on kunden_dokumente for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy kunden_dokumente_insert on kunden_dokumente for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy kunden_dokumente_delete on kunden_dokumente for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy kundendokumente_insert on storage.objects for insert
  with check (
    bucket_id = 'kundendokumente'
    and exists (
      select 1 from profiles p
      where p.id::text = (storage.foldername(storage.objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or (p.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
        )
    )
  );

create policy kundendokumente_select on storage.objects for select
  using (
    bucket_id = 'kundendokumente'
    and exists (
      select 1 from profiles p
      where p.id::text = (storage.foldername(storage.objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or (p.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
        )
    )
  );

create policy kundendokumente_delete on storage.objects for delete
  using (
    bucket_id = 'kundendokumente'
    and exists (
      select 1 from profiles p
      where p.id::text = (storage.foldername(storage.objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or (p.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
        )
    )
  );

-- ============================================================
-- 16. Fortlaufende Ticket-Nummer
-- ============================================================
alter table tickets add column ticket_nr serial;

-- ============================================================
-- 17. Adresse + Kontaktmöglichkeiten für die Organisation
-- ============================================================
alter table organisationen
  add column adresse text,
  add column telefon text,
  add column email text,
  add column website text,
  add column oeffnungszeiten text;

-- ============================================================
-- 18. Ungelesen-Markierung: Zeitstempel + Trigger
-- ============================================================
alter table tickets
  add column zuletzt_kunden_nachricht_am timestamptz,
  add column zuletzt_gelesen_am timestamptz;

create or replace function set_kunden_nachricht_zeit() returns trigger as $$
begin
  if new.quelle = 'whatsapp'
     or new.autor_id = (select kunde_id from tickets where id = new.ticket_id)
  then
    update tickets
    set zuletzt_kunden_nachricht_am = new.erstellt_am
    where id = new.ticket_id;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_set_kunden_nachricht_zeit
  after insert on ticket_nachrichten
  for each row execute function set_kunden_nachricht_zeit();

-- ============================================================
-- 19. Kunde darf sein eigenes Ticket schließen
-- ============================================================
-- (Policy "tickets_update_kunde" wird später in Abschnitt 36 erweitert
-- und dort final definiert.)

-- ============================================================
-- 20. Deaktivieren statt Löschen (Kunden + Mitarbeiter)
-- ============================================================
alter table profiles
  add column deaktiviert boolean not null default false;

-- ============================================================
-- 21. Monatsabrechnung-View + Kunde darf eigene Zeit lesen
-- ============================================================
create view kunde_monatsabrechnung with (security_invoker = true) as
select
  kunde_id,
  organisation_id,
  date_trunc('month', erstellt_am)::date as monat,
  sum(minuten) as gesamt_minuten,
  sum(minuten * preis_pro_minute_cent_snapshot) as gesamt_cent
from zeiteintraege
where minuten is not null
group by kunde_id, organisation_id, date_trunc('month', erstellt_am);

create policy zeiteintraege_select_kunde on zeiteintraege for select
  using (kunde_id = auth.uid());

-- ============================================================
-- 22. Rechnungsanpassungen: Rabatte/Gutschriften pro Kunde+Monat
-- ============================================================
create table rechnungsanpassungen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid not null references profiles(id),
  monat date not null,
  betrag_cent integer not null,
  beschreibung text not null,
  erstellt_am timestamptz default now()
);

create index idx_rechnungsanpassungen_kunde_monat on rechnungsanpassungen(kunde_id, monat);

alter table rechnungsanpassungen enable row level security;

create policy rechnungsanpassungen_select on rechnungsanpassungen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy rechnungsanpassungen_insert on rechnungsanpassungen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy rechnungsanpassungen_delete on rechnungsanpassungen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

-- ============================================================
-- 23. Preis-Historie pro Kunde (mit Gültigkeitsdatum)
-- ============================================================
create table kunden_preise (
  id uuid primary key default gen_random_uuid(),
  kunde_id uuid not null references profiles(id),
  organisation_id uuid not null references organisationen(id),
  preis_pro_minute_cent integer not null,
  gueltig_ab date not null,
  erstellt_am timestamptz default now()
);

create index idx_kunden_preise_kunde on kunden_preise(kunde_id, gueltig_ab);

alter table kunden_preise enable row level security;

create policy kunden_preise_select on kunden_preise for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or kunde_id = auth.uid()
  );

create policy kunden_preise_insert on kunden_preise for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy kunden_preise_delete on kunden_preise for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

-- Incident (2026-07-31, im Rahmen von Abschnitt 64 entdeckt): diese Tabelle
-- war zwar seit jeher hier dokumentiert, aber nie tatsaechlich in der
-- Datenbank angelegt worden - "kunden_zusammenfuehren()" schlug deshalb mit
-- "relation kunden_preise does not exist" fehl. Das Frontend (KundenListe.tsx,
-- "Individueller Minutenpreis") schluckte den fehlenden Table bislang
-- stillschweigend (Ladefehler ohne Anzeige), das Feature war also seit jeher
-- unbenutzbar, ohne dass es auffiel. Per "create table if not exists" mit
-- exakt der oben dokumentierten Definition nachtraeglich angelegt.

-- ============================================================
-- 24. Adresse aufteilen: PLZ, Ort, Straße, Hausnummer
-- ============================================================
-- "adresse" (Freitext) bleibt als Altfeld bestehen, UI nutzt ab hier
-- nur noch die strukturierten Felder.
alter table profiles
  add column strasse text,
  add column hausnummer text,
  add column plz text,
  add column ort text;

-- ============================================================
-- 25. Land + MwSt-Satz pro Kunde
-- ============================================================
alter table profiles
  add column land text default 'Deutschland',
  add column mwst_satz numeric(5,2) default 19.00;

-- ============================================================
-- 26. Branding pro Firma: Motto, Akzentfarbe, Hero-Bild
-- ============================================================
alter table organisationen
  add column motto text,
  add column akzentfarbe text default '#f59e0b',
  add column hero_bild_url text;

-- ============================================================
-- 27. Interne Nachrichten: Org-Admin → Super-Admin
-- ============================================================
create table admin_nachrichten (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  von_id uuid not null references profiles(id),
  betreff text not null,
  inhalt text not null,
  gelesen boolean not null default false,
  antwort text,
  beantwortet_am timestamptz,
  erstellt_am timestamptz default now()
);

create index idx_admin_nachrichten_org on admin_nachrichten(organisation_id);

alter table admin_nachrichten enable row level security;

create policy admin_nachrichten_select on admin_nachrichten for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy admin_nachrichten_insert on admin_nachrichten for insert
  with check (
    organisation_id = current_user_org()
    and current_user_rolle() in ('org_admin', 'techniker')
  );

create policy admin_nachrichten_update on admin_nachrichten for update
  using (current_user_rolle() = 'super_admin');

-- ============================================================
-- 28. Hilfsfunktion: Auth-User-ID anhand E-Mail finden
-- ============================================================
create or replace function get_user_id_by_email(p_email text)
returns uuid as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$ language sql security definer set search_path = public, auth;

-- ============================================================
-- 29. Firmen-Slug + öffentliche View für Registrierungslink
-- ============================================================
alter table organisationen
  add column slug text unique;

create view organisationen_oeffentlich as
select id, name, logo_url, motto, akzentfarbe, slug
from organisationen
where slug is not null;

grant select on organisationen_oeffentlich to anon, authenticated;

-- ============================================================
-- 30. Korrektur: RPC-Funktion statt View für öffentliche
-- Registrierungs-Anzeige (zuverlässiger im PostgREST-Schema-Cache)
-- ============================================================
drop view if exists organisationen_oeffentlich;

drop function if exists get_organisation_by_slug(text);

create function get_organisation_by_slug(p_slug text)
returns table (
  id uuid,
  name text,
  logo_url text,
  motto text,
  akzentfarbe text,
  adresse text,
  telefon text,
  email text,
  website text,
  datenschutz_url text,
  datenschutz_text text
) as $$
  select id, name, logo_url, motto, akzentfarbe, adresse, telefon, email, website,
         datenschutz_url, datenschutz_text
  from organisationen
  where slug = p_slug
  limit 1;
$$ language sql stable security definer set search_path = public;

grant execute on function get_organisation_by_slug(text) to anon, authenticated;

-- ============================================================
-- 31. Vor-/Nachname getrennt halten (statt einem "name"-Feld)
-- ============================================================
alter table profiles add column vorname text;
alter table profiles add column nachname text;

update profiles
set vorname = split_part(name, ' ', 1),
    nachname = nullif(trim(substring(name from position(' ' in name) + 1)), '')
where vorname is null and name is not null and name <> '';

alter table profiles drop column if exists name;
alter table profiles add column name text
  generated always as (trim(both ' ' from coalesce(vorname, '') || ' ' || coalesce(nachname, ''))) stored;

-- ============================================================
-- 32. USt-IdNr. für Kunden (innergemeinschaftliche Lieferung)
-- ============================================================
alter table profiles add column ust_id text;

-- ============================================================
-- 33. Datenschutzerklärung pro Firma: Link ODER eigener Text
-- ============================================================
alter table organisationen
  add column datenschutz_url text,
  add column datenschutz_text text;

-- ============================================================
-- 34. Realtime für "anhaenge" aktivieren
-- ============================================================
alter publication supabase_realtime add table public.anhaenge;

-- ============================================================
-- 35. Einstellbare Logo-Breite speziell für die Rechnung
-- ============================================================
alter table organisationen
  add column rechnungslogo_breite integer default 80;

-- ============================================================
-- 36. Zendesk-artige Features: Vorlagen/Makros, Tags,
-- Volltextsuche, SLA-Frist, CSAT-Bewertung
-- ============================================================
create table vorlagen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  titel text not null,
  inhalt text not null,
  typ text not null default 'antwort',
  erstellt_am timestamptz default now()
);

create index idx_vorlagen_org on vorlagen(organisation_id, typ);

alter table vorlagen enable row level security;

create policy vorlagen_select on vorlagen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy vorlagen_insert on vorlagen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

create policy vorlagen_delete on vorlagen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
  );

alter table tickets add column tags text[] not null default '{}';
alter table organisationen add column sla_stunden integer;
alter table tickets add column csat_bewertung smallint;
alter table tickets add column csat_kommentar text;

create policy tickets_update_kunde on tickets for update
  using (kunde_id = auth.uid())
  with check (kunde_id = auth.uid());

create or replace function ticket_ids_mit_nachricht(p_organisation_id uuid, p_begriff text)
returns setof uuid as $$
  select distinct t.id
  from tickets t
  join ticket_nachrichten n on n.ticket_id = t.id
  where t.organisation_id = p_organisation_id
    and n.inhalt ilike '%' || p_begriff || '%'
    and (
      current_user_rolle() = 'super_admin'
      or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    );
$$ language sql stable security definer set search_path = public;

-- ============================================================
-- 37. Produktdatenbank (persönliche Leistungen/Produkte pro Mitarbeiter)
-- ============================================================
create table produkte (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  ersteller_id uuid not null references profiles(id),
  bezeichnung text not null,
  beschreibung text,
  einzelpreis_cent integer not null,
  einheit text not null default 'Stück',
  aktiv boolean not null default true,
  erstellt_am timestamptz default now()
);

create index idx_produkte_ersteller on produkte(ersteller_id);

alter table produkte enable row level security;

create policy produkte_select on produkte for select
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
  );

create policy produkte_insert on produkte for insert
  with check (
    ersteller_id = auth.uid()
    and (
      current_user_rolle() = 'super_admin'
      or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    )
  );

create policy produkte_update on produkte for update
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
  );

create policy produkte_delete on produkte for delete
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
  );

-- ============================================================
-- 38. Rechnungspositionen: rechnungsanpassungen um Produkt-Positionsfelder erweitern
-- ============================================================
alter table rechnungsanpassungen
  add column menge numeric,
  add column einzelpreis_cent integer,
  add column produkt_id uuid references produkte(id),
  add column art text default 'anpassung';

grant execute on function ticket_ids_mit_nachricht(uuid, text) to authenticated;

-- ============================================================
-- 39. Plattform-Abrechnung: Super-Admin berechnet/verschickt Rechnungen
-- an die Firmen (Tenants) selbst, nach Tarif mit Mitarbeiter-Staffeln.
-- ============================================================
create table tarife (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grundpreis_cent integer not null default 0,
  inklusive_mitarbeiter integer not null default 1,
  mwst_satz numeric not null default 19,
  aktiv boolean not null default true,
  erstellt_am timestamptz default now()
);

-- Staffeln beziehen sich auf absolute Mitarbeiterzahlen (nicht relativ zum
-- inklusiv-Kontingent): z.B. von=4 bis=10 -> 15€ je Mitarbeiter #4 bis #10.
-- bis_mitarbeiter = null bedeutet "nach oben offen".
create table tarif_staffeln (
  id uuid primary key default gen_random_uuid(),
  tarif_id uuid not null references tarife(id) on delete cascade,
  von_mitarbeiter integer not null,
  bis_mitarbeiter integer,
  preis_pro_mitarbeiter_cent integer not null,
  reihenfolge integer not null default 0
);

create index idx_tarif_staffeln_tarif on tarif_staffeln(tarif_id);

alter table organisationen add column tarif_id uuid references tarife(id) on delete set null;

-- Positionen/Betraege sind Snapshots zum Erstellungszeitpunkt, damit spaetere
-- Tarifaenderungen bereits verschickte Rechnungen nicht ruckwirkend aendern.
create table plattform_rechnungen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  monat date not null,
  rechnungsnummer text not null unique,
  tarif_name text not null,
  mitarbeiter_anzahl integer not null,
  grundpreis_cent integer not null,
  staffel_betrag_cent integer not null default 0,
  positionen jsonb not null default '[]',
  netto_cent integer not null,
  mwst_satz numeric not null default 19,
  mwst_cent integer not null,
  brutto_cent integer not null,
  status text not null default 'entwurf' check (status in ('entwurf', 'versendet')),
  versendet_am timestamptz,
  erstellt_am timestamptz default now(),
  unique (organisation_id, monat)
);

create index idx_plattform_rechnungen_org on plattform_rechnungen(organisation_id, monat);

-- Singleton-Tabelle (immer genau eine Zeile) mit den Absenderdaten der
-- Plattform selbst fuer die Rechnungen an die Firmen.
create table plattform_einstellungen (
  id boolean primary key default true,
  firmenname text not null default '',
  adresse text,
  email text,
  telefon text,
  ust_id text,
  iban text,
  check (id)
);
insert into plattform_einstellungen (id) values (true);

-- ============================================================
-- 40. Zahlungsziel, rechtlicher Hinweis und Freitext fuer Plattform-
-- Rechnungen: global als Vorgabe in plattform_einstellungen, pro
-- Rechnung als Snapshot (spaetere Aenderungen wirken nicht rueckwirkend).
-- ============================================================
alter table plattform_einstellungen
  add column zahlungsziel_tage integer not null default 14,
  add column rechtlicher_hinweis text not null default 'Rechnungsdatum ist Lieferdatum.',
  add column freitext text,
  add column steuernummer text;

alter table plattform_rechnungen
  add column rechnungsdatum date not null default current_date,
  add column faellig_am date,
  add column zahlungsziel_tage integer not null default 14,
  add column rechtlicher_hinweis text,
  add column freitext text;

alter table tarife enable row level security;
alter table tarif_staffeln enable row level security;
alter table plattform_rechnungen enable row level security;
alter table plattform_einstellungen enable row level security;

create policy tarife_all on tarife for all
  using (current_user_rolle() = 'super_admin')
  with check (current_user_rolle() = 'super_admin');

create policy tarif_staffeln_all on tarif_staffeln for all
  using (current_user_rolle() = 'super_admin')
  with check (current_user_rolle() = 'super_admin');

create policy plattform_rechnungen_all on plattform_rechnungen for all
  using (current_user_rolle() = 'super_admin')
  with check (current_user_rolle() = 'super_admin');

create policy plattform_einstellungen_all on plattform_einstellungen for all
  using (current_user_rolle() = 'super_admin')
  with check (current_user_rolle() = 'super_admin');

-- ============================================================
-- 41. Echte Mehrfach-Mitgliedschaft: eine Person (ein Login) kann
-- Techniker/Org-Admin bei mehreren Firmen gleichzeitig sein, mit jeweils
-- eigener Rolle. profiles.organisation_id/rolle bleiben als "Home"-Werte
-- fuer Kunden (weiterhin strikt 1:1) und Super-Admin-Sonderfaelle
-- bestehen, fuer Techniker/Org-Admin ist firmen_mitgliedschaften die
-- Quelle der Wahrheit fuer Firmenzugehoerigkeit.
-- ============================================================
create table firmen_mitgliedschaften (
  id uuid primary key default gen_random_uuid(),
  profil_id uuid not null references profiles(id) on delete cascade,
  organisation_id uuid not null references organisationen(id) on delete cascade,
  rolle user_rolle not null,
  deaktiviert boolean not null default false,
  erstellt_am timestamptz default now(),
  constraint firmen_mitgliedschaften_rolle_check check (rolle in ('techniker', 'org_admin')),
  unique (profil_id, organisation_id)
);

create index idx_mitgliedschaften_profil on firmen_mitgliedschaften(profil_id);
create index idx_mitgliedschaften_org on firmen_mitgliedschaften(organisation_id);

-- Backfill: bestehende Techniker/Org-Admins bekommen eine Mitgliedschaft
-- fuer ihre bisherige "Home"-Firma, damit sich am Zugriff nichts aendert.
insert into firmen_mitgliedschaften (profil_id, organisation_id, rolle, deaktiviert)
select id, organisation_id, rolle, deaktiviert
from profiles
where organisation_id is not null and rolle in ('techniker', 'org_admin')
on conflict (profil_id, organisation_id) do nothing;

alter table firmen_mitgliedschaften enable row level security;

-- Ist der eingeloggte User Mitglied dieser Firma mit einer der angegebenen
-- Rollen? (security definer, um RLS-Rekursion zu vermeiden - gleiches
-- Muster wie current_user_org()/current_user_rolle()).
create or replace function hat_firmenzugriff(p_organisation_id uuid, p_rollen user_rolle[])
returns boolean as $$
  select exists (
    select 1 from firmen_mitgliedschaften m
    where m.profil_id = auth.uid()
      and m.organisation_id = p_organisation_id
      and m.rolle = any(p_rollen)
      and not m.deaktiviert
  )
$$ language sql stable security definer set search_path = public;

-- Ist der eingeloggte User ueberhaupt Mitglied dieser Firma (egal welche
-- Rolle)?
create or replace function ist_firmenmitglied(p_organisation_id uuid)
returns boolean as $$
  select exists (
    select 1 from firmen_mitgliedschaften m
    where m.profil_id = auth.uid()
      and m.organisation_id = p_organisation_id
      and not m.deaktiviert
  )
$$ language sql stable security definer set search_path = public;

create policy mitgliedschaften_select on firmen_mitgliedschaften for select
  using (
    profil_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy mitgliedschaften_insert on firmen_mitgliedschaften for insert
  with check (
    current_user_rolle() = 'super_admin'
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy mitgliedschaften_update on firmen_mitgliedschaften for update
  using (
    current_user_rolle() = 'super_admin'
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy mitgliedschaften_delete on firmen_mitgliedschaften for delete
  using (
    current_user_rolle() = 'super_admin'
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

-- ============================================================
-- 42. RLS-Policies auf Mitgliedschaft umgestellt (44 Policies, 20
-- Tabellen). Additiv: die urspruengliche organisation_id/rolle-Bedingung
-- bleibt in jeder Policy erhalten, hat_firmenzugriff()/ist_firmenmitglied()
-- wird jeweils per OR ergaenzt - zusaetzliche Mitgliedschaften gewaehren
-- Zugriff, ohne bestehenden Zugriff zu veraendern.
-- ============================================================
drop policy tickets_select_intern on tickets;
create policy tickets_select_intern on tickets for select
  using (
    current_user_rolle() = 'super_admin'
    or (current_user_rolle() in ('org_admin', 'techniker') and organisation_id = current_user_org())
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy tickets_insert on tickets;
create policy tickets_insert on tickets for insert
  with check (
    organisation_id = current_user_org()
    or current_user_rolle() = 'super_admin'
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy tickets_update on tickets;
create policy tickets_update on tickets for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy nachrichten_insert on ticket_nachrichten;
create policy nachrichten_insert on ticket_nachrichten for insert
  with check (
    exists (
      select 1 from tickets t
      where t.id = ticket_nachrichten.ticket_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(t.organisation_id, array['org_admin', 'techniker']::user_rolle[])
          or (t.kunde_id = auth.uid() and ticket_nachrichten.quelle <> 'intern')
        )
    )
  );

drop policy ticket_tags_select on ticket_tags;
create policy ticket_tags_select on ticket_tags for select
  using (
    exists (
      select 1 from tickets t
      where t.id = ticket_tags.ticket_id
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or ist_firmenmitglied(t.organisation_id)
          or t.kunde_id = auth.uid()
        )
    )
  );

drop policy ticket_tags_insert on ticket_tags;
create policy ticket_tags_insert on ticket_tags for insert
  with check (
    exists (
      select 1 from tickets t
      where t.id = ticket_tags.ticket_id
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or ist_firmenmitglied(t.organisation_id)
        )
    )
  );

drop policy ticket_tags_delete on ticket_tags;
create policy ticket_tags_delete on ticket_tags for delete
  using (
    exists (
      select 1 from tickets t
      where t.id = ticket_tags.ticket_id
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or ist_firmenmitglied(t.organisation_id)
        )
    )
  );

drop policy anhaenge_select on anhaenge;
create policy anhaenge_select on anhaenge for select
  using (
    exists (
      select 1 from ticket_nachrichten n join tickets t on t.id = n.ticket_id
      where n.id = anhaenge.nachricht_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(t.organisation_id, array['org_admin', 'techniker']::user_rolle[])
          or (t.kunde_id = auth.uid() and n.quelle <> 'intern')
        )
    )
  );

drop policy anhaenge_insert on anhaenge;
create policy anhaenge_insert on anhaenge for insert
  with check (
    exists (
      select 1 from ticket_nachrichten n join tickets t on t.id = n.ticket_id
      where n.id = anhaenge.nachricht_id
        and (
          current_user_rolle() = 'super_admin'
          or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(t.organisation_id, array['org_admin', 'techniker']::user_rolle[])
          or (t.kunde_id = auth.uid())
        )
    )
  );

drop policy zeiteintraege_insert on zeiteintraege;
create policy zeiteintraege_insert on zeiteintraege for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy zeiteintraege_select on zeiteintraege;
create policy zeiteintraege_select on zeiteintraege for select
  using (
    current_user_rolle() = 'super_admin'
    or (current_user_rolle() in ('org_admin', 'techniker') and organisation_id = current_user_org())
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy zeiteintraege_update on zeiteintraege;
create policy zeiteintraege_update on zeiteintraege for update
  using (
    techniker_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy produkte_select on produkte;
create policy produkte_select on produkte for select
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy produkte_insert on produkte;
create policy produkte_insert on produkte for insert
  with check (
    ersteller_id = auth.uid()
    and (
      current_user_rolle() = 'super_admin'
      or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
      or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
    )
  );

drop policy produkte_update on produkte;
create policy produkte_update on produkte for update
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy produkte_delete on produkte;
create policy produkte_delete on produkte for delete
  using (
    ersteller_id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy admin_nachrichten_insert on admin_nachrichten;
create policy admin_nachrichten_insert on admin_nachrichten for insert
  with check (
    (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy admin_nachrichten_select on admin_nachrichten;
create policy admin_nachrichten_select on admin_nachrichten for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy rechnungsanpassungen_select on rechnungsanpassungen;
create policy rechnungsanpassungen_select on rechnungsanpassungen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy rechnungsanpassungen_insert on rechnungsanpassungen;
create policy rechnungsanpassungen_insert on rechnungsanpassungen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy rechnungsanpassungen_delete on rechnungsanpassungen;
create policy rechnungsanpassungen_delete on rechnungsanpassungen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy kunden_dokumente_select on kunden_dokumente;
create policy kunden_dokumente_select on kunden_dokumente for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy kunden_dokumente_insert on kunden_dokumente;
create policy kunden_dokumente_insert on kunden_dokumente for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy kunden_dokumente_delete on kunden_dokumente;
create policy kunden_dokumente_delete on kunden_dokumente for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy vorlagen_select on vorlagen;
create policy vorlagen_select on vorlagen for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy vorlagen_insert on vorlagen;
create policy vorlagen_insert on vorlagen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy vorlagen_delete on vorlagen;
create policy vorlagen_delete on vorlagen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy makros_select on makros;
create policy makros_select on makros for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy makros_insert on makros;
create policy makros_insert on makros for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy makros_update on makros;
create policy makros_update on makros for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy makros_delete on makros;
create policy makros_delete on makros for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy tags_select on tags;
create policy tags_select on tags for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy tags_insert on tags;
create policy tags_insert on tags for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy tags_delete on tags;
create policy tags_delete on tags for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy sla_select on sla_konfiguration;
create policy sla_select on sla_konfiguration for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy sla_insert on sla_konfiguration;
create policy sla_insert on sla_konfiguration for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy sla_update on sla_konfiguration;
create policy sla_update on sla_konfiguration for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy faq_insert on faq_eintraege;
create policy faq_insert on faq_eintraege for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy faq_update on faq_eintraege;
create policy faq_update on faq_eintraege for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

drop policy faq_delete on faq_eintraege;
create policy faq_delete on faq_eintraege for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy api_keys_select on api_keys;
create policy api_keys_select on api_keys for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy api_keys_insert on api_keys;
create policy api_keys_insert on api_keys for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy api_keys_update on api_keys;
create policy api_keys_update on api_keys for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy api_keys_delete on api_keys;
create policy api_keys_delete on api_keys for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy webhooks_select on webhook_endpunkte;
create policy webhooks_select on webhook_endpunkte for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

drop policy webhooks_insert on webhook_endpunkte;
create policy webhooks_insert on webhook_endpunkte for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy webhooks_update on webhook_endpunkte;
create policy webhooks_update on webhook_endpunkte for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy webhooks_delete on webhook_endpunkte;
create policy webhooks_delete on webhook_endpunkte for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

drop policy organisationen_select on organisationen;
create policy organisationen_select on organisationen for select
  using (
    current_user_rolle() = 'super_admin'
    or id = current_user_org()
    or ist_firmenmitglied(id)
  );

drop policy organisationen_update on organisationen;
create policy organisationen_update on organisationen for update
  using (
    current_user_rolle() = 'super_admin'
    or (id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(id, array['org_admin']::user_rolle[])
  );

drop policy profiles_select on profiles;
create policy profiles_select on profiles for select
  using (
    id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or (organisation_id = current_user_org() and current_user_rolle() = 'kunde' and rolle in ('techniker', 'org_admin'))
    or exists (
      select 1 from firmen_mitgliedschaften vm
      where vm.profil_id = profiles.id
        and hat_firmenzugriff(vm.organisation_id, array['org_admin', 'techniker']::user_rolle[])
    )
  );

drop policy profiles_update on profiles;
create policy profiles_update on profiles for update
  using (
    id = auth.uid()
    or current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or exists (
      select 1 from firmen_mitgliedschaften vm
      where vm.profil_id = profiles.id
        and hat_firmenzugriff(vm.organisation_id, array['org_admin']::user_rolle[])
    )
  );

-- storage.objects (Bucket "anhaenge") - bisher ohne Rollenpruefung, nur
-- Firmenzugehoerigkeit, additiv um Mitgliedschaften erweitert.
drop policy anhaenge_select on storage.objects;
create policy anhaenge_select on storage.objects for select
  using (
    bucket_id = 'anhaenge'
    and exists (
      select 1 from tickets t
      where t.id::text = (storage.foldername(objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or ist_firmenmitglied(t.organisation_id)
          or t.kunde_id = auth.uid()
        )
    )
  );

drop policy anhaenge_insert on storage.objects;
create policy anhaenge_insert on storage.objects for insert
  with check (
    bucket_id = 'anhaenge'
    and exists (
      select 1 from tickets t
      where t.id::text = (storage.foldername(objects.name))[1]
        and (
          current_user_rolle() = 'super_admin'
          or t.organisation_id = current_user_org()
          or ist_firmenmitglied(t.organisation_id)
          or t.kunde_id = auth.uid()
        )
    )
  );

-- ============================================================
-- 43. handle_new_user(): neu eingeladene Techniker/Org-Admins bekommen
-- direkt auch eine Mitgliedschaft fuer ihre erste Firma.
-- ============================================================
create or replace function handle_new_user() returns trigger as $$
begin
  insert into public.profiles (
    id, organisation_id, rolle, vorname, nachname, telefonnummer,
    strasse, hausnummer, plz, ort
  )
  values (
    new.id,
    (new.raw_user_meta_data->>'organisation_id')::uuid,
    coalesce((new.raw_user_meta_data->>'rolle')::public.user_rolle, 'kunde'),
    new.raw_user_meta_data->>'vorname',
    new.raw_user_meta_data->>'nachname',
    new.raw_user_meta_data->>'telefonnummer',
    new.raw_user_meta_data->>'strasse',
    new.raw_user_meta_data->>'hausnummer',
    new.raw_user_meta_data->>'plz',
    new.raw_user_meta_data->>'ort'
  );

  if (new.raw_user_meta_data->>'organisation_id') is not null
     and (new.raw_user_meta_data->>'rolle') in ('techniker', 'org_admin') then
    insert into public.firmen_mitgliedschaften (profil_id, organisation_id, rolle)
    values (
      new.id,
      (new.raw_user_meta_data->>'organisation_id')::uuid,
      (new.raw_user_meta_data->>'rolle')::public.user_rolle
    )
    on conflict (profil_id, organisation_id) do nothing;
  end if;

  return new;
end;
$$ language plpgsql security definer set search_path = public;

-- ============================================================
-- 44. Team-Liste liest jetzt aus firmen_mitgliedschaften statt aus dem
-- fixen profiles.organisation_id-Feld, damit Personen mit mehreren
-- Mitgliedschaften in jeder ihrer Firmen im Team auftauchen - mit der
-- fuer GENAU DIESE Firma geltenden Rolle und Aktiv/Deaktiviert-Status.
-- ============================================================
drop function get_team_mit_email(uuid);

create function get_team_mit_email(p_organisation_id uuid)
returns table(
  id uuid,
  mitgliedschaft_id uuid,
  email text,
  name text,
  vorname text,
  nachname text,
  avatar_url text,
  telefonnummer text,
  rolle text,
  verfuegbarkeit text,
  deaktiviert boolean
)
language sql
security definer
set search_path to 'public', 'auth'
as $$
  select
    p.id,
    m.id as mitgliedschaft_id,
    u.email,
    p.name,
    p.vorname,
    p.nachname,
    p.avatar_url,
    p.telefonnummer,
    m.rolle::text,
    p.verfuegbarkeit::text,
    m.deaktiviert
  from firmen_mitgliedschaften m
  join profiles p on p.id = m.profil_id
  join auth.users u on u.id = p.id
  where m.organisation_id = p_organisation_id
  order by m.rolle, p.name;
$$;

grant execute on function get_team_mit_email(uuid) to authenticated;

-- ============================================================
-- 42. app_branding: Texte fuer die Login-Seite (Titel/Spruch), vom
-- Super-Admin aenderbar. Oeffentlich lesbar (select using true), da die
-- Login-Seite VOR der Anmeldung angezeigt wird und noch keine Session hat.
-- ============================================================
create table app_branding (
  id boolean primary key default true,
  login_titel text not null default 'Ticketsystem',
  login_spruch text not null default 'Anfragen ankommen lassen,
ohne dass etwas verloren geht.',
  check (id)
);
insert into app_branding (id) values (true);

alter table app_branding enable row level security;

create policy app_branding_select on app_branding for select
  using (true);

create policy app_branding_update on app_branding for update
  using (current_user_rolle() = 'super_admin')
  with check (current_user_rolle() = 'super_admin');

-- ============================================================
-- 43. SLA-Konfiguration + automatische Fristen/Eskalation
--
-- sla_konfiguration wurde in einer frueheren, hier nicht dokumentierten
-- Migration angelegt (nur ihre Policies waren bereits oben in Abschnitt
-- "additive RLS-Rewrite" vorhanden) - der Vollstaendigkeit halber jetzt
-- nachgetragen.
-- ============================================================
create table if not exists sla_konfiguration (
  organisation_id uuid primary key references organisationen(id),
  reaktionszeit_stunden integer default 4,
  loesungszeit_stunden integer default 24,
  aktiv boolean default true
);
alter table sla_konfiguration enable row level security;

-- reaktion_faellig_am/loesung_faellig_am/erste_antwort_am auf tickets
-- existierten bereits (fruehere, ebenfalls nicht dokumentierte Migration),
-- wurden aber nirgends befuellt - die SLA-Anzeige lief damit ins Leere.
-- Jetzt per Trigger tatsaechlich gesetzt + Eskalations-Flags ergaenzt.
alter table tickets
  add column if not exists reaktion_faellig_am timestamptz,
  add column if not exists loesung_faellig_am timestamptz,
  add column if not exists erste_antwort_am timestamptz,
  add column if not exists reaktion_eskaliert boolean not null default false,
  add column if not exists loesung_eskaliert boolean not null default false;

create or replace function tickets_set_sla_fristen() returns trigger as $$
declare
  v_sla sla_konfiguration%rowtype;
begin
  select * into v_sla from sla_konfiguration where organisation_id = new.organisation_id;
  if found and v_sla.aktiv then
    new.reaktion_faellig_am := new.erstellt_am + (v_sla.reaktionszeit_stunden || ' hours')::interval;
    new.loesung_faellig_am := new.erstellt_am + (v_sla.loesungszeit_stunden || ' hours')::interval;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_tickets_set_sla_fristen
  before insert on tickets
  for each row execute function tickets_set_sla_fristen();

-- Erste Reaktion = erste Nachricht, die NICHT vom Kunden stammt (weder
-- WhatsApp noch autor_id = kunde_id) - analog zur Erkennung in
-- set_kunden_nachricht_zeit(), nur umgekehrt.
create or replace function ticket_nachrichten_set_erste_antwort() returns trigger as $$
declare
  v_kunde_id uuid;
  v_reaktion_faellig timestamptz;
  v_bereits_beantwortet timestamptz;
begin
  select kunde_id, reaktion_faellig_am, erste_antwort_am
    into v_kunde_id, v_reaktion_faellig, v_bereits_beantwortet
  from tickets where id = new.ticket_id;

  if v_bereits_beantwortet is null
     and new.autor_id is not null
     and new.autor_id <> v_kunde_id
  then
    update tickets
    set erste_antwort_am = new.erstellt_am,
        reaktion_eskaliert = case
          when reaktion_eskaliert and v_reaktion_faellig is not null and new.erstellt_am <= v_reaktion_faellig
          then false else reaktion_eskaliert
        end
    where id = new.ticket_id;
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_ticket_nachrichten_set_erste_antwort
  after insert on ticket_nachrichten
  for each row execute function ticket_nachrichten_set_erste_antwort();

-- Eskalation (Edge Function sla-eskalation-pruefen, siehe supabase/functions)
-- wird alle 15 Minuten per pg_cron ausgefuehrt - siehe Abschnitt "Cron-Jobs"
-- unten fuer den genauen Aufruf.

-- ============================================================
-- 44. Volltextsuche ueber Ticket-Nachrichten: echte Postgres-FTS statt
-- ILIKE '%...%' (wortweise, reihenfolge-unabhaengig, einfaches deutsches
-- Stemming, per GIN-Index performant).
-- ============================================================
alter table ticket_nachrichten
  add column if not exists inhalt_tsv tsvector
  generated always as (to_tsvector('german', coalesce(inhalt, ''))) stored;

create index if not exists idx_ticket_nachrichten_inhalt_tsv on ticket_nachrichten using gin (inhalt_tsv);

create or replace function ticket_ids_mit_nachricht(p_organisation_id uuid, p_begriff text)
returns setof uuid as $$
  select distinct t.id
  from tickets t
  join ticket_nachrichten n on n.ticket_id = t.id
  where t.organisation_id = p_organisation_id
    and n.inhalt_tsv @@ websearch_to_tsquery('german', p_begriff)
    and (
      current_user_rolle() = 'super_admin'
      or (t.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    );
$$ language sql stable security definer set search_path = public;

-- Analog, aber auf die eigenen Tickets des eingeloggten Kunden beschraenkt
-- (Suche im Kundenportal, MeineTickets.tsx).
create or replace function meine_ticket_ids_mit_nachricht(p_begriff text)
returns setof uuid as $$
  select distinct t.id
  from tickets t
  join ticket_nachrichten n on n.ticket_id = t.id
  where t.kunde_id = auth.uid()
    and n.inhalt_tsv @@ websearch_to_tsquery('german', p_begriff);
$$ language sql stable security definer set search_path = public;

grant execute on function meine_ticket_ids_mit_nachricht(text) to authenticated;

-- ============================================================
-- 45. Cron-Jobs (pg_cron + pg_net -> Edge Functions)
--
-- Beide Functions haben verify_jwt=false und pruefen stattdessen selbst
-- gegen ein Shared Secret aus Supabase Vault (Funktion get_cron_secret(),
-- siehe oben), weil pg_cron kein echtes Supabase-JWT mitschickt. Das
-- Secret wird bewusst NICHT im Klartext hier hinterlegt oder im
-- Function-Quellcode hartkodiert, da dieses Repo oeffentlich auf GitHub
-- liegt - es liegt einmalig in vault.secrets (siehe Abschnitt 43-Setup,
-- via vault.create_secret(...) angelegt) und wird sowohl vom Cron-Job
-- als auch von den Functions zur Laufzeit per SQL/RPC abgerufen.
--
-- WICHTIG: der urspruengliche auto-schliessen-Job schickte einen
-- Platzhalter-Bearer-Wert, der NICHT mit dem in der Function erwarteten
-- SUPABASE_SERVICE_ROLE_KEY uebereinstimmte UND die Function hatte
-- verify_jwt=true - das Gateway haette den Aufruf also schon vorher mit
-- 401 abgelehnt. Der Job lief seit Einfuehrung vermutlich nie durch.
-- Behoben durch: verify_jwt=false + Vergleich gegen das Vault-Secret.
--
-- select cron.schedule(
--   'auto-schliessen-taeglich',
--   '0 2 * * *',
--   $cron$
--   select net.http_post(
--     url := 'https://wfntgmavwzuldwjjhhlp.supabase.co/functions/v1/auto-schliessen',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret')
--     ),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );
--
-- select cron.schedule(
--   'sla-eskalation-alle-15min',
--   '*/15 * * * *',
--   $cron$
--   select net.http_post(
--     url := 'https://wfntgmavwzuldwjjhhlp.supabase.co/functions/v1/sla-eskalation-pruefen',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret')
--     ),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );
--
-- select cron.schedule(
--   'lizenz-erinnerung-taeglich',
--   '0 3 * * *',
--   $cron$
--   select net.http_post(
--     url := 'https://wfntgmavwzuldwjjhhlp.supabase.co/functions/v1/lizenz-erinnerung-pruefen',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret')
--     ),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );
-- ============================================================

-- ============================================================
-- 46. get_cron_secret(): liefert das Shared Secret aus Vault an die
-- Edge Functions (per supabase.rpc(), mit Service-Role aufgerufen).
-- Nur service_role darf das ausfuehren.
-- ============================================================
create or replace function get_cron_secret() returns text as $$
  select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret';
$$ language sql stable security definer set search_path = public, vault;

revoke all on function get_cron_secret() from public, anon, authenticated;
grant execute on function get_cron_secret() to service_role;

-- Einmaliges Setup (Secret-Wert wird bewusst nicht hier dokumentiert):
-- select vault.create_secret('<zufaelliger-wert>', 'cron_shared_secret', 'Shared Secret fuer pg_cron -> Edge Function Auth.');

-- ============================================================
-- 47. Automatischer Slug (und damit oeffentliche Landingpage
-- ?neukunde=<slug>) beim Anlegen einer Firma. Vorher blieb slug null,
-- bis ein Org-Admin ihn manuell in Verwaltung -> Firma eintrug - eine
-- neue Firma hatte also standardmaessig GAR KEINE Landingpage.
-- Bereits gesetzte Slugs (manuell oder spaeter geaendert) werden nicht
-- angetastet.
-- ============================================================
create or replace function organisationen_set_slug() returns trigger as $$
declare
  v_basis text;
  v_kandidat text;
  v_zaehler integer := 1;
begin
  if new.slug is not null then
    return new;
  end if;

  v_basis := lower(trim(new.name));
  v_basis := replace(replace(replace(replace(v_basis, 'ä', 'ae'), 'ö', 'oe'), 'ü', 'ue'), 'ß', 'ss');
  v_basis := regexp_replace(v_basis, '[^a-z0-9]+', '-', 'g');
  v_basis := trim(both '-' from v_basis);
  if v_basis = '' then
    v_basis := 'firma';
  end if;

  v_kandidat := v_basis;
  while exists (select 1 from organisationen where slug = v_kandidat) loop
    v_zaehler := v_zaehler + 1;
    v_kandidat := v_basis || '-' || v_zaehler;
  end loop;

  new.slug := v_kandidat;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger trg_organisationen_set_slug
  before insert on organisationen
  for each row execute function organisationen_set_slug();

-- ============================================================
-- 48. HowTo: einmalige Anwendungs-Anleitung beim ersten Login (danach
-- jederzeit ueber das "?"-Icon im Header abrufbar, siehe HowTo.tsx).
-- Inhalt ist rollenabhaengig fest im Code (intern vs. Kunde) - keine
-- eigene Verwaltungsoberflaeche noetig.
-- ============================================================
alter table profiles add column if not exists howto_gesehen boolean not null default false;

-- ============================================================
-- 49. Persoenlicher Standard-Status-Filter fuer die Ticketuebersicht
-- (z.B. "In Bearbeitung" statt immer "Offene"), vom Nutzer selbst per
-- "Als Standard speichern"-Button in TicketUebersicht.tsx waehlbar.
-- ============================================================
alter table profiles add column if not exists standard_ticket_filter text;
alter table profiles add constraint profiles_standard_ticket_filter_check
  check (standard_ticket_filter is null or standard_ticket_filter in (
    'alle', 'offene', 'offen', 'in_bearbeitung', 'wartet_auf_kunde', 'geloest', 'geschlossen'
  ));

-- ============================================================
-- 50. Fix: mehrere Frontend-Stellen (Ticket-Zuweisung in Neues-Ticket/
-- Ticket-Detail, Dashboard-Techniker-Stats, FirmenInfo-Team, MeinProfil-
-- Kollegenliste) fragten Techniker/Org-Admins weiterhin direkt ueber
-- profiles.organisation_id + rolle ab, statt ueber firmen_mitgliedschaften
-- (get_team_mit_email) - Mitarbeiter, die nur per Mehrfach-Mitgliedschaft
-- (nicht als Home-Firma) mit einer Firma verknuepft sind, fehlten dort
-- komplett. PlattformAbrechnung's Mitarbeiterzahl-Zaehlung (fuer die
-- Abrechnung!) hatte denselben Fehler und zaehlte firmen_mitgliedschaften
-- jetzt direkt statt profiles.
-- ============================================================

-- ============================================================
-- 51. App Secret der Meta-App pro Firma. Noetig, wenn in Meta die Option
-- "App-Secret-Proof fuer Server-API-Aufrufe erforderlich" aktiv ist -
-- dann muss jeder Graph-API-Aufruf zusaetzlich
--   appsecret_proof = HMAC-SHA256(access_token, app_secret)
-- mitschicken (siehe whatsapp-webhook + whatsapp-verbindung-testen).
-- ============================================================
alter table organisationen add column if not exists whatsapp_app_secret text;

-- ============================================================
-- 52. Todo-Liste pro Kunde (abhakbar)
-- ============================================================
create table kunden_todos (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid not null references profiles(id) on delete cascade,
  text text not null,
  erledigt boolean not null default false,
  erledigt_am timestamptz,
  reihenfolge integer not null default 0,
  erstellt_am timestamptz default now()
);
create index idx_kunden_todos_kunde on kunden_todos(kunde_id);
alter table kunden_todos enable row level security;

create policy kunden_todos_select on kunden_todos for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_todos_insert on kunden_todos for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_todos_update on kunden_todos for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_todos_delete on kunden_todos for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 53. Dongles/Lizenzen pro Kunde (Seriennummer, Software,
-- Wartungsvertrag, Ticket-Freiminuten/Monat). kunde_id nullable =
-- "nicht zugeordnet"-Pool (z.B. frisch importierte Dongles, deren
-- Kunde noch nicht per Klick zugewiesen wurde).
-- ============================================================
create table kunden_dongles (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid references profiles(id) on delete set null,
  seriennummer text not null,
  software text not null default 'exocad',
  wartungsvertrag text not null default 'nicht_gewuenscht'
    check (wartungsvertrag in ('aktiv', 'inaktiv', 'nicht_gewuenscht')),
  freiminuten_pro_monat integer not null default 0,
  gruppe text,
  liefer_datum date,
  notiz text,
  erstellt_am timestamptz default now(),
  unique (organisation_id, seriennummer)
);
create index idx_kunden_dongles_kunde on kunden_dongles(kunde_id);
create index idx_kunden_dongles_org on kunden_dongles(organisation_id);
alter table kunden_dongles enable row level security;

create policy kunden_dongles_select on kunden_dongles for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_dongles_insert on kunden_dongles for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_dongles_update on kunden_dongles for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_dongles_delete on kunden_dongles for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 54. Software-Module pro Dongle (rein visuell aktiv/inaktiv, um
-- festzuhalten was der Kunde tatsaechlich gekauft/aktiviert hat).
-- Keine eigene organisation_id -> Absicherung ueber den Dongle.
-- ============================================================
create table dongle_module (
  id uuid primary key default gen_random_uuid(),
  dongle_id uuid not null references kunden_dongles(id) on delete cascade,
  name text not null,
  aktiv boolean not null default true,
  activation_key text,
  article_number text,
  liefer_datum date,
  erstellt_am timestamptz default now(),
  unique (dongle_id, name)
);
create index idx_dongle_module_dongle on dongle_module(dongle_id);
alter table dongle_module enable row level security;

create policy dongle_module_select on dongle_module for select
  using (
    exists (
      select 1 from kunden_dongles d
      where d.id = dongle_module.dongle_id
        and (
          current_user_rolle() = 'super_admin'
          or (d.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(d.organisation_id, array['org_admin', 'techniker']::user_rolle[])
        )
    )
  );

create policy dongle_module_insert on dongle_module for insert
  with check (
    exists (
      select 1 from kunden_dongles d
      where d.id = dongle_module.dongle_id
        and (
          current_user_rolle() = 'super_admin'
          or (d.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(d.organisation_id, array['org_admin', 'techniker']::user_rolle[])
        )
    )
  );

create policy dongle_module_update on dongle_module for update
  using (
    exists (
      select 1 from kunden_dongles d
      where d.id = dongle_module.dongle_id
        and (
          current_user_rolle() = 'super_admin'
          or (d.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(d.organisation_id, array['org_admin', 'techniker']::user_rolle[])
        )
    )
  );

create policy dongle_module_delete on dongle_module for delete
  using (
    exists (
      select 1 from kunden_dongles d
      where d.id = dongle_module.dongle_id
        and (
          current_user_rolle() = 'super_admin'
          or (d.organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
          or hat_firmenzugriff(d.organisation_id, array['org_admin', 'techniker']::user_rolle[])
        )
    )
  );

-- ============================================================
-- 55. Optionale Dongle-Zuordnung bei Ticketerstellung (kein Pflichtfeld).
-- dongle_id ist nur ein informativer Hinweis, kein Pflichtfeld -> beim
-- Loeschen eines Dongles soll das Ticket erhalten bleiben und nur den
-- Link verlieren (ON DELETE SET NULL), statt das Loeschen zu blockieren.
-- Fix (urspruenglich ohne ON DELETE angelegt, dadurch NO ACTION-Default -
-- Dongle-Loeschung schlug fehl sobald ein Ticket ihn referenzierte, ohne
-- dass das Frontend den Fehler anzeigte):
-- ============================================================
alter table tickets add column if not exists dongle_id uuid references kunden_dongles(id);
alter table tickets drop constraint if exists tickets_dongle_id_fkey;
alter table tickets add constraint tickets_dongle_id_fkey
  foreign key (dongle_id) references kunden_dongles(id) on delete set null;

-- ============================================================
-- 56. Lizenzvertraege (2. exocad-Exportformat: Vertragslaufzeit/
-- Ablaufdatum, eigenstaendiger Identifikator, ueberschneidet sich
-- NICHT mit kunden_dongles.seriennummer). kunde_id nullable = "nicht
-- zugeordnet"-Pool wie bei kunden_dongles. dongle_id optional, falls
-- der Admin manuell weiss welcher physische Dongle gemeint ist.
-- ============================================================
create table lizenz_vertraege (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid references profiles(id) on delete set null,
  dongle_id uuid references kunden_dongles(id) on delete set null,
  lizenz_seriennummer text not null,
  produkt_name text not null,
  lizenz_typ text,
  vertrag_start date,
  vertrag_ende date,
  aktiviert_am date,
  status text,
  frei_zeitraum_ende date,
  lizenz_attribut text,
  erinnerung_gesendet_am timestamptz,
  erstellt_am timestamptz default now(),
  unique (organisation_id, lizenz_seriennummer)
);
create index idx_lizenz_vertraege_kunde on lizenz_vertraege(kunde_id);
create index idx_lizenz_vertraege_org on lizenz_vertraege(organisation_id);
create index idx_lizenz_vertraege_ende on lizenz_vertraege(vertrag_ende);
alter table lizenz_vertraege enable row level security;

create policy lizenz_vertraege_select on lizenz_vertraege for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy lizenz_vertraege_insert on lizenz_vertraege for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy lizenz_vertraege_update on lizenz_vertraege for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy lizenz_vertraege_delete on lizenz_vertraege for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 57. Konfigurierbare Frist fuer die Lizenz-Ablauf-Erinnerung
-- (Muster: sla_konfiguration - eine Zeile pro Organisation).
-- ============================================================
create table lizenz_konfiguration (
  organisation_id uuid primary key references organisationen(id),
  erinnerung_tage_vorher integer not null default 30
);
alter table lizenz_konfiguration enable row level security;

-- Optionale, feste Empfaenger-Adresse fuer Lizenz-Ablauf-Erinnerungen.
-- Leer = weiterhin alle Org-Admins (bisheriges Verhalten). Gesetzt = nur
-- diese eine Adresse (z.B. eine bestimmte Person oder eine Support-
-- Sammeladresse) - Kunden werden davon unabhaengig nie kontaktiert.
alter table lizenz_konfiguration add column if not exists erinnerung_email text;

create policy lizenz_konfiguration_select on lizenz_konfiguration for select
  using (
    current_user_rolle() = 'super_admin'
    or organisation_id = current_user_org()
    or ist_firmenmitglied(organisation_id)
  );

create policy lizenz_konfiguration_insert on lizenz_konfiguration for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy lizenz_konfiguration_update on lizenz_konfiguration for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

-- ============================================================
-- 58. Kunden-Hardware: frei konfigurierbare Kategorien (z.B. Intraoral-
-- Scanner, Desktop-Scanner, Exocad-Datenbank, Fraesmaschine, Drucker)
-- + Zuordnung der beim Kunden tatsaechlich vorhandenen Geraete/Werte.
-- Kategorien sind pro Firma frei konfigurierbar (Muster: tags).
-- Mehrfachwerte pro Kategorie erlaubt (z.B. zwei Fraesmaschinen).
-- ============================================================
create table hardware_kategorien (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  name text not null,
  erstellt_am timestamptz default now(),
  unique (organisation_id, name)
);
create index idx_hardware_kategorien_org on hardware_kategorien(organisation_id);
alter table hardware_kategorien enable row level security;

create policy hardware_kategorien_select on hardware_kategorien for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy hardware_kategorien_insert on hardware_kategorien for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy hardware_kategorien_update on hardware_kategorien for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy hardware_kategorien_delete on hardware_kategorien for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create table kunden_hardware (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid not null references profiles(id) on delete cascade,
  kategorie_id uuid not null references hardware_kategorien(id) on delete cascade,
  wert text not null,
  notiz text,
  erstellt_am timestamptz default now()
);
create index idx_kunden_hardware_kunde on kunden_hardware(kunde_id);
create index idx_kunden_hardware_kategorie on kunden_hardware(kategorie_id);
create index idx_kunden_hardware_org on kunden_hardware(organisation_id);
alter table kunden_hardware enable row level security;

create policy kunden_hardware_select on kunden_hardware for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_hardware_insert on kunden_hardware for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_hardware_update on kunden_hardware for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_hardware_delete on kunden_hardware for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 59. Kunden-E-Mail fuer die Ticketanzeige. profiles hat aus gutem Grund
-- keine E-Mail-Spalte (liegt nur in auth.users) - diese Funktion liefert
-- sie nur an org_admin/techniker der Firma des jeweiligen Kunden, sonst
-- NULL. Im Unterschied zu get_team_mit_email (Abschnitt 44) wird hier
-- bewusst geprueft, da Kunden-PII sensibler ist als Team-Kontaktdaten.
--
-- coalesce(..., false) ist hier Pflicht: "if not (A or B or C)" ohne das
-- wuerde bei dreiwertiger Logik (z.B. current_user_rolle() liefert NULL,
-- weil auth.uid() zu keinem profiles-Eintrag passt) den Deny-Zweig
-- ueberspringen - PL/pgSQL behandelt "IF NOT (NULL)" als weder wahr noch
-- falsch und faellt bis zum Rueckgabewert durch. Per SQL-Testaufruf ohne
-- Session geprueft: liefert korrekt NULL statt einer echten E-Mail.
-- ============================================================
create or replace function get_kunde_email(p_kunde_id uuid)
returns text
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_org uuid;
  v_email text;
begin
  select organisation_id into v_org from profiles where id = p_kunde_id;
  if v_org is null then
    return null;
  end if;

  if not coalesce(
    current_user_rolle() = 'super_admin'
    or (v_org = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(v_org, array['org_admin', 'techniker']::user_rolle[]),
    false
  ) then
    return null;
  end if;

  select u.email into v_email from auth.users u where u.id = p_kunde_id;
  return v_email;
end;
$$;

grant execute on function get_kunde_email(uuid) to authenticated;

-- ============================================================
-- 60. Pro-Firma SMTP-Konfiguration (eigene Absenderadresse je
-- Organisation statt einer einzigen globalen). Eigene Tabelle statt
-- Spalten auf organisationen, weil organisationen_select von JEDER
-- Person der Firma lesbar ist (auch Kunden, siehe Abschnitt 42/58) -
-- das Passwort darf aber nur super_admin/org_admin sehen. Bewusst
-- NICHT das Muster "organisation_id = current_user_org()" ohne
-- Rolleneinschraenkung wie bei lizenz_konfiguration verwendet, weil
-- das dort unkritische Daten sind, hier aber ein echtes Passwort.
--
-- Ohne eigene Konfiguration faellt der Versand in den Edge Functions
-- auf die globalen SMTP_*-Secrets zurueck (bisheriges Verhalten).
-- ============================================================
create table organisation_smtp_konfiguration (
  organisation_id uuid primary key references organisationen(id) on delete cascade,
  smtp_host text,
  smtp_port integer not null default 587,
  smtp_user text,
  smtp_password text,
  absender_email text,
  aktualisiert_am timestamptz not null default now()
);
alter table organisation_smtp_konfiguration enable row level security;

create policy organisation_smtp_konfiguration_select on organisation_smtp_konfiguration for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy organisation_smtp_konfiguration_insert on organisation_smtp_konfiguration for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy organisation_smtp_konfiguration_update on organisation_smtp_konfiguration for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy organisation_smtp_konfiguration_delete on organisation_smtp_konfiguration for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

-- ============================================================
-- 61. E-Mail -> Ticket per IMAP-Abruf statt Anbieter-Webhook. Die
-- urspruengliche Webhook-Variante (Resend/Postmark/Cloudflare,
-- organisationen.inbound_email_anbieter/inbound_email_webhook_key) wurde
-- nie fertig gebaut (Edge Function email-inbound existierte nie) und
-- haette ohnehin eine eigene, per DNS verifizierte Domain gebraucht -
-- genau die Huerde, die beim SMTP-Versand schon vermieden wurde.
--
-- Stattdessen: IMAP-Zugangsdaten in organisation_smtp_konfiguration
-- (dasselbe Postfach wie beim SMTP-Versand, daher gemeinsamer Benutzer/
-- Passwort). Eine neue Edge Function (email-abrufen) fragt per Cron alle
-- 5 Minuten ueber die Vercel-Relay-Function (api/check-mail.ts, Node.js -
-- IMAP ist wie SMTP eine rohe TCP-Verbindung und aus einer Supabase Edge
-- Function heraus nicht moeglich) das Postfach jeder konfigurierten Firma
-- nach neuen Mails ab und legt daraus Tickets an.
--
-- get_kunde_id_by_email() und email_message_id/idx_nachrichten_email_dedupe
-- wurden bereits in einer frueheren Migration angelegt (siehe
-- "email_zu_ticket_imap"). cron.schedule('email-abrufen-alle-5min', ...)
-- wurde direkt per SQL ausgefuehrt (gleiches Muster wie Abschnitt 45):
--
-- select cron.schedule(
--   'email-abrufen-alle-5min',
--   '*/5 * * * *',
--   $cron$
--   select net.http_post(
--     url := 'https://wfntgmavwzuldwjjhhlp.supabase.co/functions/v1/email-abrufen',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret')
--     ),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );
-- ============================================================

alter table organisation_smtp_konfiguration add column if not exists imap_host text;
alter table organisation_smtp_konfiguration add column if not exists imap_port integer not null default 993;

alter table ticket_nachrichten add column if not exists email_message_id text;
create unique index if not exists idx_nachrichten_email_dedupe
  on ticket_nachrichten(email_message_id)
  where email_message_id is not null;

create or replace function get_kunde_id_by_email(p_organisation_id uuid, p_email text)
returns uuid
language sql
security definer
set search_path = public, auth
as $$
  select p.id
  from profiles p
  join auth.users u on u.id = p.id
  where p.organisation_id = p_organisation_id
    and p.rolle = 'kunde'
    and lower(u.email) = lower(p_email)
  limit 1;
$$;

grant execute on function get_kunde_id_by_email(uuid, text) to service_role;

-- ============================================================
-- 62. Fix fuer email-abrufen: schreibt jemand von einer Adresse, die
-- schon IRGENDEINEN Account hat (z.B. ein Mitarbeiter testet mit der
-- eigenen Mailadresse, oder ein Kunde einer anderen Firma), schlug
-- auth.admin.createUser() mit "already registered" fehl und die Mail
-- wurde stillschweigend uebersprungen (get_kunde_id_by_email findet nur
-- Kunden DIESER Firma, nicht beliebige bestehende Accounts). Neue
-- Funktion sucht firmenuebergreifend nach der E-Mail-Adresse; findet sie
-- einen Treffer, wird dessen profiles.id als kunde_id des Tickets
-- verwendet statt einen neuen (dann fehlschlagenden) Account anzulegen.
-- ============================================================
create or replace function get_user_id_by_email(p_email text)
returns uuid
language sql
security definer
set search_path = public, auth
as $$
  select id from auth.users where lower(email) = lower(p_email) limit 1;
$$;

revoke all on function get_user_id_by_email(text) from public, authenticated, anon;
grant execute on function get_user_id_by_email(text) to service_role;

-- ============================================================
-- 63. Incident: die pg_net-Extension fehlte in der Datenbank (Ursache
-- unklar - vermutlich durch eine Plattform-Wartung entfernt). Dadurch
-- schlugen ALLE Cron-Jobs fehl, die net.http_post(...) aufrufen
-- (auto-schliessen, sla-eskalation-alle-15min, lizenz-erinnerung-taeglich,
-- email-abrufen-alle-5min) - "ERROR: schema net does not exist". Betraf
-- nicht nur den neuen E-Mail-Import, sondern auch die bereits laenger
-- laufende SLA-Eskalation/Lizenz-Erinnerung, vermutlich seit dem
-- 2026-07-31 fruehen Morgen (per cron.job_run_details geprueft).
--
-- Behoben per: create extension if not exists pg_net;
-- (installiert die Funktionen unter dem Schema "net", unabhaengig davon
-- in welchem Schema die Extension selbst "wohnt" - pg_net legt sein
-- eigenes "net"-Schema intern an).
--
-- Der email-abrufen-Cron-Job wurde dabei gleich neu eingerichtet mit
-- timeout_milliseconds := 30000 statt dem Default von 5000 - ein
-- IMAP-Abruf (Verbinden, Suchen, mehrere Mails laden, als gelesen
-- markieren) braucht laenger als ein normaler DB-Aufruf und lief beim
-- Default-Timeout regelmaessig in einen Timeout, der die Function
-- moeglicherweise mitten in der Verarbeitung abbrach.
-- ============================================================

-- ============================================================
-- 64. Mehrere E-Mail-Adressen pro Kunde + Konten zusammenfuehren.
-- Hintergrund: ein Kunde schreibt der Support-Mailadresse haeufiger von
-- wechselnden Adressen (Kollege, privates Postfach, ...). email-abrufen
-- (Abschnitt 61) legt fuer jede unbekannte Adresse bislang einen neuen
-- Account an. kunden_email_adressen erlaubt es, weitere bekannte Adressen
-- einem bestehenden Kunden-Account zuzuordnen (get_kunde_id_by_email prueft
-- sie zusaetzlich zur Login-Mail); kunden_zusammenfuehren() fasst zwei
-- versehentlich getrennt entstandene Accounts zusammen: alle Tickets/
-- Zeiteintraege/Dokumente/Preise/Todos/Dongles/Lizenzvertraege/Hardware
-- wandern zum Zielkonto, die Login-Mail des Quellkontos wird als
-- zusaetzliche Adresse hinterlegt, das Quellkonto wird deaktiviert (nicht
-- geloescht - historische kunde_id/autor_id-Fremdschluessel vieler Tabellen
-- haben "on delete no action", Loeschen wuerde daran scheitern; ausserdem
-- bleibt ueber profiles.zusammengefuehrt_in nachvollziehbar, wohin
-- zusammengefuehrt wurde).
--
-- Alle E-Mail-Adressen werden klein geschrieben gespeichert/verglichen,
-- damit ein einfacher Unique-Index (statt Ausdrucks-Index) fuer
-- "on conflict" beim Zusammenfuehren ausreicht.
-- ============================================================
create table kunden_email_adressen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid not null references profiles(id) on delete cascade,
  email text not null,
  erstellt_am timestamptz default now()
);
create unique index idx_kunden_email_adressen_email on kunden_email_adressen(email);
create index idx_kunden_email_adressen_kunde on kunden_email_adressen(kunde_id);
alter table kunden_email_adressen enable row level security;

create policy kunden_email_adressen_select on kunden_email_adressen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_email_adressen_insert on kunden_email_adressen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_email_adressen_delete on kunden_email_adressen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

alter table profiles add column if not exists zusammengefuehrt_in uuid references profiles(id);

create or replace function get_kunde_id_by_email(p_organisation_id uuid, p_email text)
returns uuid
language sql
security definer
set search_path = public, auth
as $$
  select coalesce(
    (select p.id
     from profiles p
     join auth.users u on u.id = p.id
     where p.organisation_id = p_organisation_id
       and p.rolle = 'kunde'
       and not p.deaktiviert
       and lower(u.email) = lower(p_email)
     limit 1),
    (select e.kunde_id
     from kunden_email_adressen e
     join profiles p on p.id = e.kunde_id
     where p.organisation_id = p_organisation_id
       and e.email = lower(p_email)
     limit 1)
  );
$$;

create or replace function kunden_zusammenfuehren(p_ziel_kunde_id uuid, p_quelle_kunde_id uuid)
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
declare
  v_ziel_org uuid;
  v_quelle_org uuid;
  v_ziel_rolle user_rolle;
  v_quelle_rolle user_rolle;
  v_quelle_email text;
begin
  if p_ziel_kunde_id = p_quelle_kunde_id then
    raise exception 'Ziel- und Quellkonto duerfen nicht identisch sein.';
  end if;

  select organisation_id, rolle into v_ziel_org, v_ziel_rolle from profiles where id = p_ziel_kunde_id;
  select organisation_id, rolle into v_quelle_org, v_quelle_rolle from profiles where id = p_quelle_kunde_id;

  if v_ziel_org is null or v_quelle_org is null or v_ziel_org <> v_quelle_org then
    raise exception 'Beide Konten muessen zur selben Firma gehoeren.';
  end if;
  if v_ziel_rolle <> 'kunde' or v_quelle_rolle <> 'kunde' then
    raise exception 'Zusammenfuehren ist nur fuer Kunden-Konten moeglich.';
  end if;

  if not coalesce(
    current_user_rolle() = 'super_admin'
    or (v_ziel_org = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(v_ziel_org, array['org_admin', 'techniker']::user_rolle[]),
    false
  ) then
    raise exception 'Keine Berechtigung.';
  end if;

  select lower(email) into v_quelle_email from auth.users where id = p_quelle_kunde_id;
  if v_quelle_email is not null then
    insert into kunden_email_adressen (organisation_id, kunde_id, email)
    values (v_ziel_org, p_ziel_kunde_id, v_quelle_email)
    on conflict (email) do nothing;
  end if;

  update kunden_email_adressen set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update tickets set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update ticket_nachrichten set autor_id = p_ziel_kunde_id where autor_id = p_quelle_kunde_id;
  update zeiteintraege set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update kunden_dokumente set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update rechnungsanpassungen set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update kunden_preise set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update kunden_todos set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update kunden_dongles set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update lizenz_vertraege set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;
  update kunden_hardware set kunde_id = p_ziel_kunde_id where kunde_id = p_quelle_kunde_id;

  update profiles set deaktiviert = true, zusammengefuehrt_in = p_ziel_kunde_id
  where id = p_quelle_kunde_id;
end;
$$;

grant execute on function kunden_zusammenfuehren(uuid, uuid) to authenticated;

-- ============================================================
-- 65. Anpassbare Texte fuer die automatischen System-Mails (Statuswechsel,
-- Ticket geschlossen inkl. CSAT-Links, neue Antwort, Mitarbeiter-
-- Benachrichtigungen). Vorher waren diese Texte fest im Code der Edge
-- Functions benachrichtige-kunde/benachrichtige-mitarbeiter hinterlegt -
-- jede Firma bekam exakt denselben Wortlaut. Eine Zeile pro (Firma,
-- Vorlage) - fehlt die Zeile, gilt der im Code hinterlegte Standardtext
-- (STANDARD_VORLAGEN in beiden Functions bzw. in
-- src/components/EmailTexteVerwaltung.tsx zur Vorbelegung im Formular).
--
-- Platzhalter im Text/Betreff im Format {{name}} (z.B. {{kunde_name}},
-- {{ticket_nr}}), werden von den Edge Functions per einfachem
-- Regex-Replace gefuellt - siehe fuellePlatzhalter() dort.
-- ============================================================
create table benachrichtigungs_mails (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  vorlage_key text not null check (vorlage_key in (
    'kunde_status_geaendert', 'kunde_ticket_geschlossen', 'kunde_neue_antwort',
    'mitarbeiter_zugewiesen', 'mitarbeiter_status_geaendert', 'mitarbeiter_neue_kundenantwort'
  )),
  betreff text not null,
  text text not null,
  aktualisiert_am timestamptz default now(),
  unique (organisation_id, vorlage_key)
);
create index idx_benachrichtigungs_mails_org on benachrichtigungs_mails(organisation_id);
alter table benachrichtigungs_mails enable row level security;

create policy benachrichtigungs_mails_select on benachrichtigungs_mails for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy benachrichtigungs_mails_insert on benachrichtigungs_mails for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy benachrichtigungs_mails_update on benachrichtigungs_mails for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy benachrichtigungs_mails_delete on benachrichtigungs_mails for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 66. UI-Sprache (Deutsch/Englisch) pro Nutzerkonto. Gilt
-- geraeteuebergreifend (im Unterschied zu z.B. Dark Mode, das lokal im
-- Browser gespeichert ist), damit die Wahl beim Login auf einem anderen
-- Geraet erhalten bleibt. Vor dem Login dient localStorage als
-- Zwischenspeicher (siehe SpracheContext.tsx), sobald ein Profil geladen
-- ist, gewinnt der hier gespeicherte Wert.
--
-- Uebersetzt sind bisher nur die meistgenutzten Screens (Login, Startseite,
-- Kunden-Portal: neues Ticket anlegen + Ticket ansehen/antworten,
-- Status-Badges ueberall) - der Rest der App (Verwaltung, Abrechnung,
-- Ticket-Ansicht fuer Mitarbeiter etc.) bleibt bewusst vorerst Deutsch und
-- wird schrittweise ergaenzt (src/lib/uebersetzungen.ts).
-- ============================================================
alter table profiles add column if not exists sprache text not null default 'de' check (sprache in ('de', 'en'));

-- ============================================================
-- 67. Absender-Domain-Sperrliste pro Firma fuer den E-Mail-zu-Ticket-Import
-- (email-abrufen). Verhindert u.a. Bounce-Schleifen (z.B. wenn eine
-- Kunden-Benachrichtigung an eine ungueltige Adresse bounct und die
-- Rueckmeldung im eigenen Support-Postfach landet - die eigene
-- Absenderdomain kann so geblockt werden) sowie wiederkehrenden Spam an
-- die Support-Adresse. Domain wird ohne "@" gespeichert, Vergleich
-- case-insensitiv gegen den Teil nach dem "@" der Absenderadresse.
-- ============================================================
create table email_sperrliste (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  domain text not null,
  erstellt_am timestamptz default now(),
  unique (organisation_id, domain)
);
create index idx_email_sperrliste_org on email_sperrliste(organisation_id);
alter table email_sperrliste enable row level security;

create policy email_sperrliste_select on email_sperrliste for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy email_sperrliste_insert on email_sperrliste for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy email_sperrliste_delete on email_sperrliste for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 68. Tickets loeschen (nur org_admin/super_admin). Vorher gab es dafuer
-- keine Moeglichkeit - Spam-/Bounce-Loop-Tickets (siehe Abschnitt 67)
-- blieben dauerhaft stehen, wenn sie nicht bereits beim Import erkannt
-- wurden. FK-Constraints, die "NO ACTION" auf tickets(id) hatten, wurden
-- auf "SET NULL" umgestellt, damit das Loeschen nicht an vorhandenen
-- Zeiteintraegen oder einem Ticket-Merge-Verweis scheitert
-- (ticket_nachrichten und ticket_tags hatten bereits CASCADE).
-- ============================================================
alter table zeiteintraege drop constraint zeiteintraege_ticket_id_fkey;
alter table zeiteintraege add constraint zeiteintraege_ticket_id_fkey
  foreign key (ticket_id) references tickets(id) on delete set null;

alter table tickets drop constraint tickets_merged_into_fkey;
alter table tickets add constraint tickets_merged_into_fkey
  foreign key (merged_into) references tickets(id) on delete set null;

create policy tickets_delete on tickets for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

-- ============================================================
-- 69. Kundenseitiger Wartungsvertrag-Status (nicht zu verwechseln mit dem
-- bereits bestehenden wartungsvertrag-Feld auf kunden_dongles, das sich
-- auf einzelne Lizenzen/Dongles bezieht). Zwei Modelle:
-- 1. Kunde zahlt den Minutenpreis (Standard, bereits im Vorfeld
--    abgeklaert) -> profiles.wartungsvertrag_stufe_id ist NULL.
-- 2. Kunde hat einen Wartungsvertrag in einer von der Firma selbst
--    definierten Ausbaustufe (max. 3 pro Firma, per Trigger erzwungen)
--    -> FK auf wartungsvertrag_stufen. Wird sofort im Ticket angezeigt,
--    damit klar ist, ob/wie der Kunde fuer den Service bezahlt.
-- ============================================================
create table wartungsvertrag_stufen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  name text not null,
  farbe text not null default '#3b82f6',
  reihenfolge integer not null default 0,
  erstellt_am timestamptz default now()
);
create index idx_wartungsvertrag_stufen_org on wartungsvertrag_stufen(organisation_id);
alter table wartungsvertrag_stufen enable row level security;

create or replace function wartungsvertrag_stufen_limit() returns trigger as $$
begin
  if (select count(*) from wartungsvertrag_stufen where organisation_id = new.organisation_id) >= 3 then
    raise exception 'Maximal 3 Wartungsvertrag-Stufen pro Firma erlaubt';
  end if;
  return new;
end;
$$ language plpgsql security definer set search_path = public;

create trigger wartungsvertrag_stufen_limit_check
  before insert on wartungsvertrag_stufen
  for each row execute function wartungsvertrag_stufen_limit();

create policy wartungsvertrag_stufen_select on wartungsvertrag_stufen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy wartungsvertrag_stufen_insert on wartungsvertrag_stufen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy wartungsvertrag_stufen_update on wartungsvertrag_stufen for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy wartungsvertrag_stufen_delete on wartungsvertrag_stufen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

alter table profiles add column if not exists wartungsvertrag_stufe_id uuid references wartungsvertrag_stufen(id) on delete set null;

-- ============================================================
-- 70. Aktuell genutzte/maximal erlaubte Engine-Build-Nummer aus dem
-- exocad "license_history"-Export (Spalten currUsedEngineBuild/
-- maxAllowedEngineBuild). Bisher beim Import verworfen, jetzt als
-- Softwarestand pro Lizenzvertrag gespeichert - Basis fuer Filterung nach
-- Softwareversion und Update-Einladung (Verwaltung -> Dongles & Lizenzen,
-- DongleLizenzVerwaltung.tsx: legt pro gefiltertem Kunden ein Ticket an).
-- ============================================================
alter table lizenz_vertraege add column if not exists aktuelle_engine_build text;

-- ============================================================
-- 71. Optionaler Firmenname pro Kunde (profiles), zusaetzlich zu
-- vorname/nachname - fuer Firmenkunden, bei denen der Ansprechpartner
-- nicht der Firmenname ist. Rein informativ, keine eigene Tabelle noetig.
-- ============================================================
alter table profiles add column if not exists firmenname text;
alter table lizenz_vertraege add column if not exists max_erlaubte_engine_build text;

-- ============================================================
-- 72. Lesebestaetigung (Tracking-Pixel) fuer bestimmte Mails - erstmal nur
-- die Lizenz-Update-Einladung (DongleLizenzVerwaltung.tsx), damit
-- dokumentiert ist, WANN eine Update-Benachrichtigung tatsaechlich beim
-- Kunden geoeffnet wurde (Nachweis gegenueber "davon nichts gewusst").
-- Kein verlaesslicher Nachweis im strengen Sinn (haengt vom Mailclient des
-- Empfaengers ab, ob Bilder nachgeladen werden), aber besser als der
-- klassische MDN-Header ("Disposition-Notification-To"), den die meisten
-- Clients ohnehin ignorieren. Pixel wird ueber die neue Edge Function
-- mail-pixel ausgeliefert (verify_jwt=false, oeffentlich erreichbar).
-- ============================================================
create table if not exists email_sendungen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  ticket_id uuid references tickets(id) on delete set null,
  kunde_id uuid references profiles(id) on delete set null,
  vorlage_key text not null,
  empfaenger text not null,
  betreff text not null,
  pixel_token text not null unique,
  gesendet_am timestamptz not null default now(),
  geoeffnet_am timestamptz
);
create index if not exists idx_email_sendungen_ticket on email_sendungen(ticket_id);
alter table email_sendungen enable row level security;

create policy email_sendungen_select on email_sendungen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 73. Bugfix: die beiden neuen vorlage_key-Werte fuer die Lizenz-Update-
-- Einladung (lizenz_update_einladung / lizenz_update_einladung_mit_max,
-- siehe EmailTexteVerwaltung.tsx "Sonstige Texte") fehlten im CHECK-
-- Constraint von benachrichtigungs_mails (Abschnitt 65) - jeder Versuch,
-- eine angepasste Vorlage dafuer zu speichern, scheiterte dadurch lautlos
-- an der DB (Speichern zeigte "Gespeichert", aber es landete nie eine
-- Zeile in der Tabelle, weshalb der Standardtext weiterverwendet wurde).
-- ============================================================
alter table benachrichtigungs_mails drop constraint benachrichtigungs_mails_vorlage_key_check;
alter table benachrichtigungs_mails add constraint benachrichtigungs_mails_vorlage_key_check check (vorlage_key in (
  'kunde_status_geaendert', 'kunde_ticket_geschlossen', 'kunde_neue_antwort',
  'mitarbeiter_zugewiesen', 'mitarbeiter_status_geaendert', 'mitarbeiter_neue_kundenantwort',
  'lizenz_update_einladung', 'lizenz_update_einladung_mit_max'
));

-- ============================================================
-- 74. Kunden-Dokumente kategorisierbar machen (z.B. "Wartungsvertrag",
-- "Rechnung", "Sonstiges") - frei konfigurierbare Kategorien pro Firma,
-- gleiches Muster wie hardware_kategorien (Abschnitt 58). kategorie_id
-- ist nullable, damit bestehende und neue unkategorisierte Dokumente
-- weiterhin gueltig bleiben (Kategorisierung ist optional).
-- ============================================================
create table dokument_kategorien (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  name text not null,
  erstellt_am timestamptz default now(),
  unique (organisation_id, name)
);
create index idx_dokument_kategorien_org on dokument_kategorien(organisation_id);
alter table dokument_kategorien enable row level security;

create policy dokument_kategorien_select on dokument_kategorien for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy dokument_kategorien_insert on dokument_kategorien for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy dokument_kategorien_update on dokument_kategorien for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy dokument_kategorien_delete on dokument_kategorien for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

alter table kunden_dokumente add column if not exists kategorie_id uuid references dokument_kategorien(id) on delete set null;
create index if not exists idx_kunden_dokumente_kategorie on kunden_dokumente(kategorie_id);

-- ============================================================
-- 75. Bugfix: Storage-Bucket "kundendokumente" fehlte tatsaechlich in
-- Supabase - die Voraussetzung war in Abschnitt 15 zwar dokumentiert und
-- die RLS-Policies fuer storage.objects existierten bereits, der Bucket
-- selbst wurde aber nie angelegt. Dadurch schlug JEDER Dokument-Upload
-- seit Einfuehrung des Features mit einem stillen "bucket not found"-
-- Fehler fehl (kunden_dokumente blieb dauerhaft komplett leer, 0 Zeilen
-- seit Erstellung der Tabelle).
-- ============================================================
insert into storage.buckets (id, name, public) values ('kundendokumente', 'kundendokumente', false)
  on conflict (id) do nothing;

-- ============================================================
-- 76. Monatlicher Sammelbericht fuer Lizenz-Verlaengerungen (neue
-- Edge Function lizenz-monatsbericht) - im Unterschied zur taeglichen
-- Einzel-Erinnerung pro Lizenz (lizenz-erinnerung-pruefen, Abschnitt 46)
-- fasst dies ALLE Vertragsenden des laufenden Kalendermonats in EINER
-- Mail pro Firma zusammen. Bewusst opt-in ueber monatsbericht_aktiv,
-- da nicht jede Firma zusaetzlich zu den Einzel-Erinnerungen auch noch
-- einen Sammelbericht will. Einstellbar in LizenzVerlaengerungen.tsx
-- (Verwaltung -> Werkzeuge), gleiche Empfaenger-Logik wie die Einzel-
-- Erinnerung (erinnerung_email falls gesetzt, sonst alle Org-Admins).
-- ============================================================
alter table lizenz_konfiguration add column if not exists monatsbericht_aktiv boolean not null default false;

-- select cron.schedule(
--   'lizenz-monatsbericht-monatlich',
--   '0 6 1 * *',
--   $cron$
--   select net.http_post(
--     url := 'https://wfntgmavwzuldwjjhhlp.supabase.co/functions/v1/lizenz-monatsbericht',
--     headers := jsonb_build_object(
--       'Content-Type', 'application/json',
--       'Authorization', 'Bearer ' || (select decrypted_secret from vault.decrypted_secrets where name = 'cron_shared_secret')
--     ),
--     body := '{}'::jsonb
--   );
--   $cron$
-- );

-- ============================================================
-- 77. Renewal-Bezahlstatus pro Lizenzvertrag: exocad-Renewals muessen
-- bezahlt werden, bevor der Kunde wieder Support bekommen darf. Rein
-- manuell gepflegtes Sichtbarkeits-Flag (kein automatischer Abgleich mit
-- exocad) - beim Dongle (DongleVerwaltung.tsx) bzw. in der zentralen
-- Lizenzvertrags-Uebersicht (DongleLizenzVerwaltung.tsx) per Klick
-- umschaltbar. Wird automatisch auf false zurueckgesetzt, sobald sich
-- vertrag_ende aendert (naechster exocad-Import mit neuem Ablaufdatum =
-- neue, noch nicht bestaetigte Zahlungsperiode) - ueber einen Trigger,
-- damit das unabhaengig vom Update-Pfad (Import, manuelle Aenderung, ...)
-- zuverlaessig greift.
-- ============================================================
alter table lizenz_vertraege add column if not exists renewal_bezahlt boolean not null default false;

create or replace function lizenz_vertraege_reset_renewal_bezahlt() returns trigger as $$
begin
  if new.vertrag_ende is distinct from old.vertrag_ende then
    new.renewal_bezahlt := false;
  end if;
  return new;
end;
$$ language plpgsql;

drop trigger if exists lizenz_vertraege_reset_renewal_bezahlt_trigger on lizenz_vertraege;
create trigger lizenz_vertraege_reset_renewal_bezahlt_trigger
  before update on lizenz_vertraege
  for each row execute function lizenz_vertraege_reset_renewal_bezahlt();

-- ============================================================
-- 78. Renewal-Historie: nachvollziehbar machen, wie oft/wann ein Dongle
-- bereits ein exocad-Renewal hatte und ob es jeweils bezahlt war. Eine
-- Zeile pro archivierter (= abgeloester) Renewal-Periode. Wird NICHT
-- manuell gepflegt, sondern automatisch vom (erweiterten) Trigger aus
-- Abschnitt 77 befuellt: bevor vertrag_ende ueberschrieben wird, wird die
-- BISHERIGE Periode (Ablaufdatum + renewal_bezahlt-Wert zu diesem
-- Zeitpunkt) hier archiviert. Anzeige als aufklappbare Liste pro
-- Lizenzvertrag in DongleVerwaltung.tsx ("Historie anzeigen").
-- ============================================================
create table lizenz_renewal_historie (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  lizenz_vertrag_id uuid not null references lizenz_vertraege(id) on delete cascade,
  vertrag_ende date not null,
  bezahlt boolean not null,
  archiviert_am timestamptz not null default now()
);
create index idx_lizenz_renewal_historie_vertrag on lizenz_renewal_historie(lizenz_vertrag_id);
create index idx_lizenz_renewal_historie_org on lizenz_renewal_historie(organisation_id);
alter table lizenz_renewal_historie enable row level security;

create policy lizenz_renewal_historie_select on lizenz_renewal_historie for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy lizenz_renewal_historie_insert on lizenz_renewal_historie for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- Ersetzt die Trigger-Funktion aus Abschnitt 77: archiviert zusaetzlich
-- die bisherige Periode, bevor sie ueberschrieben wird.
create or replace function lizenz_vertraege_reset_renewal_bezahlt() returns trigger as $$
begin
  if new.vertrag_ende is distinct from old.vertrag_ende then
    if old.vertrag_ende is not null then
      insert into lizenz_renewal_historie (organisation_id, lizenz_vertrag_id, vertrag_ende, bezahlt)
      values (old.organisation_id, old.id, old.vertrag_ende, old.renewal_bezahlt);
    end if;
    new.renewal_bezahlt := false;
  end if;
  return new;
end;
$$ language plpgsql;

-- ============================================================
-- 79. Subreseller: fuer Kunden, die nicht direkt von uns, sondern ueber
-- einen Zwischenhaendler (Subreseller) betreut werden - wir verkaufen den
-- Dongle an den Subreseller, dieser verkauft ihn an seinen Endkunden
-- weiter. Pro Firma eine wiederverwendbare Liste (Name + E-Mail), einem
-- Kunden optional zuordenbar (profiles.subreseller_id, siehe KundenListe.tsx).
-- Ist ein Subreseller gesetzt, gehen automatische Kunden-Mails
-- (Ticket-Status/-Antwort, Lizenz-Update-Einladung - siehe Edge Function
-- benachrichtige-kunde) NUR an ihn, der Endkunde bekommt dann nichts mehr
-- direkt von uns. Die internen Lizenz-Erinnerungen (lizenz-erinnerung-
-- pruefen, lizenz-monatsbericht) sind davon nicht betroffen, die gehen
-- ohnehin nie an Kunden, sondern immer an die eigenen Org-Admins.
-- ============================================================
create table subreseller (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  name text not null,
  email text not null,
  erstellt_am timestamptz default now()
);
create index idx_subreseller_org on subreseller(organisation_id);
alter table subreseller enable row level security;

create policy subreseller_select on subreseller for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy subreseller_insert on subreseller for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy subreseller_update on subreseller for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

create policy subreseller_delete on subreseller for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[])
  );

alter table profiles add column if not exists subreseller_id uuid references subreseller(id) on delete set null;

-- ============================================================
-- 80. Ticketart: ordnet ein Ticket ein, WORUM es ging - fuer die
-- Abgrenzung, wer die Leistung erbringt bzw. ob sie abrechenbar ist.
--   service_support  = Service-Support, muss immer vom Reseller erbracht
--                      werden (im Ticket wird ein Warnhinweis gezeigt)
--   software_fehler  = Fehler der Software / im Zuge des Reseller-Auftrags
--                      notwendig (nicht abrechenbar)
--   software_frage   = Frage zur Software (Freiminuten pro Dongle, danach
--                      kostenpflichtig)
--   schulung         = Schulung fuer den Kunden (wie software_frage)
-- NULL = nicht eingeordnet (verhaelt sich wie bisher, abrechenbar).
-- Zeiten werden fuer ALLE Arten weiter erfasst; nur die Abrechnung
-- (Abrechnung.tsx / RechnungDetail.tsx, src/lib/ticketArt.ts) schliesst
-- service_support und software_fehler aus.
-- ============================================================
alter table tickets add column if not exists ticket_art text;
alter table tickets drop constraint if exists tickets_ticket_art_check;
alter table tickets add constraint tickets_ticket_art_check
  check (ticket_art is null or ticket_art in ('service_support', 'software_fehler', 'software_frage', 'schulung'));

-- ============================================================
-- 81. Vorlagen fuer Nachrichten an Kunden mit einem bestimmten Softwaretyp
-- (Verwaltung -> Dongles & Lizenzen, ProduktNachricht.tsx): Betreff + Text
-- werden pro Firma gespeichert und koennen vor dem Versand angepasst
-- werden. Platzhalter {{kunde_name}} und {{software}}.
-- ============================================================
create table kunden_nachricht_vorlagen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  name text not null,
  betreff text not null,
  text text not null,
  erstellt_am timestamptz default now()
);
create index idx_kunden_nachricht_vorlagen_org on kunden_nachricht_vorlagen(organisation_id);
alter table kunden_nachricht_vorlagen enable row level security;

create policy kunden_nachricht_vorlagen_select on kunden_nachricht_vorlagen for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_nachricht_vorlagen_insert on kunden_nachricht_vorlagen for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_nachricht_vorlagen_update on kunden_nachricht_vorlagen for update
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_nachricht_vorlagen_delete on kunden_nachricht_vorlagen for delete
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 82. Protokoll der Nachrichten an Kunden eines Softwaretyps
-- (ProduktNachricht.tsx / GesendeteNachrichten.tsx): eine Zeile pro
-- Versand (kunden_nachrichten) und pro Empfaenger (kunden_nachricht_empfaenger,
-- verweist aufs jeweilige Ticket). Gelesen-Status kommt aus email_sendungen
-- (vorlage_key = produkt_nachricht, Lookup ueber ticket_id). Vorlagen
-- koennen als HTML gekennzeichnet sein (ist_html).
-- ============================================================
alter table kunden_nachricht_vorlagen add column if not exists ist_html boolean not null default false;

create table kunden_nachrichten (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  software text not null,
  betreff text not null,
  inhalt text not null,
  ist_html boolean not null default false,
  anhang_namen text[] not null default '{}',
  erstellt_von uuid references profiles(id) on delete set null,
  erstellt_am timestamptz not null default now()
);
create index idx_kunden_nachrichten_org on kunden_nachrichten(organisation_id, erstellt_am desc);
alter table kunden_nachrichten enable row level security;

create policy kunden_nachrichten_select on kunden_nachrichten for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_nachrichten_insert on kunden_nachrichten for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create table kunden_nachricht_empfaenger (
  id uuid primary key default gen_random_uuid(),
  nachricht_id uuid not null references kunden_nachrichten(id) on delete cascade,
  organisation_id uuid not null references organisationen(id),
  kunde_id uuid references profiles(id) on delete set null,
  ticket_id uuid references tickets(id) on delete set null,
  erstellt_am timestamptz not null default now()
);
create index idx_kunden_nachricht_empfaenger_nachricht on kunden_nachricht_empfaenger(nachricht_id);
alter table kunden_nachricht_empfaenger enable row level security;

create policy kunden_nachricht_empfaenger_select on kunden_nachricht_empfaenger for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy kunden_nachricht_empfaenger_insert on kunden_nachricht_empfaenger for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- ============================================================
-- 83. Mitarbeiter-Auswertung (Dashboard, MitarbeiterAuswertung.tsx):
-- eine Zeile pro Mitarbeiter mit Kennzahlen fuer einen Zeitraum (ab
-- p_von) - Tickets, Zeiterfassung (gesamt/abrechenbar), Antworten an
-- Kunden, Erstantwortzeit, Bewertungen. "Abrechenbar" schliesst die
-- Ticketarten service_support und software_fehler aus (Abschnitt 80).
-- SECURITY INVOKER: es gelten die normalen RLS-Regeln des Aufrufers,
-- sichtbar ist das Dashboard ohnehin nur fuer Admins.
-- ============================================================
create or replace function mitarbeiter_auswertung(p_organisation_id uuid, p_von timestamptz)
returns table (
  techniker_id uuid,
  tickets_zugewiesen bigint,
  tickets_geloest bigint,
  tickets_offen bigint,
  minuten_gesamt bigint,
  minuten_abrechenbar bigint,
  antworten bigint,
  erstantwort_minuten numeric,
  csat_positiv bigint,
  csat_negativ bigint
)
language sql
stable
security invoker
set search_path = public
as $$
  with personen as (
    select t.zugewiesen_an as id from tickets t
      where t.organisation_id = p_organisation_id and t.zugewiesen_an is not null
    union
    select z.techniker_id from zeiteintraege z
      where z.organisation_id = p_organisation_id and z.erstellt_am >= p_von
    union
    select n.autor_id from ticket_nachrichten n
      join tickets t on t.id = n.ticket_id
      where t.organisation_id = p_organisation_id and n.quelle = 'portal'
        and n.erstellt_am >= p_von and n.autor_id is not null
  )
  select
    p.id,
    (select count(*) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id and t.erstellt_am >= p_von),
    (select count(*) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id and t.erstellt_am >= p_von
         and t.status in ('geloest', 'geschlossen')),
    (select count(*) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id
         and t.status in ('offen', 'in_bearbeitung', 'wartet_auf_kunde')),
    coalesce((select sum(z.minuten) from zeiteintraege z
       where z.organisation_id = p_organisation_id and z.techniker_id = p.id and z.erstellt_am >= p_von), 0),
    coalesce((select sum(z.minuten) from zeiteintraege z
       left join tickets t on t.id = z.ticket_id
       where z.organisation_id = p_organisation_id and z.techniker_id = p.id and z.erstellt_am >= p_von
         and (t.ticket_art is null or t.ticket_art not in ('service_support', 'software_fehler'))), 0),
    (select count(*) from ticket_nachrichten n
       join tickets t on t.id = n.ticket_id
       where t.organisation_id = p_organisation_id and n.autor_id = p.id
         and n.quelle = 'portal' and n.erstellt_am >= p_von),
    (select avg(extract(epoch from (t.erste_antwort_am - t.erstellt_am)) / 60) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id
         and t.erste_antwort_am is not null and t.erstellt_am >= p_von),
    (select count(*) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id
         and t.csat_bewertung = 1 and t.csat_am >= p_von),
    (select count(*) from tickets t
       where t.organisation_id = p_organisation_id and t.zugewiesen_an = p.id
         and t.csat_bewertung = 2 and t.csat_am >= p_von)
  from personen p;
$$;

revoke execute on function mitarbeiter_auswertung(uuid, timestamptz) from public, anon;
grant execute on function mitarbeiter_auswertung(uuid, timestamptz) to authenticated;

-- ============================================================
-- 84. Besuchserfassung (useBesuchErfassung.ts): pro Nutzer und Tag eine
-- Zeile mit Anzahl Sitzungen (= Browser-Sitzung/neuer Tag) und letztem
-- Besuch. Jeder Nutzer sieht/schreibt nur seine eigenen Zeilen; die
-- Auswertung laeuft ueber besuche_auswertung() (SECURITY DEFINER mit
-- eigener Pruefung): Kunden-Zeilen sehen Techniker und Admins der Firma,
-- Mitarbeiter-Zeilen nur Admins. Gezaehlt wird erst ab dem Einbau.
-- ============================================================
create table nutzer_besuche (
  nutzer_id uuid not null references profiles(id) on delete cascade,
  tag date not null,
  sitzungen integer not null default 1,
  erster_besuch timestamptz not null default now(),
  letzter_besuch timestamptz not null default now(),
  primary key (nutzer_id, tag)
);
create index idx_nutzer_besuche_tag on nutzer_besuche(tag);
alter table nutzer_besuche enable row level security;

create policy nutzer_besuche_eigene_select on nutzer_besuche for select
  using (nutzer_id = auth.uid());
create policy nutzer_besuche_eigene_insert on nutzer_besuche for insert
  with check (nutzer_id = auth.uid());
create policy nutzer_besuche_eigene_update on nutzer_besuche for update
  using (nutzer_id = auth.uid());

create or replace function besuch_erfassen() returns void
language sql
security invoker
set search_path = public
as $$
  insert into nutzer_besuche (nutzer_id, tag)
  values (auth.uid(), (now() at time zone 'Europe/Berlin')::date)
  on conflict (nutzer_id, tag)
  do update set sitzungen = nutzer_besuche.sitzungen + 1, letzter_besuch = now();
$$;

revoke execute on function besuch_erfassen() from public, anon;
grant execute on function besuch_erfassen() to authenticated;

create or replace function besuche_auswertung(p_organisation_id uuid, p_von date)
returns table (
  nutzer_id uuid,
  ist_mitarbeiter boolean,
  tage_aktiv bigint,
  sitzungen bigint,
  letzter_besuch timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_admin boolean;
  v_team boolean;
begin
  v_admin := current_user_rolle() = 'super_admin'
    or (current_user_org() = p_organisation_id and current_user_rolle() = 'org_admin')
    or hat_firmenzugriff(p_organisation_id, array['org_admin']::user_rolle[]);
  v_team := v_admin
    or (current_user_org() = p_organisation_id and current_user_rolle() = 'techniker')
    or hat_firmenzugriff(p_organisation_id, array['techniker']::user_rolle[]);
  if not coalesce(v_team, false) then
    raise exception 'keine Berechtigung';
  end if;

  return query
  with personen as (
    select p.id as pid, (p.rolle <> 'kunde') as ist_ma
      from profiles p
      where p.organisation_id = p_organisation_id and coalesce(p.deaktiviert, false) = false
    union
    select m.profil_id, true
      from firmen_mitgliedschaften m
      where m.organisation_id = p_organisation_id and m.deaktiviert = false
  )
  select
    pe.pid,
    pe.ist_ma,
    coalesce((select count(*) from nutzer_besuche b where b.nutzer_id = pe.pid and b.tag >= p_von), 0),
    coalesce((select sum(b.sitzungen) from nutzer_besuche b where b.nutzer_id = pe.pid and b.tag >= p_von), 0),
    (select max(b.letzter_besuch) from nutzer_besuche b where b.nutzer_id = pe.pid)
  from personen pe
  where v_admin or not pe.ist_ma;
end;
$$;

revoke execute on function besuche_auswertung(uuid, date) from public, anon;
grant execute on function besuche_auswertung(uuid, date) to authenticated;

-- ============================================================
-- 85. Importprotokoll (DongleImport.tsx, DongleLizenzVerwaltung.tsx):
-- jeder Import aus dem exocad-Portal (Dongle-Export bzw. license_history)
-- wird mit Zeitpunkt festgehalten, damit in der Dongle-Uebersicht
-- ("Letzter Datenimport") und im Reiter Import & Zuordnung sofort
-- erkennbar ist, wie aktuell die Daten sind. Fuer Importe VOR Einfuehrung
-- wurde je Firma ein geschaetzter Eintrag (rueckwirkend = true) aus dem
-- Zeitpunkt der zuletzt neu angelegten Datensaetze abgeleitet.
-- ============================================================
create table import_protokoll (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id),
  art text not null check (art in ('dongle', 'lizenz')),
  dateiname text,
  neu integer not null default 0,
  aktualisiert integer not null default 0,
  rueckwirkend boolean not null default false,
  erstellt_von uuid references profiles(id) on delete set null,
  erstellt_am timestamptz not null default now()
);
create index idx_import_protokoll_org on import_protokoll(organisation_id, art, erstellt_am desc);
alter table import_protokoll enable row level security;

create policy import_protokoll_select on import_protokoll for select
  using (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

create policy import_protokoll_insert on import_protokoll for insert
  with check (
    current_user_rolle() = 'super_admin'
    or (organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(organisation_id, array['org_admin', 'techniker']::user_rolle[])
  );

-- Bisherige Importe wurden nicht protokolliert: als Naeherung gilt der
-- Zeitpunkt, zu dem zuletzt neue Datensaetze angelegt wurden.
insert into import_protokoll (organisation_id, art, neu, rueckwirkend, erstellt_am)
select organisation_id, 'dongle', count(*), true, max(erstellt_am)
from kunden_dongles
where erstellt_am is not null
group by organisation_id;

insert into import_protokoll (organisation_id, art, neu, rueckwirkend, erstellt_am)
select organisation_id, 'lizenz', count(*), true, max(erstellt_am)
from lizenz_vertraege
where erstellt_am is not null
group by organisation_id;

-- ============================================================
-- 86. Kunden-Excel-Export (kundenExport.ts, Kundenverwaltung +
-- Werkzeuge -> Daten exportieren): Die Login-E-Mails der Kunden liegen in
-- auth.users und sind nur per SECURITY DEFINER lesbar. Fuer den Export
-- gibt es eine Sammelabfrage (statt einer Abfrage je Kunde) mit derselben
-- Berechtigung wie get_kunde_email(): Techniker/Org-Admins der Firma und
-- Super-Admins, sonst Fehler.
-- ============================================================
create or replace function kunden_emails_export(p_organisation_id uuid)
returns table (kunde_id uuid, email text)
language plpgsql
stable
security definer
set search_path = public, auth
as $$
begin
  if not coalesce(
    current_user_rolle() = 'super_admin'
    or (p_organisation_id = current_user_org() and current_user_rolle() in ('org_admin', 'techniker'))
    or hat_firmenzugriff(p_organisation_id, array['org_admin', 'techniker']::user_rolle[]),
    false
  ) then
    raise exception 'keine Berechtigung';
  end if;

  return query
  select p.id, u.email::text
  from profiles p
  join auth.users u on u.id = p.id
  where p.organisation_id = p_organisation_id and p.rolle = 'kunde';
end;
$$;

revoke execute on function kunden_emails_export(uuid) from public, anon;
grant execute on function kunden_emails_export(uuid) to authenticated;

-- ============================================================
-- 87. Automatische Verknuepfung Lizenzvertrag <-> Dongle: Die Dongle-
-- Nummer ist der Anfang der Lizenznummer (Dongle 000003B7 <->
-- 000003B7-0EDF-054F1690). Bisher musste jeder Vertrag von Hand mit seinem
-- Dongle verknuepft werden, dadurch tauchten Vertraege bei zugeordneten
-- Dongles nicht auf. Jetzt: Wird ein Vertrag einem Kunden zugeordnet (oder
-- ein Dongle einem Kunden), wird der passende Vertrag/Dongle DESSELBEN
-- Kunden automatisch verknuepft. Ein manuelles Loesen bleibt bestehen
-- (die Trigger reagieren nur auf eine Aenderung von kunde_id). Bei zwei
-- Dongle-Eintraegen (kurz und lang) gewinnt der kurze. Plus einmaliger
-- Nachlauf fuer bestehende Vertraege.
-- ============================================================
-- Automatische Verknuepfung Lizenzvertrag <-> Dongle (schema.sql Abschnitt 87).
-- Die Dongle-Nummer ist der Anfang der Lizenznummer
-- (Dongle 000003B7 <-> Lizenz 000003B7-0EDF-054F1690) und je Firma eindeutig.

create or replace function lizenz_dongle_finden(
  p_organisation_id uuid,
  p_kunde_id uuid,
  p_lizenz_seriennummer text
) returns uuid
language sql
stable
set search_path = public
as $$
  select d.id
  from kunden_dongles d
  where d.organisation_id = p_organisation_id
    and d.kunde_id = p_kunde_id
    and upper(d.seriennummer) in (upper(split_part(p_lizenz_seriennummer, '-', 1)), upper(p_lizenz_seriennummer))
  order by (position('-' in d.seriennummer) = 0) desc
  limit 1;
$$;

revoke execute on function lizenz_dongle_finden(uuid, uuid, text) from public, anon;

create or replace function lizenz_vertraege_dongle_verknuepfen() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.kunde_id is null or new.dongle_id is not null then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.kunde_id is not distinct from new.kunde_id then
    return new;
  end if;
  new.dongle_id := lizenz_dongle_finden(new.organisation_id, new.kunde_id, new.lizenz_seriennummer);
  return new;
end;
$$;

drop trigger if exists lizenz_vertraege_dongle_verknuepfen_trigger on lizenz_vertraege;
create trigger lizenz_vertraege_dongle_verknuepfen_trigger
  before insert or update of kunde_id on lizenz_vertraege
  for each row execute function lizenz_vertraege_dongle_verknuepfen();

create or replace function kunden_dongles_vertraege_verknuepfen() returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.kunde_id is null then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.kunde_id is not distinct from new.kunde_id then
    return new;
  end if;
  update lizenz_vertraege v
     set dongle_id = new.id
   where v.organisation_id = new.organisation_id
     and v.kunde_id = new.kunde_id
     and v.dongle_id is null
     and lizenz_dongle_finden(v.organisation_id, v.kunde_id, v.lizenz_seriennummer) = new.id;
  return new;
end;
$$;

drop trigger if exists kunden_dongles_vertraege_verknuepfen_trigger on kunden_dongles;
create trigger kunden_dongles_vertraege_verknuepfen_trigger
  after insert or update of kunde_id on kunden_dongles
  for each row execute function kunden_dongles_vertraege_verknuepfen();

-- Einmaliger Nachlauf fuer bestehende Vertraege (nur Vertrag und Dongle beim
-- selben Kunden; abweichende Zuordnungen bleiben unangetastet).
update lizenz_vertraege v
   set dongle_id = lizenz_dongle_finden(v.organisation_id, v.kunde_id, v.lizenz_seriennummer)
 where v.dongle_id is null
   and v.kunde_id is not null
   and lizenz_dongle_finden(v.organisation_id, v.kunde_id, v.lizenz_seriennummer) is not null;

-- ============================================================
-- 88. Aufraeumen doppelter Dongle-Eintraege (einmalig am 2026-11-11, per
-- SQL ausgefuehrt, keine Migration): Derselbe Dongle existierte teils
-- zweimal - als kurze Dongle-Nummer aus dem exocad-Import (000003B7) und
-- als von Hand angelegte volle Lizenznummer (000003B7-0EDF-054F1690).
-- Der lange Eintrag blieb; Module, Vertrags- und Ticket-Verknuepfungen,
-- Gruppe, Lieferdatum (und Kunde, falls der lange keinen hatte) wurden vom
-- kurzen uebernommen, der kurze geloescht. Gesichert in
-- dongle_zusammenfuehrung_backup (kurzer Dongle als JSON, seine Module,
-- betroffene Ticket-/Vertrags-IDs). Paare mit verschiedenen Kunden blieben
-- unangetastet. Der Dongle-Import ordnet kurze Nummern seitdem auch langen
-- Eintraegen zu (DongleImport.tsx, vorhandeneDongles), damit keine neuen
-- Doppelgaenger entstehen.
-- ============================================================
create table if not exists dongle_zusammenfuehrung_backup (
  id bigserial primary key,
  erstellt_am timestamptz not null default now(),
  kurz jsonb not null,
  lang_id uuid not null,
  module jsonb not null default '[]',
  ticket_ids uuid[] not null default '{}',
  vertrag_ids uuid[] not null default '{}'
);
alter table dongle_zusammenfuehrung_backup enable row level security;

-- ============================================================
-- 89. Mitleser fuer Ticket-Mails (MeinProfil.tsx, Edge Function
-- benachrichtige-mitarbeiter): Bisher bekam nur der zugewiesene
-- Mitarbeiter Mails (Zuweisung durch andere, Statusaenderung durch andere,
-- neue Kundenantwort). Jetzt kann jeder Mitarbeiter in seinem Benutzermenue
--  - mitleser_id: einen Kollegen eintragen, der Kopien aller Mails zu den
--    ihm zugewiesenen Tickets bekommt, und/oder
--  - liest_alles_mit: sich selbst als Mitleser fuer ALLE Tickets der Firma
--    eintragen (auch nicht zugewiesene).
-- Mitleser bekommen keine Mail zu ihrer eigenen Aktion. Die Pruefung, dass
-- der Mitleser zur Firma des Tickets gehoert, macht die Edge Function.
-- ============================================================
alter table profiles
  add column if not exists mitleser_id uuid references profiles(id) on delete set null,
  add column if not exists liest_alles_mit boolean not null default false;

-- ============================================================
-- 90. "Liest alle Ticket-Mails mit" pro Firma statt pro Person: Ein Admin
-- legt unter Team (MitarbeiterListe.tsx) fest, wer zu allen Tickets der
-- Firma Mails bekommt (Zuweisung, Statusaenderung, neue Kundenantwort) -
-- unabhaengig davon, wer zustaendig ist. Das Kennzeichen liegt an der
-- Mitgliedschaft (gilt also nur fuer diese Firma). Ersetzt
-- profiles.liest_alles_mit aus Abschnitt 89 (Werte uebernommen, die alte Spalte
-- bleibt ungenutzt bestehen). profiles.mitleser_id (persoenlicher Mitleser, MeinProfil)
-- bleibt.
-- ============================================================
alter table firmen_mitgliedschaften
  add column if not exists liest_alles_mit boolean not null default false;

-- ============================================================
-- 91. Auto-Renewal-Report (AutoRenewalImport.tsx, lib/autoRenewalImport.ts):
-- Der "auto_renewal_report" aus dem exocad-Portal listet die Lizenzen, die
-- sich automatisch verlaengern (Seriennummer, Vertragsstart/-ende, Ende der
-- Freiphase, Auto-Renewal Date). Der Import speichert das Datum je Vertrag
-- (lizenz_vertraege.auto_renewal_datum); Vertraege, die nicht im Report
-- stehen, werden auf NULL gesetzt (der Report ist ein Gesamtstand). Aktive
-- Vertraege, die im Zeitraum des Reports enden, aber nicht darin stehen,
-- werden als "kein Auto-Renewal" markiert. Das Feld renewal_bezahlt bleibt
-- unberuehrt. Importprotokoll: art 'auto_renewal'.
-- ============================================================
alter table lizenz_vertraege add column if not exists auto_renewal_datum date;
alter table import_protokoll drop constraint import_protokoll_art_check;
alter table import_protokoll add constraint import_protokoll_art_check
  check (art in ('dongle', 'lizenz', 'auto_renewal'));

-- ============================================================
-- 92. Lizenzabrechnung: jaehrliche exocad-Renewals. Preisliste (EK/UVP je
-- Jahr, Linie, Lizenzmodell), Aufschlag je Linie, Rabatt je
-- Rechnungsempfaenger (Kunde oder Subreseller) und die Abrechnungs-
-- positionen. Alles nur fuer Admins lesbar. Die Preise selbst sind
-- vertraulich und stehen bewusst NUR in der Datenbank, nicht im Repo.
-- ============================================================
create table if not exists lizenz_preise (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id) on delete cascade,
  jahr integer not null,
  linie text not null check (linie in ('dentalcad', 'chairside', 'exoplan')),
  lizenzmodell text not null check (lizenzmodell in ('perpetual', 'flex')),
  art text not null check (art in ('paket', 'modul')),
  schluessel text not null,
  bezeichnung text not null,
  artikel_id text,
  ek_cent integer not null default 0,
  uvp_cent integer not null default 0,
  vk_cent integer,
  unique (organisation_id, jahr, linie, lizenzmodell, art, schluessel)
);

create table if not exists lizenz_preis_aufschlaege (
  organisation_id uuid not null references organisationen(id) on delete cascade,
  linie text not null check (linie in ('dentalcad', 'chairside', 'exoplan')),
  prozent numeric(6,2) not null default 0,
  primary key (organisation_id, linie)
);

create table if not exists lizenz_rabatte (
  organisation_id uuid not null references organisationen(id) on delete cascade,
  empfaenger_id uuid not null,
  prozent numeric(5,2) not null default 0,
  primary key (organisation_id, empfaenger_id)
);

create table if not exists lizenz_abrechnungen (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references organisationen(id) on delete cascade,
  vertrag_id uuid references lizenz_vertraege(id) on delete set null,
  faellig_am date not null,
  status text not null default 'offen' check (status in ('offen', 'geprueft', 'abgerechnet', 'entfaellt')),
  anpassungen jsonb not null default '{}'::jsonb,
  rabatt_prozent numeric(5,2),
  snapshot jsonb,
  abgerechnet_am timestamptz,
  erstellt_am timestamptz not null default now(),
  unique (vertrag_id, faellig_am)
);
create index if not exists lizenz_abrechnungen_org_idx on lizenz_abrechnungen (organisation_id, faellig_am);

do $$
declare t text;
begin
  foreach t in array array['lizenz_preise', 'lizenz_preis_aufschlaege', 'lizenz_rabatte', 'lizenz_abrechnungen'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_admin', t);
    execute format($p$create policy %I on %I for all to authenticated
      using (current_user_rolle() = 'super_admin' or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin') or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[]))
      with check (current_user_rolle() = 'super_admin' or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin') or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[]))$p$,
      t || '_admin', t);
  end loop;
end $$;

-- Verlaengert der Import einen Vertrag, waere das faellige Renewal sonst aus
-- der Liste verschwunden. SECURITY DEFINER, weil auch Techniker importieren,
-- die auf die Abrechnung selbst keinen Zugriff haben.
create or replace function lizenz_vertraege_renewal_sichern() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if old.vertrag_ende is null or new.vertrag_ende is null or new.vertrag_ende = old.vertrag_ende then
    return new;
  end if;
  if abs(new.vertrag_ende - old.vertrag_ende) <= 180 then
    -- reine Datumskorrektur: offene Position mitziehen
    update public.lizenz_abrechnungen a set faellig_am = new.vertrag_ende
     where a.vertrag_id = new.id and a.faellig_am = old.vertrag_ende and a.status <> 'abgerechnet'
       and not exists (select 1 from public.lizenz_abrechnungen b where b.vertrag_id = new.id and b.faellig_am = new.vertrag_ende);
  elsif new.vertrag_ende > old.vertrag_ende
        and new.status = 'Active'
        and new.lizenz_attribut is distinct from 'Test'
        and old.vertrag_ende between current_date - 120 and current_date + 90 then
    insert into public.lizenz_abrechnungen (organisation_id, vertrag_id, faellig_am)
    values (new.organisation_id, new.id, old.vertrag_ende)
    on conflict (vertrag_id, faellig_am) do nothing;
  end if;
  return new;
end;
$$;
revoke all on function lizenz_vertraege_renewal_sichern() from public, anon, authenticated;

drop trigger if exists lizenz_vertraege_renewal_sichern_trigger on lizenz_vertraege;
create trigger lizenz_vertraege_renewal_sichern_trigger
  after update of vertrag_ende on lizenz_vertraege
  for each row execute function lizenz_vertraege_renewal_sichern();

-- ============================================================
-- 93. Rechte der SECURITY-DEFINER-Funktionen verschaerft. Postgres gibt
-- neuen Funktionen standardmaessig EXECUTE fuer PUBLIC, sie sind damit ohne
-- Anmeldung per /rest/v1/rpc aufrufbar. Bei neuen Funktionen dieser Art also
-- immer "revoke execute ... from public, anon" und intern die Berechtigung
-- pruefen.
-- ============================================================
create or replace function get_team_mit_email(p_organisation_id uuid)
 returns table(id uuid, mitgliedschaft_id uuid, email text, name text, vorname text, nachname text, avatar_url text, telefonnummer text, rolle text, verfuegbarkeit text, deaktiviert boolean)
 language sql security definer set search_path to 'public', 'auth'
as $f$
  select p.id, m.id, u.email, p.name, p.vorname, p.nachname, p.avatar_url, p.telefonnummer, m.rolle::text, p.verfuegbarkeit::text, m.deaktiviert
  from firmen_mitgliedschaften m
  join profiles p on p.id = m.profil_id
  join auth.users u on u.id = p.id
  where m.organisation_id = p_organisation_id
    and (coalesce(current_user_rolle() = 'super_admin', false)
         or p_organisation_id = current_user_org()
         or ist_firmenmitglied(p_organisation_id))
  order by m.rolle, p.name;
$f$;

-- ohne interne Notizen, sonst liesse sich deren Inhalt per Suche erraten
create or replace function meine_ticket_ids_mit_nachricht(p_begriff text)
 returns setof uuid language sql stable security definer set search_path to 'public'
as $f$
  select distinct t.id from tickets t join ticket_nachrichten n on n.ticket_id = t.id
  where t.kunde_id = auth.uid() and n.quelle <> 'intern'
    and n.inhalt_tsv @@ websearch_to_tsquery('german', p_begriff);
$f$;

-- laeuft mit den Rechten des Aufrufers (RLS auf tickets greift)
alter function tickets_uebertragen(uuid, uuid) security invoker;

revoke execute on function get_team_mit_email(uuid), tickets_uebertragen(uuid, uuid),
  meine_ticket_ids_mit_nachricht(text), ticket_ids_mit_nachricht(uuid, text),
  get_kunde_email(uuid), kunden_zusammenfuehren(uuid, uuid) from public, anon;
grant execute on function get_team_mit_email(uuid), tickets_uebertragen(uuid, uuid),
  meine_ticket_ids_mit_nachricht(text), ticket_ids_mit_nachricht(uuid, text),
  get_kunde_email(uuid), kunden_zusammenfuehren(uuid, uuid) to authenticated, service_role;

revoke execute on function get_kunde_id_by_email(uuid, text), customizer_usage_report(integer) from public, anon, authenticated;
grant execute on function get_kunde_id_by_email(uuid, text), customizer_usage_report(integer) to service_role;

-- ============================================================
-- 94. PDF zur Lizenzabrechnung: rechtliche Angaben und Bankverbindung je Firma
-- (eigene Tabelle, nur Admins - organisationen ist auch fuer Kunden lesbar)
-- und Postanschrift fuer Subreseller.
-- ============================================================
create table if not exists firma_briefkopf (
  organisation_id uuid primary key references organisationen(id) on delete cascade,
  firmierung text,
  inhaber text,
  ust_id text,
  steuernummer text,
  register text,
  bank text,
  iban text,
  bic text,
  zahlungshinweis text,
  fusstext text
);
alter table firma_briefkopf enable row level security;
revoke all on firma_briefkopf from anon;
drop policy if exists firma_briefkopf_admin on firma_briefkopf;
create policy firma_briefkopf_admin on firma_briefkopf for all to authenticated
  using (current_user_rolle() = 'super_admin' or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin') or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[]))
  with check (current_user_rolle() = 'super_admin' or (organisation_id = current_user_org() and current_user_rolle() = 'org_admin') or hat_firmenzugriff(organisation_id, array['org_admin']::user_rolle[]));

alter table subreseller
  add column if not exists strasse text,
  add column if not exists hausnummer text,
  add column if not exists plz text,
  add column if not exists ort text,
  add column if not exists land text,
  add column if not exists ust_id text;

-- ============================================================
-- 95. Preislisten gelten ab einem frei waehlbaren Datum statt je
-- Kalenderjahr. jahr wird aus gueltig_ab abgeleitet (Trigger).
-- ============================================================
alter table lizenz_preise add column if not exists gueltig_ab date;
update lizenz_preise set gueltig_ab = make_date(jahr, 1, 1) where gueltig_ab is null;
alter table lizenz_preise alter column gueltig_ab set not null;
alter table lizenz_preise drop constraint if exists lizenz_preise_organisation_id_jahr_linie_lizenzmodell_art_s_key;
alter table lizenz_preise drop constraint if exists lizenz_preise_stand_eindeutig;
alter table lizenz_preise add constraint lizenz_preise_stand_eindeutig unique (organisation_id, gueltig_ab, linie, lizenzmodell, art, schluessel);
create or replace function lizenz_preise_stand() returns trigger language plpgsql set search_path = public as $f$
begin
  if new.gueltig_ab is null then new.gueltig_ab := make_date(new.jahr, 1, 1); end if;
  new.jahr := extract(year from new.gueltig_ab);
  return new;
end $f$;
drop trigger if exists lizenz_preise_stand on lizenz_preise;
create trigger lizenz_preise_stand before insert or update on lizenz_preise for each row execute function lizenz_preise_stand();
