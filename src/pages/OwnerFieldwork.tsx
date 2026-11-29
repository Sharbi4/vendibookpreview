import { useState } from 'react';

const guides = [
  ['How to vet a vending lead from a Facebook group', 'Community fieldwork', 'Avalon Park directs vendors to its Facebook group for event notices. Start with the organizer’s own vendor page, confirm the date and fee there, and ask a previous vendor how many meals they actually sold. Record the answer beside your break-even estimate before booking.', 'Avalon Park vendor program and Facebook group', 'https://avalonparkorlando.com/play/news/vendors/'],
  ['Would you book this festival twice?', 'Vendor fees', 'Ask for last year’s paying attendance, food vendor count and service hours. Run the numbers below with a quiet-day estimate. After service, compare your actual orders per hour with that estimate before rebooking.', 'Washington State Food Truck Association', 'https://wafoodtrucks.org/event-information'],
  ['Turn an office lunch into a repeat booking', 'Catering', 'Some operators report more predictable sales with host-paid lunches. Pitch one department a pilot with two menu choices, a final headcount deadline and one pickup window. Track meals per labor hour and whether the host requests another date.', 'Operator discussion on corporate catering', 'https://www.reddit.com/r/foodtrucks/comments/1iiawoh/corporate_catering/'],
  ['Test a smash-burger special with the griddle you own', 'Menu experiment', 'The 2026 culinary forecast highlights smashed burgers and value. Try a limited batch at one regular stop. Compare contribution per griddle minute, ticket time and waste with your usual bestseller before adding a permanent menu item.', 'National Restaurant Association culinary forecast', 'https://www.restaurant.org/research-and-media/media/press-releases/national-restaurant-association-unveils-2026-culinary-forecast-smash-burgers-global-comfort/'],
  ['Pilot a recurring neighborhood stop', 'Route planning', 'Before signing a long lease, ask for a short trial. Return at the same time on comparable days. Record weather, orders, repeat customers and total staff time. Use the slower shift as well as the best one when negotiating a longer stay.', 'Washington State Food Truck Association site guidance', 'https://wafoodtrucks.org/tips-suggestions'],
  ['Can a curry bowl earn its counter space?', 'Menu experiment', 'Build a small batch around a base you already prep. Test one topping and one optional protein. Record how often guests add the protein, seconds to assemble and leftovers at close. Compare contribution per order with the item it might replace.', 'National Restaurant Association menu research', 'https://www.restaurant.org/research-and-media/research/research-reports/whats-hot-food-beverage-trends']
];
const notebookKey = 'vendibook.owner-shifts.v1';
type Shift = {date: string; note: string; fee: number; margin: number; orders: number};
function readShifts(): Shift[] {
  try {
    const rows = JSON.parse(localStorage.getItem(notebookKey) || '[]');
    return Array.isArray(rows) ? rows.filter(r => r && typeof r.note==='string' && typeof r.date==='string' && [r.fee,r.margin,r.orders].every(Number.isFinite)) : [];
  } catch { return []; }
}
export default function OwnerFieldwork() {
  const [shifts,setShifts] = useState(readShifts);
  const [fee,setFee] = useState('120'), [margin,setMargin] = useState('6'), [orders,setOrders] = useState('30');
  const [note,setNote] = useState(''), [message,setMessage] = useState('');
  const valid = fee.trim() && margin.trim() && orders.trim() && Number(fee)>=0 && Number(margin)>0 && Number(orders)>=0 && Number.isInteger(Number(orders));
  return <section className="mx-auto max-w-6xl space-y-8 px-4">
    <h2 className="text-3xl font-bold">Operator field guides</h2>
    <p>November 2026 edition · Open a guide for an experiment to run at your next service.</p>
    <div className="grid gap-4 md:grid-cols-2">{guides.map(([title,topic,body,source,url])=><details key={title} className="group self-start rounded-2xl border bg-white p-5 motion-safe:transition hover:border-orange-400 hover:shadow-lg"><summary className="cursor-pointer"><small className="font-semibold text-orange-800">{topic}</small><strong className="mt-1 block text-lg">{title}</strong></summary><p className="my-4 leading-relaxed">{body}</p><a className="underline" href={url}>{source} ↗</a></details>)}</div>
    <section className="rounded-2xl bg-slate-900 p-6 text-white md:p-9"><h2 className="text-3xl font-bold">Shift notebook</h2><p className="my-4">Price a stop before booking it. Return after service and save your actual numbers for comparison.</p>
    <form onSubmit={e=>{e.preventDefault(); if(!valid || !note.trim()) return; const next=[{date:new Date().toISOString(),note:note.trim(),fee:Number(fee),margin:Number(margin),orders:Number(orders)},...shifts];try{localStorage.setItem(notebookKey,JSON.stringify(next));setShifts(next);setNote('');setMessage('Entry saved on this device.');}catch{setMessage('This browser could not save the entry.');}}}>
    <div className="grid gap-4 md:grid-cols-3">{([['Shift costs including fees, labor and fuel ($)',fee,setFee],['Sale price less variable cost per meal ($)',margin,setMargin],['Meals sold or projected',orders,setOrders]] as const).map(([label,value,set])=><label key={label}>{label}<input required type="number" min={set===setMargin?'0.01':'0'} step={set===setOrders?'1':'0.01'} className="mt-2 block w-full rounded-md bg-white p-2 text-slate-900" value={value} onChange={e=>set(e.target.value)}/></label>)}</div>
    <p className="my-5 font-bold" aria-live="polite">{valid ? 'Break-even: '+Math.ceil(Number(fee)/Number(margin))+' meals · After entered costs: $'+(Number(orders)*Number(margin)-Number(fee)).toFixed(2) : 'Enter valid costs, contribution and meal count.'}</p>
    <label>Stop name and field notes<input required maxLength={240} className="mt-2 block w-full rounded-md p-3 text-slate-900" placeholder="Thursday office lunch — forecast or actual, what would you change?" value={note} onChange={e=>setNote(e.target.value)}/></label><button className="my-4 rounded-full bg-white px-5 py-2 font-bold text-slate-900 hover:bg-orange-100">Save shift</button><p role="status">{message}</p></form>
    <ul>{shifts.map((r,i)=><li className="border-t border-white/25 py-3" key={r.date+i}><strong>{r.note}</strong><br/>{new Date(r.date).toLocaleDateString()} · {r.orders} meals · ${(r.orders*r.margin-r.fee).toFixed(2)} after entered costs</li>)}</ul></section></section>;
}
