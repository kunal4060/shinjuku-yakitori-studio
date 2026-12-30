'use client';
import {useEffect,useState} from 'react';
import {Plus,ChevronDown,Search,Star,Pencil,Eye,Undo2,Check,RefreshCw} from 'lucide-react';
import {type Catalog,type Dish,groups} from '../../lib/seed';
import {rupees} from '../../lib/kitchen';
import {Brand,Dialog,Diet} from '../Elements';
import Menu from '../Menu';
import DishEditor from './DishEditor';

const draftKey='shinjuku-restaurant-draft';
export default function MenuEditor({initial}:{initial:Catalog}){
 const [live,setLive]=useState(initial);
 const [draft,setDraft]=useState(initial);
 const [loaded,setLoaded]=useState(false);
 const [previous,setPrevious]=useState<Catalog|null>(null);
 const [editing,setEditing]=useState<Dish|null>(null);
 const [view,setView]=useState<'preview'|'discard'|'publish'|null>(null);
 const [query,setQuery]=useState('');
 const [category,setCategory]=useState('');
 const [visibility,setVisibility]=useState('');
 const [status,setStatus]=useState('');
 const [error,setError]=useState('');
 const [conflict,setConflict]=useState(false);
 const [busy,setBusy]=useState(false);
 const changed=JSON.stringify(live)!==JSON.stringify(draft);
 const shown=draft.items.filter(i=>i.status!=='hidden');
 const picks=shown.filter(i=>i.featured);
 const soldCount=shown.filter(i=>i.status==='sold').length;
 const results=draft.items.filter(d=>(!category||d.group===category)&&
  (!visibility||(visibility==='featured'?d.featured:d.status===visibility))&&
  (d.name+' '+d.description).toLowerCase().includes(query.trim().toLowerCase()));
 useEffect(()=>{
  function restoreDraft(){
   try{
   const local=JSON.parse(sessionStorage.getItem(draftKey)||'null');
   if(local?.version===initial.version&&Array.isArray(local.items)&&local.items.every(
      (i:Partial<Dish>)=>i&&typeof i.name==='string'&&typeof i.price==='number'&&typeof i.id==='string'
   )){
    setDraft(local);setStatus('Draft restored in this tab.');
   }
  }catch{/* Storage optional. */}
  setLoaded(true);
  }
  restoreDraft();
 },[initial.version]);
 useEffect(()=>{
  if(!loaded)return;
  try{
   if(changed)sessionStorage.setItem(draftKey,JSON.stringify(draft));
   else sessionStorage.removeItem(draftKey);
  }catch{/* Storage optional. */}
  if(!changed)return;
  const warn=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true;};
  window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
 },[draft,changed,loaded]);
 function modify(next:Catalog){setPrevious(draft);setDraft(next);setStatus('');}
 function save(dish:Dish){
  const exists=draft.items.some(i=>i.id===dish.id);
  const next=exists?draft.items.map(i=>i.id===dish.id?dish:i):[dish,...draft.items];
  modify({...draft,items:next});
  if(!exists){setCategory('');setVisibility('');setQuery('');setStatus('Dish added to draft.');}
  setEditing(null);
 }
 function add(){
  setEditing({id:crypto.randomUUID(),name:'',price:0,description:'',photo:'',group:category||groups[0].name,featured:false,veg:false,status:'available'});
 }
 function close(){if(!busy){setView(null);setError('');}}
 async function publish(){
  if(busy)return;
  setError('');setBusy(true);
  try{
   const res=await fetch('/api/menu',{method:'PUT',headers:{'Content-Type':'application/json','x-menu-action':'owner-edit'},body:JSON.stringify(draft)});
   const data=await res.json() as Catalog & {message?:string};
   if(!res.ok||!Array.isArray(data.items)){setConflict(res.status===409);setError(data.message||'Couldn’t publish the menu.');return;}
   setLive(data);setDraft(data);setPrevious(null);setView(null);setConflict(false);
   setStatus('Menu published.');setQuery('');setCategory('');setVisibility('');
  }catch{setError('Could not verify publication. Check your connection and reload the menu.');}
  finally{setBusy(false);}
 }
 const check=<label className="check"><input type="checkbox" checked={!draft.sample} onChange={e=>modify({...draft,sample:!e.target.checked})}/>I’ve verified all dishes and prices. Remove the sample menu notice.</label>;
 return <div className="owner">
  <header className="admin-header"><div className="wrap"><Brand/><form method="post" action="/api/admin-login" className="owner-links">
    <a className="inline" href="/" target="_blank" rel="noreferrer">View site</a>
    <button className="inline" name="action" value="logout" type="submit">Sign out</button>
   </form></div></header>
  <main className="wrap workspace">
   <div className="eyeline">Restaurant owner</div>
   <div className="owner-title"><h1>Menu editor</h1>
    <button className="btn red" onClick={add} disabled={draft.items.length>=200}><Plus/>Add dish</button>
   </div>
   <p className="sub">Star dishes for Today’s picks. Preview your edits before publishing.</p>
   <nav className="quick-status" aria-label="Quick menu filters">
    <button aria-pressed={!visibility} onClick={()=>{setVisibility('');setCategory('');setQuery('');}}>All {draft.items.length}</button>
    <button aria-pressed={visibility==='available'} onClick={()=>{setVisibility('available');setCategory('');setQuery('');}}>Available {shown.length-soldCount}</button>
    <button aria-pressed={visibility==='sold'} onClick={()=>{setVisibility('sold');setCategory('');setQuery('');}}>Sold out {soldCount}</button>
    <button aria-pressed={visibility==='hidden'} onClick={()=>{setVisibility('hidden');setCategory('');setQuery('');}}>Hidden {draft.items.length-shown.length}</button>
   </nav>
   <div className="owner-controls">
    <label className="search"><Search size={20}/><input type="search" value={query} placeholder="Find a dish" aria-label="Find a dish" onChange={e=>setQuery(e.target.value)}/></label>
    <span className="select"><select aria-label="Filter by category" value={category} onChange={e=>setCategory(e.target.value)}>
     <option value="">All categories</option>{groups.map(g=><option key={g.name}>{g.name}</option>)}
    </select><ChevronDown/></span>
    <span className="select"><select aria-label="Filter by status" value={visibility} onChange={e=>setVisibility(e.target.value)}>
     <option value="">All dishes</option><option value="featured">Today’s picks</option>
     <option value="available">Available</option><option value="sold">Sold out</option><option value="hidden">Hidden</option>
    </select><ChevronDown/></span>
    <span className="fine">{results.length} {results.length===1?'dish':'dishes'}</span>
   </div>
   <div className="owner-labels"><span>Pick</span><span>Dish</span><span>Category</span><span>Price</span><span>Availability</span><span>Edit</span></div>
   {results.map(item=><div className="owner-row" key={item.id}>
    <button className="icon favorite" title="Show in Today’s picks" aria-label={'Feature '+item.name} aria-pressed={item.featured} onClick={()=>save({...item,featured:!item.featured})}><Star fill={item.featured?'currentColor':'none'}/></button>
    <button className="owner-name" onClick={()=>setEditing(item)}>{item.photo&&<img src={item.photo} alt=""/>}<span><Diet veg={item.veg}/>{item.name}</span></button>
    <span className="owner-group">{item.group}</span><b className="owner-cost">{rupees(item.price)}</b>
    <span className={'select availability '+item.status}><select aria-label={'Availability of '+item.name} value={item.status} onChange={e=>save({...item,status:e.target.value as Dish['status']})}>
     <option value="available">Available</option><option value="sold">Sold out</option><option value="hidden">Hidden</option>
    </select><ChevronDown/></span>
    <button className="icon pencil" title="Edit dish" aria-label={'Edit '+item.name} onClick={()=>setEditing(item)}><Pencil/></button>
   </div>)}
   {!results.length&&<div className="empty"><h3>{draft.items.length?'No matching dishes':'Your menu is empty'}</h3>
    <button className="inline" onClick={()=>{setQuery('');setCategory('');setVisibility('');}}>Clear filters</button></div>}
   <div className="sample-check">{check}</div>
  </main>
  <div className="publish"><div className="wrap">
   <div className="draft-info"><span role="status">{status||(changed?'Unpublished edits':live.sample?'Sample menu':'Published menu')}</span>
    {previous&&<button className="copy" onClick={()=>{setDraft(previous);setPrevious(null);setStatus('');}}><Undo2/>Undo</button>}
    {changed&&<button className="copy" onClick={()=>setView('discard')}>Discard</button>}
   </div>
   <div className="actions">
    <button className="btn outline" onClick={()=>setView('preview')}><Eye/>Preview</button>
    <button className="btn red" disabled={!changed} onClick={()=>setView('publish')}>Publish menu</button>
   </div>
  </div></div>
  {editing&&<DishEditor key={editing.id} item={editing} existing={draft.items.some(d=>d.id===editing.id)}
    close={()=>setEditing(null)} save={save} remove={()=>{modify({...draft,items:draft.items.filter(i=>i.id!==editing.id)});setEditing(null);}}/>}
  {view==='preview'&&<Dialog styleName="guest-preview" close={close} label="Guest menu preview">
   <div className="preview-bar">Guest preview · {shown.length} visible</div><Menu catalog={{...draft,items:shown}}/>
  </Dialog>}
  {view==='discard'&&<Dialog close={close} label="Discard changes"><div className="panel confirm">
   <h2>Discard edits?</h2><p>Your draft will be replaced with the last published menu.</p>
   <button className="btn red wide" onClick={()=>{setDraft(live);setPrevious(null);setStatus('');close();}}>Discard edits</button>
   <button className="inline" onClick={close}>Keep editing</button>
  </div></Dialog>}
  {view==='publish'&&<Dialog close={close} label="Publish changes"><div className="panel confirm">
   <span className="eyeline">Menu editor</span><h2>Publish menu?</h2>
   <p>{shown.length?shown.length+' visible · '+picks.length+' featured · '+(draft.items.length-shown.length)+' hidden':'This will hide the entire menu from guests.'}</p>
   {check}
   <p className="fine">Guests will see the new menu when they open the site. Already open menus refresh within a minute.</p>
   {error&&<p className="error" role="alert">{error}</p>}
   {conflict?<button className="btn red wide" onClick={()=>location.reload()}><RefreshCw/>Reload published menu</button>:
   <button className="btn red wide" disabled={busy||!changed} onClick={publish}><Check/>{busy?'Publishing…':'Publish changes'}</button>}
   <button className="inline" onClick={close} disabled={busy}>Keep editing</button>
  </div></Dialog>}
 </div>;
}
