import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {readToken} from '../../lib/auth';
import {entitlements,isOwner} from '../../lib/store';
import {ITEMS} from '../../lib/catalog';
import Chrome from '../chrome';
import {Leaf} from '../leaf';
export const dynamic='force-dynamic';
const BONUS_SUB={bonus1:'25 plants to grow at home',bonus2:'The golden ritual at 7 PM',bonus3:'Practical plan + shopping list',bonus4:'The plant safety traffic light'};
const EXTRA={
 'daily-rituals':{cover:'cover-rituals',title:"The Elder's Daily Rituals",sub:'Morning & evening plant routines',desc:'Simple rituals to start and end the day with the plants — the companion for turning recipes into a daily habit.',price:'US$ 9.90'},
 'healing-teas':{cover:'cover-teas',title:'50 Healing Teas',sub:'Tea recipes, cup by cup',desc:'The tea collection: which leaf, how much, how long to steep — calm, digestion, sleep and more, cup by cup.',price:'US$ 7.90'},
 'village-pantry':{cover:'cover-pantry',title:'The Village Pantry',sub:'What to keep at home',desc:'The village pantry list: the roots, leaves and jars worth keeping on your shelf so a recipe is never out of reach.',price:'US$ 7.90'},
};
export default async function Library(){
 const jar=await cookies(); const email=readToken(jar.get('np_session')?.value);
 if(!email)redirect('/login');
 const owned=new Set(await entitlements(email));
 const guide=ITEMS[0], bonuses=ITEMS.slice(1,5), extras=ITEMS.slice(5);
 return(<Chrome active="library" owner={isOwner(email)}>
  <h2>Welcome to your library</h2>
  <p className="lead">Everything you bought is here. Tap Download, save the file on your phone or computer, and print it if you like — the letters are big and easy to read.</p>
  <section className="hero">
   <div className="hero-cover"><img src={guide.img} alt="Natural Pharmacy guide"/></div>
   <div>
    <span className="tag">Your main guide</span>
    <h3>Natural Pharmacy</h3>
    <p>210 Medicinal Plant Recipes for Everyday Well-Being — organized by discomfort, with large letters and a clickable index.</p>
    <div className="hero-meta"><span>210 recipes</span><span>PDF · print-ready</span></div>
    {owned.has('guide')
     ?<a className="btn btn-gold" href="/api/download/guide">Download the guide</a>
     :<p>Your purchase is being confirmed. Refresh in a minute.</p>}
   </div>
  </section>
  <h3 className="section-title">Your 4 free bonuses</h3>
  <p className="section-sub">Included with your guide — download them all.</p>
  <div className="bonus-grid">{bonuses.map(i=>(
   <div className="bonus-card" key={i.id}>
    <img src={i.img} alt={i.title}/>
    <h4>{i.title}</h4><p>{BONUS_SUB[i.id]}</p>
    {owned.has(i.id)
     ?<a className="btn btn-forest btn-full" href={`/api/download/${i.id}`}>Download</a>
     :<p>Unlocks with your guide purchase.</p>}
   </div>))}
  </div>
  <h3 className="section-title" id="extras">Extras for your library</h3>
  <p className="section-sub">Small companion guides that go deeper into one theme at a time.</p>
  <p className="extras-note">Each extra is unlocked separately, only after its own purchase is confirmed. Buying the guide alone does not unlock them.</p>
  <div className="extras-grid">{extras.map(i=>{const x=EXTRA[i.id];const has=owned.has(i.id);return(
   <div className="extra-card" key={i.id}>
    <div className={`extra-cover ${x.cover}`}><Leaf/><h4>{x.title}</h4><p>{x.sub}</p></div>
    <div className="extra-body">
     {has?<div className="state-tag state-owned">✓ In your library</div>
         :<div className="state-tag state-locked">🔒 Not in your library yet</div>}
     <p>{x.desc}</p>
     {!has&&<div className="price-row"><span className="price">{x.price}</span><span className="price-note">one-time · yours forever</span></div>}
     {has?<a className="btn btn-forest btn-full" href={`/api/download/${i.id}`}>Download</a>
        :(process.env[i.buyEnv]
          ?<a className="btn btn-buy btn-full" href={process.env[i.buyEnv]}>Add to my library</a>
          :<p>Available as an extra at checkout.</p>)}
    </div>
   </div>);})}
  </div>
 </Chrome>);}
