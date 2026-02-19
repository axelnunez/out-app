-- users table
create table public.users (
  id uuid primary key references auth.users on delete cascade,
  email text,
  display_name text,
  language text not null default 'en',
  checkin_time time not null default '08:00',
  is_pro boolean not null default false,
  is_student boolean not null default false,
  stripe_customer_id text,
  invited_by uuid references public.users(id),
  invite_codes_remaining int not null default 3,
  gift_months_available int not null default 0,
  consecutive_checkins int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- invite_codes table
create table public.invite_codes (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  created_by uuid references public.users(id) on delete set null,
  used_by uuid references public.users(id) on delete set null,
  type text not null default 'invite',
  status text not null default 'unused',
  created_at timestamptz not null default now(),
  used_at timestamptz
);

-- inner_circle table
create table public.inner_circle (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  circle_member_id uuid references public.users(id) on delete set null,
  member_name text not null,
  member_contact text not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- indexes
create index idx_invite_codes_code on public.invite_codes(code);
create index idx_invite_codes_created_by on public.invite_codes(created_by);
create index idx_inner_circle_user_id on public.inner_circle(user_id);

-- updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger users_updated_at
  before update on public.users
  for each row execute function public.handle_updated_at();
