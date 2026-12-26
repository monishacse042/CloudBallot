create index on public.elections(status);
create index on public.candidates(election_id);
create index on public.profiles(department, academic_year);
create index on public.admin_activity(created_at desc);
