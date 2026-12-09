create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  birth_date date,
  adult_consent_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant all on table public.profiles to service_role;

comment on table public.profiles is '성인 확인용 프로필. RLS를 켜고 anon, authenticated 정책은 두지 않는다. 접근은 NestJS만 한다.';
