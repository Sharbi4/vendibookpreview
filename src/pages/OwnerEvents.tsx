import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

type EventCard={name:string;date:string;venue:string;distanceMiles:number;sourceUrl:string;vendorStatus:string;feeUsd:number|null;attendance?:number|null;vendorCount?:number|null;reportedVendorSalesUsd?:number|null;earningsSourceUrl?:string|null;checkedAt?:string};
export default function OwnerEvents(){
  const {user}=useAuth();
  const [location,setLocation]=useState(''), [radius,setRadius]=useState(50);
  const [events,setEvents]=useState<EventCard[]>([]), [status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  async function search(device:boolean){
    if(busy)return;
    setBusy(true);setEvents([]);setStatus(device?'Locating you…':'Searching organizer listings…');
    try{
      const point=device?await new Promise<GeolocationPosition>((yes,no)=>navigator.geolocation.getCurrentPosition(yes,no,{timeout:12000})):null;
      const body=point?{latitude:point.coords.latitude,longitude:point.coords.longitude}:{location:location.trim()};
      const {data,error}=await supabase.functions.invoke('owner-university-events',{body:{...body,radiusMiles:radius}});
      if(error?.context?.status===429){setStatus('Search limit reached. Try again later.');return;}
      if(error?.context?.status===422){setStatus('Enter a more specific city and state or ZIP.');return;}
      if(error||!Array.isArray(data?.events))throw new Error('search');
      const found:EventCard[]=data.events.filter((r:EventCard)=>r && /^https:\/\//i.test(r.sourceUrl)&&Number.isFinite(r.distanceMiles)&&r.distanceMiles<=radius);
      setEvents(found);setStatus(found.length?found.length+' opportunities found.':'No verified upcoming opportunities found. Try a wider radius.');
    }catch(e){setStatus(device && !(e instanceof Error && e.message==='search')?'Location unavailable. Enter a city or ZIP to search.':'Search is unavailable right now. Try again shortly.');}finally{setBusy(false);}
  }
  return <section className="mx-auto max-w-6xl p-5 md:p-8"><h2 className="text-3xl font-bold">Find local festivals and vending events</h2><p className="my-3">Explore upcoming opportunities within straight-line distance. Confirm availability and fees with the organizer before booking.</p>
  {user?<form className="flex flex-wrap items-end gap-3" onSubmit={e=>{e.preventDefault();void search(false);}}><label>City and state or ZIP<input required maxLength={120} className="block w-full rounded-md border border-border bg-card p-2" value={location} onChange={e=>setLocation(e.target.value)}/></label><label>Search radius<select className="block w-full rounded-md border border-border bg-card p-2" value={radius} onChange={e=>setRadius(Number(e.target.value))}>{[10,25,50,100,250].map(n=><option key={n} value={n}>{n} miles</option>)}</select></label><Button disabled={busy||!location.trim()} className="ou-cta">Find events</Button><Button disabled={busy} type="button" variant="ghost" onClick={()=>void search(true)}>Use my location</Button></form>:<Link to="/auth?redirect=/food-truck-union" className="underline">Sign in to find events</Link>}
  <p role="status">{status}</p><ul className="grid gap-3 md:grid-cols-2">{events.map(r=><li key={r.sourceUrl+r.date+r.name} className="rounded-lg border border-border bg-card p-4"><strong>{r.name}</strong><p>{r.date} · {r.venue} · {r.distanceMiles.toFixed(1)} miles</p><p>{r.vendorStatus} · {r.feeUsd==null?'Ask organizer about fees':'Vendor fee $'+r.feeUsd}</p><div>{Number.isFinite(r.attendance)&&<p>Reported attendance: {r.attendance?.toLocaleString()}</p>}{Number.isFinite(r.vendorCount)&&<p>Reported vendors: {r.vendorCount}</p>}{Number.isFinite(r.reportedVendorSalesUsd)&&r.earningsSourceUrl?.startsWith('https://')&&<p>Reported vendor sales: ${r.reportedVendorSalesUsd?.toLocaleString()} · <a className="underline" href={r.earningsSourceUrl} target="_blank" rel="noreferrer">Read earnings source ↗</a></p>}{r.checkedAt&&Number.isFinite(Date.parse(r.checkedAt))&&<small>Checked {new Date(r.checkedAt).toLocaleDateString()}</small>}</div><a className="underline" href={r.sourceUrl} target="_blank" rel="noreferrer">Check organizer details ↗</a></li>)}</ul></section>
}
