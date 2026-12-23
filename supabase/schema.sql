-- HWARANG CUP — Supabase дерекқоры.
-- Supabase → SQL Editor → осы файлды толық қойып, Run басыңыз.

create extension if not exists pgcrypto;

-- ===== Кестелер =====
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  login text unique,
  full_name text not null default '',
  phone text default '',
  role text not null default 'coach' check (role in ('coach','admin')),
  approved boolean not null default false,
  created_at timestamptz default now()
);

create table if not exists athletes (
  id uuid primary key default gen_random_uuid(),
  coach_id uuid not null references profiles on delete cascade,
  full_name text not null,
  birth_year int not null,
  gender text not null default 'M' check (gender in ('M','F')),
  weight numeric,
  city text default '',
  created_at timestamptz default now()
);

create table if not exists competitions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  date date,
  status text not null default 'registration' check (status in ('registration','closed','finished')),
  bracket_size int not null default 4 check (bracket_size between 2 and 4),
  created_at timestamptz default now()
);

create table if not exists registrations (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references competitions on delete cascade,
  athlete_id uuid not null references athletes on delete cascade,
  category_id text not null,
  weight_class text not null,
  gender text not null default 'M',
  weight numeric,
  paid boolean not null default false,
  created_at timestamptz default now(),
  unique (competition_id, athlete_id)
);

create table if not exists brackets (
  id uuid primary key default gen_random_uuid(),
  competition_id uuid not null references competitions on delete cascade,
  category_id text not null,
  weight_class text not null,
  gender text not null default 'M',
  number int not null default 1,
  seeds jsonb not null default '[]',
  winners jsonb not null default '{}',
  created_at timestamptz default now()
);

create table if not exists settings (
  key text primary key,
  value jsonb
);

-- ===== Көмекші функциялар =====
create or replace function is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin' and approved)
$$;

create or replace function is_approved() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and approved)
$$;

-- Жаңа тіркелген тренерге профиль. Ең бірінші тіркелген адам — главный тренер (админ).
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare first boolean;
begin
  select not exists (select 1 from profiles) into first;
  insert into profiles (id, login, full_name, phone, role, approved)
  values (new.id, new.raw_user_meta_data->>'login', coalesce(new.raw_user_meta_data->>'full_name',''),
          coalesce(new.raw_user_meta_data->>'phone',''),
          case when first then 'admin' else 'coach' end, first);
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- Тренер өзіне рөл/растау бере алмасын
create or replace function protect_profile() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then
    new.role := old.role;
    new.approved := old.approved;
  end if;
  return new;
end $$;

drop trigger if exists protect_profile on profiles;
create trigger protect_profile before update on profiles for each row execute function protect_profile();

-- ===== Қол жеткізу ережелері (RLS) =====
alter table profiles enable row level security;
alter table athletes enable row level security;
alter table competitions enable row level security;
alter table registrations enable row level security;
alter table brackets enable row level security;
alter table settings enable row level security;

drop policy if exists p_sel on profiles;
create policy p_sel on profiles for select using (id = auth.uid() or is_approved());
drop policy if exists p_upd on profiles;
create policy p_upd on profiles for update using (id = auth.uid() or is_admin());
drop policy if exists p_del on profiles;
create policy p_del on profiles for delete using (is_admin() and id <> auth.uid());

drop policy if exists a_sel on athletes;
create policy a_sel on athletes for select using (is_approved());
drop policy if exists a_ins on athletes;
create policy a_ins on athletes for insert with check (is_approved() and (coach_id = auth.uid() or is_admin()));
drop policy if exists a_upd on athletes;
create policy a_upd on athletes for update using (is_approved() and (coach_id = auth.uid() or is_admin()));
drop policy if exists a_del on athletes;
create policy a_del on athletes for delete using (is_approved() and (coach_id = auth.uid() or is_admin()));

drop policy if exists c_sel on competitions;
create policy c_sel on competitions for select using (is_approved());
drop policy if exists c_all on competitions;
create policy c_all on competitions for all using (is_admin()) with check (is_admin());

