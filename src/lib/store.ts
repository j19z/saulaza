"use client";

import { GROUP_MATCHES, MATCHES, TEAM_BY_ID } from "./data";
import { DEFAULT_RULES, predictionComplete } from "./scoring";
import type {
  AppState,
  MatchResult,
  Participant,
  Prediction,
  Quiniela,
  QuinielaState,
} from "./types";

const STORAGE_KEY = "polla-saulaza-2026";

function nowIso() {
  return new Date().toISOString();
}

export function makeId(prefix: string) {
  if (prefix === "p") {
    return globalThis.crypto?.randomUUID?.() ?? fallbackUuid();
  }

  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${random}_${Date.now().toString(36)}`;
}

function fallbackUuid() {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (char) => {
    const value = Math.floor(Math.random() * 16);
    const variant = char === "x" ? value : (value & 0x3) | 0x8;
    return variant.toString(16);
  });
}

export function normalizeCode(code: string) {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10);
}

export function makeGroupCode(name: string) {
  const base = normalizeCode(name).slice(0, 5) || "POLLA";
  return `${base}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

function demoParticipant(id: string, name: string, paid = true): Participant {
  return {
    id,
    name,
    paid,
    active: true,
    joinedAt: nowIso(),
  };
}

function seededPrediction(matchNumber: number, homeGoals: number, awayGoals: number): Prediction {
  const match = GROUP_MATCHES.find((item) => item.number === matchNumber);
  if (!match) throw new Error(`Missing match ${matchNumber}`);
  return {
    matchId: match.id,
    homeGoals,
    awayGoals,
    homeTeamId: match.homeTeamId,
    awayTeamId: match.awayTeamId,
  };
}

function predictionSet(seed: number) {
  const values: Record<string, Prediction> = {};
  for (const match of GROUP_MATCHES) {
    const homeGoals = (match.number + seed) % 4;
    const awayGoals = (match.number + seed * 2) % 3;
    values[match.id] = {
      matchId: match.id,
      homeGoals,
      awayGoals,
      homeTeamId: match.homeTeamId,
      awayTeamId: match.awayTeamId,
    };
  }
  return values;
}

function demoResults(): Record<string, MatchResult> {
  const samples = [
    seededPrediction(1, 2, 0),
    seededPrediction(2, 1, 1),
    seededPrediction(3, 2, 1),
    seededPrediction(4, 1, 0),
    seededPrediction(7, 2, 2),
    seededPrediction(10, 3, 0),
  ];

  return Object.fromEntries(
    samples.map((prediction) => [
      prediction.matchId,
      {
        matchId: prediction.matchId,
        homeGoals: prediction.homeGoals,
        awayGoals: prediction.awayGoals,
        isFinal: true,
      },
    ]),
  );
}

export function makeQuiniela(name: string, code = makeGroupCode(name)): QuinielaState {
  const normalizedCode = normalizeCode(code);
  const quiniela: Quiniela = {
    code: normalizedCode,
    name,
    adminToken: makeId("admin"),
    createdAt: nowIso(),
    phaseLocks: {
      groupLocked: false,
      knockoutOpen: false,
      knockoutLocked: false,
    },
    rules: DEFAULT_RULES,
  };

  return {
    quiniela,
    participants: [],
    predictions: {},
    results: {},
  };
}

export function createDefaultState(): AppState {
  const juan = demoParticipant("00000000-0000-4000-8000-000000000001", "Juanjo", true);
  const maria = demoParticipant("00000000-0000-4000-8000-000000000002", "Maria", true);
  const sebas = demoParticipant("00000000-0000-4000-8000-000000000003", "Sebas", false);
  const demo = makeQuiniela("Polla Saulaza 2026", "SAULAZA");
  demo.quiniela.adminToken = "admin-demo";
  demo.participants = [juan, maria, sebas];
  demo.predictions = {
    [juan.id]: predictionSet(1),
    [maria.id]: predictionSet(2),
    [sebas.id]: predictionSet(3),
  };
  demo.results = demoResults();

  return {
    quinielas: {
      [demo.quiniela.code]: demo,
    },
    sessions: {},
  };
}

export function loadState(): AppState {
  if (typeof window === "undefined") return createDefaultState();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const state = createDefaultState();
      saveState(state);
      return state;
    }

    const parsed = JSON.parse(raw) as AppState;
    if (!parsed.quinielas || !parsed.sessions) throw new Error("Invalid state");
    return parsed;
  } catch {
    const state = createDefaultState();
    saveState(state);
    return state;
  }
}

