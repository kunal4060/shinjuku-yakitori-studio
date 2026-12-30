import Link from 'next/link';
import {env} from 'cloudflare:workers';
import {permissions} from '../permissions';
import {loadMenu} from '../../lib/publish';
import {Brand} from '../Elements';
import MenuEditor from './MenuEditor';
import './admin.css';

export const dynamic='force-dynamic';
export const metadata={title:'Menu editor | Shinjuku Yakitori',robots:{index:false,follow:false}};
export default async function Admin({searchParams}:{searchParams:Promise<{error?:string}>}){
 const {error}=await searchParams;
 const {owner,signedIn}=await permissions();
 const live=owner?await loadMenu(env.DB!).catch(()=>null):null;
 if(live)return <MenuEditor initial={live}/>;
 return <main className="gate">
   <Brand/><div>
    <span className="eyeline">Menu editor</span>
    <h2>{owner?'Menu unavailable':'Owner access'}</h2>
    <p>{owner?'The saved menu couldn’t load. Your last publication is unchanged.':signedIn?'Only the designated restaurant owner can make changes.':'Manage dishes, prices and today’s picks.'}</p>
    {owner?<a className="btn red" href="/admin">Try again</a>:signedIn?
     <form method="post" action="/api/admin-login"><button className="btn red" name="action" value="logout">Sign out</button></form>:
     <form method="post" action="/api/admin-login" className="login">
       <label>Owner password<input type="password" name="password" required autoComplete="current-password"/></label>
       {error==='login'&&<div role="alert" className="error">Couldn’t sign in. Check your password and try again.</div>}
       <button className="btn red" type="submit">Sign in</button>
     </form>}
    <Link className="inline" href="/">View restaurant</Link>
   </div>
 </main>;
}
