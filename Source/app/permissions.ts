import {env} from 'cloudflare:workers';
import {getChatGPTUser} from './chatgpt-auth';
import {isOwner} from '../lib/publish';
export async function permissions(){
 const user=await getChatGPTUser();
 return {signedIn:!!user,owner:isOwner(user,env.MENU_OWNER_EMAIL)};
}
export function reply(data:unknown,status=200){
 return Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
}
