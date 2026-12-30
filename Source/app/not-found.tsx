import Link from 'next/link';
import type {Metadata} from 'next';
export const metadata:Metadata={title:'Page not found | Shinjuku Yakitori & Gung The Palace'};
export default function NotFound(){
 return <main className="not-found">
  <img src="/images/lantern.svg" alt="" width="64" height="84"/>
  <div className="eyeline">404</div>
  <h1>This table isn’t set.</h1>
  <p>The page you’re looking for isn’t here — but the grill is on.</p>
  <div className="actions">
   <Link className="btn red" href="/#menu">View Menu</Link>
   <Link className="btn outline" href="/#book">Book a Table</Link>
   <a className="btn outline" href="tel:+918483087200">Call Us</a>
  </div>
 </main>;
}
