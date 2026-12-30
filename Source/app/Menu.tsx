'use client';
import {Search,X,Heart,ChevronDown,Check,ArrowUp} from 'lucide-react';
import {useEffect,useState,useImperativeHandle,type Ref} from 'react';
import {groups,type Catalog} from '../lib/seed';
import {browseDishes,rupees,type MenuSort} from '../lib/kitchen';
import {readFavourites} from '../lib/preferences';
import PrintedMenu from './PrintedMenu';
import {Diet,Quantity,SectionHead} from './Elements';

export type Cart=Record<string,number>;
export type ChangeQty=(id:string,n:number)=>void;
const key='shinjuku-favs';
export type MenuControl={showKorean:()=>void};
export default function Menu({catalog,cart={},update,ref}:{catalog:Catalog;cart?:Cart;update?:ChangeQty;ref?:Ref<MenuControl>}){
 const {items,sample,version}=catalog;
 const categories=groups.filter(g=>items.some(i=>i.group===g.name));
 const hasPicks=items.some(d=>d.featured);
 const [group,setGroup]=useState('');
 const [veg,setVeg]=useState(false);
 const [query,setQuery]=useState('');
 const [sort,setSort]=useState<MenuSort>('menu');
 const [favs,setFavs]=useState(new Set<string>());
 const [savedOnly,setSavedOnly]=useState(false);
 const searching=!!query.trim();
 useEffect(()=>{
  const sync=()=>{try{setFavs(readFavourites(localStorage.getItem(key)));}catch{/* Device storage is optional. */}};
  sync();
  const listen=(event:StorageEvent)=>{if(event.key===key||event.key===null)sync();};
  window.addEventListener('storage',listen);
  return()=>window.removeEventListener('storage',listen);
 },[]);
 function toggle(id:string){
  const next=new Set(favs);
  if(next.has(id))next.delete(id);else next.add(id);
  setFavs(next);
  try{localStorage.setItem(key,JSON.stringify(Object.fromEntries([...next].map(k=>[k,true]))));}catch{/* In memory only. */}
 }
 const tiles=categories.map(g=>({...g,file:g.name==='Drinks'?'drinks':'card-'+g.photo}));
 const active=group==='Specials'&&hasPicks?'Specials':group==='All'||tiles.some(t=>t.name===group)?group:hasPicks?'Specials':tiles[0]?.name||'All';
 const count=items.filter(d=>favs.has(d.id)).length;
 const visible=browseDishes(items,active,query,veg,favs,savedOnly,sort);
 const label=savedOnly?'Saved dishes':searching?'Search results':active==='Specials'?'Today’s picks':active==='All'?'All dishes':active;
 function choose(name:string){setGroup(name);setQuery('');setSavedOnly(false);}
 useImperativeHandle(ref,()=>({showKorean(){
  choose('Korean');
  requestAnimationFrame(()=>{
   const section=document.getElementById('menu');
   if(location.hash!=='#menu')history.replaceState(null,'','#menu');
   section?.focus({preventScroll:true});
   section?.scrollIntoView({block:'start'});
  });
 }}));
 const displayAll=savedOnly||searching||active==='All'||active==='Specials';
 return <section className="menu-section section-pad" id="menu" tabIndex={-1} aria-label="Food and drinks">
  <div className="wrap">
   <div className="menu-heading">
    <SectionHead en="Our Menu" ja="お品書き"/>
    {categories.length>0&&<div className="menu-tools">
     <label className="search"><Search aria-hidden="true" size={19}/>
      <input value={query} type="search" aria-label="Search all dishes" maxLength={70} placeholder="Find a dish" onChange={e=>{setQuery(e.target.value);setSavedOnly(false);}}/>
      {query&&<button type="button" aria-label="Clear search" onClick={()=>setQuery('')}><X size={18}/></button>}
     </label>
     <label className="veg-toggle"><input type="checkbox" checked={veg} onChange={e=>setVeg(e.target.checked)}/><span/>Veg only</label>
    </div>}
   </div>
   {categories.length?<><div className="category-grid" role="group" aria-label="Menu categories">
    {tiles.map(t=><button key={t.name} aria-pressed={!searching&&!savedOnly&&active===t.name} onClick={()=>choose(t.name)}>
     <img src={'/images/'+t.file+'.webp'} alt="" width="560" height="350"/>
     <span>{t.name}</span>
     <Check size={16} aria-hidden="true"/>
    </button>)}
   </div>
   <div className="menu-options">
    <div className="chosen">
     <h3>{label}</h3>
     <small role="status">{visible.length} {visible.length===1?'dish':'dishes'}</small>
    </div>
    <div className="filters">
     <button className="all-dishes" aria-pressed={!searching&&!savedOnly&&active==='All'} onClick={()=>choose('All')}>All dishes</button>
     {hasPicks&&<button className="special" aria-pressed={!searching&&!savedOnly&&active==='Specials'} onClick={()=>choose('Specials')}>Today’s picks</button>}
     <button className="saved" aria-pressed={savedOnly} onClick={()=>{setQuery('');setSavedOnly(!savedOnly);}}>
      <Heart size={17} fill={savedOnly?'currentColor':'none'}/>Saved{count?' ('+count+')':''}
     </button>
     <label className="select sorting"><select aria-label="Sort dishes" value={sort} onChange={e=>setSort(e.target.value as MenuSort)}>
      <option value="menu">Menu order</option><option value="low">Price ↑</option><option value="high">Price ↓</option>
     </select><ChevronDown/></label>
    </div>
   </div>
   {sample&&<p className="sample">Sample menu · Please confirm prices and availability with the restaurant.</p>}
   {!displayAll&&active==='Korean'&&<div className="menu-origin">
    <span>Gung The Palace · Ask for the vegetarian preparation when ordering dishes marked veg.</span>
    {update?<PrintedMenu/>:<a className="inline" href="/media/gung-menu.pdf" target="_blank" rel="noopener noreferrer">Printed menu (PDF)</a>}
   </div>}
   <div className="price-list">
    {visible.map((d,i)=><article className={'dish'+(d.status==='sold'?' unavailable':'')} key={d.id} style={{animationDelay:searching?'0s':Math.min(i,5)*30+'ms'}}>
     <div className="dish-details">
      <div className="dish-title"><Diet veg={d.veg}/><h3>{d.name}</h3></div>
      {d.description&&<p>{d.description}</p>}
     </div>
     {d.photo&&<img className="dish-thumb" src={d.photo} alt="" loading="lazy"/>}
     <div className="buy">
      <b>{rupees(d.price)}</b>
      {displayAll&&<small>{d.group}</small>}
      <button type="button" className="icon fav" aria-pressed={favs.has(d.id)}
       aria-label={favs.has(d.id)?'Unsave '+d.name:'Save '+d.name} onClick={()=>toggle(d.id)}>
       <Heart fill={favs.has(d.id)?'currentColor':'none'}/>
      </button>
      {d.status==='sold'?<strong>Sold out</strong>:update?<Quantity name={d.name} qty={Object.hasOwn(cart,d.id)?cart[d.id]:0} update={delta=>update(d.id,delta)}/>:null}
     </div>
    </article>)}
   </div>
   {!visible.length&&<div className="empty"><h3>{savedOnly&&!count?'No saved dishes yet':searching?'No matching dishes':'No dishes match these filters'}</h3>
    <p>{savedOnly&&!count?'Tap a heart to keep a dish on this device.':'Try a different ingredient or browse the full menu.'}</p>
    <button className="inline" onClick={()=>{choose('All');setVeg(false);}}>Show all dishes</button>
   </div>}
   <div className="menu-legend"><div className="key"><span><Diet veg/>Vegetarian</span><span><Diet veg={false}/>Non-vegetarian</span></div>
    <p className="fine">Food allergies? Please ask the restaurant before ordering.</p>
    {visible.length>5&&<button className="inline" onClick={e=>e.currentTarget.closest('section')?.scrollIntoView()}>Categories <ArrowUp size={16}/></button>}
   </div></>:<div className="empty"><h3>{version<0?'The menu couldn’t load':'The menu is being updated'}</h3>
    <p>Call <a className="inline" href="tel:+918483087200">+91 84830 87200</a> for today’s dishes.</p>
    {version<0&&<button className="inline" onClick={()=>window.location.reload()}>Try again</button>}</div>}
  </div>
 </section>;
}
