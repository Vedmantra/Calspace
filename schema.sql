-- Run once in Supabase → SQL Editor.
create extension if not exists pgcrypto with schema extensions;

-- USERS: one row per person. password holds a scrambled (bcrypt) version, never the real one.
create table users (
  username text primary key,
  password text not null,
  kcal_goal int not null,
  protein_goal int not null,
  created_at timestamptz not null default now()
);

-- SESSIONS: one row per logged-in device; the website keeps the token.
create table sessions (
  token uuid primary key default gen_random_uuid(),
  username text not null references users on delete cascade on update cascade,
  created_at timestamptz not null default now()
);

-- ENTRIES: one row per food eaten, read as date → person → meal → food.
create table entries (
  id bigint generated always as identity primary key,
  eaten_on date not null,
  username text not null references users on delete cascade on update cascade,
  meal text not null check (meal in ('breakfast', 'lunch', 'dinner', 'snacks')),
  name text not null,
  qty numeric not null default 1,
  calories numeric not null, -- per 1 qty
  protein numeric not null,  -- per 1 qty
  created_at timestamptz not null default now()
);
create index on entries (username, eaten_on);

-- RLS with no policies = the website can't touch these tables directly; only the functions below can.
alter table users enable row level security;
alter table sessions enable row level security;
alter table entries enable row level security;

create function public.login(p_username text, p_password text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare t uuid;
begin
  if not exists (
    select 1 from public.users
    where username = lower(trim(p_username)) and password = extensions.crypt(p_password, password)
  ) then
    raise exception 'Wrong username or password';
  end if;
  insert into public.sessions (username) values (lower(trim(p_username))) returning token into t;
  return t;
end $$;

create function public.token_user(p_token uuid)
returns text language plpgsql security definer set search_path = '' as $$
declare u text;
begin
  select username into u from public.sessions where token = p_token;
  if u is null then raise exception 'Not logged in'; end if;
  return u;
end $$;

create function public.logout(p_token uuid)
returns void language sql security definer set search_path = '' as $$
  delete from public.sessions where token = p_token;
$$;

create function public.me(p_token uuid)
returns table (username text, kcal_goal int, protein_goal int)
language sql security definer set search_path = '' as $$
  select u.username, u.kcal_goal, u.protein_goal from public.users u
  where u.username = public.token_user(p_token);
$$;

create function public.get_entries(p_token uuid, p_day date)
returns setof public.entries language sql security definer set search_path = '' as $$
  select * from public.entries
  where username = public.token_user(p_token) and eaten_on = p_day
  order by created_at;
$$;

create function public.add_entries(p_token uuid, p_rows jsonb)
returns setof public.entries language sql security definer set search_path = '' as $$
  insert into public.entries (eaten_on, username, meal, name, qty, calories, protein)
  select (r ->> 'eaten_on')::date, public.token_user(p_token), r ->> 'meal', r ->> 'name',
         (r ->> 'qty')::numeric, (r ->> 'calories')::numeric, (r ->> 'protein')::numeric
  from jsonb_array_elements(p_rows) r
  returning *;
$$;

create function public.delete_entry(p_token uuid, p_id bigint)
returns void language sql security definer set search_path = '' as $$
  delete from public.entries where id = p_id and username = public.token_user(p_token);
$$;

-- Stats page: daily totals for a date range.
create function public.get_history(p_token uuid, p_from date, p_to date)
returns table (eaten_on date, kcal numeric, protein numeric)
language sql security definer set search_path = '' as $$
  select e.eaten_on, sum(e.calories * e.qty), sum(e.protein * e.qty)
  from public.entries e
  where e.username = public.token_user(p_token) and e.eaten_on between p_from and p_to
  group by e.eaten_on
  order by e.eaten_on;
$$;

-- ADMIN: one row holding the scrambled admin password. Every admin function checks it.
-- Set the real password in the SQL Editor only, never in this file (it's public on GitHub).
create table admin (password text not null);
alter table admin enable row level security;
insert into admin (password) values (extensions.crypt('SET-IN-SQL-EDITOR', extensions.gen_salt('bf')));

create function public.check_admin(p_admin text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.admin a where a.password = extensions.crypt(p_admin, a.password)) then
    raise exception 'Wrong admin password';
  end if;
end $$;

create function public.add_user(p_admin text, p_username text, p_password text, p_kcal_goal int, p_protein_goal int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_admin(p_admin);
  insert into public.users (username, password, kcal_goal, protein_goal)
  values (lower(trim(p_username)), extensions.crypt(p_password, extensions.gen_salt('bf')), p_kcal_goal, p_protein_goal);
end $$;

create function public.list_users(p_admin text)
returns table (username text, kcal_goal int, protein_goal int)
language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_admin(p_admin);
  return query select u.username, u.kcal_goal, u.protein_goal from public.users u order by u.created_at;
end $$;

create function public.update_goals(p_admin text, p_username text, p_kcal_goal int, p_protein_goal int)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_admin(p_admin);
  update public.users u set kcal_goal = p_kcal_goal, protein_goal = p_protein_goal where u.username = p_username;
end $$;

-- Deleting a user also removes their entries and sessions (on delete cascade).
create function public.delete_user(p_admin text, p_username text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform public.check_admin(p_admin);
  delete from public.users u where u.username = p_username;
end $$;
