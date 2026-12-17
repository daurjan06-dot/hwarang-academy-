-- HWARANG CUP — 2-жаңарту: белбеу, 3×4 фото, взнос чегі, сеткадан шығу.
-- Supabase → SQL Editor → толық қойып, Run. Қайта іске қосуға болады (зиянсыз).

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
