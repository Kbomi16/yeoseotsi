revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke all on all functions in schema public from anon, authenticated;

alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke all on functions from anon, authenticated;

comment on schema public is '앱 테이블은 RLS를 켜고 anon, authenticated 공개 정책을 만들지 않는다. 데이터 접근은 NestJS만 한다.';
