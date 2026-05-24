"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Check, ClipboardList, Lock, Shield, Unlock, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUPS, MATCHES, TEAM_BY_ID, TEAMS, VENUE_BY_ID } from "@/lib/data";
import { formatDate, formatMoney, stageLabel } from "@/lib/format";
import { setResult, updateParticipant, updateQuiniela } from "@/lib/store";
import type { GroupCode, MatchResult, Stage } from "@/lib/types";

type Filter = "all" | GroupCode | Stage;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Todos" },
  ...GROUPS.map((group) => ({ id: group, label: `Grupo ${group}` })),
  { id: "round32", label: "32avos" },
  { id: "round16", label: "Octavos" },
  { id: "quarter", label: "Cuartos" },
  { id: "semi", label: "Semis" },
  { id: "bronze", label: "3er lugar" },
  { id: "final", label: "Final" },
];

export function AdminPage({ token }: { token: string }) {
  const { state, updateState } = useAppState();
  const [filter, setFilter] = useState<Filter>("A");
  const quiniela = useMemo(
    () => Object.values(state.quinielas).find((item) => item.quiniela.adminToken === token),
    [state.quinielas, token],
  );

  if (!quiniela) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">Admin no encontrado</h1>
          <p className="mt-3 text-[#657069]">Revisa el link privado de admin.</p>
          <Link href="/" className="mt-6 inline-flex rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
            Volver
          </Link>
        </div>
      </AppShell>
    );
  }

  const code = quiniela.quiniela.code;
  const visibleMatches = MATCHES.filter((match) => {
    if (filter === "all") return true;
    if (GROUPS.includes(filter as GroupCode)) return match.group === filter;
    return match.stage === filter;
  });
  const paidCount = quiniela.participants.filter((participant) => participant.active && participant.paid).length;

  function patchResult(matchId: string, patch: Partial<MatchResult>) {
    if (!quiniela) return;
    const current = quiniela.results[matchId] ?? { matchId };
    updateState((currentState) =>
      setResult(currentState, token, matchId, {
        ...current,
        ...patch,
      }),
    );
  }

  return (
    <AppShell code={code} title={`${quiniela.quiniela.name} · Admin`}>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#b1422f]">
              Panel privado
            </p>
            <h1 className="mt-2 text-3xl font-black">Administrar quiniela</h1>
            <p className="mt-2 max-w-3xl text-[#657069]">
              Comparte solo el codigo publico. Este link controla pagos, resultados y cierres de fase.
            </p>
          </div>
          <Link
            href={`/q/${code}`}
            className="inline-flex h-11 items-center justify-center rounded-lg bg-[#0b5d3d] px-4 font-black text-white"
          >
            Abrir grupo publico
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[360px_1fr]">
          <aside className="grid h-fit gap-4">
            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Shield size={18} className="text-[#0b5d3d]" />
                <h2 className="text-xl font-black">Fases</h2>
              </div>
              <div className="mt-4 grid gap-3">
                <ToggleRow
                  label="Cerrar grupos"
                  active={quiniela.quiniela.phaseLocks.groupLocked}
                  onClick={() =>
                    updateState((currentState) =>
                      updateQuiniela(currentState, token, {
                        phaseLocks: {
                          ...quiniela.quiniela.phaseLocks,
                          groupLocked: !quiniela.quiniela.phaseLocks.groupLocked,
                        },
                      }),
                    )
                  }
                />
                <ToggleRow
                  label="Abrir eliminatorias"
                  active={quiniela.quiniela.phaseLocks.knockoutOpen}
                  onClick={() =>
                    updateState((currentState) =>
                      updateQuiniela(currentState, token, {
                        phaseLocks: {
                          ...quiniela.quiniela.phaseLocks,
                          knockoutOpen: !quiniela.quiniela.phaseLocks.knockoutOpen,
                        },
                      }),
                    )
                  }
                />
                <ToggleRow
                  label="Cerrar eliminatorias"
                  active={quiniela.quiniela.phaseLocks.knockoutLocked}
                  onClick={() =>
                    updateState((currentState) =>
                      updateQuiniela(currentState, token, {
                        phaseLocks: {
                          ...quiniela.quiniela.phaseLocks,
                          knockoutLocked: !quiniela.quiniela.phaseLocks.knockoutLocked,
                        },
                      }),
                    )
                  }
                />
              </div>
            </section>

            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black">Pozo</h2>
              <label className="mt-4 grid gap-1 text-sm font-semibold">
                Buy-in USD
                <input
                  type="number"
                  min={0}
                  value={quiniela.quiniela.rules.buyIn}
                  onChange={(event) =>
                    updateState((currentState) =>
                      updateQuiniela(currentState, token, {
                        rules: {
                          ...quiniela.quiniela.rules,
                          buyIn: Number(event.target.value || 0),
                        },
                      }),
                    )
                  }
                  className="h-11 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 font-black outline-none focus:border-[#0b5d3d]"
                />
              </label>
              <div className="mt-3 rounded-lg bg-[#f6f4ef] p-3 text-sm">
                <span className="font-black">{formatMoney(paidCount * quiniela.quiniela.rules.buyIn)}</span>{" "}
                con {paidCount} pagados.
              </div>
            </section>

            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-[#0b5d3d]" />
                <h2 className="text-xl font-black">Participantes</h2>
              </div>
              <div className="mt-4 grid gap-2">
                {quiniela.participants.map((participant) => (
                  <div key={participant.id} className="rounded-lg border border-black/10 p-3">
                    <div className="font-black">{participant.name}</div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <button
                        onClick={() =>
                          updateState((currentState) =>
                            updateParticipant(currentState, token, participant.id, {
                              paid: !participant.paid,
                            }),
                          )
                        }
                        className={`rounded-lg px-3 py-2 text-sm font-black ${
                          participant.paid ? "bg-[#e9f3ee] text-[#0b5d3d]" : "bg-[#f6f4ef] text-[#657069]"
                        }`}
                      >
                        {participant.paid ? "Pagado" : "Pendiente"}
                      </button>
                      <button
                        onClick={() =>
                          updateState((currentState) =>
                            updateParticipant(currentState, token, participant.id, {
                              active: !participant.active,
                            }),
                          )
                        }
                        className={`rounded-lg px-3 py-2 text-sm font-black ${
                          participant.active ? "bg-[#e9f3ee] text-[#0b5d3d]" : "bg-[#fff0e9] text-[#b1422f]"
                        }`}
                      >
                        {participant.active ? "Activo" : "Sacado"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </aside>

          <section className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
            <div className="border-b border-black/10 p-4">
              <div className="flex items-center gap-2">
                <ClipboardList size={18} className="text-[#0b5d3d]" />
                <h2 className="text-xl font-black">Resultados oficiales</h2>
              </div>
              <div className="mt-4 flex gap-2 overflow-x-auto pb-1">
                {FILTERS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setFilter(item.id)}
                    className={`shrink-0 rounded-lg border px-3 py-2 text-sm font-bold ${
                      filter === item.id ? "border-[#0b5d3d] bg-[#0b5d3d] text-white" : "border-black/10 bg-[#fbfaf5]"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-3 p-4">
              {visibleMatches.map((match) => {
                const result = quiniela.results[match.id] ?? { matchId: match.id };
                const venue = VENUE_BY_ID[match.venueId];
                return (
                  <article key={match.id} className="rounded-lg border border-black/10 p-4">
                    <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
                      <div>
                        <div className="text-xs font-bold uppercase tracking-[0.14em] text-[#657069]">
                          {formatDate(match.date)} · M{match.number} · {stageLabel(match.stage)} · {venue.name}
                        </div>
                        <h3 className="mt-1 text-lg font-black">
                          {match.homeTeamId ? TEAM_BY_ID[match.homeTeamId].name : match.homeLabel} vs{" "}
                          {match.awayTeamId ? TEAM_BY_ID[match.awayTeamId].name : match.awayLabel}
                        </h3>
                      </div>
                      <button
                        onClick={() => patchResult(match.id, { isFinal: !result.isFinal })}
                        className={`flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-black ${
                          result.isFinal ? "bg-[#e9f3ee] text-[#0b5d3d]" : "bg-[#f6f4ef] text-[#657069]"
                        }`}
                      >
                        <Check size={16} />
                        {result.isFinal ? "Final" : "Pendiente"}
                      </button>
                    </div>

                    <div className="mt-4 grid gap-2 sm:grid-cols-[110px_110px_1fr]">
                      <ResultInput
                        label="Local"
                        value={result.homeGoals}
                        onChange={(value) => patchResult(match.id, { homeGoals: value })}
                      />
                      <ResultInput
                        label="Visitante"
                        value={result.awayGoals}
                        onChange={(value) => patchResult(match.id, { awayGoals: value })}
                      />
                      {match.stage !== "group" ? (
                        <label className="grid gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">
                          Ganador / avanza
                          <select
                            value={result.winnerTeamId ?? ""}
                            onChange={(event) => patchResult(match.id, { winnerTeamId: event.target.value || undefined })}
                            className="h-10 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 text-sm font-black normal-case tracking-normal outline-none focus:border-[#0b5d3d]"
                          >
                            <option value="">Elegir si aplica</option>
                            {TEAMS.map((team) => (
                              <option key={team.id} value={team.id}>
                                {team.name}
                              </option>
                            ))}
                          </select>
                        </label>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      </section>
    </AppShell>
  );
}

function ToggleRow({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-between gap-3 rounded-lg border px-3 py-3 text-left font-black ${
        active ? "border-[#0b5d3d] bg-[#e9f3ee] text-[#0b5d3d]" : "border-black/10 bg-[#fbfaf5] text-[#657069]"
      }`}
    >
      {label}
      {active ? <Lock size={16} /> : <Unlock size={16} />}
    </button>
  );
}

function ResultInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value?: number;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <label className="grid gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">
      {label}
      <input
        type="number"
        min={0}
        max={30}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
        className="h-10 rounded-lg border border-black/15 bg-[#fbfaf5] text-center text-base font-black outline-none focus:border-[#0b5d3d]"
      />
    </label>
  );
}
