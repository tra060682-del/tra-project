'use client';

import {useState} from 'react';

export function PasswordField({name='password',label='Password',autoComplete='current-password',minLength=8}:{name?:string;label?:string;autoComplete?:string;minLength?:number}){
  const [visible,setVisible]=useState(false);
  const inputId=`${name}-input`;
  return <div className="password-field"><label htmlFor={inputId}>{label}</label><span className="password-control"><input id={inputId} name={name} type={visible?'text':'password'} autoComplete={autoComplete} minLength={minLength} required aria-describedby={`${name}-requirements`}/><button type="button" onClick={()=>setVisible(value=>!value)} aria-pressed={visible} aria-label={visible?'Hide password':'Show password'}>{visible?'Hide':'Show'}</button></span><small id={`${name}-requirements`}>At least {minLength} characters</small></div>;
}
