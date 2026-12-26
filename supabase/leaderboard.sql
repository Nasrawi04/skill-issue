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

-- Hidden scores stay off the board until the player picks another name.
-- To take a name down by hand, set hidden to true in the Table Editor.
alter table public.scores add column if not exists hidden boolean not null default false;

-- Names nobody may use. The words are not in this public file: add them in the Table Editor.
create table if not exists public.blocked_words (
  word     text primary key check (word = lower(word) and word ~ '^[[:alpha:]]+$'),
  anywhere boolean not null default false   -- true: also blocked inside longer words
);
alter table public.blocked_words enable row level security;
revoke all on public.blocked_words from anon, authenticated;

-- Sees through capitals, accents, look-alike letters and numbers used as letters
create or replace function public.fold_name(p_name text, p_one text)
returns text
language sql
immutable
set search_path = ''
as $$
  select translate(
    regexp_replace(lower(normalize(p_name, NFKD)), U&'[\0300-\036F\064B-\065F\0640\200B-\200F\2060\FEFF]', '', 'g'),
    '013456789@$!|' || U&'\0430\0435\043E\0440\0441\0443\0445\0456\043A',
    'o' || p_one || 'easgtbgasii' || 'aeopcyxik');
$$;

create or replace function public.is_clean_name(p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  -- "word" becomes w+o+r+d+, so stretching letters doesn't help. A double letter must stay double.
  with words as (
    select anywhere, regexp_replace(word, '((.)\2*)', '\1+', 'g') as pattern from public.blocked_words
  ), patterns as (
    select string_agg(pattern, '|') as whole,
           coalesce(string_agg(pattern, '|') filter (where anywhere), '$^') as inside
    from words
  ), versions(folded) as (
    -- 1 can stand for i or l, a capital I can pass for an l, and numbers may just be padding ("word123")
    values (public.fold_name(left(p_name, 100), 'i')),
           (public.fold_name(translate(left(p_name, 100), 'I', 'l'), 'l')),
           (public.fold_name(regexp_replace(left(p_name, 100), '[0-9]+', ' ', 'g'), 'i'))
  )
  select not exists (
    select 1
    from versions v, patterns p, lateral (select regexp_replace(v.folded, '[^[:alpha:]]+', '', 'g') as letters) l
    where p.whole is not null
      and (l.letters ~ ('^(' || p.whole || ')$')
        or v.folded ~ ('(^|[^[:alpha:]])(' || p.whole || ')([^[:alpha:]]|$)')
        or l.letters ~ ('(' || p.inside || ')'))
  );
$$;

-- Adding a word also takes down any names already using it
create or replace function public.hide_blocked_names()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.scores set hidden = true where not hidden and not public.is_clean_name(name);
  return null;
end;
$$;
drop trigger if exists hide_blocked_names on public.blocked_words;
create trigger hide_blocked_names after insert or update on public.blocked_words
  for each statement execute function public.hide_blocked_names();

-- Anyone may read the board, but not player_id. Nobody may touch either table directly.
alter table public.scores enable row level security;
alter table public.runs enable row level security;
revoke all on public.scores, public.runs from anon, authenticated;
grant select (name, attempts, seconds, created_at) on public.scores to anon, authenticated;

drop policy if exists "Anyone can read the board" on public.scores;
create policy "Anyone can read the board" on public.scores for select to anon, authenticated using (not hidden);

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
    -- The slot machine is followed by a wait of at least 20 seconds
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

create or replace function public.needs_new_name(p_player uuid, p_name text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not public.is_clean_name(p_name)
      or exists (select 1 from public.scores where player_id = p_player and lower(name) = lower(p_name) and hidden);
$$;

-- Only for a finished run whose name was refused, so one run can't fill the board under many names
create or replace function public.rename_run(p_run uuid, p_player uuid, p_name text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_run  public.runs;
  v_name text := btrim(regexp_replace(p_name, '[[:cntrl:][:space:]]+', ' ', 'g'));
begin
  select * into v_run from public.runs where id = p_run and player_id = p_player and finished_at is not null for update;
  if not found or not public.needs_new_name(p_player, v_run.name) then return false; end if;
  if v_name is null or char_length(v_name) not between 1 and 30 or public.needs_new_name(p_player, v_name) then return false; end if;

  update public.runs set name = v_name where id = p_run;
  if exists (select 1 from public.scores where player_id = p_player and lower(name) = lower(v_name)) then
    delete from public.scores where player_id = p_player and lower(name) = lower(v_run.name) and hidden;
  else
    update public.scores set name = v_name, hidden = false
    where player_id = p_player and lower(name) = lower(v_run.name) and hidden;
  end if;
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

  -- The clock has stopped, but a horrible name has to go before it is ranked
  if public.needs_new_name(v_run.player_id, v_run.name) then
    return json_build_object('rename', true);
  end if;

  v_seconds := floor(extract(epoch from v_run.finished_at - v_run.started_at));

  insert into public.scores as s (player_id, name, attempts, seconds)
  values (v_run.player_id, v_run.name, v_run.attempts, v_seconds)
  on conflict (player_id, lower(name)) do update
    set name = excluded.name, attempts = excluded.attempts, seconds = excluded.seconds, created_at = now()
    where (excluded.attempts, excluded.seconds) < (s.attempts, s.seconds);

  select * into v_best from public.scores
  where player_id = v_run.player_id and lower(name) = lower(v_run.name);

  select 1 + count(*) into v_place from public.scores
  where not hidden and id <> v_best.id and (attempts, seconds) < (v_run.attempts, v_seconds);

  return json_build_object('place', v_place, 'best_attempts', v_best.attempts, 'best_seconds', v_best.seconds);
end;
$$;

revoke all on function public.save_progress(uuid, uuid, text, integer, integer) from public, anon, authenticated;
revoke all on function public.submit_score(uuid) from public, anon, authenticated;
grant execute on function public.save_progress(uuid, uuid, text, integer, integer) to anon, authenticated;
grant execute on function public.submit_score(uuid) to anon, authenticated;

revoke all on function public.fold_name(text, text), public.hide_blocked_names(), public.needs_new_name(uuid, text),
  public.is_clean_name(text), public.rename_run(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.is_clean_name(text), public.rename_run(uuid, uuid, text) to anon, authenticated;
