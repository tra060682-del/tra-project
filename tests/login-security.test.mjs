import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');

test('login defaults to the authorised role landing path and validates explicit destinations',async()=>{
  const actions=await read('src/app/auth/actions.ts');
  assert.match(actions,/requested\?safeNext\(requested,context\.landingPath\):context\.landingPath/);
  assert.match(actions,/candidate\.startsWith\('\/'\)&&!candidate\.startsWith\('\/\/'\)/);
  assert.match(actions,/context\.accountStatus!=='active'/);
  assert.match(actions,/await db\.auth\.signOut\(\)/);
});

test('login provides recovery, accessible password visibility, and no embedded credentials',async()=>{
  const [page,password]=await Promise.all([read('src/app/login/page.tsx'),read('src/components/password-field.tsx')]);
  assert.match(page,/href="\/forgot-password"/);
  assert.match(page,/value=\{next\|\|''\}/);
  assert.match(password,/aria-label=\{visible\?'Hide password':'Show password'\}/);
  assert.match(password,/autoComplete=\{autoComplete\}/);
  assert.doesNotMatch(page,/defaultValue=|password\s*[:=]\s*['"][^'"]+/i);
});
