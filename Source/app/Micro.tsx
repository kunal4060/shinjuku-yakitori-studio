'use client';
import {useEffect,useRef,useState,type ReactNode,type KeyboardEvent as RKeyboardEvent} from 'react';

export const reducedMotion=()=>typeof window!=='undefined'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;


/* Count-up number: animates 0 -> value when scrolled into view, then
   animates between values on change. tabular-nums in CSS stops jitter. */
export function CountUp({value,format=(n:number)=>String(Math.round(n)),className=''}:
 {value:number;format?:(n:number)=>string;className?:string}){
 const [shown,setShown]=useState(value);
 const shownRef=useRef(value);
 const ref=useRef<HTMLSpanElement>(null);
 const started=useRef(false);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  let raf=0;
  const run=(first=false)=>{
   if(reducedMotion()){shownRef.current=value;setShown(value);return;}
   const start=performance.now(),begin=first?0:shownRef.current,dur=750;
   const step=(t:number)=>{
    const pr=Math.min(1,(t-start)/dur),e=1-Math.pow(1-pr,3);
    const now=begin+(value-begin)*e;
    shownRef.current=now;setShown(now);
    if(pr<1)raf=requestAnimationFrame(step);else shownRef.current=value;
   };
   raf=requestAnimationFrame(step);
  };
  if(started.current){run();return()=>cancelAnimationFrame(raf);}
  const io=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){started.current=true;io.disconnect();run(true);}
  },{threshold:.4});
  io.observe(el);
  return()=>{io.disconnect();cancelAnimationFrame(raf);};
 },[value]);
 return <span ref={ref} className={'count-up '+className}><span aria-hidden="true">{format(shown)}</span><span className="sr-only">{format(value)}</span></span>;
}

/* Basket fly (Reel 4 #3): a dot flies from the add button to the bag icon. */
export function flyToBag(fromEl:HTMLElement){
 if(!fromEl.animate||reducedMotion()||fromEl.closest('dialog'))return;
 const bag=document.querySelector('.bag');
 if(!bag)return;
 const a=fromEl.getBoundingClientRect(),b=bag.getBoundingClientRect();
 const dot=document.createElement('span');
 dot.className='fly-dot';dot.setAttribute('aria-hidden','true');
 dot.style.left=(a.left+a.width/2-9)+'px';dot.style.top=(a.top+a.height/2-9)+'px';
 document.body.appendChild(dot);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);
 const anim=dot.animate([
  {transform:'translate(0,0) scale(1)',opacity:1},
  {transform:`translate(${dx*.55}px,${dy*.66-20}px) scale(.82)`,opacity:1,offset:.55},
  {transform:`translate(${dx}px,${dy}px) scale(.35)`,opacity:.7}
 ],{duration:460,easing:'cubic-bezier(.3,.7,.3,1)'});
 anim.onfinish=()=>{dot.remove();bag.classList.remove('bag-pop');void (bag as HTMLElement).offsetWidth;bag.classList.add('bag-pop');};
 anim.oncancel=()=>dot.remove();
}

/* Hold-to-confirm (Reel 1): press and hold ~900ms; release cancels.
   Keyboard: hold Enter/Space. Fill shows progress. */
export function HoldButton({children,onConfirm,className=''}:
 {children:ReactNode;onConfirm:()=>void;className?:string}){
 const [holding,setHolding]=useState(false);
 const timer=useRef<ReturnType<typeof setTimeout>|null>(null);
 function start(){
  if(timer.current)return;
  setHolding(true);
  timer.current=setTimeout(()=>{timer.current=null;setHolding(false);onConfirm();},900);
 }
 function stop(){
  if(timer.current){clearTimeout(timer.current);timer.current=null;}
  setHolding(false);
 }
 function key(e:RKeyboardEvent){
  if(e.key!=='Enter'&&e.key!==' ')return;
  e.preventDefault();
  if(e.type==='keydown'&&!e.repeat)start();
  if(e.type==='keyup')stop();
 }
 useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
 return <button type="button" className={'hold-btn '+className+(holding?' holding':'')}
  onPointerDown={e=>{e.currentTarget.focus();start();}} onBlur={stop}
  onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
  onKeyDown={key} onKeyUp={key} onContextMenu={e=>e.preventDefault()}>
  <span className="hold-fill" aria-hidden="true"/><span className="hold-label">{children}</span>
 </button>;
}

