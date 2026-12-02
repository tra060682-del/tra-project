# Phase 3 administrator access approval package

Status: frozen approval candidate for development project `ocstvctvmychromkcurw`. No remote database change is authorised by this document.

## Live development evidence for TRA-DEV-RBAC-001

- Project status: `ACTIVE_HEALTHY`.
- Exact target: `tra-development` / `ocstvctvmychromkcurw` / `ap-northeast-2`.
- Applied migration history: `202611050001`, `202611080001`, `202611090001`, `202611120001`, `202611120002`, `202611130001`, `202611130002`; this matches the rehearsed baseline.
- Public schema: 39 tables, matching the rehearsed baseline.
- Current `tra_role` labels: `artist`, `admin`, `intermediary`, `curator`, `collector`.
- Phase 3 tables `role_permissions`, `user_permission_overrides`, and `account_invitations`: absent, as expected before application.
- Public-schema lint at error level: no findings.
- Existing Supabase Auth accounts: two, both verified, with exact UUID/email pairs recorded below. Neither currently has a profile, MFA factor, or role.
- Proposed Super Admin: `e0adac64-6d58-48ee-8605-b3c36f1d7373` / `bharat.x.somaraju@gmail.com`.
- Proposed Admin: `610e5a3e-fd7a-4136-bc22-00e8a922cf10` / `tra060682@gmail.com`.
- Backup directory: `.local-backups/phase3/TRA-DEV-RBAC-001-20261201T235039Z/` (git-ignored and captured after both Auth accounts existed).
- Backup manifest SHA-256: `16DA63CD3A7BA1C2DCCF725AB282B91E84D13AEC90DBAED9DFCB3EF04D54D026`.
- Disposable restore of roles excluding the locally reserved `supabase_admin` statement, full user schema, and application data: PASS; 39 public tables restored; Phase 3 confirmed absent.

The full `data.sql` is retained for remote recovery. Its Supabase-managed Auth portion is not replayed into the disposable verifier because the local Auth image has a different managed-schema revision; `application-data.sql` provides the deterministic public and `emergent_staging` restoration test.

## Forward package

Apply in this exact order and in one database session whose target marker is set to `ocstvctvmychromkcurw:approved-development-only`:

1. `supabase/migrations/202611150100_phase3_role_enum.sql`
   - SHA-256: `738778A34E9BBE3F263D6466C7CFFF77BB24EA0511A2F3F338C79A518D84C22A`
2. `supabase/migrations/202611150101_phase3_auth_rbac.sql`
   - SHA-256: `59D3A60DD116D4F6B02639891997228F8BAD5A5AF8A317F29B26E9C8D934AE45`

The SHA-256 of the raw bytes of file 1 followed immediately by file 2 is `A32A1AB6A8B2B394497FC1DA362C3987EFB26E54D8B6EC5D4B33CA421ACD745E`.

The package is additive. It does not enable payments, live auctions, outbound email, or production access. The first file is separate because PostgreSQL enum additions must commit before the second file uses the new labels.

## Supporting operations

- Read-only verification: `docs/integration/sql/202611150190_phase3_verify.draft.sql`
  - SHA-256: `65C21FD1CA5A63BB52CCE69E4B1847E930CF9E287036A4702E85E2E7BA349DF9`
- Destructive rollback: `docs/integration/sql/202611150199_phase3_rollback.draft.sql`
  - SHA-256: `65F67088C1610E29E4BBF9C3CB3E5024F63A084E3A054044AF441B0E3E1F2BD3`

## Required approval record

The change record must contain all of the following before any remote write:

- exact project reference `ocstvctvmychromkcurw` and project name `tra-development`;
- both forward-file names and SHA-256 values above;
- selected candidate email and the exact Auth user UUID resolved read-only from that email;
- evidence that the Auth email is verified, the matching `public.profiles` row is active, and at least one MFA factor is verified;
- backup directory, backup-file SHA-256 values, and backup verification result;
- named human approver and a different named operator;
- change/ticket reference, reason, approval timestamp, maintenance window, and rollback owner;
- separate explicit approval for the migration and for the UUID-specific Super Admin bootstrap.

The operator must not be the approver. The candidate is selected by email during read-only inspection, but every write uses the approved UUID. Credentials, access tokens, database passwords, and MFA secrets must not appear in the record.

## Backup procedure

