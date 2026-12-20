-- Roles
create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create policy "Users read own roles" on public.user_roles for select to authenticated
  using (user_id = (select auth.uid()));

-- Profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Read own profile or admin" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Admin e-mail allowlist
create table public.admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
grant select, insert, delete on public.admin_emails to authenticated;
grant all on public.admin_emails to service_role;
alter table public.admin_emails enable row level security;
create policy "Admins read admin emails" on public.admin_emails for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins add admin emails" on public.admin_emails for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins remove admin emails" on public.admin_emails for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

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

  if exists (select 1 from public.admin_emails where email = lower(new.email)) then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- updated_at helper
create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Plans
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) <= 80),
  speed_mbps integer not null check (speed_mbps > 0),
  price_cents integer check (price_cents is null or price_cents >= 0),
  description text not null default '' check (char_length(description) <= 400),
  technology text not null default 'Fibra óptica' check (char_length(technology) <= 80),
  extra_info text not null default '' check (char_length(extra_info) <= 400),
  category text not null default 'residencial' check (category in ('residencial', 'empresarial')),
  is_active boolean not null default true,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index plans_sort_idx on public.plans (sort_order, speed_mbps);
grant select on public.plans to anon;
grant select, insert, update, delete on public.plans to authenticated;
grant all on public.plans to service_role;
alter table public.plans enable row level security;
create policy "Public reads active plans" on public.plans for select to anon using (is_active);
create policy "Signed-in reads active plans, admins all" on public.plans for select to authenticated
  using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert plans" on public.plans for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update plans" on public.plans for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete plans" on public.plans for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger plans_set_updated_at before update on public.plans
  for each row execute function public.set_updated_at();

create table public.plan_features (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id) on delete cascade,
  label text not null check (char_length(label) between 1 and 120),
  sort_order integer not null default 0
);
create index plan_features_plan_id_idx on public.plan_features (plan_id, sort_order);
grant select on public.plan_features to anon;
grant select, insert, update, delete on public.plan_features to authenticated;
grant all on public.plan_features to service_role;
alter table public.plan_features enable row level security;
create policy "Anyone reads plan features" on public.plan_features for select to anon, authenticated using (true);
create policy "Admins insert plan features" on public.plan_features for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update plan features" on public.plan_features for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete plan features" on public.plan_features for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Coverage
create table public.coverage_regions (
  id uuid primary key default gen_random_uuid(),
  state text not null check (char_length(state) = 2),
  city text not null check (char_length(city) between 1 and 120),
  neighborhood text check (neighborhood is null or char_length(neighborhood) <= 120),
  status text not null default 'available' check (status in ('available', 'coming_soon', 'unavailable')),
  notes text not null default '' check (char_length(notes) <= 400),
  created_at timestamptz not null default now()
);
create index coverage_regions_city_idx on public.coverage_regions (state, city);
grant select on public.coverage_regions to anon;
grant select, insert, update, delete on public.coverage_regions to authenticated;
grant all on public.coverage_regions to service_role;
alter table public.coverage_regions enable row level security;
create policy "Anyone reads coverage regions" on public.coverage_regions for select to anon, authenticated using (true);
create policy "Admins insert coverage regions" on public.coverage_regions for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update coverage regions" on public.coverage_regions for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete coverage regions" on public.coverage_regions for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.coverage_requests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  phone text not null check (char_length(phone) between 8 and 20),
  cep text not null check (char_length(cep) = 8),
  state text not null check (char_length(state) = 2),
  city text not null check (char_length(city) between 1 and 120),
  neighborhood text not null check (char_length(neighborhood) between 1 and 120),
  street text not null check (char_length(street) between 1 and 160),
  number text not null check (char_length(number) between 1 and 20),
  complement text check (complement is null or char_length(complement) <= 120),
  auto_result text not null default 'pending' check (auto_result in ('available', 'coming_soon', 'unavailable', 'pending')),
  matched_region_id uuid references public.coverage_regions(id) on delete set null,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'unavailable')),
  created_at timestamptz not null default now()
);
create index coverage_requests_created_idx on public.coverage_requests (created_at desc);
create index coverage_requests_region_idx on public.coverage_requests (matched_region_id);
grant insert on public.coverage_requests to anon;
grant select, insert, update, delete on public.coverage_requests to authenticated;
grant all on public.coverage_requests to service_role;
alter table public.coverage_requests enable row level security;
create policy "Anyone submits coverage requests" on public.coverage_requests for insert to anon, authenticated
  with check (status = 'new');
