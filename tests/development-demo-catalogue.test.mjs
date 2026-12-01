import test from 'node:test';
import assert from 'node:assert/strict';
import {access,readFile} from 'node:fs/promises';

const read=path=>readFile(new URL(`../${path}`,import.meta.url),'utf8');

test('development demonstration catalogue preserves all seed records and review states',async()=>{
  const source=await read('src/data/development-demo.ts');
  const ids=[...source.matchAll(/\['(art-(?:\d{3}))'/g)].map(match=>match[1]);
  assert.deepEqual(ids,[...Array.from({length:24},(_,index)=>`art-${String(index+1).padStart(3,'0')}`),'art-101','art-102','art-103']);
  assert.equal((source.match(/'approved'/g)||[]).length>=24,true);
  for(const id of ['art-101','art-102','art-103'])assert.match(source,new RegExp(`\\['${id}'[^\\n]+?'pending'`));
  assert.match(source,/NEXT_PUBLIC_SITE_URL==='https:\/\/tra-development\.tra060682\.workers\.dev'/);
});

test('all 27 demonstrations have unique local images with retained attribution',async()=>{
  const source=await read('src/data/development-demo.ts');
  const rows=[...source.matchAll(/\['art-\d{3}'[^\n]+?'(\/media\/demo\/[^']+|[0-9a-f]{14}\.jpg)'/g)].map(match=>match[1]);
  assert.equal(rows.length,27);
  assert.equal(new Set(rows).size,27);
  assert.equal(rows.filter(path=>path.startsWith('/media/demo/')).length,1);
  assert.equal(rows.filter(path=>path.endsWith('.jpg')).length,26);
  await Promise.all(rows.map(path=>access(new URL(`../public${path.startsWith('/')?path:`/media/heritage/${path}`}`,import.meta.url))));
  assert.match(source,/temporary demonstration image/);
  assert.match(source,/Original AI-generated demonstration artwork/);
});

test('demonstration records cannot invoke marketplace commerce',async()=>{
  const [detail,auctions,catalogue]=await Promise.all([read('src/app/artworks/[slug]/page.tsx'),read('src/lib/auctions.ts'),read('src/lib/catalogue.ts')]);
  assert.match(detail,/Purchases, offers, bidding and genuine certificates are disabled/);
  assert.match(detail,/No certificate of authenticity is issued/);
  assert.match(auctions,/biddingEnabled:false/);
  assert.match(catalogue,/if\(developmentDemoEnabled\)return publishedDevelopmentDemoArtworks/);
});
