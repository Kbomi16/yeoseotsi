create table public.blocked_domains (
  domain text primary key,
  reason text not null
);

insert into public.blocked_domains (domain, reason) values
  ('gmail.com', '개인 메일'),
  ('googlemail.com', '개인 메일'),
  ('naver.com', '개인 메일'),
  ('daum.net', '개인 메일'),
  ('hanmail.net', '개인 메일'),
  ('kakao.com', '개인 메일'),
  ('nate.com', '개인 메일'),
  ('outlook.com', '개인 메일'),
  ('hotmail.com', '개인 메일'),
  ('live.com', '개인 메일'),
  ('msn.com', '개인 메일'),
  ('yahoo.com', '개인 메일'),
  ('icloud.com', '개인 메일'),
  ('me.com', '개인 메일'),
  ('mac.com', '개인 메일'),
  ('proton.me', '개인 메일'),
  ('protonmail.com', '개인 메일'),
  ('aol.com', '개인 메일'),
  ('hanmail.com', '개인 메일');

create table public.email_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email_normalized text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  sent_count integer not null default 0,
  send_window_started_at timestamptz not null default now(),
  last_sent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint email_codes_attempts_nonnegative check (attempts >= 0),
  constraint email_codes_sent_count_nonnegative check (sent_count >= 0)
);

create table public.work_verifications (
  user_id uuid primary key references auth.users (id) on delete cascade,
  company_domain text not null,
  email_hash text not null unique,
  method text not null,
  verified_at timestamptz not null default now(),
  expires_at timestamptz,
  constraint work_verifications_method_check check (method in ('email', 'badge'))
);

alter table public.blocked_domains enable row level security;
alter table public.email_codes enable row level security;
alter table public.work_verifications enable row level security;

revoke all on table public.blocked_domains from anon, authenticated;
revoke all on table public.email_codes from anon, authenticated;
revoke all on table public.work_verifications from anon, authenticated;

grant all on table public.blocked_domains to service_role;
grant all on table public.email_codes to service_role;
grant all on table public.work_verifications to service_role;

comment on table public.blocked_domains is '개인 메일 도메인 차단 목록. RLS를 켜고 anon, authenticated 정책은 두지 않는다.';
comment on table public.email_codes is '회사 이메일 인증 코드. 코드는 해시로만 저장하고 10분 뒤 만료한다.';
comment on table public.work_verifications is '재직 인증 결과. 이메일 원문 대신 회사 도메인과 이메일 해시만 남긴다.';
