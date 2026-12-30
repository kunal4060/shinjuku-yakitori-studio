import {env} from 'cloudflare:workers';
import {permissions,reply} from '../../permissions';
import {isSiteAction} from '../../../lib/publish';
export const dynamic='force-dynamic';
export async function POST(req:Request){
  if(!isSiteAction(req)||!(await permissions()).owner)return reply({message:'Owner access required.'},403);
  const max=3*1024*1024;
  if(Number(req.headers.get('content-length'))>max)return reply({message:'Photo too large.'},413);
  const data=new Uint8Array(await req.arrayBuffer());
  if(data.length>max)return reply({message:'Use a photo under 3 MB.'},413);
  if(req.headers.get('content-type')!=='image/jpeg'||data[0]!==255||data[1]!==216||data[2]!==255)
    return reply({message:'Choose a valid image.'},415);
  if(!env.BUCKET)return reply({message:'Photo storage is not enabled yet. Enable R2 in the Cloudflare dashboard, then redeploy.'},503);
  const key=crypto.randomUUID();
  await env.BUCKET!.put(key,data,{httpMetadata:{contentType:'image/jpeg'}});
  return reply({photo:'/api/photos/'+key});
}
