'use client';
import {useCallback,useEffect,useRef,useState} from 'react';
import {ShoppingBag,Menu as Hamburger,ArrowDown,CalendarDays,MapPin,Clock3,Phone,Copy,Check,Navigation,Play} from 'lucide-react';
import {Brand,Seal,Whatsapp,Dialog} from './Elements';
import {FilmButton,Film,Gung,Gatherings} from './Experience';
import Menu,{type Cart,type MenuControl} from './Menu';
import Requests,{type RequestKind} from './Requests';
import Gallery from './Gallery';
import {puneNow,summarize,rupees} from '../lib/kitchen';
import {readCart,reconcile} from '../lib/preferences';
import type {Catalog} from '../lib/seed';
import {CountUp} from './Micro';

const address='Unit 104, Solitaire Business Hub, Balewadi High Street, Baner, Pune, Maharashtra 411045';
const place=encodeURIComponent('Shinjuku Yakitori, '+address);
const maps='https://www.google.com/maps/search/?api=1&query='+place;
const directions='https://www.google.com/maps/dir/?api=1&destination='+place;
const links=[['menu','Menu'],['about','Our Story'],['gung','Gung The Palace'],['gallery','Gallery'],['location','Visit Us']];
const storageKey='shinjuku-order-v1';
function Hero({chat,open,play}:{chat:()=>void;open?:boolean;play:()=>void}){
 return <>
  <section className="hero" aria-labelledby="headline">
   <div className="art" aria-hidden="true">
    <picture>
     <source media="(max-width: 700px)" srcSet="/images/noren-small.webp"/>
     <img className="print" alt="" src="/images/noren.webp" width="1536" height="1024" fetchPriority="high"/>
    </picture>
   </div>
   <div className="wrap"><div className="hero-copy">
    <div className="kicker"><span/>Japanese Izakaya <i/> Baner, Pune</div>
    <h1 id="headline"><span>Shinjuku</span> <span>Yakitori<Seal/></span></h1>
    <p>Charcoal-grilled skewers, sushi and Korean favourites from Gung The Palace.</p>
    <div className="actions">
     <a className="btn red" href="#menu">View Menu <ArrowDown/></a>
     <button className="btn outline" onClick={chat}><Whatsapp/>WhatsApp Us</button>
    </div>
   </div></div>
   <FilmButton play={play}/>
  </section>
  <div className="info-band"><div className="wrap">
   <a href={maps} target="_blank" rel="noopener noreferrer"><MapPin/><span>Balewadi High Street<span className="area">, Baner</span></span></a>
   <a href="#location"><Clock3/><span>{open===undefined?'Daily':open?'Open now':'Daily'} <i/> 11 AM – 11 PM</span></a>
   <a href="tel:+918483087200"><Phone/>+91 84830 87200</a>
  </div></div>
 </>;
}
function Story({book,play}:{book:()=>void;play:()=>void}){
 return <section id="about" className="story section-pad">
  <div className="wrap">
   <div className="story-photo" data-reveal>
    <img loading="lazy" alt="A red mural overlooking the tables in the Baner dining room" src="/images/mural.webp" width="900" height="1600"/>
    <button className="story-film" aria-label="Play the restaurant film" onClick={play} aria-haspopup="dialog">
     <img loading="lazy" alt="A table beneath a wicker pendant in the restaurant" src="/images/booth.webp" width="720" height="1280"/>
     <span aria-hidden="true"><Play size={20} fill="currentColor"/></span>
    </button>
   </div>
   <div className="story-text" data-reveal>
    <div className="eyeline">Our story</div>
    <h2>From Shinjuku <br/>to Baner</h2>
    <p>In Tokyo’s <em>yokocho</em>, small bars sit shoulder to shoulder along narrow alleys. You pull up a stool, order a few skewers, then decide on the next round as you eat.</p>
    <p>That’s how we like to serve yakitori in Pune. The skewers turn over binchotan, a Japanese white charcoal. Try the negima with sea salt, or ask for a brush of tare, our sweet soy glaze.</p>
    <p>Pull up a chair at the counter, or bring friends and pass the plates around.</p>
    <button className="btn outline story-book" onClick={book}><CalendarDays/>Book a Table</button>

   </div>
  </div>
 </section>;
}
function Visit({book,owner,chat,open}:{book:()=>void;owner:boolean;chat:()=>void;open?:boolean}){
 const [copied,setCopied]=useState('');
 async function copy(){
  try{await navigator.clipboard.writeText(address);setCopied('Address copied');}
  catch{setCopied('Select the address to copy');}
  setTimeout(()=>setCopied(''),2400);
 }
 return <><section className="location" id="location">
  <img alt="" width="1902" height="827" loading="lazy" className="night" src="/images/evening.webp"/>
  <div className="wrap"><div className="visit" data-reveal>
   <div className="eyeline">Baner, Pune</div>
   <h2>Visit Us</h2>
   <div className="visit-row"><MapPin/><div>
    <address>Unit 104, Solitaire Business Hub,<br/>Balewadi High Street, Baner, Pune 411045</address>
    <p>Next to EMART24</p>
    <button className="copy" onClick={copy}>{copied==='Address copied'?<Check/>:<Copy/>}{copied||'Copy address'}</button>
   </div></div>
   <div className="visit-row"><Clock3/><div>Every day · 11 AM – 11 PM
    {open!==undefined&&<p>{open?'Open now':'Closed now · Opens at 11 AM'}</p>}</div>
   </div>
   <div className="visit-row"><Phone/><div><a href="tel:+918483087200">+91 84830 87200</a><button className="copy" onClick={chat}><Whatsapp/>WhatsApp us</button></div></div>
   <div className="actions">
    <a className="btn outline" href={directions} target="_blank" rel="noopener noreferrer"><Navigation/>Get Directions</a>
    <button className="btn red" onClick={book}>Book a Table</button>
   </div>
  </div></div>
 </section>
 <footer><div className="wrap">
  <div>© {new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',year:'numeric'}).format(new Date())} Shinjuku Yakitori &amp; Gung The Palace</div>
  <nav className="footer-nav" aria-label="Footer">
   <a href="#menu">Menu</a><a href="#about">Our Story</a><a href="#gallery">Gallery</a>
   <a href="#gung">Gung The Palace</a><a href="#gatherings">Private dining</a><a href="#location">Visit Us</a><a href="tel:+918483087200">Call</a>
   <a href={directions} target="_blank" rel="noopener noreferrer">Get Directions</a>
  </nav>
  <a href="mailto:info@shinjukuyakitori.com">info@shinjukuyakitori.com</a>
  <a href="https://www.instagram.com/shinjuku_yakitori_pune" rel="noopener noreferrer" target="_blank">Instagram</a>
  {owner&&<a href="/admin">Manage menu</a>}
 </div></footer></>;
}
export default function DiningRoom({initial,owner,snapshot=false}:{initial:Catalog;owner:boolean;snapshot?:boolean}){
 const [open,setOpen]=useState<boolean>();
 const [section,setSection]=useState('');
 useEffect(()=>{
  const stops=links.map(([id])=>document.getElementById(id));
  function markSection(){
   const active=stops.filter(el=>el&&el.getBoundingClientRect().top<=Math.max(110,window.innerHeight*.35)).pop();
   const bottom=window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-3;
   const gathering=document.getElementById('gatherings');
   const nearVisit=gathering&&gathering.getBoundingClientRect().top<=window.innerHeight*.35;
   setSection(bottom||nearVisit?'location':active?.id||'');
  }
  markSection();
  window.addEventListener('scroll',markSection,{passive:true});
  window.addEventListener('resize',markSection);
  return()=>{window.removeEventListener('scroll',markSection);window.removeEventListener('resize',markSection);};
 },[]);
 const [note,setNote]=useState('');
 useEffect(()=>{
  const check=()=>setOpen(puneNow().open);
  check();const t=setInterval(check,30000);return()=>clearInterval(t);
 },[]);
 const [catalog,setCatalog]=useState(initial);
 const [bag,setBag]=useState({cart:{} as Cart,ready:false,removed:false});
 const {cart,ready,removed}=bag;
 const [modal,setModal]=useState<RequestKind|'navigation'|'film'|null>(null);
 const menuControl=useRef<MenuControl>(null);
 const [groupEvent,setGroupEvent]=useState(false);
 const [dietQuestion,setDietQuestion]=useState(false);
 const currentVersion=useRef(initial.version);
 const order=summarize(catalog.items,cart);
 const refresh=useCallback(async()=>{
  if(snapshot)return currentVersion.current;
  try{
   const response=await fetch('/api/menu',{cache:'no-store',signal:AbortSignal.timeout?.(8000)});
   if(!response.ok)return -1;
   const result:Catalog=await response.json();
   if(result.version>currentVersion.current){
    currentVersion.current=result.version;
    setBag(prev=>reconcile(prev,result));
    setCatalog(result);
   }
   return currentVersion.current;
  }catch{return -1;}
 },[snapshot]);
 useEffect(()=>{
  function restore(){
   let saved:Cart={};
   try{saved=readCart(localStorage.getItem(storageKey));}catch{/* Storage is optional. */}
   setBag(reconcile({cart:saved,ready:true,removed:false},initial));
  }
  restore();
  const tick=()=>{if(!document.hidden)void refresh();};
  if(currentVersion.current<0)tick();
  const id=setInterval(tick,60000);
  window.addEventListener('focus',tick);
  document.addEventListener('visibilitychange',tick);
  const io=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
   for(const e of entries){
    if(e.isIntersecting){e.target.classList.add('in');io?.unobserve(e.target);}
   }
  },{threshold:0}):null;
  document.querySelectorAll('[data-reveal]').forEach(el=>io?.observe(el));
  const route=(event?:HashChangeEvent)=>{
   if(location.hash==='#book'){setGroupEvent(false);setModal('book');}
   else if(!event&&snapshot&&['#menu','#about','#gung','#gallery','#gatherings','#location'].includes(location.hash))
    document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'});
  };
  route();window.addEventListener('hashchange',route);
  return()=>{io?.disconnect();clearInterval(id);window.removeEventListener('focus',tick);document.removeEventListener('visibilitychange',tick);window.removeEventListener('hashchange',route);};
 },[initial,refresh,snapshot]);
 useEffect(()=>{
  if(!ready||catalog.version<0)return;
  try{localStorage.setItem(storageKey,JSON.stringify(cart));}catch{/* Storage is optional. */}
 },[ready,cart,catalog.version]);
 function update(id:string,delta:number){
  if(!catalog.items.some(item=>item.id===id&&item.status==='available'))return;
  setBag(prev=>{
   const next={...prev.cart};
   const qty=Math.min(99,(Object.hasOwn(next,id)?next[id]:0)+delta);
   if(qty>0)next[id]=qty;else delete next[id];
   return {...prev,cart:next};
  });
 }
 function close(){
  if(location.hash==='#book')history.replaceState(null,'',location.pathname+location.search);
  if(modal==='order'){setBag(prev=>({...prev,removed:false}));if(!order.count)setNote('');}
  setModal(null);
 }
 const browse=()=>{close();requestAnimationFrame(()=>document.getElementById('menu')?.scrollIntoView());};
 const play=()=>setModal('film');
 const book=()=>{setGroupEvent(false);setModal('book');};
 const gathering=()=>{setGroupEvent(true);setModal('book');};
 const chat=()=>{setDietQuestion(false);setModal('chat');};
 const askDiet=()=>{setDietQuestion(true);setModal('chat');};
 const nav=links.map(([id,label])=><a href={'#'+id} key={id} aria-current={section===id?'location':undefined} onClick={close}>{label}</a>);
 return <div id="top" className={order.count?'has-items':''}>

  <a className="skip" href="#menu">Skip to menu</a>
  <header className="header"><div className="wrap">
   <Brand/><nav className="main-nav" aria-label="Main navigation">{nav}</nav>
   <div className="header-actions">
    <button className="icon bag" onClick={()=>setModal('order')} aria-label={'View order, '+order.count+(order.count===1?' item':' items')}>
     <ShoppingBag/>{order.count>0&&<span key={order.count}>{order.count}</span>}
    </button>
    <button className="btn red" onClick={book} aria-label="Book a Table"><CalendarDays/><span>Book<span className="label-rest"> a Table</span></span></button>
    <button className="icon burger" aria-label="Open navigation" aria-expanded={modal==='navigation'} onClick={()=>setModal('navigation')}><Hamburger/></button>
   </div>
  </div></header>
  <main>
   <Hero chat={chat} open={open} play={play}/>
   <Menu ref={menuControl} catalog={catalog} cart={cart} update={update}/>
   <Story book={book} play={play}/>
   <Gung hasDishes={catalog.items.some(d=>d.group==='Korean')} browse={()=>menuControl.current?.showKorean()}/>
   <Gallery/>
   <Gatherings request={gathering} chat={askDiet}/>
   <Visit open={open} owner={owner} book={book} chat={chat}/>
  </main>
  {modal==='film'&&<Film close={close} book={book}/>}
  {order.count>0&&<button className="basket-bar" onClick={()=>setModal('order')}>
   <ShoppingBag/> View order ({order.count}) <span><CountUp value={order.total} format={n=>rupees(Math.round(n))}/></span></button>}
  {modal==='navigation'&&<Dialog close={close} label="Site navigation" styleName="navigation">
   <div className="panel"><div onClick={close}><Brand/></div><nav>{nav}<a href="#gatherings" onClick={close}>Private dining</a></nav>
    <button className="btn red wide" onClick={book}><CalendarDays/>Book a Table</button>
    <button className="btn outline wide" onClick={chat}><Whatsapp/>WhatsApp Us</button>
    <a className="phone" href="tel:+918483087200">+91 84830 87200</a>
   </div>
  </Dialog>}
  {modal&&modal!=='navigation'&&modal!=='film'&&<Requests dietQuestion={dietQuestion} groupEvent={groupEvent} note={note} setNote={setNote} kind={modal} close={close} order={order} update={update} sample={catalog.sample} version={catalog.version} removed={removed} refresh={refresh} browse={browse}/>}
 </div>;
}
