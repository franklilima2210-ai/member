import './globals.css';
import {cookies} from 'next/headers';
import {readToken} from '../lib/auth';
import {isOwner} from '../lib/store';
export const metadata={title:'Natural Pharmacy — Members Area'};
export default async function Layout({children}){
 const jar=await cookies(); const owner=isOwner(readToken(jar.get('np_session')?.value));
 return(<html lang="en"><body>
<header className="top"><a className="brand" href="/library">🌿 Natural Pharmacy</a>
<nav><a href="/library">My Library</a><a href="/library#extras">Extras</a>{owner&&<a href="/dashboard">Dashboard</a>}</nav></header>
<main>{children}</main>
<footer>Natural Pharmacy · Your guides, ready whenever you need them.</footer>
</body></html>);}
