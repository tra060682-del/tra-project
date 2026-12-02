select
  (select count(*)=42 from pg_tables where schemaname='public') as public_table_count_ok,
  (select count(*)=2 from public.profiles where id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10') and account_status='active') as profiles_ready,
  (select count(*)=0 from public.user_roles where user_id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10')) as roles_unassigned,
  (select count(*)=3 and bool_and(rowsecurity) from pg_tables where schemaname='public' and tablename in ('role_permissions','user_permission_overrides','account_invitations')) as phase3_rls_ok,
  (select count(*)=2 from public.audit_events where action='access.profile_provisioned' and metadata->>'change_reference'='TRA-DEV-RBAC-001') as profile_audit_ok;
