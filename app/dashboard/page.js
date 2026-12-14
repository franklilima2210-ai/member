import {cookies} from 'next/headers';
import {redirect} from 'next/navigation';
import {readToken} from '../../lib/auth';
import {isOwner,dashboardData} from '../../lib/store';
import {ITEMS} from '../../lib/catalog';
import Chrome from '../chrome';
export const dynamic='force-dynamic';
const title=id=>ITEMS.find(i=>i.id===id)?.title||id||'—';
const fmt=t=>t?new Date(t).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit'}):'nunca';
const EVENT_LABEL={login:'Entrou na área',download:'Baixou',grant:'Compra liberada',revoke:'Bloqueio/reembolso'};
export default async function Dashboard({searchParams}){
 const jar=await cookies(); const email=readToken(jar.get('np_session')?.value);
 if(!email)redirect('/login');
 if(!isOwner(email))redirect('/library'); // comprador comum nunca ve o dashboard
 const q=(await searchParams)?.q||'';
 const d=await dashboardData(q);
 const products=['guide','daily-rituals','healing-teas','village-pantry'];
 return(<Chrome active="dashboard" owner={true}>
  <h2>Dashboard do dono</h2>
  <p className="lead">Quem comprou, quem entrou e o que foi baixado.</p>
  {d.demo&&<p className="demo-note">⚠️ Modo demo: os compradores abaixo são dados de exemplo, só para você ver o visual. Com o banco conectado, aparecem os compradores reais.</p>}
  <div className="stats">
   <div className="stat"><strong>{d.totalBuyers}</strong><span>compradores</span></div>
   <div className="stat"><strong>{d.totalLogins}</strong><span>entradas na área</span></div>
   <div className="stat"><strong>{d.totalDownloads}</strong><span>downloads</span></div>
   <div className="stat"><strong>{d.totalRevokes}</strong><span>bloqueios/reembolsos</span></div>
  </div>
  <h3 className="section-title">Compras por produto</h3>
  <div className="table-wrap"><table>
   <thead><tr><th>Produto</th><th>Compras liberadas</th><th>Bloqueios/reembolsos</th></tr></thead>
   <tbody>{products.map(id=>(<tr key={id}><td>{title(id)}</td><td>{d.purchases[id]||0}</td><td>{d.revokes[id]||0}</td></tr>))}</tbody>
  </table></div>
  <h3 className="section-title">Downloads por arquivo</h3>
  <div className="table-wrap"><table>
   <thead><tr><th>Arquivo</th><th>Downloads</th></tr></thead>
   <tbody>{ITEMS.map(i=>(<tr key={i.id}><td>{i.title}</td><td>{d.downloads[i.id]||0}</td></tr>))}</tbody>
  </table></div>
  <h3 className="section-title">Compradores</h3>
  <form method="get" className="search">
   <input name="q" defaultValue={q} placeholder="Buscar por e-mail..."/>
   <button className="btn btn-forest" type="submit">Buscar</button>
  </form>
  <div className="table-wrap"><table>
   <thead><tr><th>E-mail</th><th>Produtos liberados</th><th>Compra</th><th>Último acesso</th><th>Logins</th><th>Downloads</th></tr></thead>
   <tbody>{d.buyers.map(b=>(<tr key={b.email}>
    <td>{b.email}</td>
    <td>{b.items.length?b.items.map(title).join(', '):'nenhum'}</td>
    <td>{fmt(b.firstPurchase)}</td>
    <td>{fmt(b.lastLogin)}</td>
    <td>{b.logins}</td><td>{b.downloads}</td>
   </tr>))}</tbody>
  </table></div>
  {d.buyers.length===0&&<p className="section-sub">Nenhum comprador encontrado para essa busca.</p>}
  <h3 className="section-title">Atividade recente</h3>
  <div className="table-wrap"><table>
   <thead><tr><th>Quando</th><th>O que</th><th>E-mail</th><th>Item</th></tr></thead>
   <tbody>{d.recentEvents.map((e,idx)=>(<tr key={idx}>
    <td>{fmt(e.created_at)}</td><td>{EVENT_LABEL[e.type]||e.type}</td><td>{e.email}</td><td>{e.item?title(e.item):'—'}</td>
   </tr>))}</tbody>
  </table></div>
 </Chrome>);
}
