import {cache} from 'react';
import {supabase} from '@/lib/supabase/server';
export {formatInr} from '@/lib/currency';

export type AuctionLot={id:string;auctionTitle:string;auctionSlug:string;lotNumber:number;title:string;artist:string;description:string;medium:string;dimensions:string;year:string;startsAt:string;endsAt:string;openingPaise:number;incrementPaise:number;currentPaise:number|null;reserveMet:boolean|null;bidCount:number;status:'live'|'upcoming'|'completed';tone:string;imageUrl:string|null;imageCredit?:string;biddingEnabled:boolean};
const n=(value:unknown)=>typeof value==='number'?value:Number(value||0);

export const getAuctionLots=cache(async():Promise<AuctionLot[]>=>{
  const {developmentDemoEnabled,publishedDevelopmentDemoArtworks}=await import('@/data/development-demo');
  if(developmentDemoEnabled){
    const ids=['art-011','art-002','art-007','art-015','art-008','art-010','art-003','art-004','art-005'];
    const now=Date.now();
    return ids.map((artworkId,index)=>{const art=publishedDevelopmentDemoArtworks.find(item=>item.id===artworkId)!;const phase=index<3?'live':index<6?'upcoming':'completed';const startsAt=phase==='live'?now-3_600_000:phase==='upcoming'?now+(index-2)*86_400_000:now-(index-4)*86_400_000;const endsAt=phase==='live'?now+86_400_000:phase==='upcoming'?startsAt+86_400_000:now-3_600_000;return {id:`demo-auction-${String(index+1).padStart(2,'0')}`,auctionTitle:'Development demonstration auction',auctionSlug:'development-demonstration',lotNumber:index+1,title:art.title,artist:art.artist,description:`AI-labelled fictional demonstration lot. ${art.description}`,medium:art.medium,dimensions:art.size,year:art.year,startsAt:new Date(startsAt).toISOString(),endsAt:new Date(endsAt).toISOString(),openingPaise:Math.round(art.price*.7),incrementPaise:index<3?500000:200000,currentPaise:phase==='live'?Math.round(art.price*.85):null,reserveMet:null,bidCount:phase==='live'?index+2:0,status:phase,tone:['forest','water','lotus','earth'][index%4],imageUrl:art.imageUrls[0],imageCredit:art.rightsLabel,biddingEnabled:false};});
  }
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return [];
  try{
    const db=await supabase();
    const {data,error}=await db.from('public_auction_lots').select('*').order('starts_at',{ascending:true});
    if(error||!data)return [];
    const now=Date.now();
    return data.map((row:Record<string,unknown>)=>({id:String(row.id),auctionTitle:String(row.auction_title),auctionSlug:String(row.auction_slug),lotNumber:n(row.lot_number),title:String(row.artwork_title),artist:String(row.artist_name||'Artist'),description:String(row.artwork_description||''),medium:'Original artwork',dimensions:[row.width_cm,row.height_cm].filter(Boolean).join(' × ')+' cm',year:String(row.year_created||'—'),startsAt:String(row.starts_at),endsAt:String(row.ends_at),openingPaise:n(row.opening_paise),incrementPaise:n(row.increment_paise),currentPaise:row.current_paise===null?null:n(row.current_paise),reserveMet:row.disclose_reserve_status?Boolean(row.reserve_met):null,bidCount:n(row.bid_count),status:Date.parse(String(row.starts_at))>now?'upcoming':Date.parse(String(row.ends_at))<=now?'completed':'live',tone:['forest','water','lotus','earth'][n(row.lot_number)%4],imageUrl:row.image_url?String(row.image_url):null,biddingEnabled:false}));
  }catch{return []}
});
export const getAuctionLot=cache(async(id:string)=>(await getAuctionLots()).find(lot=>lot.id===id)??null);
