'use client';
import {useRef,useState,useEffect} from 'react';
import {ChevronLeft,ChevronRight,Expand} from 'lucide-react';
import {SectionHead,Dialog} from './Elements';
const photos=[
 ['noren-room','Behind the noren','A row of dining booths with red and white curtains'],
 ['platter','From the sushi bar','A dark ceramic platter of sushi rolls and slices of salmon'],
 ['pendants','Lantern light','Pendant lights above the restaurant mural'],
 ['dining-room','Gung The Palace','A sunlit dining room with green chairs under woven lights'],
 ['barbecue','Korean barbecue','Grilled pork and vegetables at the table'],
 ['counter','At the counter','Pendant lights over the counter beneath wave-patterned fabric'],
 ['noodles','Glass noodles','Stir-fried glass noodles with vegetables'],
 ['glaze','From the kitchen','A glazed sharing plate with lettuce served on a wooden table'],
 ['door','Our entrance','Shinjuku Yakitori sign over the doors at Unit 104'],
 ['broth','Skewers in broth','A tabletop pot of skewers with side dishes'],
 ['mural','The mural','A red and pink mural overlooking dining tables'],
 ['shared','Sharing plates','A glazed dish and side dishes in brass bowls'],
 ['banchan','Banchan','A main dish served with five Korean side dishes'],
 ['greens','Garden greens','Green beans with peppers and sesame on a white plate'],
 ['stew','Stew and sides','A black stone bowl of stew and five small plates'],
 ['veg','A small plate','A colourful selection of vegetables with sesame'],
 ['skewers','Yakitori','Japanese grilled skewers on a wire rack'],
 ['table','A Korean table','A bubbling hot pot surrounded by small dishes']
];
export default function Gallery(){
 const track=useRef<HTMLDivElement>(null);
 const [open,setOpen]=useState(-1);
 const [atStart,setStart]=useState(true);
 const [atEnd,setEnd]=useState(false);
 const start=useRef(0);
 const [progress,setProgress]=useState(0);
 function move(n:number){setOpen(i=>(i+n+photos.length)%photos.length);}
 function scroll(n:number){
  const t=track.current!;
  t.scrollBy({left:n*((t.children[1] as HTMLElement).offsetLeft-(t.children[0] as HTMLElement).offsetLeft)});
 }
 function edges(){
  const t=track.current;
  if(!t)return;
  setProgress(t.scrollWidth ? (t.scrollLeft+t.clientWidth)/t.scrollWidth : 0);
  setStart(t.scrollLeft<4);setEnd(t.scrollLeft+t.clientWidth>=t.scrollWidth-4);
 }
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{
   if(open<0)return;
   if(e.key==='ArrowRight')move(1);
   if(e.key==='ArrowLeft')move(-1);
  };
  edges();
  window.addEventListener('keydown',key);window.addEventListener('resize',edges);
  return()=>{window.removeEventListener('keydown',key);window.removeEventListener('resize',edges);};
 },[open]);
 return <section id="gallery" className="gallery section-pad" data-reveal>
  <div className="wrap">
   <div className="gallery-top"><SectionHead en="Gallery" ja="写真"/>
    <div className="controls">
     <button className="icon" aria-label="Previous photos" disabled={atStart} onClick={()=>scroll(-1)}><ChevronLeft/></button>
     <button className="icon" aria-label="Next photos" disabled={atEnd} onClick={()=>scroll(1)}><ChevronRight/></button>
    </div>
   </div>
   <div className="photo-roll" ref={track} onScroll={edges}>
    {photos.map(([file,title,alt],i)=><button key={file} onClick={()=>setOpen(i)} className="photo" aria-label={'Enlarge '+title}
     onMouseMove={e=>{const r=e.currentTarget.getBoundingClientRect();
      e.currentTarget.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');
      e.currentTarget.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');}}>
     <img className="shimmer-img" loading="lazy" src={'/images/'+file+'.webp'} alt={alt} onLoad={e=>e.currentTarget.classList.add('loaded')}/><span className="photo-title">{title}</span><Expand aria-hidden size={20}/>
    </button>)}
   </div>
   <div className="photo-strip">
    <div className="photo-progress" aria-hidden="true"><span style={{transform:'scaleX('+progress+')'}}/></div>
    <a href="https://www.instagram.com/shinjuku_yakitori_pune/" target="_blank" rel="noopener noreferrer">@shinjuku_yakitori_pune ↗</a>
   </div>
  </div>
  {open>=0&&<Dialog label="Photo viewer" styleName="lightbox" close={()=>setOpen(-1)}>
   <figure onTouchStart={e=>{start.current=e.touches[0].clientX;}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-start.current;if(Math.abs(dx)>55)move(dx<0?1:-1);}}>
    <img key={open} src={'/images/'+photos[open][0]+'.webp'} alt={photos[open][2]}/>
    <figcaption>
     <button className="icon" onClick={()=>move(-1)} aria-label="Previous photo"><ChevronLeft/></button>
     <span aria-live="polite">{photos[open][1]} · {open+1} / {photos.length}</span>
     <button className="icon" onClick={()=>move(1)} aria-label="Next photo"><ChevronRight/></button>
    </figcaption>
   </figure>
  </Dialog>}
 </section>;
}
