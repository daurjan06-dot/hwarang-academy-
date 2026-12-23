-- HWARANG CUP — 3-жаңарту: взнос сомасы, құпиясөзді жаңарту, базаны «ояту».
-- Supabase → SQL Editor → толық қойып, Run. Қайта іске қосуға болады (зиянсыз).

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
