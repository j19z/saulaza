import { GROUP_MATCHES, MATCH_BY_ID, MATCHES, TEAM_BY_ID, TEAMS, VENUES } from "./data";
import type {
  GroupCode,
  LeaderboardRow,
  Match,
  MatchResult,
  Participant,
  Prediction,
  PrizeRow,
  ScoreRules,
  StandingRow,
} from "./types";

export const DEFAULT_RULES: ScoreRules = {
  outcomePoints: 6,
  exactGoalsPerTeam: 3,
  buyIn: 25,
};

function hasScore(value: number | undefined): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 0;
}

export function predictionComplete(
  prediction?: Prediction,
): prediction is Prediction & { homeGoals: number; awayGoals: number } {
  return Boolean(
    prediction &&
      hasScore(prediction.homeGoals) &&
      hasScore(prediction.awayGoals),
  );
}

export function resultComplete(
  result?: MatchResult,
): result is MatchResult & { homeGoals: number; awayGoals: number; isFinal: true } {
  return Boolean(result?.isFinal && hasScore(result.homeGoals) && hasScore(result.awayGoals));
}

function outcome(homeGoals: number, awayGoals: number) {
  if (homeGoals > awayGoals) return "home";
  if (awayGoals > homeGoals) return "away";
  return "draw";
}

function resultWinner(match: Match, result: MatchResult) {
  if (result.winnerTeamId) return result.winnerTeamId;
  if (!hasScore(result.homeGoals) || !hasScore(result.awayGoals)) return undefined;
  const actualOutcome = outcome(result.homeGoals, result.awayGoals);
  if (actualOutcome === "home") return match.homeTeamId;
  if (actualOutcome === "away") return match.awayTeamId;
  return undefined;
}

function predictionWinner(match: Match, prediction: Prediction) {
  if (prediction.winnerTeamId) return prediction.winnerTeamId;
  if (!hasScore(prediction.homeGoals) || !hasScore(prediction.awayGoals)) return undefined;
  const predictedOutcome = outcome(prediction.homeGoals, prediction.awayGoals);
  if (predictedOutcome === "home") return prediction.homeTeamId ?? match.homeTeamId;
  if (predictedOutcome === "away") return prediction.awayTeamId ?? match.awayTeamId;
  return undefined;
}

export function scorePrediction(
  match: Match,
  prediction: Prediction | undefined,
  result: MatchResult | undefined,
  rules: ScoreRules = DEFAULT_RULES,
) {
  if (!predictionComplete(prediction) || !resultComplete(result)) {
    return { total: 0, outcomePoints: 0, exactGoalPoints: 0 };
  }

  let outcomePoints = 0;
  let exactGoalPoints = 0;

  if (prediction.homeGoals === result.homeGoals) {
    exactGoalPoints += rules.exactGoalsPerTeam;
  }

  if (prediction.awayGoals === result.awayGoals) {
    exactGoalPoints += rules.exactGoalsPerTeam;
  }

  if (match.stage === "group") {
    const predictedOutcome = outcome(prediction.homeGoals, prediction.awayGoals);
    const actualOutcome = outcome(result.homeGoals, result.awayGoals);
    if (predictedOutcome === actualOutcome) {
      outcomePoints += rules.outcomePoints;
    }
  } else if (predictionWinner(match, prediction) === resultWinner(match, result)) {
    outcomePoints += rules.outcomePoints;
  }

  return {
    total: outcomePoints + exactGoalPoints,
    outcomePoints,
    exactGoalPoints,
  };
}

export function calculateLeaderboard(
  participants: Participant[],
  predictions: Record<string, Record<string, Prediction>>,
  results: Record<string, MatchResult>,
  rules: ScoreRules = DEFAULT_RULES,
): LeaderboardRow[] {
  return participants
    .filter((participant) => participant.active)
    .map((participant) => {
      let points = 0;
      let outcomePoints = 0;
      let exactGoalPoints = 0;
      let scoredMatches = 0;

      for (const match of MATCHES) {
        const result = results[match.id];
        if (!resultComplete(result)) continue;

        const score = scorePrediction(
          match,
          predictions[participant.id]?.[match.id],
          result,
          rules,
        );

        if (score.total > 0 || predictionComplete(predictions[participant.id]?.[match.id])) {
          scoredMatches += 1;
        }

        points += score.total;
        outcomePoints += score.outcomePoints;
        exactGoalPoints += score.exactGoalPoints;
      }

      return { participant, points, outcomePoints, exactGoalPoints, scoredMatches };
    })
    .sort((a, b) => b.points - a.points || a.participant.name.localeCompare(b.participant.name));
}

function emptyStandingRow(teamId: string): StandingRow {
  return {
    teamId,
    played: 0,
    wins: 0,
    draws: 0,
    losses: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDifference: 0,
    points: 0,
  };
}

function applyMatchToStandings(
  table: Map<string, StandingRow>,
  homeTeamId: string,
  awayTeamId: string,
  homeGoals: number,
  awayGoals: number,
) {
  const home = table.get(homeTeamId);
  const away = table.get(awayTeamId);
  if (!home || !away) return;

  home.played += 1;
  away.played += 1;
  home.goalsFor += homeGoals;
  home.goalsAgainst += awayGoals;
  away.goalsFor += awayGoals;
  away.goalsAgainst += homeGoals;
  home.goalDifference = home.goalsFor - home.goalsAgainst;
  away.goalDifference = away.goalsFor - away.goalsAgainst;

  if (homeGoals > awayGoals) {
    home.wins += 1;
    home.points += 3;
    away.losses += 1;
  } else if (awayGoals > homeGoals) {
    away.wins += 1;
    away.points += 3;
    home.losses += 1;
  } else {
    home.draws += 1;
    away.draws += 1;
    home.points += 1;
    away.points += 1;
  }
}

