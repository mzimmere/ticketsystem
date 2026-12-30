import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";
import { useSprache } from "../lib/SpracheContext";
import { texte } from "../lib/uebersetzungen";

type Rolle = "super_admin" | "org_admin" | "techniker" | "kunde";

interface StartseiteProps {
  name: string | null;
  rolle: Rolle;
  organisationId: string | null;
  orgName: string | null;
  logoUrl: string | null;
  akzentfarbe: string | null;
  onAktion: (aktion: string) => void;
}

interface SchnellzahlProps {
  wert: number | null;
  label: string;
  farbe?: string;
  icon?: string;
  iconBg?: string;
  onClick?: () => void;
}

function Schnellzahl({ wert, label, farbe, icon, iconBg, onClick }: SchnellzahlProps) {
  const inhalt = (
    <div className="flex items-center gap-3">
      {icon && (
        <span
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg"
          style={{ background: iconBg ?? "var(--bg-muted)" }}
        >
          {icon}
        </span>
      )}
      <div className="text-left">
        <p className={`text-2xl font-bold leading-tight ${farbe ?? "text-[var(--text-strong)]"}`}>
          {wert === null ? "—" : wert}
        </p>
        <p className="text-xs text-[var(--text-faint)]">{label}</p>
      </div>
    </div>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className="rounded-xl px-2 py-1.5 transition-all hover:bg-[var(--bg-muted)] hover:scale-[1.02] active:scale-[0.98]"
        title={`Zu: ${label}`}
      >
        {inhalt}
      </button>
    );
  }

  return <div className="px-2 py-1.5">{inhalt}</div>;
}

interface AktionsButtonProps {
  icon: string;
  label: string;
  sub?: string;
  onClick: () => void;
  hervorgehoben?: boolean;
  iconBg?: string;
}

function AktionsButton({ icon, label, sub, onClick, hervorgehoben, iconBg }: AktionsButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`group flex w-full items-center gap-3 rounded-xl border p-4 text-left transition-all hover:scale-[1.01] hover:shadow-md active:scale-[0.99] ${
        hervorgehoben
          ? "border-[var(--akzent)] bg-akzent/10 hover:bg-akzent/15"
          : "border-[var(--border)] bg-[var(--bg-surface)] hover:bg-[var(--bg-muted)]"
      }`}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl transition-transform group-hover:scale-110"
        style={{ background: hervorgehoben ? "var(--akzent)" : (iconBg ?? "var(--bg-muted)") }}
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className={`text-sm font-medium ${hervorgehoben ? "text-akzent" : "text-[var(--text-strong)]"}`}>
          {label}
        </p>
        {sub && <p className="mt-0.5 truncate text-xs text-[var(--text-faint)]">{sub}</p>}
      </div>
      <span className="ml-auto text-[var(--text-faint)] transition-transform group-hover:translate-x-0.5">›</span>
    </button>
  );
}

