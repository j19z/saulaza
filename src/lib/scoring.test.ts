import { describe, expect, it } from "vitest";
import { GROUP_MATCHES, MATCH_BY_ID } from "./data";
import {
  calculateGroupStandings,
  calculateLeaderboard,
  calculatePrizeRows,
  scorePrediction,
  validateSeedData,
} from "./scoring";
import type { MatchResult, Participant, Prediction } from "./types";

const mexicoMatch = GROUP_MATCHES[0];

describe("scorePrediction", () => {
  it("awards 6 outcome points and 3 per exact team goal in groups", () => {
    const prediction: Prediction = { matchId: mexicoMatch.id, homeGoals: 2, awayGoals: 0 };
    const result: MatchResult = { matchId: mexicoMatch.id, homeGoals: 2, awayGoals: 0, isFinal: true };

    expect(scorePrediction(mexicoMatch, prediction, result).total).toBe(12);
  });

  it("awards draw outcome points", () => {
    const prediction: Prediction = { matchId: mexicoMatch.id, homeGoals: 1, awayGoals: 1 };
    const result: MatchResult = { matchId: mexicoMatch.id, homeGoals: 2, awayGoals: 2, isFinal: true };

    expect(scorePrediction(mexicoMatch, prediction, result)).toMatchObject({
      total: 6,
      outcomePoints: 6,
      exactGoalPoints: 0,
    });
  });

  it("awards exact goals even when the winner is wrong", () => {
    const prediction: Prediction = { matchId: mexicoMatch.id, homeGoals: 1, awayGoals: 3 };
    const result: MatchResult = { matchId: mexicoMatch.id, homeGoals: 1, awayGoals: 0, isFinal: true };

    expect(scorePrediction(mexicoMatch, prediction, result)).toMatchObject({
      total: 3,
      outcomePoints: 0,
      exactGoalPoints: 3,
    });
  });

  it("scores knockout advancement after extra time or penalties", () => {
    const match = MATCH_BY_ID.m73;
    const prediction: Prediction = {
      matchId: match.id,
      homeTeamId: "mexico",
      awayTeamId: "canada",
      homeGoals: 1,
      awayGoals: 1,
      winnerTeamId: "canada",
    };
    const result: MatchResult = {
      matchId: match.id,
      homeGoals: 1,
      awayGoals: 1,
      winnerTeamId: "canada",
      isFinal: true,
    };

    expect(scorePrediction(match, prediction, result).total).toBe(12);
  });
});

describe("standings and prizes", () => {
  it("sorts predicted group standings by FIFA-style table rules", () => {
    const predictions: Record<string, Prediction> = {
      m1: { matchId: "m1", homeGoals: 2, awayGoals: 0 },
      m2: { matchId: "m2", homeGoals: 1, awayGoals: 1 },
      m25: { matchId: "m25", homeGoals: 0, awayGoals: 1 },
      m28: { matchId: "m28", homeGoals: 2, awayGoals: 1 },
      m53: { matchId: "m53", homeGoals: 1, awayGoals: 2 },
      m54: { matchId: "m54", homeGoals: 0, awayGoals: 3 },
    };

    const standings = calculateGroupStandings("A", predictions);
    expect(standings[0].teamId).toBe("mexico");
    expect(standings[0].points).toBeGreaterThan(standings[1].points);
  });

  it("combines prize buckets for ties", () => {
    const participants: Participant[] = [
      { id: "a", name: "A", active: true, paid: true, joinedAt: "" },
      { id: "b", name: "B", active: true, paid: true, joinedAt: "" },
      { id: "c", name: "C", active: true, paid: true, joinedAt: "" },
    ];
    const rows = participants.map((participant, index) => ({
      participant,
      points: index < 2 ? 10 : 6,
      outcomePoints: 0,
      exactGoalPoints: 0,
      scoredMatches: 0,
    }));

    const prizes = calculatePrizeRows(rows, 25);
    expect(prizes[0]).toMatchObject({ amount: 67.5, participantNames: ["A", "B"] });
    expect(prizes[1]).toMatchObject({ amount: 7.5, participantNames: ["C"] });
  });

  it("calculates leaderboard points from official results", () => {
    const participants: Participant[] = [{ id: "p1", name: "Player", active: true, paid: true, joinedAt: "" }];
    const predictions = {
      p1: {
        [mexicoMatch.id]: { matchId: mexicoMatch.id, homeGoals: 2, awayGoals: 0 },
      },
    };
    const results = {
      [mexicoMatch.id]: { matchId: mexicoMatch.id, homeGoals: 2, awayGoals: 0, isFinal: true },
    };

    expect(calculateLeaderboard(participants, predictions, results)[0].points).toBe(12);
  });
});

describe("seed data", () => {
  it("contains the full tournament fixture shape", () => {
    expect(validateSeedData()).toMatchObject({
      teams: 48,
      groups: 12,
      groupMatches: 72,
      totalMatches: 104,
      groupMatchesValid: true,
    });
  });
});
