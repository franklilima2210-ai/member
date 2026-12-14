"use client";
import {useState} from 'react';
export default function Login(){
 const [email,setEmail]=useState('');const [msg,setMsg]=useState('');
 async function submit(e){e.preventDefault();
  const r=await fetch('/api/auth/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
  const d=await r.json(); setMsg(d.message||'Check your email.');}
 return(<div className="login"><img src="/mockups/guide.webp" alt="Natural Pharmacy" style={{width:180}}/>
 <h1>Welcome back</h1><p className="sub">Enter the email you used at checkout. We will send you a secure access link — no password needed.</p>
 <form onSubmit={submit}><input type="email" required placeholder="you@email.com" value={email} onChange={e=>setEmail(e.target.value)}/>
 <button className="btn" type="submit">Send my access link</button></form>
 {msg&&<p>{msg}</p>}</div>);}
