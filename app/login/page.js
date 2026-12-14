"use client";
import {useState} from 'react';
import {Leaf} from '../leaf';
export default function Login(){
 const [email,setEmail]=useState('');const [msg,setMsg]=useState('');
 async function submit(e){e.preventDefault();
  const r=await fetch('/api/auth/request',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
  const d=await r.json(); setMsg(d.message||'Check your email.');}
 return(<div className="login-wrap"><div className="login-card">
  <section className="login-art">
   <span className="wordmark"><span className="logo-circle"><Leaf/></span>Natural Pharmacy</span>
   <h2>Your guides are waiting for you, <em>friend.</em></h2>
   <p>Sign in with the same e-mail you used at checkout and download everything you bought — the guide, the bonuses and your extras.</p>
   <img src="/mockups/guide.webp" alt="Natural Pharmacy guide"/>
  </section>
  <section className="login-form">
   <h2>Welcome back</h2>
   <p className="sub">Enter the e-mail you used at checkout. We will send you a secure access link — no password needed.</p>
   <form onSubmit={submit}>
    <div className="field">
     <label htmlFor="email">E-mail</label>
     <input id="email" type="email" required placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)}/>
    </div>
    <button className="btn btn-forest btn-full" type="submit">Send my access link</button>
   </form>
   {msg&&<p className="login-msg">{msg}</p>}
   <div className="just-bought">Just bought? Your access e-mail is on its way. Check your inbox (and the spam folder) — it arrives right after your payment is approved.</div>
  </section>
 </div></div>);}
