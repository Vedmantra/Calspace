-- Run in Supabase dashboard → SQL Editor
create table entries (
  id bigint generated always as identity primary key,
  meal text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snacks')),
  name text not null,
  unit text,
  qty numeric not null default 1,
  kcal numeric not null,
  protein numeric not null,
  eaten_on date not null default current_date,
  created_at timestamptz not null default now()
);

alter table entries enable row level security;

-- No login yet: anyone with the anon key can read/write. Replace with auth.uid() policies when adding login.
create policy "anon full access" on entries for all to anon using (true) with check (true);
