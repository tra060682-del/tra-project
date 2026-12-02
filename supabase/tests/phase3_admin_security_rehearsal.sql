\set ON_ERROR_STOP on
create or replace function pg_temp.assert_true(ok boolean,message text) returns void language plpgsql as $$begin if not coalesce(ok,false) then raise exception 'ASSERTION_FAILED: %',message;end if;end$$;

insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at) values
('00000000-0000-0000-0000-000000000000','d0000000-0000-0000-0000-000000000001','authenticated','authenticated','admin.super1@example.test',crypt('Synthetic-Only-1',gen_salt('bf')),now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','d0000000-0000-0000-0000-000000000002','authenticated','authenticated','admin.super2@example.test',crypt('Synthetic-Only-1',gen_salt('bf')),now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','d0000000-0000-0000-0000-000000000003','authenticated','authenticated','admin.ordinary@example.test',crypt('Synthetic-Only-1',gen_salt('bf')),now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','d0000000-0000-0000-0000-000000000004','authenticated','authenticated','admin.invitee@example.test',crypt('Synthetic-Only-1',gen_salt('bf')),now(),'{}','{}',now(),now()),
('00000000-0000-0000-0000-000000000000','d0000000-0000-0000-0000-000000000005','authenticated','authenticated','admin.no-mfa@example.test',crypt('Synthetic-Only-1',gen_salt('bf')),now(),'{}','{}',now(),now());
insert into auth.mfa_factors(id,user_id,friendly_name,factor_type,status,created_at,updated_at) values
('e0000000-0000-0000-0000-000000000001','d0000000-0000-0000-0000-000000000001','Synthetic verified factor one','totp','verified',now(),now()),
('e0000000-0000-0000-0000-000000000002','d0000000-0000-0000-0000-000000000002','Synthetic verified factor two','totp','verified',now(),now());
insert into public.profiles(id,display_name) select id,'Phase 3 admin rehearsal' from auth.users where id::text like 'd0000000-%';
insert into public.user_roles(user_id,role) values
('d0000000-0000-0000-0000-000000000001','super_admin'),
('d0000000-0000-0000-0000-000000000002','super_admin'),
('d0000000-0000-0000-0000-000000000003','admin');

select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',false);
select pg_temp.assert_true(public.tra_has_permission('roles.manage','d0000000-0000-0000-0000-000000000001'),'super admin permission missing');
select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000003',false);
select pg_temp.assert_true(public.tra_has_permission('auctions.manage','d0000000-0000-0000-0000-000000000003'),'admin operational permission missing');
select pg_temp.assert_true(not public.tra_has_permission('roles.manage','d0000000-0000-0000-0000-000000000003'),'admin received protected permission');
select pg_temp.assert_true(not public.tra_has_permission('roles.manage','d0000000-0000-0000-0000-000000000001'),'admin inspected another user permission through helper parameter');
insert into public.user_permission_overrides(user_id,permission,effect,reason,created_by) values('d0000000-0000-0000-0000-000000000003','roles.manage','grant','Synthetic protected override attack','d0000000-0000-0000-0000-000000000001');
select pg_temp.assert_true(not public.tra_has_permission('roles.manage','d0000000-0000-0000-0000-000000000003'),'protected override escalated admin');
select pg_temp.assert_true(not has_table_privilege('anon','public.user_permission_overrides','SELECT'),'anonymous can read permission overrides');
select pg_temp.assert_true(not has_table_privilege('anon','public.account_invitations','SELECT'),'anonymous can read invitations');

begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000003',true);
do $$begin perform public.tra_manage_user_role(auth.uid(),'super_admin','grant','Forbidden self escalation attempt');raise exception 'ASSERTION_FAILED: admin escalated';exception when others then if sqlerrm not like '%PERMISSION_DENIED%' then raise;end if;end$$;rollback;
begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);
do $$begin perform public.tra_manage_user_role(auth.uid(),'super_admin','revoke','Forbidden self role mutation');raise exception 'ASSERTION_FAILED: self mutation succeeded';exception when others then if sqlerrm not like '%SELF_SUPER_ADMIN_CHANGE_FORBIDDEN%' then raise;end if;end$$;commit;

begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);select public.tra_manage_user_role('d0000000-0000-0000-0000-000000000003','advisor','grant','Authorised synthetic role grant');commit;
begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);
do $$begin perform public.tra_manage_user_role('d0000000-0000-0000-0000-000000000005','super_admin','grant','Synthetic grant without verified MFA');raise exception 'ASSERTION_FAILED: super admin granted without MFA';exception when others then if sqlerrm not like '%SUPER_ADMIN_IDENTITY_REQUIREMENTS_NOT_MET%' then raise;end if;end$$;rollback;
select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000003',false);
select pg_temp.assert_true(public.tra_has_permission('requests.manage','d0000000-0000-0000-0000-000000000003'),'audited role grant failed');
select pg_temp.assert_true(exists(select 1 from public.audit_events where action='access.role_grant' and entity_id='d0000000-0000-0000-0000-000000000003'),'role grant audit missing');

insert into auth.sessions(id,user_id,created_at,updated_at,aal) values('f0000000-0000-0000-0000-000000000003','d0000000-0000-0000-0000-000000000003',now(),now(),'aal1');
begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);select public.tra_set_account_status('d0000000-0000-0000-0000-000000000003','suspended','Synthetic account suspension test');commit;
select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000003',false);
select pg_temp.assert_true(not public.tra_account_is_active('d0000000-0000-0000-0000-000000000003'),'suspension did not take effect');
select pg_temp.assert_true(not exists(select 1 from auth.sessions where user_id='d0000000-0000-0000-0000-000000000003'),'suspension did not revoke Auth sessions');
begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000003',true);select pg_temp.assert_true((select count(*)=0 from public.user_roles),'suspended user retained private role visibility');rollback;
select pg_temp.assert_true(exists(select 1 from public.audit_events where action='access.status_changed' and entity_id='d0000000-0000-0000-0000-000000000003'),'suspension audit missing');
select pg_temp.assert_true(exists(select 1 from public.audit_events where action='access.status_changed' and entity_id='d0000000-0000-0000-0000-000000000003' and metadata->>'sessions_revoked'='1'),'session revocation count missing from audit');
begin;set local role authenticated;select set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);select public.tra_set_account_status('d0000000-0000-0000-0000-000000000003','active','Synthetic account reactivation test');commit;

do $$declare token text;begin perform set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000001',true);token:=public.tra_create_invitation('admin.invitee@example.test','admin',24);perform set_config('request.jwt.claim.sub','d0000000-0000-0000-0000-000000000004',true);perform public.tra_accept_invitation(token);begin perform public.tra_accept_invitation(token);raise exception 'ASSERTION_FAILED: invitation replay succeeded';exception when others then if sqlerrm not like '%INVITATION_INVALID%' then raise;end if;end;end$$;
select pg_temp.assert_true(exists(select 1 from public.user_roles where user_id='d0000000-0000-0000-0000-000000000004' and role='admin'),'invitation did not grant ordinary admin');
select pg_temp.assert_true(not exists(select 1 from public.account_invitations where role='super_admin'),'super admin invitation was created');
select 'phase3_admin_security' test_suite,'PASS' result;
