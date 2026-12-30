import {summarize} from './kitchen';
import type {Catalog} from './seed';

// The saved bag may outlive a menu revision or be unavailable in private mode.
function readMap(raw:string|null):Record<string,unknown>{
 try {
  const value:unknown=JSON.parse(raw||'{}');
  if(value&&typeof value==='object'&&!Array.isArray(value))return value as Record<string,unknown>;
 }catch{/* Reset malformed local values. */}
 return {};
}
export function readCart(raw:string|null):Record<string,number>{
 return Object.fromEntries(Object.entries(readMap(raw)).filter((entry):entry is [string,number]=>{
  const [key,n]=entry;
  return /^[a-z0-9-]{1,48}$/.test(key)&&typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=99;
 }));
}
export function readFavourites(raw:string|null){
 return new Set(Object.entries(readMap(raw)).filter(([,v])=>v===true).map(([id])=>id));
}

export function reconcile(bag:{cart:Record<string,number>;ready:boolean;removed:boolean},menu:Catalog){
 if(menu.version<0)return bag;
 const lines=summarize(menu.items,bag.cart).lines;
 if(lines.length===Object.keys(bag.cart).length)return bag;
 return {...bag,removed:true,cart:Object.fromEntries(lines.map(item=>[item.id,item.qty]))};
}
