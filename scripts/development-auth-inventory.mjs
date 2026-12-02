import {execFileSync} from 'node:child_process';
import {createClient} from '@supabase/supabase-js';

const projectRef='ocstvctvmychromkcurw';
const projectUrl=`https://${projectRef}.supabase.co`;
const forbiddenRefs=new Set(['aewoiynwpyqawiluwlkj']);
if(forbiddenRefs.has(projectRef))throw new Error('Production target refused');

const cliOutput=process.platform==='win32'
  ?execFileSync(process.env.ComSpec||'cmd.exe',['/d','/s','/c',`npx.cmd --yes supabase@latest projects api-keys --remote=${projectRef} --output-format json`],{encoding:'utf8',stdio:['ignore','pipe','pipe']})
  :execFileSync('npx',['--yes','supabase@latest','projects','api-keys',`--remote=${projectRef}`,'--output-format','json'],{encoding:'utf8',stdio:['ignore','pipe','pipe']});
const parsed=JSON.parse(cliOutput);
if(parsed?.target?.project_ref!==projectRef||parsed?.target?.project_name!=='tra-development')throw new Error('Development target verification failed');
const key=parsed.keys?.find(item=>item.id==='service_role'&&item.type==='legacy')?.api_key;
if(!key||key.includes('·'))throw new Error('A usable development admin key was not returned');
const claims=JSON.parse(Buffer.from(key.split('.')[1],'base64url').toString('utf8'));
if(claims.ref!==projectRef||claims.role!=='service_role')throw new Error('Development credential claims failed verification');

const admin=createClient(projectUrl,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const users=[];
for(let page=1;;page+=1){
  const {data,error}=await admin.auth.admin.listUsers({page,perPage:1000});
  if(error)throw error;
  users.push(...data.users);
  if(data.users.length<1000)break;
}
const {data:profiles,error:profileError}=await admin.from('profiles').select('*');
if(profileError)throw profileError;
const profileById=new Map((profiles??[]).map(profile=>[profile.id,profile]));
const {data:roleRows,error:roleError}=await admin.from('user_roles').select('user_id,role');
if(roleError)throw roleError;
const rolesById=new Map();
for(const row of roleRows??[])rolesById.set(row.user_id,[...(rolesById.get(row.user_id)??[]),row.role]);
const inventory=[];
for(const user of users.sort((a,b)=>(a.email??'').localeCompare(b.email??''))){
  const {data,error}=await admin.auth.admin.mfa.listFactors({userId:user.id});
  if(error)throw error;
  const factors=data?.factors??[];
  const profile=profileById.get(user.id);
  inventory.push({
    uuid:user.id,
    email:user.email??null,
    email_verified:Boolean(user.email_confirmed_at),
    profile_exists:Boolean(profile),
    profile_status:profile?.account_status??(profile?'active (pre-Phase-3 baseline)':'missing'),
    verified_mfa_factors:factors.filter(factor=>factor.status==='verified').length,
    total_mfa_factors:factors.length,
    roles:rolesById.get(user.id)??[],
  });
}
console.log(JSON.stringify({project_ref:projectRef,project_name:'tra-development',account_count:inventory.length,accounts:inventory},null,2));
