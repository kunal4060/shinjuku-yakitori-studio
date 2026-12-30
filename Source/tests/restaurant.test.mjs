import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {initialMenu} from '../lib/seed.ts';
import {puneNow,slots,filter,rupees,summarize,orderMessage,reservationMessage,messageLink} from '../lib/kitchen.ts';
import {menuSchema,writeMenu,loadMenu,forGuests,isOwner,isSiteAction} from '../lib/publish.ts';
const {items}=initialMenu;
test('Six categories, original IDs and Korean menu selections',()=>{
 assert.equal(initialMenu.sample,true);
 assert.equal(items.length,38);
 assert.equal(new Set(items.map(d=>d.group)).size,6);
 assert.equal(new Set(items.map(d=>d.id)).size,38);
 assert.ok(menuSchema.safeParse(initialMenu).success);
});
test('Pune hours and reservation cutoff',()=>{
 const at=t=>puneNow(new Date('2026-12-31T'+t+':00Z'));
 assert.equal(at('05:29').open,false);
 assert.equal(at('05:30').open,true);
 assert.equal(at('17:29').open,true);
 assert.equal(at('17:30').open,false);
 assert.equal(at('18:00').open,false);
 assert.equal(at('18:30').today,'2027-01-01');
 assert.deepEqual(slots('2026-12-31',at('16:26')),['10:00 PM','10:30 PM']);
 assert.deepEqual(slots('2026-12-31',at('16:30')),['10:30 PM']);
 assert.deepEqual(slots('2026-12-31',at('17:00')),[]);
 const tomorrow=slots('2027-01-01',at('16:30'));
 assert.equal(tomorrow.length,24);
 assert.deepEqual(tomorrow.slice(0,3),['11:00 AM','11:30 AM','12:00 PM']);
});
test('Search, dietary filter and featured picks',()=>{
 assert.equal(filter(items,'','ramen',false).length,2);
 assert.equal(filter(items,'','Ramen',true)[0].name,'Veg Yasai Ramen');
 assert.equal(filter(items,'Yakitori','',true).length,1);
 assert.deepEqual(filter([{...items[0],featured:true},items[1]],'Specials','',false).map(d=>d.id),['negima']);
});
test('Order totals, WhatsApp encoding and unavailability',()=>{
 const order=summarize(items,{missing:9,negima:2,tsukune:1,tebasaki:-1,maki:1.2,yuzu:100});
 assert.equal(order.count,3);assert.equal(rupees(order.total),'₹1,077');
 const text=orderMessage(order,'Collect at 7 + 2 boxes',true);
 const link=new URL(messageLink(text));
 assert.equal(link.origin+link.pathname,'https://wa.me/918483087200');
 assert.equal(link.searchParams.get('text'),text);
 assert.equal(summarize([{...items[0],status:'hidden'},{...items[1],status:'sold'}],{negima:2,tsukune:1}).total,0);
});
test('Reservation requests confirmation',()=>{
 const msg=reservationMessage({name:'Guest',date:'2027-01-01',time:'8:30 PM',guests:'3',note:'Window seat',phone:''});
 assert.match(msg,/3 guests/);assert.match(msg,/Friday, 1 January 2027 at 8:30 PM IST/);assert.match(msg,/confirm/);
});
test('Owner and origin controls',()=>{
 const user={userId:'test',email:'owner@example.test'};
 assert.equal(isOwner(null,user.email),false);
 assert.equal(isOwner(user,undefined),false);
 assert.equal(isOwner(user,'staff@example.test'),false);
 assert.equal(isOwner(user,user.email),true);
 const req=extra=>new Request('https://example.test/api/menu',{method:'PUT',headers:{'x-menu-action':'owner-edit',...extra}});
 assert.equal(isSiteAction(req({'sec-fetch-site':'cross-site'})),false);
 assert.equal(isSiteAction(req({origin:'null'})),false);
 assert.equal(isSiteAction(req({origin:'https://example.test'})),true);
 assert.equal(isSiteAction(req({'sec-fetch-site':'same-origin'})),true);
});
test('Rejects invalid input and duplicate dishes',()=>{
 for(const bad of [{price:-7},{price:1.5},{group:'other'},{status:'no'},{name:' '},{id:'/abc'},{photo:'https://example.test/url'}]){
  assert.ok(!menuSchema.safeParse({...initialMenu,items:[{...items[0],...bad}]}).success);
 }
 assert.ok(!menuSchema.safeParse({...initialMenu,items:[items[0],items[0]]}).success);
});
test('Database publish, update, conflict and guest hiding',async t=>{
 const sql=new DatabaseSync(':memory:');t.after(()=>sql.close());
 sql.exec(readFileSync(new URL('../drizzle/0000_abandoned_eternals.sql',import.meta.url),'utf8'));
 const db={prepare(text){
  const q=sql.prepare(text);
  return {first:async()=>q.get(),bind:(...args)=>({run:async()=>({meta:q.run(...args)})})};
 }};
 const original=await loadMenu(db);
 const fresh={...items[0],id:'special',name:'Special',price:255,featured:true};
 const first=await writeMenu(db,menuSchema.parse({...original,items:[fresh,...original.items]}));
 assert.equal(first.version,1);assert.equal((await loadMenu(db)).items.length,items.length+1);
 assert.equal(await writeMenu(db,original),null);
 const next={...first,sample:false,items:[{...fresh,price:295},{...items[0],status:'hidden'},{...items[1],status:'sold'}]};
 const second=await writeMenu(db,menuSchema.parse(next));
 assert.equal(second.version,2);assert.equal(await writeMenu(db,first),null);
 const customer=forGuests(await loadMenu(db));
 assert.equal(customer.items.length,2);assert.equal(customer.items[0].price,295);
 assert.equal(customer.items[1].status,'sold');assert.equal(customer.sample,false);
});

