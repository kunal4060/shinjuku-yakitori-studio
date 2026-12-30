'use client';
import {useEffect, useRef, useState} from 'react';
import {ArrowLeft, ArrowRight, BookOpen, ChevronDown, Download, ZoomIn, ZoomOut} from 'lucide-react';
import {Dialog} from './Elements';

const pages = [
 'Cover', 'Korean barbecue', 'Hot pots', 'Seafood', 'Sharing plates', 'Meat and sides',
 'Chicken and noodles', 'Cutlets and rolls', 'Stews', 'Soups', 'Rice bowls', 'Rice platters',
 'Cold noodles', 'Chinese Korean dishes', 'Noodles', 'Vegetarian specials', 'Vegetarian stews',
 'Vegetarian rice and rolls', 'Drinks and desserts', 'Back cover'
];
const fileFor = (n:number) => '/media/pages/gung-'+String(n).padStart(2,'0')+'.webp';

export default function PrintedMenu(){
 const [opened,setOpened]=useState(false);
 return <>
  <button className="printed-menu" aria-haspopup="dialog" onClick={()=>setOpened(true)}><BookOpen size={20}/>Printed menu</button>
  {opened&&<Reader close={()=>setOpened(false)}/>}
 </>;
}

function Reader({close}:{close:()=>void}){
 const [page,setPage]=useState(1);
 const [wide,setWide]=useState(()=>window.matchMedia('(min-width: 800px)').matches);
 const [zoom,setZoom]=useState(false);
 const [forward,setForward]=useState(true);
 const start=useRef<[number,number]|null>(null);
 const viewport=useRef<HTMLDivElement>(null);
 const last=pages.length;
 const pair=wide&&!zoom&&page>1&&page<last;
 const left=pair?page-page%2:page;
 const right=left+(pair?1:0);
 const next=Math.min(last,right+1);
 const previous=Math.max(1,left-1);

 function go(n:number){
  setForward(n>=page);
  setPage(n);
 }
 useEffect(()=>{
  const mq=window.matchMedia('(min-width: 800px)');
  const resize=()=>setWide(mq.matches);
  mq.addEventListener('change',resize);
  return()=>mq.removeEventListener('change',resize);
 },[]);
 useEffect(()=>{
  function key(event:KeyboardEvent){
   if(event.target instanceof HTMLSelectElement||event.altKey||event.metaKey||event.ctrlKey)return;
   if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
    event.preventDefault();
    const advancing=event.key==='ArrowRight';
    setForward(advancing);
    setPage(advancing?next:previous);
   }
  }
  window.addEventListener('keydown',key);
  return()=>window.removeEventListener('keydown',key);
 },[next,previous]);
 useEffect(()=>{viewport.current?.scrollTo({left:0,top:0,behavior:'instant'});},[page,zoom]);
 return <Dialog label="Gung The Palace printed menu" styleName="book-viewer" close={close}>
  <div className="reader">
   <div className="book-header">
    <h2>Gung The Palace</h2>
    <a href="/media/gung-menu.pdf" target="_blank" rel="noopener noreferrer" download="Gung-The-Palace.pdf"><Download size={17}/> PDF</a>
   </div>
   <div className="book-canvas" ref={viewport} data-zoom={zoom}
    onTouchStart={e=>{const t=e.touches[0];start.current=e.touches.length===1&&!zoom?[t.clientX,t.clientY]:null;}}
    onTouchEnd={e=>{
     if(!start.current)return;
     const [x,y]=start.current;start.current=null;
     const t=e.changedTouches[0],dx=t.clientX-x;
     if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(t.clientY-y)*1.5)go(dx<0?next:previous);
    }}>
    <div className={'spread '+(pair?'pair ':'')+(forward?'forward':'backward')} key={left+'-'+right}>
     {(pair?[left,right]:[left]).map(n=><button className="leaf" key={n} aria-label={(zoom?'Zoom out of':'Zoom in on')+' page '+n+', '+pages[n-1]}
       onClick={()=>{setPage(n);setZoom(!zoom);}}>
       <img alt={pages[n-1]+', page '+n} src={fileFor(n)} draggable={false} width="1079" height="1530"/>
     </button>)}
    </div>
   </div>
   <div className="reader-tools">
    <div className="select">
     <select aria-label="Go to menu page" value={page} onChange={e=>go(Number(e.target.value))}>
      {pages.map((name,i)=><option value={i+1} key={name}>{i+1}. {name}</option>)}
     </select><ChevronDown/>
    </div>
    <div className="page-controls">
     <button className="icon" aria-label="Previous menu page" disabled={left===1} onClick={()=>go(previous)}><ArrowLeft/></button>
     <span aria-live="polite">{pair?left+'–'+right:left} / {last}</span>
     <button className="icon" aria-label="Next menu page" disabled={right===last} onClick={()=>go(next)}><ArrowRight/></button>
    </div>
    <button className="icon" aria-label={zoom?'Fit menu':'Zoom in'} onClick={()=>setZoom(!zoom)}>{zoom?<ZoomOut/>:<ZoomIn/>}</button>
   </div>
   <p className="book-note">Printed prices and availability may change. Please confirm with the restaurant.</p>
  </div>
 </Dialog>;
}
