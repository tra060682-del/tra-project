import Image from 'next/image';
import {mediaById} from '@/data/approved-media';
const toneMedia:Record<string,string>={lotus:'ravi-varma-lady',forest:'jahangir-jadrup',earth:'bharat-mata',water:'kalighat-vishnu',saffron:'pichwai'};
export function Art({tone,title,className='',src,credit}:{tone:string;title:string;className?:string;src?:string|null;credit?:string}){const media=mediaById(toneMedia[tone]||'tagore-face');return <div className={`art art-${tone} ${className}`} role="img" aria-label={`${title}. ${src?'AI-labelled demonstration image':media.alt}`}><Image src={src||media.src} alt="" fill sizes="(max-width: 700px) 100vw, 50vw"/><small>{src?(credit||'AI-LABELLED DEVELOPMENT DEMONSTRATION'):`${media.license} · HERITAGE REFERENCE`}</small></div>}
