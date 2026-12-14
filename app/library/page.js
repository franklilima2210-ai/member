import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {readToken} from '../../lib/auth';
import {entitlements} from '../../lib/store';
import {ITEMS} from '../../lib/catalog';
export const dynamic='force-dynamic';
function Card({item,owned}){
 return(<div className={"card"+(owned?"":" locked")}>
  {item.img&&<img src={item.img} alt={item.title}/>}
  <h3>{item.title}</h3><p>{item.sub}</p>
  {owned?<a className="btn" href={`/api/download/${item.id}`}>⬇ Download</a>
   :<><div className="price">{item.price}</div>
     {process.env[item.buyEnv]?<a className="btn buy" href={process.env[item.buyEnv]}>YES, ADD THIS</a>:<p className="sub">Available as an extra at checkout.</p>}</>}
 </div>);}
export default async function Library(){
 const jar=await cookies(); const email=readToken(jar.get('np_session')?.value);
 if(!email)redirect('/login');
 const owned=new Set(await entitlements(email));
 const guide=ITEMS[0], bonuses=ITEMS.slice(1,5), extras=ITEMS.slice(5);
 return(<>
  <h1>My Library</h1><p className="sub">Hello, {email}. Click and download your guides.</p>
  <section className="hero"><img src={guide.img} alt={guide.title}/>
   <div><h2 style={{marginTop:0}}>{guide.title}</h2><p className="sub">{guide.sub}</p>
   {owned.has('guide')?<a className="btn" href="/api/download/guide">⬇ Download the guide</a>
    :<p className="sub">Your purchase is being confirmed. Refresh in a minute.</p>}</div></section>
  <h2>Your bonuses</h2>
  <div className="grid">{bonuses.map(i=><Card key={i.id} item={i} owned={owned.has(i.id)}/>)}</div>
  <h2 id="extras">Extras for your library</h2>
  <p className="sub">Each extra unlocks only after its own purchase is confirmed.</p>
  <div className="grid">{extras.map(i=><Card key={i.id} item={i} owned={owned.has(i.id)}/>)}</div>
 </>);}
