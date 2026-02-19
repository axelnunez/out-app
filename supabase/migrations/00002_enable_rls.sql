-- enable RLS on all tables
alter table public.users enable row level security;
alter table public.invite_codes enable row level security;
alter table public.inner_circle enable row level security;

-- users: read/update own row
create policy "users can read own row"
  on public.users for select
  using (auth.uid() = id);

create policy "users can update own row"
  on public.users for update
  using (auth.uid() = id);

create policy "users can insert own row"
  on public.users for insert
  with check (auth.uid() = id);

-- invite_codes: read codes they created
create policy "users can read own invite codes"
  on public.invite_codes for select
  using (auth.uid() = created_by);

-- invite_codes: anyone can validate a code by its code string (via service role or anon with specific select)
create policy "anyone can validate invite code by code string"
  on public.invite_codes for select
  using (true);

-- invite_codes: creator can insert
create policy "users can create invite codes"
  on public.invite_codes for insert
  with check (auth.uid() = created_by);

-- invite_codes: service role handles updates (used_by, status) via admin client
-- but allow creator to see updates
create policy "users can update own invite codes"
  on public.invite_codes for update
  using (auth.uid() = created_by);

-- inner_circle: read/write own entries
create policy "users can read own circle"
  on public.inner_circle for select
  using (auth.uid() = user_id);

create policy "users can insert own circle"
  on public.inner_circle for insert
  with check (auth.uid() = user_id);

create policy "users can update own circle"
  on public.inner_circle for update
  using (auth.uid() = user_id);

create policy "users can delete own circle"
  on public.inner_circle for delete
  using (auth.uid() = user_id);
