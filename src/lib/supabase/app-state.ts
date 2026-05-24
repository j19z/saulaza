import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type {
  AppState,
  MatchResult,
  Participant,
  Prediction,
  Quiniela,
  QuinielaState,
} from "@/lib/types";

type DbQuiniela = {
  id: string;
  code: string;
  name: string;
  admin_token: string;
  group_locked: boolean;
  knockout_open: boolean;
  knockout_locked: boolean;
  buy_in: string | number;
  outcome_points: number;
  exact_goals_per_team: number;
  created_at: string;
};

type DbParticipant = {
  id: string;
  quiniela_id: string;
  name: string;
  active: boolean;
  paid: boolean;
  joined_at: string;
};

type DbPrediction = {
  participant_id: string;
  match_id: string;
  home_team_id: string | null;
  away_team_id: string | null;
  home_goals: number | null;
  away_goals: number | null;
  winner_team_id: string | null;
};

type DbResult = {
  match_id: string;
  home_goals: number | null;
  away_goals: number | null;
  winner_team_id: string | null;
  is_final: boolean;
};

export function createBrowserlessSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: {
      persistSession: false,
    },
  });
}

export async function loadRemoteAppState(supabase: SupabaseClient): Promise<AppState> {
  const [quinielasRes, participantsRes, predictionsRes, resultsRes] = await Promise.all([
    supabase.from("quinielas").select("*").order("created_at", { ascending: true }),
    supabase.from("participants").select("*").order("joined_at", { ascending: true }),
    supabase.from("predictions").select("*"),
    supabase.from("match_results").select("*"),
  ]);

  if (quinielasRes.error) throw quinielasRes.error;
  if (participantsRes.error) throw participantsRes.error;
  if (predictionsRes.error) throw predictionsRes.error;
  if (resultsRes.error) throw resultsRes.error;

  const quinielas: Record<string, QuinielaState> = {};
  const participantsByQuiniela = groupBy(
    (participantsRes.data ?? []) as DbParticipant[],
    (row) => row.quiniela_id,
  );
  const predictionsByQuiniela = new Map<string, Record<string, Record<string, Prediction>>>();
  const resultsByQuiniela = new Map<string, Record<string, MatchResult>>();

  const quinielaIdToCode = new Map(
    ((quinielasRes.data ?? []) as DbQuiniela[]).map((row) => [row.id, row.code]),
  );

  for (const row of (predictionsRes.data ?? []) as (DbPrediction & { quiniela_id: string })[]) {
    const code = quinielaIdToCode.get(row.quiniela_id);
    if (!code) continue;
    const byParticipant = predictionsByQuiniela.get(code) ?? {};
    byParticipant[row.participant_id] = byParticipant[row.participant_id] ?? {};
    byParticipant[row.participant_id][row.match_id] = {
      matchId: row.match_id,
      homeTeamId: row.home_team_id ?? undefined,
      awayTeamId: row.away_team_id ?? undefined,
      homeGoals: row.home_goals ?? undefined,
      awayGoals: row.away_goals ?? undefined,
      winnerTeamId: row.winner_team_id ?? undefined,
    };
    predictionsByQuiniela.set(code, byParticipant);
  }

  for (const row of (resultsRes.data ?? []) as (DbResult & { quiniela_id: string })[]) {
    const code = quinielaIdToCode.get(row.quiniela_id);
    if (!code) continue;
    const byMatch = resultsByQuiniela.get(code) ?? {};
    byMatch[row.match_id] = {
      matchId: row.match_id,
      homeGoals: row.home_goals ?? undefined,
      awayGoals: row.away_goals ?? undefined,
      winnerTeamId: row.winner_team_id ?? undefined,
      isFinal: row.is_final,
    };
    resultsByQuiniela.set(code, byMatch);
  }

  for (const row of (quinielasRes.data ?? []) as DbQuiniela[]) {
    const quiniela: Quiniela = {
      code: row.code,
      name: row.name,
      adminToken: row.admin_token,
      createdAt: row.created_at,
      phaseLocks: {
        groupLocked: row.group_locked,
        knockoutOpen: row.knockout_open,
        knockoutLocked: row.knockout_locked,
      },
      rules: {
        buyIn: Number(row.buy_in),
        outcomePoints: row.outcome_points,
        exactGoalsPerTeam: row.exact_goals_per_team,
      },
    };

    const participants: Participant[] = (participantsByQuiniela.get(row.id) ?? []).map(
      (participant) => ({
        id: participant.id,
        name: participant.name,
        active: participant.active,
        paid: participant.paid,
        joinedAt: participant.joined_at,
      }),
    );

    quinielas[row.code] = {
      quiniela,
      participants,
      predictions: predictionsByQuiniela.get(row.code) ?? {},
      results: resultsByQuiniela.get(row.code) ?? {},
    };
  }

  return {
    quinielas,
    sessions: {},
  };
}

