import {z} from 'zod';
import {groups,initialMenu,type Catalog} from './seed';

const dish=z.object({
  id:z.string().regex(/^[a-z0-9-]{1,48}$/),
  name:z.string().trim().min(1).max(64),description:z.string().trim().max(190),
  price:z.number().int().min(1).max(99999),veg:z.boolean(),featured:z.boolean(),
  group:z.string().refine(name=>groups.some(g=>g.name===name)),
  photo:z.union([z.literal(''),z.string().regex(/^\/api\/photos\/[0-9a-f-]{36}$/)]),
  status:z.enum(['available','hidden','sold'])
});
export const menuSchema=z.object({
  version:z.number().int().nonnegative(),sample:z.boolean(),
  items:z.array(dish).max(200).refine(items=>items.length===new Set(items.map(i=>i.id)).size)
});
export const forGuests=(menu:Catalog):Catalog=>({...menu,items:menu.items.filter(i=>i.status!=='hidden')});
export async function loadMenu(db:D1Database):Promise<Catalog>{
  const row=await db.prepare('SELECT version,data,published_at FROM menus WHERE id=1')
    .first<{version:number;data:string;published_at:string}>();
  return row?{...JSON.parse(row.data),version:row.version,publishedAt:row.published_at}:initialMenu;
}
// Publish the whole draft atomically. Do not overwrite a newer menu from another tab.
export async function writeMenu(db:D1Database,draft:z.infer<typeof menuSchema>){
  const publishedAt=new Date().toISOString();
  const data=JSON.stringify({items:draft.items,sample:draft.sample});
  const stmt=draft.version===0
    ?db.prepare('INSERT OR IGNORE INTO menus (id,version,data,published_at) VALUES(1,1,?,?)').bind(data,publishedAt)
    :db.prepare('UPDATE menus SET version=version+1,data=?,published_at=? WHERE id=1 AND version=?').bind(data,publishedAt,draft.version);
  const result=await stmt.run();
  return result.meta.changes===1?{...draft,version:draft.version+1,publishedAt}:null;
}
export function isOwner(user:{userId:string;email:string}|null,configured?:string){
  return Boolean(user?.userId&&configured?.trim()&&user.email.trim().toLowerCase()===configured.trim().toLowerCase());
}
export function isSiteAction(req:Request){
  if(req.headers.get('x-menu-action')!=='owner-edit')return false;
  const site=req.headers.get('sec-fetch-site');
  return site?site==='same-origin':req.headers.get('origin')===new URL(req.url).origin;
}
