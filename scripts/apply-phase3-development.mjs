import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const projectRef='ocstvctvmychromkcurw';
const targetMarker=`${projectRef}:approved-development-only`;
const migrations=[
  {version:'202611150100',path:'supabase/migrations/202611150100_phase3_role_enum.sql',sha256:'738778A34E9BBE3F263D6466C7CFFF77BB24EA0511A2F3F338C79A518D84C22A'},
  {version:'202611150101',path:'supabase/migrations/202611150101_phase3_auth_rbac.sql',sha256:'59D3A60DD116D4F6B02639891997228F8BAD5A5AF8A317F29B26E9C8D934AE45'},
];
const backupManifest='.local-backups/phase3/TRA-DEV-RBAC-001-20261201T235039Z/manifest.sha256';
const backupManifestSha='16DA63CD3A7BA1C2DCCF725AB282B91E84D13AEC90DBAED9DFCB3EF04D54D026';
const sha=body=>createHash('sha256').update(body).digest('hex').toUpperCase();
const run=(command,args,options={})=>execFileSync(command,args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],...options});
const cli=args=>{
  if(args.some(value=>!/^[A-Za-z0-9_./:=\\-]+$/.test(String(value))))throw new Error('Unsafe CLI argument refused');
  return process.platform==='win32'
    ?run(process.env.ComSpec||'cmd.exe',['/d','/s','/c',['npx.cmd','--yes','supabase@latest','--yes',...args].join(' ')])
    :run('npx',['--yes','supabase@latest','--yes',...args]);
};

if(sha(await readFile(backupManifest))!==backupManifestSha)throw new Error('Backup manifest checksum mismatch');
for(const migration of migrations)if(sha(await readFile(migration.path))!==migration.sha256)throw new Error(`Migration checksum mismatch: ${migration.version}`);

const work=await mkdtemp(join(tmpdir(),'tra-phase3-development-'));
const executeFile=path=>cli(['db','query',`--remote=${projectRef}`,'--file',path]);
try{
  const preflight=join(work,'preflight.sql');
  await writeFile(preflight,`do $$begin
    if to_regclass('public.profiles') is null or to_regclass('public.user_roles') is null or to_regclass('public.audit_events') is null then raise exception 'TRA_PHASE3_PREFLIGHT_FAILED';end if;
    if to_regclass('public.role_permissions') is not null or to_regclass('public.user_permission_overrides') is not null or to_regclass('public.account_invitations') is not null then raise exception 'TRA_PHASE3_ALREADY_PRESENT';end if;
    if (select count(*) from pg_tables where schemaname='public')<>39 then raise exception 'TRA_PHASE3_BASELINE_COUNT_MISMATCH';end if;
    if (select count(*) from auth.users where (id,email) in (('e0adac64-6d58-48ee-8605-b3c36f1d7373'::uuid,'bharat.x.somaraju@gmail.com'),('610e5a3e-fd7a-4136-bc22-00e8a922cf10'::uuid,'tra060682@gmail.com')) and email_confirmed_at is not null)<>2 then raise exception 'TRA_PHASE3_AUTH_IDENTITY_MISMATCH';end if;
    if exists(select 1 from public.user_roles where user_id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10')) then raise exception 'TRA_PHASE3_UNEXPECTED_EXISTING_ROLE';end if;
  end$$;select 'TRA_PHASE3_PREFLIGHT_PASS' result;`);
  console.log(executeFile(preflight));

  for(const migration of migrations){
    const wrapper=join(work,`${migration.version}.sql`);
    await writeFile(wrapper,`select set_config('app.tra_phase3_target','${targetMarker}',false);\n${await readFile(migration.path,'utf8')}`);
    console.log(executeFile(wrapper));
  }

  const profiles=join(work,'profiles.sql');
  await writeFile(profiles,`begin;
    select set_config('app.tra_phase3_target','${targetMarker}',true);
    do $$begin if current_setting('app.tra_phase3_target',true) is distinct from '${targetMarker}' then raise exception 'TRA_PHASE3_TARGET_NOT_APPROVED';end if;end$$;
    insert into public.profiles(id,display_name)
    select id,coalesce(nullif(raw_user_meta_data->>'display_name',''),split_part(email,'@',1)) from auth.users
    where (id,email) in (('e0adac64-6d58-48ee-8605-b3c36f1d7373'::uuid,'bharat.x.somaraju@gmail.com'),('610e5a3e-fd7a-4136-bc22-00e8a922cf10'::uuid,'tra060682@gmail.com')) and email_confirmed_at is not null
    on conflict(id) do nothing;
    do $$begin if (select count(*) from public.profiles where id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10') and account_status='active')<>2 then raise exception 'TRA_PHASE3_PROFILE_PROVISION_FAILED';end if;end$$;
    insert into public.audit_events(actor_id,action,entity_type,entity_id,metadata) values
      (null,'access.profile_provisioned','user','e0adac64-6d58-48ee-8605-b3c36f1d7373',jsonb_build_object('change_reference','TRA-DEV-RBAC-001','approver','Bharat Somaraju','operator','Sujana Hari')),
      (null,'access.profile_provisioned','user','610e5a3e-fd7a-4136-bc22-00e8a922cf10',jsonb_build_object('change_reference','TRA-DEV-RBAC-001','approver','Bharat Somaraju','operator','Sujana Hari'));
  commit;`);
  console.log(executeFile(profiles));

  console.log(cli(['migration','repair',`--remote=${projectRef}`,'--status','applied',...migrations.map(migration=>migration.version)]));
  const verify=join(work,'verify.sql');
  await writeFile(verify,`select count(*)=42 public_table_count_ok from pg_tables where schemaname='public';
    select count(*)=2 profiles_ready from public.profiles where id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10') and account_status='active';
    select count(*)=0 roles_unassigned from public.user_roles where user_id in ('e0adac64-6d58-48ee-8605-b3c36f1d7373','610e5a3e-fd7a-4136-bc22-00e8a922cf10');
    select count(*)=3 and bool_and(rowsecurity) rls_ok from pg_tables where schemaname='public' and tablename in ('role_permissions','user_permission_overrides','account_invitations');
    select count(*)=2 profile_audit_ok from public.audit_events where action='access.profile_provisioned' and metadata->>'change_reference'='TRA-DEV-RBAC-001';`);
  console.log(cli(['db','query',`--remote=${projectRef}`,'--read-only','--file',verify]));
  console.log('TRA Phase 3 development migration and profile provisioning: PASS');
}finally{
  await rm(work,{recursive:true,force:true});
}
