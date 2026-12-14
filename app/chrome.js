import {Leaf} from './leaf';
export default function Chrome({active,owner,children}){
 return(<>
 <header className="site-header">
  <a className="wordmark" href="/library"><span className="logo-circle"><Leaf/></span>Natural Pharmacy</a>
  <nav className="site-nav">
   <a href="/library" className={active==='library'?'active':''}>My Library</a>
   <a href="/library#extras" className={active==='extras'?'active':''}>Extras</a>
   {owner&&<a href="/dashboard" className={active==='dashboard'?'active':''}>Dashboard</a>}
  </nav>
  <div className="header-right">
   <div className="who"><strong>Your library</strong><span>member access</span></div>
   <span className="avatar"><Leaf color="#06231a"/></span>
  </div>
 </header>
 <main className="page-body">{children}</main>
 <footer className="site-footer">
  <p className="guarantee">Every extra is covered by the same 7-day guarantee.</p>
  <p>Natural Pharmacy · member area</p>
  <form method="post" action="/api/auth/signout"><button className="signout" type="submit">Sign out</button></form>
  <div className="pattern-band"></div>
 </footer>
 </>);
}
