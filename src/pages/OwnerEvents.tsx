import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { LocateFixed, RefreshCw, MapPin, CalendarDays, ArrowUpRight, Ticket, DollarSign, Search, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

type EventCard={name:string;date:string;venue:string;city?:string|null;state?:string|null;distanceMiles:number;sourceUrl:string;vendorStatus:string;feeUsd:number|null;attendance?:number|null;vendorCount?:number|null;reportedVendorSalesUsd?:number|null;earningsSourceUrl?:string|null;checkedAt?:string};
const money=(n:number)=>n.toLocaleString('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0});
export default function OwnerEvents(){
  const {user}=useAuth();
  const [location,setLocation]=useState('');
  const [events,setEvents]=useState<EventCard[]>([]),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
  const [remaining,setRemaining]=useState<number|null>(null),[searched,setSearched]=useState(false);
  const last=useRef<{location:string}|{latitude:number;longitude:number}|null>(null);
  const lock=useRef(false);
  async function search(device:boolean,refresh=false){
    if(lock.current||remaining===0)return;
    lock.current=true;setBusy(true);setStatus(device?'Finding opportunities near you…':'Checking organizer listings…');
    try{
      let origin=refresh?last.current:null;
      if(!origin){
        const point=device?await new Promise<GeolocationPosition>((yes,no)=>navigator.geolocation.getCurrentPosition(yes,no,{timeout:12000})):null;
        origin=point?{latitude:point.coords.latitude,longitude:point.coords.longitude}:{location:location.trim()};
      }
      last.current=origin;
      setSearched(true);
      const {data,error}=await supabase.functions.invoke('owner-university-events',{body:{...origin,radiusMiles:250}});
      if(error){
        const details=await error.context?.json?.().catch(()=>null);
        if(typeof details?.searchesRemaining==='number')setRemaining(details.searchesRemaining);
        if(details?.code==='daily_limit'){setRemaining(0);setStatus('Come back tomorrow for new opportunities.');return;}
        if(details?.code==='minute_limit'){setStatus('Give us a minute before refreshing again.');return;}
        if(error.context?.status===429){setStatus('Discovery is busy. Please try again later.');return;}
        if(error.context?.status===422){setStatus('Try a city and state or ZIP instead.');return;}
        throw new Error('search');
      }
      if(!Array.isArray(data?.events))throw new Error('search');
      setEvents(data.events.filter((r:EventCard)=>r&&/^https:\/\//i.test(r.sourceUrl)&&Number.isFinite(r.distanceMiles)&&r.distanceMiles<=250));
      setRemaining(typeof data.searchesRemaining==='number'?data.searchesRemaining:null);
      setSearched(true);setStatus(data.events.length?'':'No verified opportunities nearby right now.');
    }catch(e){setStatus(device&&!(e instanceof Error&&e.message==='search')?'Location unavailable. Try a city or ZIP.':'Live discovery is unavailable right now. Your previous results are still here.');}
    finally{lock.current=false;setBusy(false);}
  }
  return <section className="ou-library ou-events"><header><div><p className="ou-kicker">Parks · Festivals · Concerts</p><h2>Your next great stop.</h2></div><div className="ou-event-actions"><Button variant="ghost" size="icon" title="Find opportunities within 250 miles" aria-label="Find opportunities near me" disabled={!user||busy||remaining===0} onClick={()=>void search(true)}><LocateFixed/></Button>{searched&&<Button variant="ghost" size="icon" title="Refresh opportunities" aria-label="Refresh opportunities" disabled={busy||remaining===0} onClick={()=>void search(false,true)}><RefreshCw/></Button>}</div></header>
  <p>Food vendor opportunities within 250 miles.</p>
  {user?<form className="ou-event-search" onSubmit={e=>{e.preventDefault();void search(false);}}><MapPin size={18}/><input aria-label="City and state or ZIP" placeholder="City, state or ZIP" required maxLength={120} value={location} onChange={e=>setLocation(e.target.value)}/><Button variant="ghost" size="icon" aria-label="Search opportunities" disabled={busy||!location.trim()||remaining===0}>{busy?<Loader2 className="animate-spin"/>:<Search/>}</Button></form>:<Button asChild className="ou-cta"><Link to="/auth?redirect=/food-truck-union%23events">Sign in to explore</Link></Button>}
  <div className="ou-discovery-status" role="status">{remaining===0?'Come back tomorrow for new opportunities.':status||(remaining!==null?`${remaining} ${remaining===1?'refresh':'refreshes'} left today`:'')}</div>
  {busy&&<div className="ou-event-loading"><Loader2 className="animate-spin"/><span>Finding your next stop…</span></div>}
  <ul className="ou-event-grid">{events.map(r=><li className="ou-event-card" key={r.sourceUrl+r.date+r.name}><div className="ou-event-banner"><Ticket size={28}/><span><CalendarDays size={14}/>{new Date(r.date+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span></div><div className="ou-event-body"><h3>{r.name}</h3><p className="ou-event-place"><MapPin size={14}/>{r.city&&r.state?`${r.city}, ${r.state}`:r.venue}</p><small>{r.distanceMiles.toFixed(0)} miles away</small><div className="ou-event-financials"><div><small>Vendor setup fee</small><strong>{r.feeUsd==null?'Ask organizer':money(r.feeUsd)}</strong></div><div><small>Earning potential</small><strong className="ou-event-earnings"><DollarSign size={16}/>{r.reportedVendorSalesUsd!=null&&r.earningsSourceUrl?'Sales reported':'Not verified'}</strong></div></div>{r.reportedVendorSalesUsd!=null&&r.earningsSourceUrl&&<p className="ou-event-evidence"><a href={r.earningsSourceUrl} target="_blank" rel="noreferrer">{money(r.reportedVendorSalesUsd)} historical reported gross vendor sales ↗</a><br/>Not a forecast or profit estimate.</p>}{r.attendance!=null&&<p className="ou-event-evidence">Reported attendance: {r.attendance.toLocaleString()}{r.vendorCount!=null?` · ${r.vendorCount} vendors`:''}</p>}<p className="ou-event-availability">{r.vendorStatus.startsWith('Confirmed')?'Food vendor applications open':'Ask about food vendor spots'}</p><Button asChild variant="ghost" className="ou-event-link"><a href={r.sourceUrl} target="_blank" rel="noreferrer">Organizer details <ArrowUpRight/></a></Button></div></li>)}</ul>
  {searched&&<p className="ou-event-note">Confirm vendor availability, setup requirements and fees with the organizer. Crowd size is not an earnings estimate.</p>}
  </section>;
}
