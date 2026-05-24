"use client";

import Link from "next/link";
import { ArrowRight, Lock, Save, Users } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { GROUPS, TEAM_BY_ID, VENUE_BY_ID, matchesForGroup } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { calculateGroupStandings } from "@/lib/scoring";
import { currentParticipant, normalizeCode, setPrediction } from "@/lib/store";
import type { GroupCode, Match, Prediction } from "@/lib/types";
import { useState } from "react";

export function GroupPredictions({ code }: { code: string }) {
  const normalizedCode = normalizeCode(code);
  const { state, updateState } = useAppState();
  const [group, setGroup] = useState<GroupCode>("A");
  const quiniela = state.quinielas[normalizedCode];
  const participant = currentParticipant(state, normalizedCode);
  const predictions = participant ? quiniela?.predictions[participant.id] ?? {} : {};
  const groupMatches = matchesForGroup(group);
  const standings = calculateGroupStandings(group, predictions);

  if (!quiniela) {
    return <Missing code={normalizedCode} />;
  }

  if (!participant) {
    return (
      <AppShell code={normalizedCode} title={quiniela.quiniela.name}>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">Primero entra con tu nombre</h1>
          <p className="mt-3 text-[#657069]">Necesitamos guardar tus marcadores a un participante.</p>
          <Link href={`/q/${normalizedCode}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
            Ir al grupo
            <ArrowRight size={18} />
          </Link>
        </div>
      </AppShell>
    );
  }

  const locked = quiniela.quiniela.phaseLocks.groupLocked;

  function save(match: Match, patch: Partial<Prediction>) {
    if (!participant || locked) return;
    const current = predictions[match.id] ?? {
      matchId: match.id,
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
    };
    updateState((currentState) =>
      setPrediction(currentState, normalizedCode, participant.id, match.id, {
        ...current,
        ...patch,
      }),
    );
  }

  return (
    <AppShell code={normalizedCode} title={quiniela.quiniela.name}>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-[#b1422f]">
              Fase 1
            </p>
            <h1 className="mt-2 text-3xl font-black">Marcadores de grupos</h1>
            <p className="mt-2 max-w-3xl text-[#657069]">
              Completa los goles de cada partido. El sistema calcula tu tabla por grupo con tus propios resultados.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold">
            {locked ? <Lock size={16} /> : <Save size={16} />}
            {locked ? "Fase cerrada" : "Guardado automatico"}
          </div>
        </div>

        <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
          {GROUPS.map((item) => (
            <button
              key={item}
              onClick={() => setGroup(item)}
              className={`grid size-11 shrink-0 place-items-center rounded-lg border text-sm font-black transition ${
                group === item
                  ? "border-[#0b5d3d] bg-[#0b5d3d] text-white"
                  : "border-black/10 bg-white text-[#26342f] hover:bg-[#e9f3ee]"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_390px]">
          <div className="grid gap-3">
            {groupMatches.map((match) => (
              <MatchPredictionCard
                key={match.id}
                match={match}
                prediction={predictions[match.id]}
                locked={locked}
                onChange={(patch) => save(match, patch)}
              />
            ))}
          </div>

          <aside className="h-fit rounded-lg border border-black/10 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-[#0b5d3d]" />
              <h2 className="text-xl font-black">Tabla proyectada · Grupo {group}</h2>
            </div>
            <div className="mt-4 overflow-hidden rounded-lg border border-black/10">
              <table className="w-full text-sm">
                <thead className="bg-[#f0ede4] text-left text-xs uppercase tracking-[0.14em] text-[#657069]">
                  <tr>
                    <th className="px-3 py-2">Equipo</th>
                    <th className="px-2 py-2 text-center">Pts</th>
                    <th className="px-2 py-2 text-center">DG</th>
                    <th className="px-2 py-2 text-center">GF</th>
                  </tr>
                </thead>
                <tbody>
                  {standings.map((row, index) => {
                    const team = TEAM_BY_ID[row.teamId];
                    return (
                      <tr key={row.teamId} className="border-t border-black/10">
                        <td className="px-3 py-3 font-bold">
                          <span className="mr-2 text-lg">{team.flag}</span>
                          {index + 1}. {team.name}
                        </td>
                        <td className="px-2 py-3 text-center font-black">{row.points}</td>
                        <td className="px-2 py-3 text-center">{row.goalDifference}</td>
                        <td className="px-2 py-3 text-center">{row.goalsFor}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-xs leading-5 text-[#657069]">
              Desempates: puntos, diferencia, goles a favor, mini-tabla entre empatados y orden alfabetico.
            </p>
          </aside>
        </div>
      </section>
    </AppShell>
  );
}

function MatchPredictionCard({
  match,
  prediction,
  locked,
  onChange,
}: {
  match: Match;
  prediction?: Prediction;
  locked: boolean;
  onChange: (patch: Partial<Prediction>) => void;
}) {
  const home = match.homeTeamId ? TEAM_BY_ID[match.homeTeamId] : undefined;
  const away = match.awayTeamId ? TEAM_BY_ID[match.awayTeamId] : undefined;
  const venue = VENUE_BY_ID[match.venueId];

  return (
    <article className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
      <div className="grid gap-4 p-4 sm:grid-cols-[120px_1fr] sm:items-center">
        <div
          className="h-24 rounded-lg bg-[#d7d1c4]"
          style={{
            backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,.45)), url(${venue.imageUrl})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        />
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#657069]">
            <span>Partido {match.number}</span>
            <span>{formatDate(match.date)}</span>
            <span>{venue.name}</span>
          </div>
          <div className="mt-3 grid grid-cols-[1fr_70px_1fr] items-center gap-3">
            <TeamLabel teamId={match.homeTeamId} label={match.homeLabel} />
            <div className="grid grid-cols-2 gap-2">
              <ScoreInput
                value={prediction?.homeGoals}
                disabled={locked}
                onChange={(value) => onChange({ homeGoals: value })}
              />
              <ScoreInput
                value={prediction?.awayGoals}
                disabled={locked}
                onChange={(value) => onChange({ awayGoals: value })}
              />
            </div>
            <TeamLabel teamId={match.awayTeamId} label={match.awayLabel} align="right" />
          </div>
          {home && away ? (
            <p className="mt-3 text-xs text-[#657069]">
              {home.shortName} vs {away.shortName}
            </p>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ScoreInput({
  value,
  disabled,
  onChange,
}: {
  value?: number;
  disabled: boolean;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <input
      type="number"
      min={0}
      max={30}
      disabled={disabled}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
      className="h-11 w-full rounded-lg border border-black/15 bg-[#fbfaf5] text-center text-lg font-black outline-none focus:border-[#0b5d3d] disabled:bg-[#efede7] disabled:text-[#9b958b]"
      aria-label="Goles"
    />
  );
}

function TeamLabel({ teamId, label, align = "left" }: { teamId?: string; label: string; align?: "left" | "right" }) {
  const team = teamId ? TEAM_BY_ID[teamId] : undefined;
  return (
    <div className={align === "right" ? "text-right" : "text-left"}>
      <div className="text-base font-black leading-tight">
        {team ? <span className="mr-2 text-xl">{team.flag}</span> : null}
        {team?.name ?? label}
      </div>
    </div>
  );
}

function Missing({ code }: { code: string }) {
  return (
    <AppShell code={code}>
      <div className="mx-auto max-w-2xl px-4 py-16">
        <h1 className="text-3xl font-black">No existe esta quiniela</h1>
        <Link href="/" className="mt-6 inline-flex rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
          Volver
        </Link>
      </div>
    </AppShell>
  );
}
