-- Sessions planned in the training calendar. One row per planned session.
-- Like the other tables: RLS on, no policies, so only the server can read or write.

create table if not exists planned_workouts (
  id          uuid primary key default gen_random_uuid(),
  athlete_id  bigint not null,
  date        date not null,
  sport       text not null default 'other',  -- ride | run | strength | other
  title       text not null,
  duration_s  integer,                        -- planned moving time, optional
  distance_m  real,                           -- planned distance, optional
  notes       text,
  created_at  timestamptz default now()
);

create index if not exists planned_workouts_athlete_date_idx on planned_workouts (athlete_id, date);

alter table planned_workouts enable row level security;
