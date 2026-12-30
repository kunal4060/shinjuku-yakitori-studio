'use client';
import {useState,useEffect,useRef,type FormEvent} from 'react';
import {CalendarDays,Check,ChevronDown,Copy,Minus,Plus,Send,ShoppingBag,Trash2,Undo2} from 'lucide-react';
import {Dialog,Quantity,Seal,Whatsapp} from './Elements';
import {messageLink,orderMessage,puneNow,reservationMessage,rupees,slots,validPhone,type Booking,summarize} from '../lib/kitchen';
import type {ChangeQty} from './Menu';
import {CountUp,reducedMotion} from './Micro';

type Summary=ReturnType<typeof summarize>;
export type RequestKind='book'|'order'|'chat';
interface Props{
 dietQuestion:boolean;groupEvent:boolean;kind:RequestKind;close:()=>void;order:Summary;update:ChangeQty;sample:boolean;version:number;
 note:string;setNote:(note:string)=>void;refresh:()=>Promise<number>;browse:()=>void;removed:boolean;
}
function SendLink({text,check}:{text:string;check?:()=>boolean}){
 const [opening,setOpening]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 return <a className={'btn send-button'+(opening?' launching':'')} href={text?messageLink(text):undefined} aria-disabled={!text||opening}
   target="_blank" rel="noopener noreferrer" onClick={e=>{
    if(opening||!text||(check&&!check())){e.preventDefault();return;}
    setOpening(true);timer.current=setTimeout(()=>setOpening(false),2000);
   }}>
   <span>{opening?<Check className="send-check"/>:<Whatsapp/>}{opening?'Opening WhatsApp…':'Open WhatsApp'}</span><Send className="plane"/>
 </a>;
}

