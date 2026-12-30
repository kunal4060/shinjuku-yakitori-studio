import {env} from 'cloudflare:workers';
import {permissions,reply} from '../../permissions';
import {forGuests,isSiteAction,loadMenu,menuSchema,writeMenu} from '../../../lib/publish';
export const dynamic='force-dynamic';
export async function GET(){
  try{return reply(forGuests(await loadMenu(env.DB!)));}
  catch{return reply({message:'Menu refresh unavailable.'},503);}
}
export async function PUT(req:Request){
  if(!isSiteAction(req)||!(await permissions()).owner)return reply({message:'Sign in as the owner.'},403);
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply({},415);
  const raw=await req.text();
  if(raw.length>220000)return reply({message:'This menu is too large.'},413);
  let input;
  try{input=JSON.parse(raw);}catch{return reply({message:'Invalid menu.'},400);}
  const parsed=menuSchema.safeParse(input);
  if(!parsed.success)return reply({message:'Check the dish names, prices and categories.'},400);
  try{
    const menu=await writeMenu(env.DB!,parsed.data);
    return menu?reply(menu):reply({message:'Someone published a newer menu. Reload before making more changes.'},409);
  }catch{return reply({message:'Could not update the menu. Your edits are still here. Try again.'},503);}
}
