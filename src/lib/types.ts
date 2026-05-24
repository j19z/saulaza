export type Stage =
  | "group"
  | "round32"
  | "round16"
  | "quarter"
  | "semi"
  | "bronze"
  | "final";

export type GroupCode =
  | "A"
  | "B"
  | "C"
  | "D"
  | "E"
  | "F"
  | "G"
  | "H"
  | "I"
  | "J"
  | "K"
  | "L";

export type PhaseLocks = {
  groupLocked: boolean;
  knockoutOpen: boolean;
  knockoutLocked: boolean;
};

export type Team = {
  id: string;
  name: string;
  shortName: string;
  group: GroupCode;
  flag: string;
  confederation: string;
  color: string;
};

export type Venue = {
  id: string;
  name: string;
  city: string;
  country: "Canada" | "Mexico" | "United States";
  imageUrl: string;
  credit: string;
};

export type Match = {
  id: string;
  number: number;
  stage: Stage;
  date: string;
  venueId: string;
  group?: GroupCode;
  homeTeamId?: string;
  awayTeamId?: string;
  homeLabel: string;
  awayLabel: string;
};

export type Prediction = {
  matchId: string;
  homeGoals?: number;
  awayGoals?: number;
  homeTeamId?: string;
  awayTeamId?: string;
  winnerTeamId?: string;
};

export type MatchResult = {
  matchId: string;
  homeGoals?: number;
  awayGoals?: number;
  winnerTeamId?: string;
  isFinal?: boolean;
};

export type Participant = {
  id: string;
  name: string;
  active: boolean;
  paid: boolean;
  joinedAt: string;
};

export type ScoreRules = {
  outcomePoints: number;
  exactGoalsPerTeam: number;
  buyIn: number;
};

export type Quiniela = {
  code: string;
  name: string;
  adminToken: string;
  createdAt: string;
  phaseLocks: PhaseLocks;
  rules: ScoreRules;
};

export type QuinielaState = {
  quiniela: Quiniela;
  participants: Participant[];
  predictions: Record<string, Record<string, Prediction>>;
  results: Record<string, MatchResult>;
};

export type AppState = {
  quinielas: Record<string, QuinielaState>;
  sessions: Record<string, string>;
};

export type StandingRow = {
  teamId: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
};

export type LeaderboardRow = {
  participant: Participant;
  points: number;
  exactGoalPoints: number;
  outcomePoints: number;
  scoredMatches: number;
};

export type PrizeRow = {
  label: string;
  participantNames: string[];
  amount: number;
};
