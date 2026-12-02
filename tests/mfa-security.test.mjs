import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import test from 'node:test';

const read=path=>readFile(path,'utf8');

test('MFA enrollment and challenge use the signed-in browser session without privileged credentials',async()=>{
  const [panel,browser]=await Promise.all([read('src/components/mfa-panel.tsx'),read('src/lib/supabase/browser.ts')]);
  for(const value of ['mfa.enroll','mfa.challengeAndVerify','mfa.listFactors','getAuthenticatorAssuranceLevel'])assert.match(panel,new RegExp(value.replace('.','\\.')));
  assert.match(browser,/NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY/);
  assert.doesNotMatch(panel+browser,/service.?role|sb_secret_|console\.(?:log|debug)/i);
});

test('privileged roles fail closed unless the current session is AAL2',async()=>{
  const [auth,actions,page]=await Promise.all([read('src/lib/auth.ts'),read('src/app/auth/actions.ts'),read('src/app/security/mfa/page.tsx')]);
  assert.match(auth,/privilegedMfaRequired/);
  assert.match(auth,/currentAal!==['"]aal2['"]/);
  assert.match(actions,/nextAal===['"]aal2['"]/);
  assert.match(page,/requireAuthenticated/);
});

test('MFA next destinations and one-time codes are constrained',async()=>{
  const [page,panel]=await Promise.all([read('src/app/security/mfa/page.tsx'),read('src/components/mfa-panel.tsx')]);
  assert.match(page,/startsWith\('\/'\).*startsWith\('\/\/'\)/s);
  assert.match(panel,/\^\\d\{6\}\$/);
  assert.match(panel,/autoComplete="one-time-code"/);
});
