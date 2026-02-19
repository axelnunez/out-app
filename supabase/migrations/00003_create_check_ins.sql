-- check_ins table
create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  date date not null,
  mood int,
  sleep boolean not null default false,
  sleep_hours float,
  eat boolean not null default false,
  eat_quality int,
  move boolean not null default false,
  move_type text,
  move_duration int,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, date)
);

create index idx_check_ins_user_date on public.check_ins(user_id, date);

-- updated_at trigger
create trigger check_ins_updated_at
  before update on public.check_ins
  for each row execute function public.handle_updated_at();

-- RLS
alter table public.check_ins enable row level security;

create policy "users can read own check-ins"
  on public.check_ins for select
  using (auth.uid() = user_id);

create policy "users can insert own check-ins"
  on public.check_ins for insert
  with check (auth.uid() = user_id);

create policy "users can update own check-ins"
  on public.check_ins for update
  using (auth.uid() = user_id);
