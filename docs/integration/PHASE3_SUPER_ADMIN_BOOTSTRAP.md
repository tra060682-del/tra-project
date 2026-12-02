# Phase 3 Super Admin bootstrap

No migration, signup flow or email rule assigns the first Super Admin. Bootstrap requires explicit approval after the Phase 3 database proposal is applied to the development project.

## Required approvals

- Named approver and named operator must be different people.
- Confirm the exact Supabase project reference is `ocstvctvmychromkcurw`.
- Confirm the candidate UUID and verified email directly in Supabase Auth; do not select by email in the write statement.
- Confirm the candidate profile is active and has at least one `auth.mfa_factors` row whose status is `verified`.
- Record the ticket/change reference and reason. Never paste access tokens into the ticket or repository.
- Record the approver, operator, approval timestamp, exact UUID, exact email, both migration SHA-256 checksums and backup manifest checksum before execution.
- The approver must provide the privileged-account approval; the separate named operator executes and records the transaction. One person cannot fill both roles.

## One-time development transaction

Replace the placeholders only in the approved database session. This is a runbook snippet, not a migration:

```sql
begin;
select set_config('app.tra_phase3_target','ocstvctvmychromkcurw:approved-development-only',true);
select u.id,u.email,u.email_confirmed_at,p.account_status,
       exists(select 1 from auth.mfa_factors f where f.user_id=u.id and f.status='verified') as verified_mfa
from auth.users u join public.profiles p on p.id=u.id
where u.id = '<approved-user-uuid>'::uuid for update of u,p;
-- Operator must verify exactly one expected row, the exact approved email, a non-null
-- email_confirmed_at, account_status='active', and verified_mfa=true before continuing.
insert into public.user_roles(user_id,role) values('<approved-user-uuid>'::uuid,'super_admin') on conflict do nothing;
insert into public.audit_events(actor_id,action,entity_type,entity_id,metadata)
values(null,'access.super_admin_bootstrapped','user','<approved-user-uuid>'::uuid,
       jsonb_build_object('change_reference','<approved-change-reference>',
                          'approver','<approver-identifier>',
                          'operator','<operator-identifier>',
                          'migration_package_sha256','<combined-package-checksum>'));
commit;
```

Immediately verify the role through a fresh MFA-authenticated login, verify `/admin/access`, inspect the audit row, and test a prohibited Admin escalation. If any check fails, revoke the new row in a separately approved transaction. Once one Super Admin exists, all later changes use `tra_manage_user_role`; the bootstrap procedure must not be repeated. Suspending or reactivating a privileged account requires a new two-person approval record.

