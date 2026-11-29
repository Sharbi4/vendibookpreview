import { useEffect, useState } from 'react';

const store='vendibook.union.buying-plan.v1';
function read(){
  try {const value=JSON.parse(localStorage.getItem(store)||'null');if(value && ['','food_truck','food_trailer','food_cart'].includes(value.category))return value as {budget:string;reserve:string;category:string};}catch{}
  return {budget:'',reserve:'',category:''};
}
export function UnionMarketplace(){
  const [plan,setPlan]=useState(read);
  useEffect(()=>{try{localStorage.setItem(store,JSON.stringify(plan));}catch{}},[plan]);
  const max=Math.floor(Number(plan.budget)-Number(plan.reserve));
  const valid=(!plan.budget&&!plan.reserve)||max>0;
  const params=new URLSearchParams({mode:'sale'});
  if(plan.category)params.set('category',plan.category);
  if(plan.budget&&max>0)params.set('max_price',String(max));
  return <section id="buying-plan" className="ou-library"><div className="ou-buy"><div><p className="ou-kicker">Buying plan</p><h2>Find equipment that fits your plan.</h2><p>Keep cash available for setup, freight, tax and the first few shifts. Use the remainder as your maximum listing price.</p><a className="underline" href="https://vendibook.com/buy-on-vendibook">Learn how buying works ↗</a></div><div className="ou-writing"><label>Total purchase budget ($)<input type="number" min="0" placeholder="Optional" value={plan.budget} onChange={e=>setPlan({...plan,budget:e.target.value})}/></label><label>Set aside for opening ($)<input type="number" min="0" value={plan.reserve} placeholder="Optional" onChange={e=>setPlan({...plan,reserve:e.target.value})}/></label><label>Equipment<select aria-label="Equipment" value={plan.category} onChange={e=>setPlan({...plan,category:e.target.value})}><option value="">All for-sale listings</option><option value="food_truck">Food trucks</option><option value="food_trailer">Food trailers</option><option value="food_cart">Carts &amp; equipment</option></select></label>{valid && Number(plan.reserve)>=0?<a className="ou-cta" href={'https://vendibook.com/search?'+params}>Browse listings{plan.budget?' up to $'+max.toLocaleString():''} →</a>:<p role="status">Enter a budget above the amount set aside.</p>}</div></div></section>;
}
