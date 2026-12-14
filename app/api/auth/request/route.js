import {makeToken} from '../../../../lib/auth';
export async function POST(req){
 const body=await req.json().catch(()=>({})); const email=String(body.email||'').trim().toLowerCase();
 if(!email||!email.includes('@'))return Response.json({message:'Enter a valid email.'},{status:400});
 const link=`${process.env.APP_URL||'http://localhost:3000'}/api/auth/verify?token=${makeToken(email)}`;
 if(process.env.RESEND_API_KEY){
  const sent=await fetch('https://api.resend.com/emails',{method:'POST',
   headers:{Authorization:`Bearer ${process.env.RESEND_API_KEY}`,'Content-Type':'application/json'},
   body:JSON.stringify({from:process.env.EMAIL_FROM,to:email,subject:'Your Natural Pharmacy access link',
    html:`<p>Click to enter your library:</p><p><a href="${link}">Enter my library</a></p><p>This link expires in 30 minutes.</p>`})});
  if(!sent.ok)return Response.json({message:'We could not send the access link right now. Please try again in a minute.'},{status:502});
  return Response.json({message:'Access link sent. Check your email.'});
 }
 console.log('DEV access link:',link);
 return Response.json({message:'Dev mode: access link printed in the server terminal.'});
}
