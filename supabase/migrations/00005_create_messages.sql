-- messages table
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null,
  created_at timestamptz not null default now()
);

create index idx_messages_user_created on public.messages(user_id, created_at);

-- RLS
alter table public.messages enable row level security;

create policy "users can read own messages"
  on public.messages for select
  using (auth.uid() = user_id);

create policy "users can insert own messages"
  on public.messages for insert
  with check (auth.uid() = user_id);