-- Тіркеуді тек өз баласына және тіркеу ашық кезде (админге — әрқашан)
create or replace function can_register(comp uuid, ath uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or (
    is_approved()
    and exists (select 1 from athletes where id = ath and coach_id = auth.uid())
    and exists (select 1 from competitions where id = comp and status = 'registration')
  )
$$;

drop policy if exists r_sel on registrations;
create policy r_sel on registrations for select using (is_approved());
drop policy if exists r_ins on registrations;
create policy r_ins on registrations for insert with check (can_register(competition_id, athlete_id));
drop policy if exists r_upd on registrations;
create policy r_upd on registrations for update using (can_register(competition_id, athlete_id));
drop policy if exists r_del on registrations;
create policy r_del on registrations for delete using (can_register(competition_id, athlete_id));

drop policy if exists b_sel on brackets;
create policy b_sel on brackets for select using (is_approved());
drop policy if exists b_all on brackets;
create policy b_all on brackets for all using (is_admin()) with check (is_admin());

drop policy if exists s_sel on settings;
create policy s_sel on settings for select using (is_approved());
drop policy if exists s_all on settings;
create policy s_all on settings for all using (is_admin()) with check (is_admin());

-- ===== API рұқсаттары (жоба «Grant API access» белгісіз құрылса да жұмыс істеуі үшін) =====
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on profiles, athletes, competitions, registrations, brackets, settings to authenticated;
grant execute on function is_admin(), is_approved(), can_register(uuid, uuid) to authenticated;

-- ===== 2-жаңарту =====

alter table athletes add column if not exists belt text default '';
alter table athletes add column if not exists photo text;          -- 3×4 сурет (шағын JPEG)
alter table athletes alter column birth_year drop not null;          -- тізіммен қосқанда кейін толтыруға болады

alter table brackets add column if not exists withdrawn jsonb not null default '{}';  -- {regId: 'Травма'}

-- Взнос чектері (Kaspi т.б.): сурет немесе PDF
create table if not exists receipts (
  registration_id uuid primary key references registrations on delete cascade,
  data text not null,
  mime text,
  uploaded_at timestamptz default now()
);
alter table receipts enable row level security;

-- Чекті тек сол баланың тренері (немесе главный тренер) жүктей/өшіре алады
create or replace function owns_registration(reg uuid) returns boolean language sql stable security definer set search_path = public as $$
  select is_admin() or (
    is_approved() and exists (
      select 1 from registrations r join athletes a on a.id = r.athlete_id
      where r.id = reg and a.coach_id = auth.uid()
    )
  )
$$;

drop policy if exists rc_sel on receipts;
create policy rc_sel on receipts for select using (is_approved());
drop policy if exists rc_ins on receipts;
create policy rc_ins on receipts for insert with check (owns_registration(registration_id));
drop policy if exists rc_upd on receipts;
create policy rc_upd on receipts for update using (owns_registration(registration_id));
drop policy if exists rc_del on receipts;
create policy rc_del on receipts for delete using (owns_registration(registration_id));

-- Тренер өз баласының «взнос төледі» белгісін жарыс кезінде де қоя алсын
drop policy if exists r_upd on registrations;
create policy r_upd on registrations for update using (owns_registration(id));

grant select, insert, update, delete on receipts to authenticated;
grant execute on function owns_registration(uuid) to authenticated;

-- ===== 3-жаңарту =====

-- Жарыстың взнос сомасы (бір бала үшін, теңгемен)
alter table competitions add column if not exists fee int not null default 0;

-- Главный тренер тренердің құпиясөзін жаңарта алады (тренер ұмытып қалса)
create or replace function admin_set_password(uid uuid, new_password text) returns void
language plpgsql security definer set search_path = public, extensions, auth as $$
begin
  if not is_admin() then raise exception 'Тек главный тренер өзгерте алады'; end if;
  if length(coalesce(new_password, '')) < 6 then raise exception 'Құпиясөз кемінде 6 таңба'; end if;
  update auth.users
     set encrypted_password = extensions.crypt(new_password, extensions.gen_salt('bf')),
         updated_at = now()
   where id = uid;
  if not found then raise exception 'Тренер табылмады'; end if;
end $$;
revoke all on function admin_set_password(uuid, text) from public, anon;
grant execute on function admin_set_password(uuid, text) to authenticated;

-- Vercel күн сайын шақыратын жеңіл функция (база ұйықтап қалмасын)
create or replace function keepalive() returns timestamptz language sql stable as $$ select now() $$;
grant execute on function keepalive() to anon, authenticated;
