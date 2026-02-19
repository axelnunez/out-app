-- challenges table
create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  habit_key text,
  start_date date not null,
  end_date date not null,
  created_at timestamptz not null default now()
);

-- challenge_participants table
create table public.challenge_participants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  days_completed int not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, challenge_id)
);

-- reactions table
create table public.reactions (
  id uuid primary key default gen_random_uuid(),
  from_user_id uuid not null references public.users(id) on delete cascade,
  to_user_id uuid not null references public.users(id) on delete cascade,
  activity_type text not null,
  date date not null,
  created_at timestamptz not null default now(),
  unique (from_user_id, to_user_id, date, activity_type)
);

-- indexes
create index idx_challenge_participants_user on public.challenge_participants(user_id);
create index idx_challenge_participants_challenge on public.challenge_participants(challenge_id);
create index idx_reactions_from on public.reactions(from_user_id, date);
create index idx_reactions_to on public.reactions(to_user_id, date);

-- RLS
alter table public.challenges enable row level security;
alter table public.challenge_participants enable row level security;
alter table public.reactions enable row level security;

-- challenges: readable by all authenticated users
create policy "authenticated users can read challenges"
  on public.challenges for select
  using (auth.role() = 'authenticated');

-- challenge_participants: users can read/write own, can read others in same challenge
create policy "users can read own participation"
  on public.challenge_participants for select
  using (auth.uid() = user_id);

create policy "users can read co-participants"
  on public.challenge_participants for select
  using (
    challenge_id in (
      select cp.challenge_id from public.challenge_participants cp
      where cp.user_id = auth.uid()
    )
  );

create policy "users can insert own participation"
  on public.challenge_participants for insert
  with check (auth.uid() = user_id);

create policy "users can update own participation"
  on public.challenge_participants for update
  using (auth.uid() = user_id);

-- reactions: users can insert own, can read reactions on their activities
create policy "users can insert own reactions"
  on public.reactions for insert
  with check (auth.uid() = from_user_id);

create policy "users can read reactions they sent"
  on public.reactions for select
  using (auth.uid() = from_user_id);

create policy "users can read reactions on their activities"
  on public.reactions for select
  using (auth.uid() = to_user_id);

-- seed first weekly challenge
insert into public.challenges (title, description, habit_key, start_date, end_date)
values (
  'no phone first hour. 7 days.',
  'start your morning without screens. check in after.',
  'screen_offline',
  '2025-02-17',
  '2025-02-23'
);