create policy "Admins read coverage requests" on public.coverage_requests for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update coverage requests" on public.coverage_requests for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete coverage requests" on public.coverage_requests for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Leads (contact messages and started sign-ups)
create table public.leads (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'plan_interest')),
  name text check (name is null or char_length(name) <= 120),
  phone text check (phone is null or char_length(phone) <= 20),
  message text check (message is null or char_length(message) <= 1500),
  plan_id uuid references public.plans(id) on delete set null,
  plan_label text check (plan_label is null or char_length(plan_label) <= 160),
  status text not null default 'new' check (status in ('new', 'contacted', 'closed')),
  created_at timestamptz not null default now()
);
create index leads_created_idx on public.leads (kind, created_at desc);
create index leads_plan_id_idx on public.leads (plan_id);
grant insert on public.leads to anon;
grant select, insert, update, delete on public.leads to authenticated;
grant all on public.leads to service_role;
alter table public.leads enable row level security;
create policy "Anyone submits leads" on public.leads for insert to anon, authenticated
  with check (status = 'new');
create policy "Admins read leads" on public.leads for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update leads" on public.leads for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete leads" on public.leads for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Site settings (single row holding editable texts, links and contact data)
create table public.site_settings (
  id text primary key default 'main' check (id = 'main'),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone reads site settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins insert site settings" on public.site_settings for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update site settings" on public.site_settings for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create trigger site_settings_set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();

-- Banners (replaceable images per slot)
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  slot text not null unique check (char_length(slot) <= 60),
  image_url text not null check (char_length(image_url) <= 1000),
  alt text not null default '' check (char_length(alt) <= 200),
  updated_at timestamptz not null default now()
);
grant select on public.banners to anon;
grant select, insert, update, delete on public.banners to authenticated;
grant all on public.banners to service_role;
alter table public.banners enable row level security;
create policy "Anyone reads banners" on public.banners for select to anon, authenticated using (true);
create policy "Admins insert banners" on public.banners for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update banners" on public.banners for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete banners" on public.banners for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create trigger banners_set_updated_at before update on public.banners
  for each row execute function public.set_updated_at();

-- Instagram posts
create table public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  image_url text not null check (char_length(image_url) <= 1000),
  link_url text not null default 'https://www.instagram.com/guiganet_/' check (char_length(link_url) <= 1000),
  caption text not null default '' check (char_length(caption) <= 300),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index instagram_posts_sort_idx on public.instagram_posts (sort_order, created_at desc);
grant select on public.instagram_posts to anon;
grant select, insert, update, delete on public.instagram_posts to authenticated;
grant all on public.instagram_posts to service_role;
alter table public.instagram_posts enable row level security;
create policy "Public reads active instagram posts" on public.instagram_posts for select to anon using (is_active);
create policy "Signed-in reads active posts, admins all" on public.instagram_posts for select to authenticated
  using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert instagram posts" on public.instagram_posts for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update instagram posts" on public.instagram_posts for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')))
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete instagram posts" on public.instagram_posts for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

-- Seed
insert into public.site_settings (id, data) values ('main', '{}'::jsonb);

insert into public.plans (id, name, speed_mbps, description, category, is_featured, sort_order) values
  ('00000000-0000-0000-0000-000000000100', 'Fibra 100', 100, 'Para navegar, estudar e assistir no dia a dia.', 'residencial', false, 1),
  ('00000000-0000-0000-0000-000000000200', 'Fibra 200', 200, 'Para a casa em que várias pessoas usam a internet ao mesmo tempo.', 'residencial', false, 2),
  ('00000000-0000-0000-0000-000000000300', 'Fibra 300', 300, 'Para quem trabalha de casa, joga online e assiste em alta definição.', 'residencial', false, 3),
  ('00000000-0000-0000-0000-000000000500', 'Fibra 500', 500, 'Nossa maior velocidade, para muitos aparelhos conectados.', 'residencial', true, 4);

insert into public.plan_features (plan_id, label, sort_order)
select p.id, f.label, f.sort_order
from public.plans p
cross join (values ('Conexão por fibra óptica', 1), ('Atendimento pelo WhatsApp', 2)) as f(label, sort_order);
