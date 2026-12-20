create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'))
  on conflict (id) do nothing;

  if not exists (select 1 from public.user_roles where role = 'admin')
     or exists (select 1 from public.admin_emails where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create or replace function public.admin_exists()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where role = 'admin')
$$;
grant execute on function public.admin_exists() to anon, authenticated, service_role;

create policy "Admins read site media" on storage.objects for select to authenticated
  using (bucket_id = 'site-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins upload site media" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site media" on storage.objects for update to authenticated
  using (bucket_id = 'site-media' and (select public.has_role((select auth.uid()), 'admin')))
  with check (bucket_id = 'site-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete site media" on storage.objects for delete to authenticated
  using (bucket_id = 'site-media' and (select public.has_role((select auth.uid()), 'admin')));
