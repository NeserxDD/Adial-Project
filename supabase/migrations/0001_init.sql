-- Adial initial schema
-- users come from Supabase Auth (auth.users), referenced as auth.uid()

create extension if not exists "pgcrypto";

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- TASKS
-- ---------------------------------------------------------------------------
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  due_date date,
  due_time time,
  recurrence text check (recurrence in ('daily', 'weekly', 'monthly', 'yearly')),
  completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index tasks_user_id_idx on public.tasks (user_id);
create index tasks_due_date_idx on public.tasks (due_date);

alter table public.tasks enable row level security;

create policy "users can manage their own tasks"
  on public.tasks for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- EVENTS
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null,
  start_time timestamptz not null,
  end_time timestamptz,
  location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index events_user_id_idx on public.events (user_id);
create index events_start_time_idx on public.events (start_time);

alter table public.events enable row level security;

create policy "users can manage their own events"
  on public.events for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- GROCERY LISTS
-- ---------------------------------------------------------------------------
create table public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  is_template boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index grocery_lists_user_id_idx on public.grocery_lists (user_id);

alter table public.grocery_lists enable row level security;

create policy "users can manage their own grocery lists"
  on public.grocery_lists for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- GROCERY ITEMS (owned via their parent list)
-- ---------------------------------------------------------------------------
create table public.grocery_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.grocery_lists (id) on delete cascade,
  name text not null,
  quantity text,
  category text,
  checked boolean not null default false,
  created_at timestamptz not null default now()
);

create index grocery_items_list_id_idx on public.grocery_items (list_id);

alter table public.grocery_items enable row level security;

create policy "users can manage items in their own lists"
  on public.grocery_items for all
  to authenticated
  using (
    exists (
      select 1 from public.grocery_lists gl
      where gl.id = list_id and gl.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.grocery_lists gl
      where gl.id = list_id and gl.user_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- TRANSACTIONS
-- ---------------------------------------------------------------------------
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  amount numeric(12, 2) not null check (amount >= 0),
  type text not null check (type in ('income', 'expense')),
  category text,
  date date not null default current_date,
  created_at timestamptz not null default now()
);

create index transactions_user_id_idx on public.transactions (user_id);
create index transactions_date_idx on public.transactions (date);

alter table public.transactions enable row level security;

create policy "users can manage their own transactions"
  on public.transactions for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- BILLS
-- ---------------------------------------------------------------------------
create table public.bills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  name text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date not null,
  recurrence text check (recurrence in ('daily', 'weekly', 'monthly', 'yearly')),
  paid boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index bills_user_id_idx on public.bills (user_id);
create index bills_due_date_idx on public.bills (due_date);

alter table public.bills enable row level security;

create policy "users can manage their own bills"
  on public.bills for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- NOTES
-- ---------------------------------------------------------------------------
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null default '',
  body text,
  tags text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index notes_user_id_idx on public.notes (user_id);
create index notes_tags_idx on public.notes using gin (tags);

alter table public.notes enable row level security;

create policy "users can manage their own notes"
  on public.notes for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- JOURNAL ENTRIES
-- ---------------------------------------------------------------------------
create table public.journal_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  entry_date date not null,
  body text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create index journal_entries_user_id_idx on public.journal_entries (user_id);
create index journal_entries_entry_date_idx on public.journal_entries (entry_date);

alter table public.journal_entries enable row level security;

create policy "users can manage their own journal entries"
  on public.journal_entries for all
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- updated_at triggers
create trigger tasks_set_updated_at before update on public.tasks
  for each row execute function public.set_updated_at();
create trigger events_set_updated_at before update on public.events
  for each row execute function public.set_updated_at();
create trigger grocery_lists_set_updated_at before update on public.grocery_lists
  for each row execute function public.set_updated_at();
create trigger bills_set_updated_at before update on public.bills
  for each row execute function public.set_updated_at();
create trigger notes_set_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
create trigger journal_entries_set_updated_at before update on public.journal_entries
  for each row execute function public.set_updated_at();