export async function persistRemoteAppState(supabase: SupabaseClient, state: AppState) {
  for (const entry of Object.values(state.quinielas)) {
    const quinielaRow = await upsertQuiniela(supabase, entry);
    await Promise.all([
      upsertScoreRules(supabase, quinielaRow.id, entry),
      upsertParticipants(supabase, quinielaRow.id, entry),
      upsertResults(supabase, quinielaRow.id, entry),
    ]);
    await upsertPredictions(supabase, quinielaRow.id, entry);
  }
}

async function upsertQuiniela(supabase: SupabaseClient, entry: QuinielaState) {
  const { quiniela } = entry;
  const { data, error } = await supabase
    .from("quinielas")
    .upsert(
      {
        code: quiniela.code,
        name: quiniela.name,
        admin_token: quiniela.adminToken,
        group_locked: quiniela.phaseLocks.groupLocked,
        knockout_open: quiniela.phaseLocks.knockoutOpen,
        knockout_locked: quiniela.phaseLocks.knockoutLocked,
        buy_in: quiniela.rules.buyIn,
        outcome_points: quiniela.rules.outcomePoints,
        exact_goals_per_team: quiniela.rules.exactGoalsPerTeam,
        created_at: quiniela.createdAt,
      },
      { onConflict: "code" },
    )
    .select("id")
    .single();

  if (error) throw error;
  return data as { id: string };
}

async function upsertScoreRules(
  supabase: SupabaseClient,
  quinielaId: string,
  entry: QuinielaState,
) {
  const { error } = await supabase.from("score_rules").upsert(
    {
      quiniela_id: quinielaId,
      outcome_points: entry.quiniela.rules.outcomePoints,
      exact_goals_per_team: entry.quiniela.rules.exactGoalsPerTeam,
      buy_in: entry.quiniela.rules.buyIn,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "quiniela_id" },
  );
  if (error) throw error;
}

async function upsertParticipants(
  supabase: SupabaseClient,
  quinielaId: string,
  entry: QuinielaState,
) {
  if (entry.participants.length === 0) return;

  const { error } = await supabase.from("participants").upsert(
    entry.participants.map((participant) => ({
      id: participant.id,
      quiniela_id: quinielaId,
      name: participant.name,
      active: participant.active,
      paid: participant.paid,
      joined_at: participant.joinedAt,
    })),
    { onConflict: "id" },
  );
  if (error) throw error;

  const { error: paymentError } = await supabase.from("payments").upsert(
    entry.participants.map((participant) => ({
      participant_id: participant.id,
      paid: participant.paid,
      amount: entry.quiniela.rules.buyIn,
      updated_at: new Date().toISOString(),
    })),
    { onConflict: "participant_id" },
  );
  if (paymentError) throw paymentError;
}

async function upsertPredictions(
  supabase: SupabaseClient,
  quinielaId: string,
  entry: QuinielaState,
) {
  const rows = entry.participants.flatMap((participant) =>
    Object.values(entry.predictions[participant.id] ?? {}).map((prediction) => ({
      quiniela_id: quinielaId,
      participant_id: participant.id,
      match_id: prediction.matchId,
      home_team_id: prediction.homeTeamId ?? null,
      away_team_id: prediction.awayTeamId ?? null,
      home_goals: prediction.homeGoals ?? null,
      away_goals: prediction.awayGoals ?? null,
      winner_team_id: prediction.winnerTeamId ?? null,
      updated_at: new Date().toISOString(),
    })),
  );

  if (rows.length === 0) return;

  const { error } = await supabase
    .from("predictions")
    .upsert(rows, { onConflict: "participant_id,match_id" });
  if (error) throw error;
}

async function upsertResults(
  supabase: SupabaseClient,
  quinielaId: string,
  entry: QuinielaState,
) {
  const rows = Object.values(entry.results).map((result) => ({
    quiniela_id: quinielaId,
    match_id: result.matchId,
    home_goals: result.homeGoals ?? null,
    away_goals: result.awayGoals ?? null,
    winner_team_id: result.winnerTeamId ?? null,
    is_final: result.isFinal ?? false,
    updated_at: new Date().toISOString(),
  }));

  if (rows.length === 0) return;

  const { error } = await supabase
    .from("match_results")
    .upsert(rows, { onConflict: "quiniela_id,match_id" });
  if (error) throw error;
}

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = getKey(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return groups;
}
