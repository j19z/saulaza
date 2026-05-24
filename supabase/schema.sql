create extension if not exists "pgcrypto";

create table if not exists quinielas (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  admin_token text not null unique,
  group_locked boolean not null default false,
  knockout_open boolean not null default false,
  knockout_locked boolean not null default false,
  buy_in numeric(10,2) not null default 25,
  outcome_points integer not null default 6,
  exact_goals_per_team integer not null default 3,
  created_at timestamptz not null default now()
);

create table if not exists participants (
  id uuid primary key default gen_random_uuid(),
  quiniela_id uuid not null references quinielas(id) on delete cascade,
  name text not null,
  active boolean not null default true,
  paid boolean not null default false,
  joined_at timestamptz not null default now()
);

create table if not exists participant_sessions (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  session_token text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists score_rules (
  quiniela_id uuid primary key references quinielas(id) on delete cascade,
  outcome_points integer not null default 6,
  exact_goals_per_team integer not null default 3,
  buy_in numeric(10,2) not null default 25,
  updated_at timestamptz not null default now()
);

create table if not exists teams (
  id text primary key,
  name text not null,
  short_name text not null,
  group_code text not null,
  flag text,
  confederation text,
  color text
);

create table if not exists venues (
  id text primary key,
  name text not null,
  city text not null,
  country text not null,
  image_url text,
  credit text
);

create table if not exists matches (
  id text primary key,
  number integer not null unique,
  stage text not null,
  group_code text,
  match_date date not null,
  venue_id text not null references venues(id),
  home_team_id text references teams(id),
  away_team_id text references teams(id),
  home_label text not null,
  away_label text not null
);

create table if not exists predictions (
  id uuid primary key default gen_random_uuid(),
  quiniela_id uuid not null references quinielas(id) on delete cascade,
  participant_id uuid not null references participants(id) on delete cascade,
  match_id text not null references matches(id),
  home_team_id text references teams(id),
  away_team_id text references teams(id),
  home_goals integer check (home_goals >= 0),
  away_goals integer check (away_goals >= 0),
  winner_team_id text references teams(id),
  updated_at timestamptz not null default now(),
  unique (participant_id, match_id)
);

create table if not exists match_results (
  id uuid primary key default gen_random_uuid(),
  quiniela_id uuid not null references quinielas(id) on delete cascade,
  match_id text not null references matches(id),
  home_goals integer check (home_goals >= 0),
  away_goals integer check (away_goals >= 0),
  winner_team_id text references teams(id),
  is_final boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (quiniela_id, match_id)
);

create table if not exists payments (
  id uuid primary key default gen_random_uuid(),
  participant_id uuid not null references participants(id) on delete cascade,
  amount numeric(10,2) not null default 25,
  paid boolean not null default false,
  note text,
  updated_at timestamptz not null default now(),
  unique (participant_id)
);

create index if not exists participants_quiniela_id_idx on participants(quiniela_id);
create unique index if not exists participants_quiniela_name_unique_idx on participants(quiniela_id, lower(name));
create index if not exists predictions_participant_id_idx on predictions(participant_id);
create index if not exists predictions_quiniela_match_idx on predictions(quiniela_id, match_id);
create index if not exists match_results_quiniela_id_idx on match_results(quiniela_id);
create index if not exists score_rules_updated_at_idx on score_rules(updated_at);
