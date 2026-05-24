"use client";

import Link from "next/link";
import { ArrowRight, Brackets, Lock, Trophy } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useAppState } from "@/hooks/use-app-state";
import { KNOCKOUT_MATCHES, TEAM_BY_ID, TEAMS, VENUE_BY_ID } from "@/lib/data";
import { formatDate, stageLabel } from "@/lib/format";
import { currentParticipant, normalizeCode, setPrediction } from "@/lib/store";
import type { Match, Prediction, Stage } from "@/lib/types";

const KNOCKOUT_STAGES: Stage[] = ["round32", "round16", "quarter", "semi", "bronze", "final"];

export function KnockoutPredictions({ code }: { code: string }) {
  const normalizedCode = normalizeCode(code);
  const { state, updateState } = useAppState();
  const quiniela = state.quinielas[normalizedCode];
  const participant = currentParticipant(state, normalizedCode);
  const predictions = participant && quiniela ? quiniela.predictions[participant.id] ?? {} : {};

  if (!quiniela) {
    return (
      <AppShell code={normalizedCode}>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">No existe esta quiniela</h1>
        </div>
      </AppShell>
    );
  }

  if (!participant) {
    return (
      <AppShell code={normalizedCode} title={quiniela.quiniela.name}>
        <div className="mx-auto max-w-2xl px-4 py-16">
          <h1 className="text-3xl font-black">Primero entra con tu nombre</h1>
          <Link href={`/q/${normalizedCode}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b5d3d] px-4 py-3 font-black text-white">
            Ir al grupo
            <ArrowRight size={18} />
          </Link>
        </div>
      </AppShell>
    );
  }

  const open = quiniela.quiniela.phaseLocks.knockoutOpen;
  const locked = quiniela.quiniela.phaseLocks.knockoutLocked;
  const editable = open && !locked;

  function save(match: Match, patch: Partial<Prediction>) {
    if (!editable || !participant) return;
    const resolved = resolveMatchTeams(match, predictions);
    const current = predictions[match.id] ?? {
      matchId: match.id,
      homeTeamId: resolved.homeTeamId,
      awayTeamId: resolved.awayTeamId,
    };
    updateState((currentState) =>
      setPrediction(currentState, normalizedCode, participant.id, match.id, {
        ...current,
        homeTeamId: resolved.homeTeamId,
        awayTeamId: resolved.awayTeamId,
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
              Fase 2
            </p>
            <h1 className="mt-2 text-3xl font-black">Bracket de eliminatorias</h1>
            <p className="mt-2 max-w-3xl text-[#657069]">
              Despues de grupos, selecciona los equipos de 32avos, llena goles despues de tiempo extra y marca quien avanza si hay penales.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-bold">
            {editable ? <Brackets size={16} /> : <Lock size={16} />}
            {editable ? "Bracket abierto" : locked ? "Bracket cerrado" : "Esperando apertura admin"}
          </div>
        </div>

        {!open ? (
          <div className="mt-6 rounded-lg border border-[#e3b44a] bg-[#fff7dd] p-4 text-sm font-semibold text-[#6f5411]">
            El admin abre esta fase cuando termine la fase de grupos. Puedes revisar la estructura, pero no editar todavia.
          </div>
        ) : null}

        <div className="mt-6 grid gap-6">
          {KNOCKOUT_STAGES.map((stage) => {
            const matches = KNOCKOUT_MATCHES.filter((match) => match.stage === stage);
            return (
              <section key={stage}>
                <div className="mb-3 flex items-center gap-2">
                  <Trophy size={18} className="text-[#0b5d3d]" />
                  <h2 className="text-xl font-black">{stageLabel(stage)}</h2>
                </div>
                <div className="grid gap-3 lg:grid-cols-2">
                  {matches.map((match) => (
                    <KnockoutCard
                      key={match.id}
                      match={match}
                      prediction={predictions[match.id]}
                      predictions={predictions}
                      editable={editable}
                      onChange={(patch) => save(match, patch)}
                    />
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </section>
    </AppShell>
  );
}

function KnockoutCard({
  match,
  prediction,
  predictions,
  editable,
  onChange,
}: {
  match: Match;
  prediction?: Prediction;
  predictions: Record<string, Prediction>;
  editable: boolean;
  onChange: (patch: Partial<Prediction>) => void;
}) {
  const venue = VENUE_BY_ID[match.venueId];
  const resolved = resolveMatchTeams(match, predictions);
  const homeTeamId = prediction?.homeTeamId ?? resolved.homeTeamId;
  const awayTeamId = prediction?.awayTeamId ?? resolved.awayTeamId;
  const canScore = editable && Boolean(homeTeamId && awayTeamId);
  const winnerOptions = [homeTeamId, awayTeamId].filter(Boolean) as string[];

  return (
    <article className="overflow-hidden rounded-lg border border-black/10 bg-white shadow-sm">
      <div className="flex items-start gap-3 p-4">
        <div
          className="hidden h-24 w-24 shrink-0 rounded-lg bg-[#d7d1c4] sm:block"
          style={{
            backgroundImage: `linear-gradient(180deg, transparent, rgba(0,0,0,.45)), url(${venue.imageUrl})`,
            backgroundPosition: "center",
            backgroundSize: "cover",
          }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#657069]">
            <span>Partido {match.number}</span>
            <span>{formatDate(match.date)}</span>
            <span>{venue.name}</span>
          </div>

          <div className="mt-3 grid gap-3">
            <KnockoutSide
              label={match.homeLabel}
              teamId={homeTeamId}
              editable={editable && match.stage === "round32"}
              onTeamChange={(teamId) =>
                onChange({
                  homeTeamId: teamId,
                  winnerTeamId: prediction?.winnerTeamId === prediction?.homeTeamId ? teamId : prediction?.winnerTeamId,
                })
              }
            />
            <KnockoutSide
              label={match.awayLabel}
              teamId={awayTeamId}
              editable={editable && match.stage === "round32"}
              onTeamChange={(teamId) =>
                onChange({
                  awayTeamId: teamId,
                  winnerTeamId: prediction?.winnerTeamId === prediction?.awayTeamId ? teamId : prediction?.winnerTeamId,
                })
              }
            />
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-[100px_100px_1fr]">
            <ScoreInput
              label="Local"
              value={prediction?.homeGoals}
              disabled={!canScore}
              onChange={(value) => onChange({ homeGoals: value })}
            />
            <ScoreInput
              label="Visitante"
              value={prediction?.awayGoals}
              disabled={!canScore}
              onChange={(value) => onChange({ awayGoals: value })}
            />
            <label className="grid gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">
              Avanza
              <select
                disabled={!canScore}
                value={prediction?.winnerTeamId ?? ""}
                onChange={(event) => onChange({ winnerTeamId: event.target.value || undefined })}
                className="h-10 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 text-sm font-black normal-case tracking-normal outline-none focus:border-[#0b5d3d] disabled:bg-[#efede7]"
              >
                <option value="">Elegir</option>
                {winnerOptions.map((teamId) => (
                  <option key={teamId} value={teamId}>
                    {TEAM_BY_ID[teamId].name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    </article>
  );
}

function KnockoutSide({
  label,
  teamId,
  editable,
  onTeamChange,
}: {
  label: string;
  teamId?: string;
  editable: boolean;
  onTeamChange: (teamId: string | undefined) => void;
}) {
  const team = teamId ? TEAM_BY_ID[teamId] : undefined;

  if (editable) {
    return (
      <label className="grid gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">
        {label}
        <select
          value={teamId ?? ""}
          onChange={(event) => onTeamChange(event.target.value || undefined)}
          className="h-10 rounded-lg border border-black/15 bg-[#fbfaf5] px-3 text-sm font-black normal-case tracking-normal outline-none focus:border-[#0b5d3d]"
        >
          <option value="">Elegir equipo</option>
          {TEAMS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div className="rounded-lg bg-[#f6f4ef] px-3 py-2">
      <span className="block text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">{label}</span>
      <span className="mt-1 block text-sm font-black">
        {team ? `${team.flag} ${team.name}` : "Pendiente"}
      </span>
    </div>
  );
}

function ScoreInput({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value?: number;
  disabled: boolean;
  onChange: (value: number | undefined) => void;
}) {
  return (
    <label className="grid gap-1 text-xs font-bold uppercase tracking-[0.12em] text-[#657069]">
      {label}
      <input
        type="number"
        min={0}
        max={30}
        disabled={disabled}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value === "" ? undefined : Number(event.target.value))}
        className="h-10 rounded-lg border border-black/15 bg-[#fbfaf5] text-center text-base font-black outline-none focus:border-[#0b5d3d] disabled:bg-[#efede7]"
      />
    </label>
  );
}

function resolveMatchTeams(match: Match, predictions: Record<string, Prediction>) {
  return {
    homeTeamId: resolveLabel(match.homeLabel, predictions),
    awayTeamId: resolveLabel(match.awayLabel, predictions),
  };
}

function resolveLabel(label: string, predictions: Record<string, Prediction>) {
  const winner = label.match(/^Ganador (\d+)$/);
  if (winner) {
    return predictions[`m${winner[1]}`]?.winnerTeamId;
  }

  const loser = label.match(/^Perdedor (\d+)$/);
  if (loser) {
    const prediction = predictions[`m${loser[1]}`];
    if (!prediction?.winnerTeamId) return undefined;
    return [prediction.homeTeamId, prediction.awayTeamId].find(
      (teamId) => teamId && teamId !== prediction.winnerTeamId,
    );
  }

  return undefined;
}
