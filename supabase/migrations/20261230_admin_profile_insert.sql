BEGIN;
-- SECURITY DEFINER changes current_user; role retains the DB role selected by PostgREST.
-- Replace only the legacy check, preserving all student validation in the installed guard.
DO $migration$
DECLARE
  definition text := pg_get_functiondef('private.guard_game_users_insert()'::regprocedure);
  legacy constant text := $old$coalesce(current_setting('request.jwt.claim.role', true), '') = 'service_role'$old$;
  replacement constant text := $new$current_setting('role', true) = 'service_role'$new$;
BEGIN
  IF strpos(definition, replacement) > 0 THEN RETURN; END IF;
  IF strpos(definition, legacy) = 0 THEN RAISE EXCEPTION 'Unexpected student guard definition'; END IF;
  EXECUTE replace(definition, legacy, replacement);
END
$migration$;
create temp table check_profile as select * from public.game_users with no data;
create trigger check_insert before insert on check_profile for each row execute function private.guard_game_users_insert();
grant insert on check_profile to service_role, authenticated;
set local role service_role;
insert into check_profile(username,fullname,role,approved,history) values ('check_hs','Test','student',true,'[]');
set local role authenticated;
do $check$
begin
  begin
    insert into check_profile(username,fullname,role,approved,history) values ('check_hs','Test','student',true,'[]');
    raise exception 'unexpected approval';
  exception when insufficient_privilege then
    if sqlerrm <> 'student_profile_initial_values_invalid' then raise; end if;
  end;
end
$check$;
reset role;
drop table pg_temp.check_profile;
COMMIT;
