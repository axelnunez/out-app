-- add push subscription column to users
alter table public.users add column if not exists push_subscription jsonb;

-- index for finding users with push subscriptions (for bulk sends)
create index if not exists idx_users_push_subscription on public.users(id)
  where push_subscription is not null;
