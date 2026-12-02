import {execFileSync} from 'node:child_process';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,relative,sep} from 'node:path';

const requested=process.argv[2];
if(!requested)throw new Error('Backup directory argument is required');
const root=resolve('.local-backups','phase3'),directory=resolve(requested);
const rel=relative(root,directory);
if(rel.startsWith('..')||rel.includes(`..${sep}`)||rel==='')throw new Error('Backup path is outside the Phase 3 backup root');

const files={roles:resolve(directory,'roles.sql'),schema:resolve(directory,'schema.sql'),data:resolve(directory,'data.sql'),applicationData:resolve(directory,'application-data.sql')};
for(const path of Object.values(files))if(!(await readFile(path)).length)throw new Error(`Backup file is empty: ${path}`);

const container='supabase_db_tra-project';
const run=(command,args,options={})=>execFileSync(command,args,{encoding:'utf8',stdio:['ignore','pipe','pipe'],...options});
const cli=args=>process.platform==='win32'?run(process.env.ComSpec||'cmd.exe',['/d','/s','/c',['npx.cmd','--yes','supabase@latest',...args].join(' ')]):run('npx',['--yes','supabase@latest',...args]);
const sqlBody=body=>run('docker',['exec','-i',container,'psql','-X','-v','ON_ERROR_STOP=1','-U','postgres','-d','postgres'],{input:body,stdio:['pipe','pipe','pipe']});
const configPath='supabase/config.toml',original=await readFile(configPath,'utf8');
const isolated=original.replace(/(\[db\.migrations\][\s\S]*?\benabled\s*=\s*)true/,'$1false');
let started=false;
try{
  if(isolated===original)throw new Error('Could not disable automatic migrations for backup verification');
  await writeFile(configPath,isolated);
  try{cli(['start','-x','realtime,storage-api,imgproxy,postgres-meta,studio,edge-runtime,logflare,vector,supavisor']);}
  finally{await writeFile(configPath,original)}
  started=true;
  const localRoles=(await readFile(files.roles,'utf8')).split(/\r?\n/).filter(line=>!line.includes('ALTER ROLE "supabase_admin"')).join('\n');
  sqlBody(localRoles);
  for(const path of [files.schema,files.applicationData])sqlBody(await readFile(path,'utf8'));
  const result=sqlBody("select count(*) public_tables from pg_tables where schemaname='public';select count(*) staging_tables from pg_tables where schemaname='emergent_staging';select to_regclass('public.role_permissions') is null phase3_not_yet_applied;");
  if(!/public_tables[\s\S]*\n\s*39\s*\n/.test(result))throw new Error(`Restored public-table count mismatch: ${result}`);
  if(!/phase3_not_yet_applied[\s\S]*\n\s*t\s*\n/.test(result))throw new Error(`Backup unexpectedly contains Phase 3 objects: ${result}`);
  console.log('Backup SQL parse and disposable restore: PASS');
  console.log('Restored public table baseline: PASS (39)');
  console.log('Pre-Phase-3 state: PASS');
}finally{
  await writeFile(configPath,original);
  if(started){try{cli(['stop','--no-backup'])}catch{console.error('Local cleanup failed; run npx supabase stop --no-backup.')}}
}