export function saveState(state: AppState) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function upsertQuiniela(state: AppState, quiniela: QuinielaState) {
  return {
    ...state,
    quinielas: {
      ...state.quinielas,
      [quiniela.quiniela.code]: quiniela,
    },
  };
}

export function joinQuiniela(state: AppState, code: string, name: string) {
  const normalizedCode = normalizeCode(code);
  const quiniela = state.quinielas[normalizedCode];
  if (!quiniela) {
    return { state, error: "No encontramos una quiniela con ese codigo." };
  }

  const cleanName = name.trim().replace(/\s+/g, " ");
  if (cleanName.length < 2) {
    return { state, error: "Escribe tu nombre para entrar." };
  }

  const existing = quiniela.participants.find(
    (participant) => participant.name.toLowerCase() === cleanName.toLowerCase(),
  );
  const participant =
    existing ??
    ({
      id: makeId("p"),
      name: cleanName,
      active: true,
      paid: false,
      joinedAt: nowIso(),
    } satisfies Participant);

  const nextQuiniela: QuinielaState = {
    ...quiniela,
    participants: existing ? quiniela.participants : [...quiniela.participants, participant],
    predictions: {
      ...quiniela.predictions,
      [participant.id]: quiniela.predictions[participant.id] ?? {},
    },
  };

  const nextState = upsertQuiniela(
    {
      ...state,
      sessions: {
        ...state.sessions,
        [normalizedCode]: participant.id,
      },
    },
    nextQuiniela,
  );

  return { state: nextState, participant };
}

export function currentParticipant(state: AppState, code: string) {
  const normalizedCode = normalizeCode(code);
  const quiniela = state.quinielas[normalizedCode];
  if (!quiniela) return undefined;
  const participantId = state.sessions[normalizedCode];
  return quiniela.participants.find((participant) => participant.id === participantId);
}

export function setPrediction(
  state: AppState,
  code: string,
  participantId: string,
  matchId: string,
  prediction: Prediction,
) {
  const normalizedCode = normalizeCode(code);
  const quiniela = state.quinielas[normalizedCode];
  if (!quiniela) return state;

  const match = MATCHES.find((item) => item.id === matchId);
  const normalizedPrediction = {
    ...prediction,
    matchId,
    homeTeamId: prediction.homeTeamId ?? match?.homeTeamId,
    awayTeamId: prediction.awayTeamId ?? match?.awayTeamId,
  };

  return upsertQuiniela(state, {
    ...quiniela,
    predictions: {
      ...quiniela.predictions,
      [participantId]: {
        ...quiniela.predictions[participantId],
        [matchId]: normalizedPrediction,
      },
    },
  });
}

export function setResult(state: AppState, adminToken: string, matchId: string, result: MatchResult) {
  const entry = Object.values(state.quinielas).find(
    (candidate) => candidate.quiniela.adminToken === adminToken,
  );
  if (!entry) return state;

  const match = MATCHES.find((item) => item.id === matchId);
  const nextResult = {
    ...result,
    matchId,
    winnerTeamId:
      result.winnerTeamId ||
      (match?.homeTeamId && match?.awayTeamId && predictionComplete(result)
        ? result.homeGoals! > result.awayGoals!
          ? match.homeTeamId
          : result.awayGoals! > result.homeGoals!
            ? match.awayTeamId
            : undefined
        : undefined),
  };

  return upsertQuiniela(state, {
    ...entry,
    results: {
      ...entry.results,
      [matchId]: nextResult,
    },
  });
}

export function updateParticipant(
  state: AppState,
  adminToken: string,
  participantId: string,
  changes: Partial<Pick<Participant, "active" | "paid">>,
) {
  const entry = Object.values(state.quinielas).find(
    (candidate) => candidate.quiniela.adminToken === adminToken,
  );
  if (!entry) return state;

  return upsertQuiniela(state, {
    ...entry,
    participants: entry.participants.map((participant) =>
      participant.id === participantId ? { ...participant, ...changes } : participant,
    ),
  });
}

export function updateQuiniela(
  state: AppState,
  adminToken: string,
  changes: Partial<Pick<Quiniela, "phaseLocks" | "rules" | "name">>,
) {
  const entry = Object.values(state.quinielas).find(
    (candidate) => candidate.quiniela.adminToken === adminToken,
  );
  if (!entry) return state;

  return upsertQuiniela(state, {
    ...entry,
    quiniela: {
      ...entry.quiniela,
      ...changes,
    },
  });
}

export function teamName(teamId?: string) {
  return teamId ? TEAM_BY_ID[teamId]?.name ?? teamId : "";
}