function SchnellNutzerAnlegen() {
  const { sprache } = useSprache();
  const txt = texte(sprache).startseite;
  const [firmen, setFirmen] = useState<{ id: string; name: string }[]>([]);
  const [firmaId, setFirmaId] = useState("");
  const [vorname, setVorname] = useState("");
  const [nachname, setNachname] = useState("");
  const [email, setEmail] = useState("");
  const [rolle, setRolleState] = useState<"kunde" | "techniker" | "org_admin">("kunde");
  const [laedt, setLaedt] = useState(false);
  const [hinweis, setHinweis] = useState<{ typ: "ok" | "fehler"; text: string } | null>(null);

  useEffect(() => {
    supabase.from("organisationen").select("id, name").order("name")
      .then(({ data }) => {
        setFirmen(data ?? []);
        if (data?.length === 1) setFirmaId(data[0].id);
      });
  }, []);

  async function anlegen() {
    if (!firmaId || !email.trim() || !vorname.trim()) {
      setHinweis({ typ: "fehler", text: txt.fehlerPflichtfelder });
      return;
    }
    setLaedt(true);
    setHinweis(null);
    try {
      const fn = rolle === "kunde" ? "invite-kunde" : "invite-mitarbeiter";
      const { data: sessionData } = await supabase.auth.getSession();
      const res = await fetch(
        `${(supabase as unknown as { supabaseUrl: string }).supabaseUrl}/functions/v1/${fn}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${sessionData.session?.access_token}`,
          },
          body: JSON.stringify({
            email: email.trim(),
            vorname: vorname.trim(),
            nachname: nachname.trim() || undefined,
            organisationId: firmaId,
            rolle,
          }),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? txt.fehlerUnbekannt);
      const rolleLabel = rolle === "kunde" ? txt.rolleKunde : rolle === "techniker" ? txt.rolleTechniker : txt.rolleAdmin;
      setHinweis({ typ: "ok", text: `${vorname} ${txt.erfolgAngelegtVor} ${rolleLabel}${txt.erfolgAngelegtNach}` });
      setVorname(""); setNachname(""); setEmail(""); setRolleState("kunde");
    } catch (err) {
      setHinweis({ typ: "fehler", text: String(err) });
    }
    setLaedt(false);
  }

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4 space-y-3">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--text-faint)]">
        {txt.schnellNutzerAnlegen}
      </p>

      <select value={firmaId} onChange={(e) => setFirmaId(e.target.value)}
        className="w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-muted)] px-3 py-2 text-sm text-[var(--text-strong)]">
        <option value="">{txt.firmaWaehlen}</option>
        {firmen.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>

      <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
        <input type="text" value={vorname} onChange={(e) => setVorname(e.target.value)}
          placeholder={txt.vornamePflicht}
          className="rounded-lg border border-[var(--border-input)] bg-[var(--bg-muted)] px-3 py-2 text-sm" />
        <input type="text" value={nachname} onChange={(e) => setNachname(e.target.value)}
          placeholder={txt.nachname}
          className="rounded-lg border border-[var(--border-input)] bg-[var(--bg-muted)] px-3 py-2 text-sm" />
      </div>

      <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
        placeholder={txt.emailPflicht}
        className="w-full rounded-lg border border-[var(--border-input)] bg-[var(--bg-muted)] px-3 py-2 text-sm" />

      <div className="flex gap-2">
        {(["kunde", "techniker", "org_admin"] as const).map((r) => (
          <button key={r} onClick={() => setRolleState(r)}
            className={`flex-1 rounded-lg border py-1.5 text-xs font-medium transition-colors ${
              rolle === r
                ? "border-[var(--akzent)] bg-akzent/10 text-akzent"
                : "border-[var(--border)] text-[var(--text-soft)] hover:bg-[var(--bg-muted)]"
            }`}>
            {r === "kunde" ? txt.rolleKunde : r === "techniker" ? txt.rolleTechniker : txt.rolleAdmin}
          </button>
        ))}
      </div>

      {hinweis && (
        <p className={`text-xs ${hinweis.typ === "ok" ? "text-green-600" : "text-red-600"}`}>
          {hinweis.typ === "ok" ? "✓ " : "✗ "}{hinweis.text}
        </p>
      )}

      <button onClick={anlegen} disabled={laedt}
        className="w-full rounded-lg bg-akzent py-2 text-sm font-medium text-white disabled:opacity-50">
        {laedt ? txt.wirdAngelegt : txt.nutzerAnlegen}
      </button>
    </div>
  );
}

function tagesgruss(name: string | null, gruesse: { morgen: string; tag: string; abend: string }): string {
  const stunde = new Date().getHours();
  const vorname = name?.split(" ")[0] ?? "";
  const basis = stunde < 12 ? gruesse.morgen : stunde < 17 ? gruesse.tag : gruesse.abend;
  return `${basis}${vorname ? `, ${vorname}` : ""}`;
}

