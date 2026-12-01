import {cache} from 'react';
import {supabase} from '@/lib/supabase/server';
import {catalogue,type CatalogueArtwork} from '@/lib/catalogue';

const configured=()=>Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

export type PublicArtist={id:string;name:string;biography:string;statement:string;location:string;website:string;portrait:string|null;artworks:CatalogueArtwork[];isFixture?:boolean;isDemo?:boolean};
export type PublicCollection={id:string;slug:string;title:string;description:string;artworks:CatalogueArtwork[];isFixture?:boolean;isDemo?:boolean};
export type JournalEntry={id:string;slug:string;title:string;body:string;updatedAt:string};

export const publicArtists=cache(async():Promise<PublicArtist[]>=>{
  const {developmentDemoEnabled,developmentDemoArtists,publishedDevelopmentDemoArtworks}=await import('@/data/development-demo');
  if(developmentDemoEnabled)return developmentDemoArtists.filter(item=>item[4]==='approved').map(([id,name,location,biography])=>({id,name,location,biography,statement:'Fictional AI-labelled demonstration profile. Not a marketplace artist account.',website:'',portrait:null,artworks:publishedDevelopmentDemoArtworks.filter(work=>work.artistId===id),isDemo:true}));
  if(!configured())return [];
  try{
    const db=await supabase();
    const {data,error}=await db.from('artist_profiles').select('id,display_name,biography,artist_statement,city,state,country,website,profile_image_url').eq('status','approved').eq('public_visible',true).order('display_name');
    if(error||!data)return [];
    const works=await catalogue();
    return data.map(row=>({id:row.id,name:row.display_name||'tRA artist',biography:row.biography||'',statement:row.artist_statement||'',location:[row.city,row.state,row.country].filter(Boolean).join(', '),website:row.website||'',portrait:row.profile_image_url&&/^https:\/\//.test(row.profile_image_url)?row.profile_image_url:null,artworks:works.filter(work=>work.artistId===row.id)}));
  }catch{return []}
});

export const publicArtist=cache(async(id:string)=>(await publicArtists()).find(item=>item.id===id)??null);

export const publicCollections=cache(async():Promise<PublicCollection[]>=>{
  const {developmentDemoEnabled,publishedDevelopmentDemoArtworks}=await import('@/data/development-demo');
  if(developmentDemoEnabled){
    const take=(artforms:string[])=>publishedDevelopmentDemoArtworks.filter(work=>work.artforms.some(value=>artforms.includes(value)));
    return [
      {id:'demo-living-traditions',slug:'living-traditions-demo',title:'Living Traditions',description:'AI-labelled fictional demonstration collection. Not genuine marketplace inventory.',artworks:take(['Madhubani','Warli','Gond','Kalamkari']),isDemo:true},
      {id:'demo-sacred-narratives',slug:'sacred-narratives-demo',title:'Sacred Narratives',description:'AI-labelled fictional demonstration collection. Purchases and certificates are disabled.',artworks:take(['Pichwai','Tanjore','Pattachitra']),isDemo:true},
      {id:'demo-miniature-worlds',slug:'miniature-worlds-demo',title:'Miniature Worlds',description:'AI-labelled fictional demonstration collection for the development Worker only.',artworks:take(['Rajput Miniature','Mughal Miniature']),isDemo:true},
    ];
  }
  if(!configured())return [];
  try{
    const db=await supabase();
    const {data,error}=await db.from('collections').select('id,slug,title,description,collection_artworks(artwork_id,sort_order)').eq('is_published',true).order('sort_order');
    if(error||!data)return [];
    const works=await catalogue();
    return data.map(row=>{
      const joins=((row.collection_artworks as unknown as {artwork_id:string;sort_order:number}[]|null)??[]).sort((a,b)=>a.sort_order-b.sort_order);
      return {id:row.id,slug:row.slug,title:row.title,description:row.description||'',artworks:joins.map(join=>works.find(work=>work.id===join.artwork_id)).filter((work):work is CatalogueArtwork=>Boolean(work))};
    });
  }catch{return []}
});

export const publicCollection=cache(async(slug:string)=>(await publicCollections()).find(item=>item.slug===slug)??null);

export const journalEntries=cache(async():Promise<JournalEntry[]>=>{
  if(!configured())return [];
  try{
    const db=await supabase();
    const {data,error}=await db.from('content_pages').select('id,slug,title,body,updated_at').eq('is_published',true).like('slug','journal-%').order('updated_at',{ascending:false});
    if(error||!data)return [];
    return data.map(row=>({id:row.id,slug:String(row.slug).replace(/^journal-/,''),title:row.title,body:row.body,updatedAt:row.updated_at}));
  }catch{return []}
});

export const journalEntry=cache(async(slug:string)=>(await journalEntries()).find(item=>item.slug===slug)??null);

export const publicDataConfigured=configured;
