"use client";

import { useState } from "react";
import Link from "next/link";
import { Banknote, Eye, EyeOff, Trophy } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUPS, TEAM_BY_ID, matchesForGroup } from "@/lib/data";
import { formatDate, formatMoney } from "@/lib/format";
import {
  calculateLeaderboard,
  calculatePrizeRows,
  scorePrediction,
} from "@/lib/scoring";
import { normalizeCode } from "@/lib/store";
import type { GroupCode } from "@/lib/types";

export function LeaderboardPage({ code }: { code: string }) {
  const normalizedCode = normalizeCode(code);
  const { state } = useAppState();
  const [group, setGroup] = useState<GroupCode>("A");
  const quiniela = state.quinielas[normalizedCode];

  if (!quiniela) {
    return (
      <AppShell>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">No existe esta quiniela</h1>
          <Link href="/" className="mt-6 inline-flex rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
            Volver
          </Link>
        </div>
      </AppShell>
    );
  }

  const leaderboard = calculateLeaderboard(
    quiniela.participants,
    quiniela.predictions,
    quiniela.results,
    quiniela.quiniela.rules,
  );
  const prizes = calculatePrizeRows(leaderboard, quiniela.quiniela.rules.buyIn);
  const paidCount = quiniela.participants.filter((participant) => participant.active && participant.paid).length;
  const groupMatches = matchesForGroup(group);
  const picksVisible = quiniela.quiniela.phaseLocks.groupLocked;

  return (
    <AppShell code={normalizedCode} title={quiniela.quiniela.name}>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#b1422f]">
              Tabla general
            </p>
            <h1 className="mt-2 text-3xl font-black">Puntos, pagos y transparencia</h1>
            <p className="mt-2 max-w-3xl text-[#657069]">
              Los puntos se recalculan con cada resultado final que carga el admin.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Summary label="Pozo" value={formatMoney(paidCount * quiniela.quiniela.rules.buyIn)} />
            <Summary label="Pagados" value={`${paidCount}/${quiniela.participants.length}`} />
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
          <section className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
            <div className="flex items-center gap-2 border-b border-black/10 p-4">
              <Trophy size={18} className="text-[#0b5d3d]" />
              <h2 className="text-xl font-black">Leaderboard</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-sm">
                <thead className="bg-[#f0ede4] text-left text-xs uppercase tracking-[0.14em] text-[#657069]">
                  <tr>
                    <th className="px-4 py-3">#</th>
                    <th className="px-4 py-3">Jugador</th>
                    <th className="px-4 py-3 text-right">Puntos</th>
                    <th className="px-4 py-3 text-right">Ganador</th>
                    <th className="px-4 py-3 text-right">Goles</th>
                    <th className="px-4 py-3 text-right">Partidos</th>
                    <th className="px-4 py-3">Pago</th>
                  </tr>
                </thead>
                <tbody>
                  {leaderboard.map((row, index) => (
                    <tr key={row.participant.id} className="border-t border-black/10">
                      <td className="px-4 py-3 font-black">{index + 1}</td>
                      <td className="px-4 py-3 font-bold">{row.participant.name}</td>
                      <td className="px-4 py-3 text-right text-lg font-black">{row.points}</td>
                      <td className="px-4 py-3 text-right">{row.outcomePoints}</td>
                      <td className="px-4 py-3 text-right">{row.exactGoalPoints}</td>
                      <td className="px-4 py-3 text-right">{row.scoredMatches}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-lg px-2 py-1 text-xs font-black ${row.participant.paid ? "bg-[#e9f3ee] text-[#0b5d3d]" : "bg-[#fff0e9] text-[#b1422f]"}`}>
                          {row.participant.paid ? "Pagado" : "Pendiente"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <aside className="grid h-fit gap-4">
            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <Banknote size={18} className="text-[#0b5d3d]" />
                <h2 className="text-xl font-black">Premios</h2>
              </div>
              <div className="mt-4 grid gap-3">
                {prizes.length ? (
                  prizes.map((row) => (
                    <div key={`${row.label}-${row.participantNames.join("-")}`} className="rounded-lg bg-[#f6f4ef] p-3">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-black">{row.label}</span>
                        <span className="font-black text-[#0b5d3d]">{formatMoney(row.amount)}</span>
                      </div>
                      <p className="mt-1 text-sm text-[#657069]">{row.participantNames.join(", ")}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#657069]">Marca participantes pagados para calcular premios.</p>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-black/10 bg-white p-5 shadow-sm">
              <h2 className="text-xl font-black">Reglas</h2>
              <div className="mt-3 grid gap-2 text-sm text-[#657069]">
                <p>+{quiniela.quiniela.rules.outcomePoints} por ganador o empate acertado.</p>
                <p>+{quiniela.quiniela.rules.exactGoalsPerTeam} por cada gol exacto de equipo.</p>
                <p>Eliminatorias cuentan marcador final tras tiempo extra y ganador por penales.</p>
              </div>
            </section>
          </aside>
        </div>

        <section className="mt-6 overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-black/10 p-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              {picksVisible ? <Eye size={18} className="text-[#0b5d3d]" /> : <EyeOff size={18} className="text-[#b1422f]" />}
              <h2 className="text-xl font-black">Predicciones de todos</h2>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {GROUPS.map((item) => (
                <button
                  key={item}
                  onClick={() => setGroup(item)}
                  className={`grid size-9 shrink-0 place-items-center rounded-lg border text-xs font-black ${
                    item === group ? "border-[#0b5d3d] bg-[#0b5d3d] text-white" : "border-black/10 bg-[#fbfaf5]"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {!picksVisible ? (
            <div className="p-5 text-sm font-semibold text-[#657069]">
              Las predicciones se revelan cuando el admin cierra la fase de grupos.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-[#f0ede4] text-left text-xs uppercase tracking-[0.14em] text-[#657069]">
                  <tr>
                    <th className="px-4 py-3">Partido</th>
                    {quiniela.participants
                      .filter((participant) => participant.active)
                      .map((participant) => (
                        <th key={participant.id} className="px-4 py-3 text-center">
                          {participant.name}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody>
                  {groupMatches.map((match) => (
                    <tr key={match.id} className="border-t border-black/10">
                      <td className="px-4 py-3 font-bold">
                        <span className="block">{formatDate(match.date)} · M{match.number}</span>
                        <span className="text-[#657069]">
                          {match.homeTeamId ? TEAM_BY_ID[match.homeTeamId].shortName : match.homeLabel} vs{" "}
                          {match.awayTeamId ? TEAM_BY_ID[match.awayTeamId].shortName : match.awayLabel}
                        </span>
                      </td>
                      {quiniela.participants
                        .filter((participant) => participant.active)
                        .map((participant) => {
                          const prediction = quiniela.predictions[participant.id]?.[match.id];
                          const score = scorePrediction(match, prediction, quiniela.results[match.id], quiniela.quiniela.rules);
                          return (
                            <td key={participant.id} className="px-4 py-3 text-center">
                              <span className="font-black">
                                {prediction?.homeGoals ?? "-"} - {prediction?.awayGoals ?? "-"}
                              </span>
                              {quiniela.results[match.id]?.isFinal ? (
                                <span className="ml-2 rounded bg-[#e9f3ee] px-1.5 py-0.5 text-xs font-black text-[#0b5d3d]">
                                  {score.total}
                                </span>
                              ) : null}
                            </td>
                          );
                        })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </section>
    </AppShell>
  );
}

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-black/10 bg-white px-4 py-3 text-right shadow-sm">
      <span className="block text-xs font-bold uppercase tracking-[0.16em] text-[#657069]">{label}</span>
      <span className="text-lg font-black">{value}</span>
    </div>
  );
}
