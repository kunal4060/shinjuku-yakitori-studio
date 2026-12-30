import type { Dish } from './seed';
export interface Booking { name: string; phone: string; date: string; time: string; guests: string; note: string; occasion?: string }
export const phone = '918483087200';
export const rupees = (amount: number) => '₹' + amount.toLocaleString('en-IN');
export const messageLink = (text: string) => 'https://wa.me/' + phone + '?text=' + encodeURIComponent(text);
// The restaurant accepts requests each half hour, 11 AM through 10:30 PM.
const slotMinutes = Array.from({length:24}, (_,i)=>660+i*30);
const slotLabel = (minutes: number) => (Math.floor(minutes / 60) % 12 || 12) + ':' +
  String(minutes % 60).padStart(2, '0') + (minutes >= 720 ? ' PM' : ' AM');

// India uses UTC +05:30 year round. This also works if a guest is abroad.
export function puneNow(clock = new Date()) {
  const local = new Date(clock.getTime() + 330 * 60000);
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  return {
    today: local.toISOString().slice(0, 10),
    tomorrow: new Date(local.getTime() + 86400000).toISOString().slice(0, 10),
    minutes, open: minutes >= 660 && minutes < 1380
  };
}
export function slots(date: string, now = puneNow()) {
  if (!date || date < now.today) return [];
  return slotMinutes.filter(slot => date > now.today || slot > now.minutes).map(slotLabel);
}
export function filter(items: Dish[], group: string, query: string, vegetariansOnly: boolean) {
  const terms = query.trim().toLowerCase().split(/\s+/);
  return items.filter(item =>
    (!vegetariansOnly || item.veg) && (!group || (group === 'Specials' ? item.featured : item.group === group)) &&
    terms.every(word => (item.name + ' ' + item.description + ' ' + item.group + (item.group==='Korean'?' Gung The Palace':'')).toLowerCase().includes(word))
  );
}
export function summarize(items: Dish[], cart: Record<string,number>) {
  const byId = new Map(items.filter(d => d.status === "available").map(item => [item.id, item]));
  const lines = [];
  let count = 0, total = 0;
  for (const [id, qty] of Object.entries(cart)) {
    if (!byId.has(id) || !Number.isInteger(qty) || qty < 1 || qty > 99) continue;
    const item = byId.get(id)!;
    count += qty;
    total += item.price * qty;
    lines.push({...item, qty});
  }
  return {lines, count, total};
}
export function orderMessage(order: ReturnType<typeof summarize>, notes: string, sample: boolean) {
  return [
    "Hello Shinjuku Yakitori! Could I order the following?", '',
    ...order.lines.map(line => line.qty + ' × ' + line.name),
    '', 'Estimated subtotal ' + rupees(order.total) + (sample ? ' (sample prices)' : ''),
    ...(notes ? ['Notes: ' + notes] : []),
    '', 'Could you confirm availability, the final price and collection or delivery options?'
  ].join('\n');
}
export function reservationMessage(details: Booking) {
  const day = new Date(details.date + 'T12:00:00Z').toLocaleDateString('en-IN',
    {timeZone:'Asia/Kolkata', weekday:'long', day:'numeric', month:'long', year:'numeric'});
  return [
    "Hello Shinjuku Yakitori! I'd like to request a table.", '',
    details.guests + (details.guests === '1' ? ' guest' : ' guests'),
    day + ' at ' + details.time + ' IST',
    'Name: ' + details.name,
    ...(details.occasion ? ['Occasion: ' + details.occasion] : []),
    ...(details.phone ? ['Phone: ' + details.phone] : []),
    ...(details.note ? ['Request: ' + details.note] : []),
    '', 'Could you confirm the reservation? Thank you!'
  ].join('\n');
}

export type MenuSort='menu'|'low'|'high';
export function browseDishes(items:Dish[],group:string,query:string,vegetarian:boolean,
 saved:Set<string>,savedOnly:boolean,sort:MenuSort){
 const matches=filter(items,query.trim()||savedOnly||group==='All'?'':group,query,vegetarian)
  .filter(d=>d.status!=='hidden'&&(!savedOnly||saved.has(d.id)));
 return matches.sort((a,b)=>Number(a.status==='sold')-Number(b.status==='sold')||
  (sort==='low'?a.price-b.price:sort==='high'?b.price-a.price:0));
}

export function validPhone(value:string){
 return /^\+?[\d ()-]+$/.test(value.trim())&&/^\d{7,15}$/.test(value.replace(/\D/g,''));
}
