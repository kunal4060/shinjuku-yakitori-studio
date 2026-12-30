import {build} from 'esbuild';
import {readFile,writeFile,mkdir,cp,rm} from 'node:fs/promises';
import {resolve} from 'node:path';
const dest=resolve('outputs/guest-preview');
await rm(dest,{recursive:true,force:true});
await mkdir(dest,{recursive:true});
for(const type of ['images','fonts','media'])await cp('public/'+type,dest+'/'+type,{recursive:true});
const result=await build({
 stdin:{
  resolveDir:process.cwd(),loader:'tsx',contents:[
    "import {createRoot} from 'react-dom/client';",
    "import DiningRoom from './app/DiningRoom';",
    "import {initialMenu} from './lib/seed';",
    "createRoot(document.getElementById('root')).render(<DiningRoom initial={initialMenu} owner={false} snapshot/>);"
  ].join('\n')
 },
 platform:'browser',format:'iife',bundle:true,minify:true,write:false,jsx:'automatic',
 define:{'process.env.NODE_ENV':'"production"'},
 plugins:[{name:'relative-assets',setup(builder){
  builder.onLoad({filter:/\.tsx$/},async({path})=>({
   loader:'tsx',contents:(await readFile(path,'utf8')).replaceAll('/images/','./images/').replaceAll('/media/','./media/').replaceAll('const home="/";','const home="#top";')
  }));
 }}]
});
const css=(await readFile('app/globals.css','utf8')).replaceAll('/images/','./images/').replaceAll('/fonts/','./fonts/');
await writeFile(dest+'/guest.js',result.outputFiles[0].contents);
await writeFile(dest+'/guest.css',css);
await writeFile(dest+'/index.html',[
 '<!doctype html><html lang="en"><head><meta charset="utf-8">',
 '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
 '<meta name="description" content="Charcoal-grilled yakitori, hand-rolled sushi and Korean favourites in Baner, Pune. View the menu, book a table or order on WhatsApp.">',
 '<meta property="og:title" content="Shinjuku Yakitori &amp; Gung The Palace | Baner, Pune">',
 '<meta property="og:description" content="Yakitori, sushi and Korean favourites in Baner, Pune. Menu, booking and WhatsApp ordering.">',
 '<meta property="og:type" content="website">',
 '<meta property="og:image" content="./images/noren.webp">',
 '<meta name="theme-color" content="#faf1df">',
 '<title>Shinjuku Yakitori &amp; Gung The Palace | Baner, Pune</title>',
 '<link rel="icon" href="images/lantern.svg"><link rel="stylesheet" href="guest.css">',
 '</head><body><div id="root"></div><noscript>Please enable JavaScript to view the guest preview.</noscript>',
 '<script src="guest.js"></script></body></html>'
].join('\n'));
const lantern='data:image/svg+xml;base64,'+(await readFile('public/images/lantern.svg')).toString('base64');
await writeFile(dest+'/404.html',[
 '<!doctype html><html lang="en"><head><meta charset="utf-8">',
 '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
 '<meta name="theme-color" content="#faf1df">',
 '<title>Page not found | Shinjuku Yakitori &amp; Gung The Palace</title>',
 '<link rel="icon" href="'+lantern+'">',
 '<style>body{margin:0;min-height:100svh;display:grid;place-items:center;align-content:center;gap:14px;text-align:center;padding:40px 20px;background:#faf1df;color:#2b2721;font-family:Georgia,serif}',
 '.eyeline{letter-spacing:.3em;text-transform:uppercase;color:#982417;font:700 .8rem system-ui}',
 'h1{font-size:clamp(2.4rem,6vw,4rem);margin:0;font-weight:500}p{color:#6d6353;margin:0;font-family:system-ui}',
 '.actions{display:flex;gap:12px;flex-wrap:wrap;justify-content:center;margin-top:10px}',
 'a{font:700 .95rem system-ui;text-decoration:none;padding:14px 22px;border-radius:4px;border:1px solid #982417;color:#982417}',
 'a.red{background:#b02a1a;border-color:#b02a1a;color:#fffaf1}</style></head><body>',
 '<img src="'+lantern+'" alt="" width="64" height="84">',
 '<div class="eyeline">404</div><h1>This table isn’t set.</h1>',
 '<p>The page you’re looking for isn’t here — but the grill is on.</p>',
 '<div class="actions"><a class="red" href="./index.html#menu">View Menu</a>',
 '<a href="./index.html#book">Book a Table</a>',
 '<a href="tel:+918483087200">Call Us</a></div></body></html>'
].join('\n'));
for (const name of ['react','react-dom','lucide-react','scheduler'])await cp('node_modules/'+name+'/LICENSE',dest+'/'+name+'-LICENSE.txt');
