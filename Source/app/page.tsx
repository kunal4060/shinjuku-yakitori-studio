import {env} from 'cloudflare:workers';
import {permissions} from './permissions';
import {loadMenu,forGuests} from '../lib/publish';
import {initialMenu} from '../lib/seed';
import DiningRoom from './DiningRoom';
export const dynamic='force-dynamic';
const venue={
  '@context':'https://schema.org','@type':'Restaurant',name:'Shinjuku Yakitori & Gung The Palace',
  acceptsReservations:true,servesCuisine:['Japanese','Korean'],telephone:'+91 84830 87200',email:'info@shinjukuyakitori.com',
  address:{'@type':'PostalAddress',streetAddress:'Unit 104, Solitaire Business Hub, Balewadi High Street, Baner',
    addressLocality:'Pune',addressRegion:'Maharashtra',postalCode:'411045',addressCountry:'IN'},
  openingHours:'Mo-Su 11:00-23:00',sameAs:['https://www.instagram.com/shinjuku_yakitori_pune']
};
export default async function Home(){
 const {owner}=await permissions();
 const published=await loadMenu(env.DB!).catch(()=>null);
 return <>
   <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(venue)}}/>
   <DiningRoom initial={published?forGuests(published):{...initialMenu,version:-1,items:[]}} owner={owner}/>
 </>;
}