export default function Startseite({
  name, rolle, organisationId, orgName, logoUrl, akzentfarbe, onAktion,
}: StartseiteProps) {
  const { sprache } = useSprache();
  const t = texte(sprache).startseite;
  const [stats, setStats] = useState<{
    meineOffenen: number | null;
    alleOffenen: number | null;
    wartenAufMich: number | null;
    meineTickets: number | null;
    slaVerletzt: number | null;
  }>({ meineOffenen: null, alleOffenen: null, wartenAufMich: null, meineTickets: null, slaVerletzt: null });

  useEffect(() => {
    if (!organisationId) return;
    ladeStats();
  }, [organisationId]);

  async function ladeStats() {
    const { data: authData } = await supabase.auth.getUser();
    const userId = authData.user?.id;

    if (rolle === "kunde" && userId) {
      const [meineRes, wartenRes] = await Promise.all([
        supabase.from("tickets").select("id", { count: "exact", head: true })
          .eq("kunde_id", userId),
        supabase.from("tickets").select("id", { count: "exact", head: true })
          .eq("kunde_id", userId).eq("status", "wartet_auf_kunde"),
      ]);
      setStats({
        meineOffenen: null,
        alleOffenen: null,
        wartenAufMich: wartenRes.count ?? 0,
        meineTickets: meineRes.count ?? 0,
        slaVerletzt: null,
      });
      return;
    }

    const jetzt = new Date().toISOString();
    const [alleRes, meineRes, wartenRes, slaRes] = await Promise.all([
      supabase.from("tickets").select("id", { count: "exact", head: true })
        .eq("organisation_id", organisationId!)
        .in("status", ["offen", "in_bearbeitung", "wartet_auf_kunde"]),
      userId
        ? supabase.from("tickets").select("id", { count: "exact", head: true })
            .eq("organisation_id", organisationId!)
            .eq("zugewiesen_an", userId)
            .in("status", ["offen", "in_bearbeitung"])
        : Promise.resolve({ count: 0 }),
      supabase.from("tickets").select("id", { count: "exact", head: true })
        .eq("organisation_id", organisationId!)
        .eq("status", "wartet_auf_kunde"),
      rolle === "org_admin" || rolle === "super_admin"
        ? supabase.from("tickets").select("id", { count: "exact", head: true })
            .eq("organisation_id", organisationId!)
            .not("status", "in", '("geloest","geschlossen")')
            .or(`loesung_faellig_am.lt.${jetzt},and(reaktion_faellig_am.lt.${jetzt},erste_antwort_am.is.null)`)
        : Promise.resolve({ count: 0 }),
    ]);

    setStats({
      alleOffenen: alleRes.count ?? 0,
      meineOffenen: (meineRes as { count: number | null }).count ?? 0,
      wartenAufMich: wartenRes.count ?? 0,
      meineTickets: null,
      slaVerletzt: (slaRes as { count: number | null }).count ?? 0,
    });
  }

  const istAdmin = rolle === "super_admin" || rolle === "org_admin";
  const istIntern = rolle !== "kunde";

  return (
    <div
      className="space-y-6"
      style={{ "--akzent": akzentfarbe || "#0e6e8c" } as React.CSSProperties}
    >
      {/* Kopfbereich */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-4">
          {logoUrl && (
            <img
              src={logoUrl}
              alt={orgName ?? ""}
              className="h-14 w-14 shrink-0 rounded-xl bg-[var(--bg-muted)] object-contain p-1"
            />
          )}
          <div>
            <p className="text-xs font-medium text-[var(--text-faint)]">
              {orgName ?? "IT-Ticketsystem"}
            </p>
            <h1 className="text-xl font-bold text-[var(--text-strong)]">
              {tagesgruss(name, { morgen: t.gutenMorgen, tag: t.gutenTag, abend: t.gutenAbend })} 👋
            </h1>
            <p className="mt-0.5 text-sm text-[var(--text-soft)]">
              {istIntern ? t.allesAufEinenBlick : t.hilfeFrage}
            </p>
          </div>
        </div>

        {/* Live-Zahlen */}
        {organisationId && rolle !== "super_admin" && (
          <div className={`mt-5 grid border-t border-[var(--border)] pt-4 ${istIntern ? (istAdmin ? "grid-cols-4" : "grid-cols-3") : "grid-cols-2"} gap-4`}>
            {istIntern ? (
              <>
                <Schnellzahl
                  wert={stats.alleOffenen}
                  label={t.offeneTickets}
                  icon="🎫"
                  iconBg="rgba(249,115,22,0.12)"
                  farbe={(stats.alleOffenen ?? 0) > 0 ? "text-orange-500" : "text-green-600"}
                  onClick={() => onAktion("tickets")}
                />
                <Schnellzahl
                  wert={stats.meineOffenen}
                  label={t.mirZugewiesen}
                  icon="👤"
                  iconBg="rgba(59,130,246,0.12)"
                  farbe={(stats.meineOffenen ?? 0) > 0 ? "text-blue-500" : "text-[var(--text-strong)]"}
                  onClick={() => onAktion("tickets-meine")}
                />
                <Schnellzahl
                  wert={stats.wartenAufMich}
                  label={t.wartetAufAntwort}
                  icon="⏳"
                  iconBg="rgba(234,179,8,0.12)"
                  farbe={(stats.wartenAufMich ?? 0) > 0 ? "text-yellow-500" : "text-[var(--text-strong)]"}
                  onClick={() => onAktion("tickets-wartend")}
                />
                {istAdmin && (
                  <Schnellzahl
                    wert={stats.slaVerletzt}
                    label={t.slaVerletzt}
                    icon="⚠️"
                    iconBg="rgba(220,38,38,0.12)"
                    farbe={(stats.slaVerletzt ?? 0) > 0 ? "text-red-600" : "text-[var(--text-strong)]"}
                    onClick={() => onAktion("tickets-sla-verletzt")}
                  />
                )}
              </>
            ) : (
              <>
                <Schnellzahl wert={stats.meineTickets} label={t.warenAnfragen} icon="📋" iconBg="rgba(99,102,241,0.12)" />
                <Schnellzahl
                  wert={stats.wartenAufMich}
                  label={t.wartetAufMich}
                  icon="⏳"
                  iconBg="rgba(234,179,8,0.12)"
                  farbe={(stats.wartenAufMich ?? 0) > 0 ? "text-yellow-500" : "text-[var(--text-strong)]"}
                />
              </>
            )}
          </div>
        )}
      </div>

      {/* Schnellzugriff */}
      <div className="space-y-2">
        <p className="px-1 text-xs font-medium uppercase tracking-wide text-[var(--text-faint)]">
          {t.schnellzugriff}
        </p>

        {istIntern && organisationId && (
          <>
            <AktionsButton
              icon="➕"
              iconBg="rgba(245,158,11,0.15)"
              label={t.neuesTicketIntern}
              sub={t.neuesTicketInternSub}
              onClick={() => onAktion("neues-ticket-intern")}
              hervorgehoben
            />
            <AktionsButton
              icon="🎫"
              label={t.alleTickets}
              sub={t.alleTicketsSub}
              onClick={() => onAktion("tickets")}
            />
          </>
        )}

        {!istIntern && (
          <>
            <AktionsButton
              icon="➕"
              label={t.neueAnfrageStellen}
              sub={t.neueAnfrageSub}
              onClick={() => onAktion("neues-ticket")}
              hervorgehoben
            />
            <AktionsButton
              icon="📋"
              iconBg="rgba(99,102,241,0.15)"
              label={t.meineAnfragen}
              sub={t.meineAnfragenSub}
              onClick={() => onAktion("tickets")}
            />
          </>
        )}

        {istAdmin && (
          <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
            <AktionsButton
              icon="📊"
              iconBg="rgba(59,130,246,0.15)"
              label={t.dashboard}
              sub={rolle === "super_admin" && !organisationId ? t.dashboardSubAlleFirmen : t.dashboardSubKpi}
              onClick={() => onAktion("dashboard")}
            />
            {organisationId && (
              <AktionsButton
                icon="💶"
                iconBg="rgba(34,197,94,0.15)"
                label={t.abrechnung}
                sub={t.abrechnungSub}
                onClick={() => onAktion("abrechnung")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="🔑"
                iconBg="rgba(14,165,233,0.15)"
                label={t.lizenzAbrechnung}
                sub={t.lizenzAbrechnungSub}
                onClick={() => onAktion("lizenzabrechnung")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="👤"
                iconBg="rgba(99,102,241,0.15)"
                label={t.team}
                sub={t.teamSub}
                onClick={() => onAktion("verwaltung-team")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="🤝"
                iconBg="rgba(236,72,153,0.15)"
                label={t.kunden}
                sub={t.kundenSub}
                onClick={() => onAktion("verwaltung-kunden")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="🏢"
                iconBg="rgba(148,163,184,0.2)"
                label={t.firmenprofil}
                sub={t.firmenprofilSub}
                onClick={() => onAktion("verwaltung-firma")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="🔧"
                iconBg="rgba(249,115,22,0.15)"
                label={t.werkzeuge}
                sub={t.werkzeugeSub}
                onClick={() => onAktion("verwaltung-werkzeuge")}
              />
            )}
            {organisationId && (
              <AktionsButton
                icon="🔌"
                iconBg="rgba(168,85,247,0.15)"
                label={t.integrationen}
                sub={t.integrationenSub}
                onClick={() => onAktion("verwaltung-integrationen")}
              />
            )}
          </div>
        )}

        {istIntern && !istAdmin && (
          <AktionsButton
            icon="🏢"
            iconBg="rgba(148,163,184,0.2)"
            label={t.ueberUns}
            sub={t.ueberUnsSub}
            onClick={() => onAktion("firmeninfo")}
          />
        )}
      </div>

      {/* Hinweis-Box wenn Tickets warten */}
      {istIntern && (stats.wartenAufMich ?? 0) > 0 && rolle !== "super_admin" && (
        <button
          onClick={() => onAktion("tickets")}
          className="w-full rounded-xl border border-yellow-300 bg-yellow-50 p-4 text-left dark:border-yellow-700 dark:bg-yellow-900/20"
        >
          <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
            ⏳ {stats.wartenAufMich} {stats.wartenAufMich === 1 ? t.ticketWartetEinzahl : t.ticketsWartenMehrzahl} {t.aufAntwortVomKunden}
          </p>
          <p className="mt-0.5 text-xs text-yellow-700 dark:text-yellow-300">{t.zurTicketuebersicht}</p>
        </button>
      )}

      {rolle === "super_admin" && !organisationId && <SchnellNutzerAnlegen />}
    </div>
  );
}
