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

test('all 27 demonstrations use registered AI masters and optimized WebP images',async()=>{
  const [source,register]=await Promise.all([read('src/data/development-demo.ts'),read('src/data/demo-ai-generation-register.ts')]);
  const rows=[...source.matchAll(/\['art-\d{3}'[^\n]+?'(\/media\/demo\/[^']+)'/g)].map(match=>match[1]);
  assert.equal(rows.length,27);
  assert.equal(new Set(rows).size,27);
  assert.equal(rows.filter(path=>path.endsWith('.webp')).length,27);
  const masters=[...register.matchAll(/'(art-(?:\d{3})[^']+\.png)'/g)].map(match=>match[1]);
  assert.equal(masters.length,27);
  assert.equal(new Set(masters).size,27);
  await Promise.all([
    ...rows.map(path=>access(new URL(`../public${path}`,import.meta.url))),
    ...masters.map(path=>access(new URL(`../public/media/demo/${path}`,import.meta.url))),
  ]);
  assert.doesNotMatch(source,/temporary demonstration image|\/media\/heritage\//);
  assert.match(source,/Original AI-generated demonstration artwork/);
  assert.match(register,/OpenAI built-in ImageGen/);
});

test('demonstration records cannot invoke marketplace commerce',async()=>{
  const [detail,auctions,catalogue]=await Promise.all([read('src/app/artworks/[slug]/page.tsx'),read('src/lib/auctions.ts'),read('src/lib/catalogue.ts')]);
  assert.match(detail,/Purchases, offers, bidding and genuine certificates are disabled/);
  assert.match(detail,/No certificate of authenticity is issued/);
  assert.match(auctions,/biddingEnabled:false/);
  assert.match(catalogue,/if\(developmentDemoEnabled\)return publishedDevelopmentDemoArtworks/);
});
