import {env} from 'cloudflare:workers';
export const dynamic='force-dynamic';
export async function GET(_req:Request,ctx:{params:Promise<{key:string}>}){
  const {key}=await ctx.params;
  if(!/^[a-f0-9-]{36}$/.test(key))return new Response(null,{status:404});
  if(!env.BUCKET)return new Response(null,{status:404});
  const photo=await env.BUCKET.get(key);
  if(!photo)return new Response(null,{status:404});
  return new Response(photo.body,{headers:{'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff',
    'Content-Security-Policy':"default-src 'none'",'Cache-Control':'public,max-age=86400'}});
}