function miniTableScore(teamId: string, tiedTeamIds: string[], groupMatches: Match[], predictions: Record<string, Prediction>) {
  const table = new Map(tiedTeamIds.map((id) => [id, emptyStandingRow(id)]));

  for (const match of groupMatches) {
    if (!match.homeTeamId || !match.awayTeamId) continue;
    if (!tiedTeamIds.includes(match.homeTeamId) || !tiedTeamIds.includes(match.awayTeamId)) {
      continue;
    }

    const prediction = predictions[match.id];
    if (!predictionComplete(prediction)) continue;

    applyMatchToStandings(
      table,
      match.homeTeamId,
      match.awayTeamId,
      prediction.homeGoals,
      prediction.awayGoals,
    );
  }

  return table.get(teamId) ?? emptyStandingRow(teamId);
}

export function calculateGroupStandings(
  group: GroupCode,
  predictions: Record<string, Prediction> = {},
): StandingRow[] {
  const groupTeamIds = TEAMS.filter((team) => team.group === group).map((team) => team.id);
  const table = new Map(groupTeamIds.map((teamId) => [teamId, emptyStandingRow(teamId)]));
  const groupMatches = GROUP_MATCHES.filter((match) => match.group === group);

  for (const match of groupMatches) {
    if (!match.homeTeamId || !match.awayTeamId) continue;
    const prediction = predictions[match.id];
    if (!predictionComplete(prediction)) continue;

    applyMatchToStandings(
      table,
      match.homeTeamId,
      match.awayTeamId,
      prediction.homeGoals,
      prediction.awayGoals,
    );
  }

  const rows = Array.from(table.values());

  return rows.sort((a, b) => {
    const basic =
      b.points - a.points ||
      b.goalDifference - a.goalDifference ||
      b.goalsFor - a.goalsFor;
    if (basic !== 0) return basic;

    const tiedTeamIds = rows
      .filter(
        (row) =>
          row.points === a.points &&
          row.goalDifference === a.goalDifference &&
          row.goalsFor === a.goalsFor,
      )
      .map((row) => row.teamId);

    if (tiedTeamIds.length > 1) {
      const miniA = miniTableScore(a.teamId, tiedTeamIds, groupMatches, predictions);
      const miniB = miniTableScore(b.teamId, tiedTeamIds, groupMatches, predictions);
      const mini =
        miniB.points - miniA.points ||
        miniB.goalDifference - miniA.goalDifference ||
        miniB.goalsFor - miniA.goalsFor;
      if (mini !== 0) return mini;
    }

    return TEAM_BY_ID[a.teamId].name.localeCompare(TEAM_BY_ID[b.teamId].name);
  });
}

export function calculatePrizeRows(leaderboard: LeaderboardRow[], buyIn: number): PrizeRow[] {
  const paidRows = leaderboard.filter((row) => row.participant.paid);
  const total = paidRows.length * buyIn;
  if (total <= 0 || paidRows.length === 0) return [];

  const groups: LeaderboardRow[][] = [];
  for (const row of paidRows) {
    const current = groups[groups.length - 1];
    if (current && current[0].points === row.points) current.push(row);
    else groups.push([row]);
  }

  if (groups[0]?.length > 2) {
    return [
      {
        label: "1er lugar empatado",
        participantNames: groups[0].map((row) => row.participant.name),
        amount: total,
      },
    ];
  }

  const buckets = [0.7, 0.2, 0.1];
  const rows: PrizeRow[] = [];
  let bucketIndex = 0;

  for (let groupIndex = 0; groupIndex < groups.length && bucketIndex < buckets.length; groupIndex += 1) {
    const group = groups[groupIndex];
    const span = group.length;
    const usedBuckets = buckets.slice(bucketIndex, bucketIndex + span);
    const pct = usedBuckets.reduce((sum, value) => sum + value, 0);
    rows.push({
      label: groupIndex === 0 ? "1er lugar" : `${bucketIndex + 1}° lugar`,
      participantNames: group.map((row) => row.participant.name),
      amount: total * pct,
    });
    bucketIndex += span;
  }

  return rows;
}

export function matchDisplayTeams(match: Match, prediction?: Prediction) {
  const homeTeam = prediction?.homeTeamId ? TEAM_BY_ID[prediction.homeTeamId] : undefined;
  const awayTeam = prediction?.awayTeamId ? TEAM_BY_ID[prediction.awayTeamId] : undefined;

  return {
    home: homeTeam?.name ?? match.homeLabel,
    away: awayTeam?.name ?? match.awayLabel,
  };
}

export function validateSeedData() {
  const teamIds = new Set(TEAMS.map((team) => team.id));
  const venueIds = new Set(VENUES.map((venue) => venue.id));
  const groupMatchesValid = GROUP_MATCHES.every(
    (match) =>
      match.stage === "group" &&
      match.group &&
      match.homeTeamId &&
      match.awayTeamId &&
      teamIds.has(match.homeTeamId) &&
      teamIds.has(match.awayTeamId) &&
      match.date &&
      venueIds.has(match.venueId),
  );

  return {
    teams: TEAMS.length,
    groups: new Set(TEAMS.map((team) => team.group)).size,
    groupMatches: GROUP_MATCHES.length,
    totalMatches: MATCHES.length,
    groupMatchesValid,
    firstMatch: MATCH_BY_ID.m1,
    finalMatch: MATCH_BY_ID.m104,
  };
}
