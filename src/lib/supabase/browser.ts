'use client';

import {createBrowserClient} from '@supabase/ssr';

let instance:ReturnType<typeof createBrowserClient>|undefined;

export function browserSupabase(){
  const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if(!url||!key)throw new Error('SUPABASE_NOT_CONFIGURED');
  return instance??=createBrowserClient(url,key);
}
