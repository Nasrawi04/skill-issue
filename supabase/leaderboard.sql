-- Shared leaderboard for Skill Issue: The Game.
-- Run in the Supabase SQL editor. Safe to run again.

-- Everyone's best run. This is what the Hall of Legends shows.
create table if not exists public.scores (
  id         bigint generated always as identity primary key,
  player_id  uuid not null,   -- random id made by the player's browser, never shown to anyone
  name       text not null check (char_length(name) between 1 and 30),
  attempts   integer not null check (attempts between 9 and 100000),
  seconds    integer not null check (seconds between 60 and 31536000),
  created_at timestamptz not null default now()
);

create unique index if not exists scores_one_per_player on public.scores (player_id, lower(name));
create index if not exists scores_ranking on public.scores (attempts, seconds);

-- Every run being played, followed one challenge at a time. Private.
create table if not exists public.runs (
  id            uuid primary key,
  player_id     uuid not null,
  name          text not null check (char_length(name) between 1 and 30),
  unlocked      integer not null default 0,
  attempts      integer not null default 0 check (attempts between 0 and 100000),
  step_attempts integer not null default 0,           -- attempts when the current challenge opened
  step_at       timestamptz not null default now(),   -- when the current challenge opened
  started_at    timestamptz not null default now(),
  finished_at   timestamptz
);

-- Anyone may read the board, but not player_id. Nobody may touch either table directly.
alter table public.scores enable row level security;
alter table public.runs enable row level security;
revoke all on public.scores, public.runs from anon, authenticated;
grant select (name, attempts, seconds, created_at) on public.scores to anon, authenticated;

drop policy if exists "Anyone can read the board" on public.scores;
create policy "Anyone can read the board" on public.scores for select to anon, authenticated using (true);

-- The first version took the score straight from the browser
drop function if exists public.submit_score(uuid, text, integer, integer);

-- Called as the player goes. The server keeps its own clock and attempt count.
create or replace function public.save_progress(p_run uuid, p_player uuid, p_name text, p_unlocked integer, p_attempts integer)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_run public.runs;
begin
  select * into v_run from public.runs where id = p_run for update;

  if not found then
    delete from public.runs where finished_at is null and started_at < now() - interval '60 days';
    insert into public.runs (id, player_id, name)
    values (p_run, p_player, btrim(regexp_replace(p_name, '[[:cntrl:][:space:]]+', ' ', 'g')))
    on conflict (id) do nothing;
    select * into v_run from public.runs where id = p_run for update;
  end if;

  if v_run.player_id <> p_player or v_run.finished_at is not null then
    return false;
  end if;

  if p_unlocked = v_run.unlocked + 1 and p_unlocked <= 9 then
    -- One challenge at a time, and beating it takes at least one try
    if p_attempts <= v_run.step_attempts then return false; end if;
    -- The slot machine is followed by a 30 second wait
    if p_unlocked = 2 and now() - v_run.step_at < interval '25 seconds' then return false; end if;
  elsif p_unlocked = 3 and v_run.unlocked > 3 then
    null; -- lost at roulette, back to blackjack
  elsif p_unlocked <> v_run.unlocked then
    return false;
  end if;

  update public.runs set
    attempts      = greatest(attempts, p_attempts), -- can never go down
    step_attempts = case when p_unlocked = unlocked then step_attempts else greatest(attempts, p_attempts) end,
    step_at       = case when p_unlocked = unlocked then step_at else now() end,
    unlocked      = p_unlocked
  where id = p_run;
  return true;
end;
$$;

-- Turns a finished run into a score, using only what the server recorded.
-- Keeps the player's best and says where THIS run stands. Safe to call twice.
create or replace function public.submit_score(p_run uuid)
returns json
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_run     public.runs;
  v_best    public.scores;
  v_seconds integer;
  v_place   integer;
begin
  update public.runs set finished_at = coalesce(finished_at, now())
  where id = p_run and unlocked = 9 and now() - started_at >= interval '60 seconds'
  returning * into v_run;
  if not found then return null; end if;

  v_seconds := floor(extract(epoch from v_run.finished_at - v_run.started_at));

  insert into public.scores as s (player_id, name, attempts, seconds)
  values (v_run.player_id, v_run.name, v_run.attempts, v_seconds)
  on conflict (player_id, lower(name)) do update
    set name = excluded.name, attempts = excluded.attempts, seconds = excluded.seconds, created_at = now()
    where (excluded.attempts, excluded.seconds) < (s.attempts, s.seconds);

  select * into v_best from public.scores
  where player_id = v_run.player_id and lower(name) = lower(v_run.name);

  select 1 + count(*) into v_place from public.scores
  where id <> v_best.id and (attempts, seconds) < (v_run.attempts, v_seconds);

  return json_build_object('place', v_place, 'best_attempts', v_best.attempts, 'best_seconds', v_best.seconds);
end;
$$;

revoke all on function public.save_progress(uuid, uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.submit_score(uuid) from public, anon, authenticated;
grant execute on function public.save_progress(uuid, uuid, text, integer, integer) to anon, authenticated;
grant execute on function public.submit_score(uuid) to anon, authenticated;
