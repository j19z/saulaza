"use client";

import Link from "next/link";
import { FormEvent, useMemo, useState } from "react";
import { ArrowRight, CalendarClock, KeyRound, Lock, Trophy, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUP_MATCHES, KNOCKOUT_MATCHES, VENUES } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { joinQuiniela, normalizeCode } from "@/lib/store";

export function QuinielaDashboard({ code }: { code: string }) {
  const normalizedCode = normalizeCode(code);
  const { state, updateState } = useAppState();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const quiniela = state.quinielas[normalizedCode];
  const participantId = state.sessions[normalizedCode];
  const participant = quiniela?.participants.find((item) => item.id === participantId);
  const venue = useMemo(() => VENUES.find((item) => item.id === "new-york-new-jersey") ?? VENUES[0], []);

  function submitJoin() {
    setError("");
    const joined = joinQuiniela(state, normalizedCode, name);
    if (joined.error) {
      setError(joined.error);
      return;
    }
    updateState(joined.state);
  }

  function onJoin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitJoin();
  }

  if (!quiniela) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">Codigo no encontrado</h1>
          <p className="mt-3 text-[#657069]">Revisa el codigo o crea una quiniela nueva.</p>
          <Link href="/" className="mt-6 inline-flex rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
            Volver
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell code={normalizedCode} title={quiniela.quiniela.name}>
      <section
        className="border-b border-black/10 bg-[#172019] text-white"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(23,32,25,.92), rgba(23,32,25,.62)), url(${venue.imageUrl})`,
          backgroundPosition: "center",
          backgroundSize: "cover",
        }}
      >
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-[#f0c15d]">
              Grupo privado
            </p>
            <h1 className="mt-3 text-4xl font-black">{quiniela.quiniela.name}</h1>
            <p className="mt-4 max-w-2xl text-lg leading-8 text-white/80">
              {participant
                ? `Estas jugando como ${participant.name}. Puedes llenar grupos, ver tu bracket y revisar la tabla.`
                : "Entra con tu nombre para guardar tus marcadores en este navegador."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <StatusPill icon={<Lock size={16} />} label={quiniela.quiniela.phaseLocks.groupLocked ? "Grupos cerrados" : "Grupos abiertos"} />
              <StatusPill icon={<Trophy size={16} />} label={quiniela.quiniela.phaseLocks.knockoutOpen ? "Eliminatorias abiertas" : "Eliminatorias cerradas"} />
              <StatusPill icon={<Users size={16} />} label={`${quiniela.participants.filter((item) => item.active).length} jugadores`} />
            </div>
          </div>

          {!participant ? (
            <form onSubmit={onJoin} className="rounded-lg border border-white/20 bg-white p-5 text-[#1d2521]">
              <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-[#0b5d3d]">
                <KeyRound size={16} />
                Entrar
              </div>
              <label className="mt-4 grid gap-1 text-sm font-semibold">
                Tu nombre
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="h-12 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 outline-none focus:border-[#0b5d3d]"
                  placeholder="Ej. Maria"
                />
              </label>
              {error ? <p className="mt-2 text-sm font-bold text-[#b1422f]">{error}</p> : null}
              <button
                type="button"
                onClick={submitJoin}
                className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0b5d3d] font-black text-white"
              >
                Guardar nombre
                <ArrowRight size={18} />
              </button>
            </form>
          ) : (
            <div className="rounded-lg border border-white/20 bg-white p-5 text-[#1d2521]">
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#b1422f]">Tu entrada</p>
              <h2 className="mt-2 text-2xl font-black">{participant.name}</h2>
              <p className="mt-2 text-sm text-[#657069]">
                Pago: <span className="font-black">{participant.paid ? "Marcado como pagado" : "Pendiente"}</span>
              </p>
              <Link
                href={`/q/${normalizedCode}/grupos`}
                className="mt-4 flex h-12 items-center justify-center gap-2 rounded-lg bg-[#0b5d3d] font-black text-white"
              >
                Llenar grupos
                <ArrowRight size={18} />
              </Link>
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
        <ActionCard
          href={`/q/${normalizedCode}/grupos`}
          icon={<CalendarClock size={22} />}
          title="Fase de grupos"
          body={`${GROUP_MATCHES.length} partidos desde ${formatDate("2026-06-11")} hasta ${formatDate("2026-06-27")}.`}
          action="Abrir formulario"
        />
        <ActionCard
          href={`/q/${normalizedCode}/eliminatorias`}
          icon={<Trophy size={22} />}
          title="Eliminatorias"
          body={`${KNOCKOUT_MATCHES.length} partidos: 32avos, octavos, cuartos, semifinales y final.`}
          action="Ver bracket"
        />
        <ActionCard
          href={`/q/${normalizedCode}/tabla`}
          icon={<Users size={22} />}
          title="Tabla y premios"
          body={`Buy-in de ${quiniela.quiniela.rules.buyIn} USD, premios 70/20/10 y desempates automaticos.`}
          action="Ver tabla"
        />
      </section>
    </AppShell>
  );
}

function StatusPill({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-2 rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-sm font-bold backdrop-blur">
      {icon}
      {label}
    </span>
  );
}

function ActionCard({
  href,
  icon,
  title,
  body,
  action,
}: {
  href: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  action: string;
}) {
  return (
    <Link href={href} className="rounded-lg border border-black/10 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <span className="grid size-11 place-items-center rounded-lg bg-[#e9f3ee] text-[#0b5d3d]">{icon}</span>
      <h2 className="mt-4 text-xl font-black">{title}</h2>
      <p className="mt-2 min-h-16 text-sm leading-6 text-[#657069]">{body}</p>
      <span className="mt-4 flex items-center gap-2 font-black text-[#0b5d3d]">
        {action}
        <ArrowRight size={17} />
      </span>
    </Link>
  );
}
