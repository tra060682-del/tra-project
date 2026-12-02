import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';

const container='supabase_db_tra-project';
const run=(command,args,options={})=>execFileSync(command,args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],...options});
const sqlBody=body=>run('docker',['exec','-i',container,'psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input:body,stdio:['pipe','pipe','pipe']});
const sql=async(path,prefix='')=>sqlBody(`${prefix}\n${await readFile(path,'utf8')}`);
const cli=args=>process.platform==='win32'?run(process.env.ComSpec||'cmd.exe',['/d','/s','/c',['npx.cmd','--yes','supabase@latest',...args].join(' ')]):run('npx',['--yes','supabase@latest',...args]);
const configPath='supabase/config.toml';
const original=await readFile(configPath,'utf8');
const isolated=original.replace(/(\[db\.migrations\][\s\S]*?\benabled\s*=\s*)true/,'$1false');
const phase3="select set_config('app.tra_phase3_target','ocstvctvmychromkcurw:approved-development-only',false);";
const results=[];
let started=false;

try{
  if(isolated===original)throw new Error('Could not disable automatic migrations for isolated rehearsal');
  await writeFile(configPath,isolated);
  try{cli(['start','-x','realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor']);}
  finally{await writeFile(configPath,original)}
  started=true;
  for(const path of ['supabase/migrations/202611080001_production_compatible_baseline.sql','supabase/migrations/202611090001_artist_auth.sql','supabase/migrations/202611120001_auction_lobby.sql','supabase/migrations/202611120002_auction_hardening.sql','supabase/migrations/202611130001_phase1_roles.sql','supabase/migrations/202611130002_phase1_marketplace.sql'])await sql(path);
  results.push('Development foundation reconstruction: PASS');
  const snapshot=await sql('supabase/tests/phase35_inventory_snapshot.sql');
  results.push(`Baseline inventory snapshot: PASS (${snapshot.match(/\n\s*(\d+)\s*\n/)?.[1]??'count captured'} public tables)`);
  let rejected=false;
  try{await sql('supabase/migrations/202611150101_phase3_auth_rbac.sql')}
  catch(error){rejected=/TRA_PHASE3_TARGET_NOT_APPROVED/.test(`${error.stderr||error.message}`)}
  if(!rejected)throw new Error('Phase 3 target guard did not fail closed');
  results.push('Development target guard: PASS');
  await sql('supabase/migrations/202611150100_phase3_role_enum.sql',phase3);
  await sql('supabase/migrations/202611150101_phase3_auth_rbac.sql',phase3);
  results.push('Minimal two-file forward package: PASS');
  await sql('supabase/migrations/202611150100_phase3_role_enum.sql',phase3);
  results.push('Enum migration repeatability: PASS');
  await sql('supabase/tests/phase35_inventory_verify.sql');
  results.push('Baseline inventory preservation and new-table RLS: PASS');
  await sql('supabase/tests/phase3_admin_security_rehearsal.sql');
  results.push('RBAC, escalation, suspension, invitation and audit controls: PASS');
  await sql('docs/integration/sql/202611150199_phase3_rollback.draft.sql',phase3);
  await sql('supabase/tests/phase35_rollback_verify.sql');
  results.push('Rollback and baseline preservation: PASS');
  console.log(results.join('\n'));
}catch(error){
  const safe=`${error.stdout||''}\n${error.stderr||error.message||error}`.replace(/(?:eyJ|sb_)[A-Za-z0-9._-]+/g,'[REDACTED]');
  console.error(safe.slice(-12000));process.exitCode=1;
}finally{
  await writeFile(configPath,original);
  if(started){try{cli(['stop','--no-backup'])}catch{console.error('Local cleanup failed; run npx supabase stop --no-backup.')}}
}
