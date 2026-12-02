import {MfaPanel} from '@/components/mfa-panel';
import {requireAuthenticated} from '@/lib/auth';

type Props={searchParams:Promise<{next?:string}>};
export const metadata={title:'Secure your account'};

function safeNext(value:string|undefined){return value?.startsWith('/')&&!value.startsWith('//')?value:'/workspace'}

export default async function Mfa({searchParams}:Props){
  const {user}=await requireAuthenticated();
  const nextPath=safeNext((await searchParams).next);
  return <section className="section mfa-page"><header><p className="eyebrow">ACCOUNT SECURITY</p><h1>Two-step verification.</h1><p className="intro">Protect {user.email||'your account'} with a time-based authenticator code before accessing administrator tools.</p></header><div className="login-card"><MfaPanel nextPath={nextPath}/></div></section>;
}
