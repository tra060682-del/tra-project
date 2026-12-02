'use client';

import Link from 'next/link';
import {useEffect,useState} from 'react';
import {browserSupabase} from '@/lib/supabase/browser';

type View='loading'|'enrol'|'verify'|'complete';

export function MfaPanel({nextPath}:{nextPath:string}){
  const [view,setView]=useState<View>('loading');
  const [factorId,setFactorId]=useState('');
  const [pendingFactorId,setPendingFactorId]=useState('');
  const [qrCode,setQrCode]=useState('');
  const [code,setCode]=useState('');
  const [message,setMessage]=useState('');
  const [busy,setBusy]=useState(false);

  async function refresh(){
    setMessage('');
    const db=browserSupabase();
    const [{data:factors,error:factorError},{data:aal,error:aalError}]=await Promise.all([db.auth.mfa.listFactors(),db.auth.mfa.getAuthenticatorAssuranceLevel()]);
    if(factorError||aalError){setMessage('Multi-factor security status could not be loaded. Please sign in again.');setView('enrol');return}
    if(aal.currentLevel==='aal2'){setView('complete');return}
    const verified=factors.totp[0];
    if(verified){setFactorId(verified.id);setView('verify');return}
    const pending=factors.all.find((factor:{factor_type:string;status:string;id:string})=>factor.factor_type==='totp'&&factor.status==='unverified');
    setPendingFactorId(pending?.id??'');setView('enrol');
  }

  useEffect(()=>{void refresh()},[]);

  async function enrol(){
    setBusy(true);setMessage('');
    const db=browserSupabase();
    if(pendingFactorId){const {error}=await db.auth.mfa.unenroll({factorId:pendingFactorId});if(error){setMessage('The previous incomplete enrollment could not be cleared. Sign in again and retry.');setBusy(false);return}}
    const {data,error}=await db.auth.mfa.enroll({factorType:'totp',friendlyName:'tRA development administrator'});
    if(error){setMessage('Authenticator enrollment could not be started. Sign in again and retry.');setBusy(false);return}
    setFactorId(data.id);setQrCode(data.totp.qr_code);setView('verify');setBusy(false);
  }

  async function verify(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!/^\d{6}$/.test(code)){setMessage('Enter the current six-digit code from your authenticator app.');return}
    setBusy(true);setMessage('');
    const {error}=await browserSupabase().auth.mfa.challengeAndVerify({factorId,code});
    if(error){setMessage('That code could not be verified. Wait for a new code and try again.');setBusy(false);return}
    window.location.assign(nextPath);
  }

  if(view==='loading')return <p role="status">Checking account security…</p>;
  if(view==='complete')return <div className="mfa-complete"><p role="status"><strong>Multi-factor authentication is active for this session.</strong></p><Link className="button" href={nextPath}>Continue securely →</Link></div>;
  return <div className="mfa-panel">
    {message&&<p className="form-message form-error" role="alert">{message}</p>}
    {view==='enrol'&&<div><h2>Connect an authenticator app</h2><p>Use a TOTP authenticator application controlled only by you. No password or authenticator secret is sent to tRA staff.</p><button className="button" type="button" onClick={enrol} disabled={busy}>{busy?'Preparing…':pendingFactorId?'Restart secure enrollment':'Generate secure QR code'}</button></div>}
    {view==='verify'&&<div><h2>{qrCode?'Scan and verify':'Enter your authenticator code'}</h2>{qrCode&&<><p>Scan this one-time enrollment QR code with your authenticator application.</p><div className="mfa-qr"><img src={qrCode} alt="Authenticator enrollment QR code" width="240" height="240"/></div></>}<form className="auth-form" onSubmit={verify}><label>Six-digit authenticator code<input name="code" value={code} onChange={event=>setCode(event.target.value.replace(/\D/g,'').slice(0,6))} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} required/></label><button className="button" disabled={busy||!factorId}>{busy?'Verifying…':'Verify and continue →'}</button></form></div>}
  </div>;
}
