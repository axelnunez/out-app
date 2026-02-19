-- daily_songs table
create table public.daily_songs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  spotify_track_id text not null,
  title text not null,
  artist text not null,
  album_art_url text,
  preview_url text,
  spotify_url text,
  mood_at_time int,
  created_at timestamptz not null default now(),
  unique (user_id, date)
);

create index idx_daily_songs_user_date on public.daily_songs(user_id, date);

-- RLS
alter table public.daily_songs enable row level security;

-- users can read/write own songs
create policy "users can read own songs"
  on public.daily_songs for select
  using (auth.uid() = user_id);

create policy "users can insert own songs"
  on public.daily_songs for insert
  with check (auth.uid() = user_id);

create policy "users can update own songs"
  on public.daily_songs for update
  using (auth.uid() = user_id);

-- users can read songs from their inner circle members
create policy "users can read circle members songs"
  on public.daily_songs for select
  using (
    user_id in (
      select ic.circle_member_id
      from public.inner_circle ic
      where ic.user_id = auth.uid()
        and ic.circle_member_id is not null
    )
  );
