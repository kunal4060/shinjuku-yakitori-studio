import type {Metadata,Viewport} from 'next';
import './globals.css';
export const viewport:Viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export const metadata:Metadata={
 metadataBase:new URL('https://shinjuku-yakitori.kunal4060.workers.dev'),
 alternates:{canonical:'/'},
 title:'Shinjuku Yakitori & Gung The Palace | Baner, Pune',
 description:'Binchotan-grilled yakitori, sushi and Korean cooking on Balewadi High Street in Pune. Explore the menu and request a table on WhatsApp.',
 icons:{icon:'/images/lantern.svg'},
 openGraph:{title:'Shinjuku Yakitori & Gung The Palace',description:'A Japanese izakaya on Balewadi High Street, Pune.',images:['/images/noren.webp'],type:'website'},
 twitter:{card:'summary_large_image',title:'Shinjuku Yakitori & Gung The Palace | Baner, Pune',description:'Yakitori, sushi and Korean favourites in Baner, Pune.',images:['/images/noren.webp']}
};
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en"><head>
   <meta name="theme-color" content="#faf1df"/>
   <link rel="preload" href="/fonts/CormorantGaramond_700Bold.woff" as="font" type="font/woff" crossOrigin="anonymous"/>
 </head><body>{children}</body></html>;
}