import {browseDishes, validPhone} from '../lib/kitchen.ts';
import {readCart,readFavourites,reconcile} from '../lib/preferences.ts';
import {verifyPassword,createSession,verifySession} from '../lib/admin-auth.ts';
import {pbkdf2Sync,randomBytes} from 'node:crypto';
test('Saved filter, category search, sold-out ranking and sort',()=>{
 const picks=new Set(['yasai','negima','tonkotsu']);
 const view=browseDishes(items,'Yakitori','',false,picks,true,'low');
 assert.deepEqual(view.map(d=>d.id),['negima','yasai','tonkotsu']);
 assert.deepEqual(browseDishes(items,'Drinks','Ramen',true,picks,false,'menu').map(d=>d.id),['yasai']);
 const edited=[{...items[0],status:'sold'},{...items[1],status:'hidden'},items[3]];
 assert.deepEqual(browseDishes(edited,'All','',false,picks,false,'low').map(d=>d.id),['butabara','negima']);
 assert.equal(browseDishes(items,'All','',false,picks,false,'high')[0].price,1800);
 assert.equal(items[0].id,'negima');
});
test('Damaged and stale device data can recover without dropping the bag offline',()=>{
 for(const v of ['null','42','[]','{','"oops"']){assert.deepEqual(readCart(v),{});assert.equal(readFavourites(v).size,0);}
 assert.deepEqual([...readFavourites('{"a":true,"b":false,"c":1}')],['a']);
 const cart=readCart('{"negima":2,"tsukune":0,"old":6,"yasai":"2","too":100,"extra":0.5}');
 assert.deepEqual(cart,{negima:2,old:6});
 const bag={ready:true,cart,removed:false};
 assert.equal(reconcile(bag,{...initialMenu,version:-1,items:[]}),bag);
 assert.deepEqual(reconcile(bag,initialMenu),{ready:true,removed:true,cart:{negima:2}});
 assert.deepEqual(reconcile(bag,{...initialMenu,items:[]}).cart,{});
});
test('Callback phone feedback uses the submission rule',()=>{
 assert.equal(validPhone('+91 84830 87200'),true);
 assert.equal(validPhone('555-1234'),true);
 assert.equal(validPhone(''),false);
 assert.equal(validPhone('123A56789'),false);
});
test('Local password setup and session cookie interoperability',async()=>{
 const password=randomBytes(20).toString('hex'),salt=randomBytes(16),secret=randomBytes(32).toString('base64url');
 const expected=pbkdf2Sync(password,salt,100000,32,'sha256').toString('base64url');
 const hash=['pbkdf2',100000,salt.toString('base64url'),expected].join('$');
 assert.equal(await verifyPassword(password,hash),true);
 assert.equal(await verifyPassword('',hash),false);
 const session=await createSession(secret);
 assert.equal(await verifySession(session,secret),true);
 assert.equal(await verifySession(null,secret),false);
 assert.equal(await verifySession('broken.cookie%',secret),false);
});
test('Gung menu, dietary options and totals use the published Balewadi selections',()=>{
 const korean=browseDishes(items,'Korean','',false,new Set(),false,'menu');
 assert.equal(korean.length,12);
 assert.equal(filter(items,'','gung the palace',false).filter(d=>d.group==='Korean').length,12);
 assert.deepEqual(filter(items,'Korean','',true).map(d=>d.id),['kimchi-jeon','japchae','pa-jeon','dubu']);
 assert.equal(summarize(items,{bibimbap:1,kimchi:1,'dak-galbi':1}).total,3500);
});
test('Private table requests include the occasion only when selected',()=>{
 const b={name:'Guest',date:'2027-01-01',time:'8:30 PM',guests:'12',note:'Quiet table',phone:''};
 assert.ok(!reservationMessage(b).includes('Occasion:'));
 const msg=reservationMessage({...b,occasion:'Team dinner'});
 assert.match(msg,/12 guests/);
 assert.match(msg,/Occasion: Team dinner/);
 assert.match(msg,/Request: Quiet table/);
});