1. Confirm the CLI resolves only `ocstvctvmychromkcurw`; stop if the target name or reference differs.
2. Create a timestamped directory below `.local-backups/phase3/`. This path is git-ignored and must not be uploaded or committed.
3. Using the development database connection supplied securely at execution time, create three logical dumps following the Supabase backup procedure:
   - `roles.sql` with `supabase db dump --remote=<development-connection> --role-only`;
   - `schema.sql` with `supabase db dump --remote=<development-connection>`;
   - `data.sql` with `supabase db dump --remote=<development-connection> --data-only --use-copy`, excluding `storage.buckets_vectors` and `storage.vector_indexes` if present.
4. Export a read-only, minimal Auth evidence record containing only candidate UUID, normalized email, verification timestamp, profile status, and MFA verified/not-verified state. Do not export password hashes, factor secrets, tokens, or service credentials.
5. Record byte size and SHA-256 for every backup and evidence file in `manifest.sha256`.
6. Verify the dumps are non-empty and parse successfully. Rehearse restoration into a disposable local database, compare the public-table inventory and critical row counts, then destroy the disposable database.
7. Confirm a current Supabase platform backup or recovery point is visible when the development plan provides one. The logical files remain the migration-specific rollback evidence.

The forward migration does not modify Auth users or MFA factors. Account suspension after deployment deletes that user's `auth.sessions` rows transactionally and records the revoked-session count; those ephemeral sessions are intentionally not restored during rollback.

## Apply and verify procedure

1. Recalculate the two forward SHA-256 values and compare them byte-for-byte with this document.
2. Open one development database session and set `app.tra_phase3_target` to `ocstvctvmychromkcurw:approved-development-only`.
3. Apply `202611150100_phase3_role_enum.sql` and commit.
4. In the same target-verified session, apply `202611150101_phase3_auth_rbac.sql`.
5. Run the read-only verification SQL and record its output.
6. Execute the separately approved UUID-specific bootstrap transaction in `PHASE3_SUPER_ADMIN_BOOTSTRAP.md`.
7. Verify the bootstrap audit event, perform a fresh MFA-authenticated login, and test Super Admin and ordinary Admin access separately.
8. Only after database verification, enable `TRA_PHASE3_DATABASE_ENFORCEMENT_APPROVED=true` on `tra-development` and redeploy the application. Leave payment, live-auction, outbound-email, and private-media gates disabled.

## Rehearsal evidence

Disposable local rehearsal against the reconstructed 39-public-table development baseline:

- development foundation reconstruction: PASS;
- target guard rejects an unapproved session: PASS;
- exact two-file forward package: PASS;
- enum migration repeatability: PASS;
- baseline inventory preservation and new-table RLS: PASS;
- role and permission enforcement: PASS;
- ordinary Admin self-escalation and protected-override denial: PASS;
- cross-user helper-parameter isolation: PASS;
- verified-email, active-profile, and verified-MFA requirement for Super Admin grants: PASS;
- account suspension, Auth-session revocation, and audit count: PASS;
- invitation single-use and Super Admin invitation prohibition: PASS;
- rollback and baseline preservation: PASS.

Application evidence: TypeScript passed; 112 unit, 70 integration, and 17 security tests passed. The focused Chromium public/login suite passed 15 tests in the preceding login-layout verification.

## Rollback instructions

Rollback requires a separate approval because it drops Phase 3 tables, functions, policies, triggers, and profile columns.

1. Disable `TRA_PHASE3_DATABASE_ENFORCEMENT_APPROVED` and stop administrator mutations.
2. Capture failure evidence and a fresh post-failure logical backup.
3. Verify the approved rollback owner, project reference, backup manifest, and rollback SQL checksum.
4. In one development database session, set `app.tra_phase3_target` to `ocstvctvmychromkcurw:approved-development-only` and run `202611150199_phase3_rollback.draft.sql`.
5. Run `supabase/tests/phase35_rollback_verify.sql` or the equivalent read-only inventory checks.
6. Restore backed-up Phase 3 data only if the rollback owner determines it is required; never restore revoked Auth sessions.
7. Confirm public catalogue routes and all 27 demonstration paintings remain intact.

Rollback intentionally retains PostgreSQL enum labels because removing enum members requires a type/table rewrite. Audit rows already written to the pre-existing `audit_events` table are retained. Users whose sessions were revoked must authenticate again.
