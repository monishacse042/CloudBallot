create function public.is_active() returns boolean language sql security definer stable set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and account_status = 'active') $$;
create function public.is_admin() returns boolean language sql security definer stable set search_path = '' as
$$ select exists(select 1 from public.profiles where id = auth.uid() and role = 'admin' and account_status = 'active') $$;

alter table public.profiles enable row level security;
alter table public.elections enable row level security;
alter table public.candidates enable row level security;

revoke all on public.profiles, public.elections, public.candidates from anon, authenticated;
grant select, delete on public.profiles to authenticated;
grant update (full_name, student_id, department, academic_year, account_status) on public.profiles to authenticated; -- role cannot be changed
grant select, insert, update, delete on public.elections, public.candidates to authenticated;

create policy p_read on public.profiles for select to authenticated using (id = auth.uid() or public.is_admin());
create policy p_edit on public.profiles for update to authenticated using ((id = auth.uid() and account_status = 'active') or public.is_admin());
create policy p_del on public.profiles for delete to authenticated using (public.is_admin() and role = 'student');
create policy e_read on public.elections for select to authenticated using (public.is_active());
create policy e_admin on public.elections for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy c_read on public.candidates for select to authenticated using (public.is_active());
create policy c_admin on public.candidates for all to authenticated using (public.is_admin()) with check (public.is_admin());

alter table public.departments enable row level security;
alter table public.admin_activity enable row level security;
grant select on public.departments, public.admin_activity to authenticated;
create policy d_read on public.departments for select to authenticated using (public.is_active());
create policy a_read on public.admin_activity for select to authenticated using (public.is_admin());

-- Sets updated_at; only admins can change account status.
create function public.touch() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_table_name = 'profiles' and not public.is_admin() then new.account_status := old.account_status; end if;
  return new;
end $$;
-- Logs admin changes in the database, so the browser cannot skip or fake them.
create function public.log_admin() returns trigger language plpgsql security definer set search_path = '' as $$
declare r jsonb := to_jsonb(coalesce(new, old));
begin
  if public.is_admin() then
    insert into public.admin_activity(admin_id, action, description)
    values (auth.uid(), tg_op || ' ' || tg_table_name, coalesce(r->>'title', r->>'full_name', ''));
  end if;
  return null;
end $$;
create trigger t_profiles before update on public.profiles for each row execute function public.touch();
create trigger l_profiles after insert or update or delete on public.profiles for each row execute function public.log_admin();
create trigger t_elections before update on public.elections for each row execute function public.touch();
create trigger l_elections after insert or update or delete on public.elections for each row execute function public.log_admin();
create trigger t_candidates before update on public.candidates for each row execute function public.touch();
create trigger l_candidates after insert or update or delete on public.candidates for each row execute function public.log_admin();
