'use client';
import {useState} from 'react';
import PrintedMenu from './PrintedMenu';
import {ArrowRight, ArrowLeft, Play, Plus, CalendarDays, ArrowUp} from 'lucide-react';
import {Dialog, Whatsapp} from './Elements';

type Action = () => void;

export function FilmButton({play}:{play:Action}){
 return <button className="film-button" onClick={play} aria-label="Watch Inside Shinjuku, 19 seconds" aria-haspopup="dialog">
   <span><Play size={16} fill="currentColor" aria-hidden/></span>
   <strong>Inside Shinjuku</strong><small>0:19</small>
 </button>;
}

export function Film({close,book}:{close:Action;book:Action}){
 const [error,setError]=useState(false);
 return <Dialog label="Inside Shinjuku" close={close} styleName="cinema">
  <div className="screening">
   <div className="reel">
    {error?<div className="film-error">
     <p>Couldn’t play this video here.</p><a className="inline" href="/media/inside.mp4" target="_blank" rel="noopener noreferrer">Open the video</a>
    </div>:<video playsInline controls muted autoPlay preload="metadata" poster="/images/entrance.webp"
     width="720" height="1280" src="/media/inside.mp4" aria-label="Silent video tour of the restaurant" aria-describedby="film-description" onError={()=>setError(true)}/>}
   </div>
   <div className="screen-copy">
    <img className="film-logo" src="/images/crane.webp" alt="Shinjuku Yakitori" width="600" height="200"/>
    <h2>Inside Shinjuku</h2>
    <p id="film-description">From the wave-patterned curtains at the entrance to a flame at the table, take a quick look around our dining room in Baner.</p>
    <button className="btn red" onClick={book}><CalendarDays/> Book a Table</button>
   </div>
  </div>
 </Dialog>;
}

const spreads=[
 {image:'banchan',title:'Banchan for the table',alt:'A Korean main with boiled egg, greens and five small brass bowls of side dishes',position:'50% 68%'},
 {image:'barbecue',title:'At the grill',alt:'Tongs turning slices of pork on a tabletop grill with onions and mushrooms',position:'50% 57%'},
 {image:'broth',title:'Skewers in broth',alt:'Skewers simmering in a pot on a tabletop burner',position:'50% 64%'},
 {image:'dining-room',title:'The dining room',alt:'A row of green chairs by the window under woven lights',position:'50% 60%'},
 {image:'stew',title:'Stew and side dishes',alt:'A red stew served in a black stone bowl with banchan behind it',position:'50% 58%'}
];
export function Gung({browse,hasDishes}:{browse:Action;hasDishes:boolean}){
 const [current,setCurrent]=useState(0);
 const spread=spreads[current];
 function advance(n:number){setCurrent(i=>(i+n+spreads.length)%spreads.length);}
 return <section id="gung" className="gung section-pad" aria-labelledby="gung-heading">
  <div className="wrap gung-grid">
   <div className="gung-text" data-reveal>
    <div className="eyeline">The Korean kitchen</div>
    <h2 id="gung-heading">Gung The Palace</h2>
    <p>Start with <em>banchan</em>, the small side dishes that arrive at a Korean table. Tear off a piece of spring onion pancake, stir gochujang into your bibimbap or share a bubbling kimchi stew.</p>
    <div className="chef">
     <img src="/images/sonam.webp" loading="lazy" alt="Executive Chef Sonam T Lepcha" width="1024" height="1017"/>
     <div><h3>Chef Sonam T Lepcha</h3>
     <p>Originally from Darjeeling, our executive chef has spent over two decades cooking traditional Korean food.</p></div>
    </div>
    <div className="actions">
     {hasDishes&&<button className="btn red" onClick={browse}>Korean dishes <ArrowUp/></button>}
     <PrintedMenu/>
    </div>
   </div>
   <figure className="gung-feature" data-reveal aria-label="From the Korean kitchen">
    <div className="gung-print">
     <img key={spread.image} src={'/images/'+spread.image+'.webp'} alt={spread.alt} loading="lazy" width="1107" height="1660" style={{objectPosition:spread.position}}/>
    </div>
    <figcaption>
     <span aria-live="polite"><b>0{current+1}</b>{spread.title}</span>
     <div className="controls">
      <button type="button" className="icon" aria-label="Previous Korean photo" onClick={()=>advance(-1)}><ArrowLeft/></button>
      <button type="button" className="icon" aria-label="Next Korean photo" onClick={()=>advance(1)}><ArrowRight/></button>
     </div>
    </figcaption>
   </figure>
  </div>
 </section>;
}

export function Gatherings({request,chat}:{request:Action;chat:Action}){
 return <section id="gatherings" className="gatherings section-pad" aria-labelledby="gatherings-heading">
  <div className="wrap gathering-grid">
   <div data-reveal>
    <div className="eyeline">Private dining</div>
    <h2 id="gatherings-heading">Around one table</h2>
    <p>Planning a birthday, a family lunch or a team dinner? Tell us the occasion, date and head count. We’ll check seating and menu options with you on WhatsApp.</p>
    <button className="btn outline" onClick={request}><CalendarDays/>Plan a gathering</button>
   </div>
   <div className="questions" data-reveal>
    <h3>Before you visit</h3>
    <details><summary>How do I confirm my table?<Plus/></summary>
     <p>Choose your date and time, review your request and tap Send in WhatsApp. Your booking is confirmed when the restaurant replies. You can also call <a href="tel:+918483087200">+91 84830 87200</a>.</p></details>
    <details><summary>Can I request a private space?<Plus/></summary>
     <p>Choose “Private dining” in the booking form. Include your preferred seating and any special arrangements so the team can check availability and pricing.</p></details>
    <details><summary>Are there vegetarian dishes?<Plus/></summary>
     <p>Turn on “Veg only” in the menu. For Korean dishes, ask for the vegetarian preparation without egg, meat or seafood. If you have an allergy, check ingredients and shared cooking surfaces with our team before ordering.</p>
     <button className="copy" onClick={chat}><Whatsapp/>Ask the restaurant</button></details>
    <details><summary>Where is the entrance?<Plus/></summary>
     <p>Find Unit 104 at Solitaire Business Hub, next to EMART24 on Balewadi High Street in Baner. <a href="#location">See directions</a></p></details>
   </div>
  </div>
 </section>;
}