export interface ReceiptData{title:string;lines:[string,string][];total?:[string,number];foot:string}
function Receipt({data}:{data:ReceiptData}){
 const [printed,setPrinted]=useState(()=>reducedMotion());
 useEffect(()=>{
  if(printed)return;
  const t=setTimeout(()=>setPrinted(true),1750);
  return()=>clearTimeout(t);
 },[printed]);
 const stamp=new Date().toLocaleString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short',hour:'numeric',minute:'2-digit',hour12:true});
 return <div className="printer">
  <div className="printer-slot" aria-hidden="true"><span/></div>
  <div className={'receipt'+(printed?' printed':'')} role="img"
   aria-label={data.title+'. '+data.lines.map(l=>l.join(' ')).join(', ')+(data.total?'. '+data.total[0]+' '+rupees(data.total[1]):'')+'. '+data.foot}
   onClick={()=>setPrinted(true)} title={printed?undefined:'Tap to finish printing'}>
   <div className="receipt-head">
    <strong>Shinjuku Yakitori</strong><small>&amp; Gung The Palace · Baner, Pune</small>
    <small>{stamp} IST</small>
   </div>
   <div className="receipt-title">{data.title}</div>
   <div className="receipt-lines">
    {data.lines.map(([a,b],i)=><div className="receipt-line" key={i} style={{animationDelay:(printed?0:250+Math.min(i,8)*140)+'ms'}}><span>{a}</span><b>{b}</b></div>)}
   </div>
   {data.total&&<div className="receipt-total"><span>{data.total[0]}</span>
    <CountUp value={data.total[1]} format={n=>rupees(Math.round(n))}/></div>}
   <p className="receipt-foot">{data.foot}</p>
   
   <div className="barcode" aria-hidden="true"/>
   <small className="receipt-thanks">ありがとうございます</small>
  </div>
  {!printed&&<button type="button" className="inline receipt-skip" onClick={()=>setPrinted(true)}>Show instantly</button>}
 </div>;
}
function Handoff({kind,message,back,check,receipt}:{kind:RequestKind;message:string;back:()=>void;check:()=>boolean;receipt?:ReceiptData}){
 const [copy,setCopy]=useState('');
 const [exact,setExact]=useState(false);
 const ref=useRef<HTMLHeadingElement>(null);
 useEffect(()=>{ref.current?.focus({preventScroll:true});},[]);
 async function copyText(){
   try{await navigator.clipboard.writeText(message);setCopy('Copied');}
   catch{setExact(true);setCopy('Select the text above');}
   setTimeout(()=>setCopy(''),2700);
 }
 return <div className="review">
  <div className="review-head"><h2 ref={ref} tabIndex={-1}>Your message</h2><Seal/></div>
  <p className="sub">To Shinjuku Yakitori · +91 84830 87200</p>
  {receipt?<><Receipt data={receipt}/>
   <button type="button" className="inline exact-toggle" aria-expanded={exact} onClick={()=>setExact(!exact)}>{exact?'Hide exact message':'View exact message'}</button>
   {exact&&<div className="slip">{message}</div>}</>:<div className="slip">{message}</div>}
  <div className="review-actions">
   <button className="inline" onClick={back}>Edit {kind==='order'?'order':'request'}</button>
   <button className="copy" onClick={copyText}>{copy==='Copied'?<Check size={16}/>:<Copy size={16}/>}{copy||'Copy message'}</button>
  </div>
  <p className="fine review-note">One last step. Tap Send in WhatsApp to make your request.</p>
  <SendLink text={message} check={check}/>
 </div>;
}
function initialBooking(groupEvent:boolean):Booking{
 const now=puneNow();
 return {name:'',phone:'',date:slots(now.today,now).length?now.today:now.tomorrow,time:'',guests:groupEvent?'6':'2',occasion:groupEvent?'Private dining':'',note:''};
}
export default function Requests({dietQuestion,groupEvent,kind,close,order,update,sample,version,refresh,browse,removed,note,setNote}:Props){
 const [review,setReview]=useState(false);
 const [extras,setExtras]=useState(false);
 const [booking,setBooking]=useState(()=>initialBooking(groupEvent));
 const [chat,setChat]=useState(dietQuestion?'Hello Shinjuku Yakitori! Which dishes on today’s menu can be prepared without egg, meat or seafood? Could you confirm the ingredients and cooking arrangements?':'Hello Shinjuku Yakitori! Could you share today’s menu and prices?');
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const [now,setNow]=useState(puneNow);
 const [checked,setChecked]=useState(version);
 const [undoLine,setUndoLine]=useState<{id:string;name:string;qty:number}|null>(null);
 const [dir,setDir]=useState<'fwd'|'back'>('fwd');
 const available=slots(booking.date,now);
 const reviewVisible=review&&(kind!=='order'||(checked===version&&order.count>0));
 const container=useRef<HTMLDivElement>(null);
 useEffect(()=>{const timer=setInterval(()=>setNow(puneNow()),30000);return()=>clearInterval(timer);},[]);
 useEffect(()=>{const pane=container.current?.closest('dialog');if(pane)pane.scrollTop=0;},[reviewVisible]);
 function bookingValid(){
  if(!slots(booking.date).includes(booking.time)){
   setReview(false);setError('Choose a future time in Pune.');setNow(puneNow());return false;
  }
  return true;
 }
 function submitBooking(e:FormEvent){
  e.preventDefault();
  if(!/^[1-9][0-9]?$/.test(booking.guests)){setError('Enter a guest count between 1 and 99.');return;}
  if(!booking.name.trim()){setError('Please enter a name.');return;}
  if(booking.phone.trim()&&!validPhone(booking.phone)){
   setExtras(true);setError('Check the phone number or leave it blank.');return;
  }
  if(!bookingValid())return;
  setBooking({...booking,name:booking.name.trim(),note:booking.note.trim(),phone:booking.phone.trim()});
  setError('');setDir('fwd');setReview(true);
 }
 async function submitOrder(){
  if(busy)return;
  setError('');setBusy(true);
  const fresh=await refresh();setBusy(false);
  if(fresh<0){setError('Couldn’t check the latest prices. Please try again or call the restaurant.');return;}
  setChecked(fresh);
  if(fresh!==version){setError('The menu changed. Please review the items and prices again.');return;}
  setDir('fwd');setReview(true);
 }
 const title=kind==='book'?'Book a Table':kind==='order'?'Your order':'WhatsApp us';
 const message=reviewVisible?(kind==='book'?reservationMessage(booking):orderMessage(order,note.trim(),sample)):'';
 const receipt:ReceiptData|undefined=!reviewVisible?undefined:kind==='order'?{
  title:'Order request',
  lines:[...order.lines.map(l=>[l.qty+' × '+l.name,rupees(l.qty*l.price)] as [string,string]),
   ...(note.trim()?[['Notes',note.trim()] as [string,string]]:[])],
  total:['Estimated subtotal',order.total],
  foot:(sample?'Sample prices. ':'')+'The restaurant will confirm availability and your total on WhatsApp.'
 }:kind==='book'?{
  title:'Table request',
  lines:[
   ['Guests',booking.guests],
   ...(booking.occasion?[['Occasion',booking.occasion] as [string,string]]:[]),
   ['Date',new Date(booking.date+'T12:00:00Z').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric'})],
   ['Time',booking.time+' IST'],
   ['Name',booking.name],
   ...(booking.phone?[['Phone',booking.phone] as [string,string]]:[]),
   ...(booking.note?[['Request',booking.note] as [string,string]]:[])
  ],
  foot:'Your table is reserved only once the restaurant confirms on WhatsApp.'
 }:undefined;
 return <Dialog label={title} close={close} styleName="request-panel">
  <div className={'panel slide-'+dir} ref={container} key={String(reviewVisible)+dir}>
   <div className="eyeline">{kind==='chat'?'Contact':reviewVisible?'2 / 2 · Review':'1 / 2 · '+(kind==='book'?'Reservations':'Menu')}</div>
   {error&&<p className="error" role="alert">{error}</p>}
   {reviewVisible?<Handoff kind={kind} message={message} back={()=>{setDir('back');setReview(false);}} check={()=>kind!=='book'||bookingValid()} receipt={receipt}/>:<>
    <h2>{title}</h2>
    {kind==='book'&&<form onSubmit={submitBooking} className="form">
     <p className="sub">Choose a time in Pune. The restaurant will confirm your table on WhatsApp.</p>
     <div className="guests"><span>Guests</span>
      <div className="stepper">
       <button type="button" disabled={+booking.guests<=1} aria-label="Fewer guests" onClick={()=>setBooking({...booking,guests:String(+booking.guests-1)})}><Minus/></button>
       <input className="guest-count" aria-label="Number of guests" type="number" inputMode="numeric" required min={1} max={99} step={1}
        value={booking.guests} onChange={e=>setBooking({...booking,guests:e.target.value})}/>
       <button type="button" disabled={+booking.guests>=99} aria-label="More guests" onClick={()=>setBooking({...booking,guests:String(+booking.guests+1)})}><Plus/></button>
      </div>
     </div>
     <div className="booking-days" role="group" aria-label="Quick dates">
      <button type="button" disabled={!slots(now.today,now).length} aria-pressed={booking.date===now.today} onClick={()=>setBooking({...booking,date:now.today,time:''})}>Today</button>
      <button type="button" aria-pressed={booking.date===now.tomorrow} onClick={()=>setBooking({...booking,date:now.tomorrow,time:''})}>Tomorrow</button>
     </div>
     <div className="two">
      <label>Date<input type="date" required min={now.today} value={booking.date} onChange={e=>setBooking({...booking,date:e.target.value,time:''})}/></label>
      <label>Time<span className="select">
       <select value={available.includes(booking.time)?booking.time:''} onChange={e=>setBooking({...booking,time:e.target.value})} required>
        <option value="">{available.length?'Select time':'No times'}</option>
        {available.map(t=><option key={t}>{t}</option>)}
       </select><ChevronDown/>
      </span></label>
     </div>
     {!available.length&&<p className="error">Choose a later date for more times.</p>}
     <label>Your name<span className="field-wrap"><input autoComplete="name" required maxLength={65} placeholder="Name for the table" value={booking.name} onChange={e=>setBooking({...booking,name:e.target.value})}/>{booking.name.trim()&&<Check className="field-tick" aria-hidden="true"/>}</span></label>
     <label>Occasion (optional)<span className="select">
      <select value={booking.occasion} onChange={e=>setBooking({...booking,occasion:e.target.value})}>
       <option value="">Select an occasion</option>
       {['Private dining','Birthday','Anniversary','Family gathering','Team dinner','Other celebration'].map(name=><option key={name}>{name}</option>)}
      </select><ChevronDown/>
     </span></label>
     <details className="optional" open={extras} onToggle={e=>setExtras(e.currentTarget.open)}>
      <summary>Phone or special requests (optional)</summary>
      <label>Phone (optional)<span className="field-wrap"><input autoComplete="tel" type="tel" inputMode="tel" maxLength={22} value={booking.phone} placeholder="For a call back" onChange={e=>setBooking({...booking,phone:e.target.value})}/>{validPhone(booking.phone)&&<Check className="field-tick" aria-hidden="true"/>}</span></label>
     <label>Special requests (optional)<textarea rows={2} maxLength={230} placeholder="Occasion, seating or dietary needs" value={booking.note} onChange={e=>setBooking({...booking,note:e.target.value})}/></label>
     </details>
     <button className="btn red wide" type="submit"><CalendarDays/>Review request</button>
     <p className="fine">You’ll see your message before WhatsApp opens.</p>
    </form>}
    {kind==='order'&&<div className="basket">
     {removed&&<p className="fine" role="status">Unavailable dishes have been removed.</p>}
     {!order.count?<div className="empty"><ShoppingBag size={48} strokeWidth={1.3}/><h3>Your bag is empty</h3>
      <p>Add dishes from the menu to request an order on WhatsApp.</p>
      {undoLine&&<div className="undo-bar" role="status"><span>{undoLine.name} removed</span>
       <button type="button" onClick={()=>{update(undoLine.id,undoLine.qty);setUndoLine(null);}}>
        <Undo2 size={16}/>Undo</button>
       <button type="button" aria-label="Dismiss" onClick={()=>setUndoLine(null)}>✕</button></div>}
      <button className="btn red" onClick={browse}>Browse menu</button></div>:<>
      {review&&checked!==version&&<p className="error">The menu changed. Please check your order again.</p>}
      {order.lines.map(line=><div className="line-item" key={line.id}>
       <div><h3>{line.name}</h3><b>{rupees(line.qty*line.price)}</b></div>
       <Quantity qty={line.qty} name={line.name} update={delta=>{if(delta===-1&&line.qty===1)setUndoLine({id:line.id,name:line.name,qty:1});update(line.id,delta);}}/>
       <button type="button" className="icon line-remove" aria-label={'Remove '+line.name+' from order'}
        onClick={()=>{setUndoLine({id:line.id,name:line.name,qty:line.qty});update(line.id,-line.qty);}}>
        <Trash2 size={18}/></button>
      </div>)}
      {undoLine&&<div className="undo-bar" role="status"><span>{undoLine.name} removed</span>
       <button type="button" onClick={()=>{update(undoLine.id,undoLine.qty);setUndoLine(null);}}>
        <Undo2 size={16}/>Undo</button>
       <button type="button" aria-label="Dismiss" onClick={()=>setUndoLine(null)}>✕</button></div>}
      <div className="subtotal"><b>Estimated subtotal</b><strong><CountUp value={order.total} format={n=>rupees(Math.round(n))}/></strong></div>
      <p className="fine">{sample?'Sample prices. ':''}Confirm prices and any extra charges with the restaurant.</p>
      <label>Order notes (optional)<textarea rows={3} maxLength={230} value={note} placeholder="Dietary needs, pickup time or other questions" onChange={e=>setNote(e.target.value)}/></label>
      <button className={'btn wide red'+(busy?' busy-shimmer':'')} disabled={busy} onClick={submitOrder}><Whatsapp/>{busy?'Checking menu…':'Review WhatsApp order'}</button>
      <button className="inline" onClick={browse}>Add more dishes</button>
     </>}
    </div>}
    {kind==='chat'&&<div className="chat">
     <div className="send-art" aria-hidden="true"><svg width="270" height="67" viewBox="0 0 270 67"><path d="M7 52C38 58 90 30 68 14S29 45 102 49Q167 52 221 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 5"/></svg><Send/></div>
     <p className="sub">Shinjuku Yakitori · +91 84830 87200</p>
     <label>Your message<textarea rows={4} maxLength={450} value={chat} onChange={e=>setChat(e.target.value)}/></label>
     <p className="fine">You can edit the message here and send it in WhatsApp.</p>
     <SendLink text={chat.trim()}/>
     <button className="inline" onClick={browse}>Choose dishes from the menu</button>
    </div>}
   </>}
  </div>
 </Dialog>;
}
