import { useState } from 'react';
import { Button } from '@/components/ui/button';

export const rehearsals = [
  ['Confirm site setup and clear access', 'Verify handwashing and cold storage', 'Run a mock ticket before opening'],
  ['Identify the model and find its controls in the manual', 'Have a trainer verify the cold pre-start checks', 'Rehearse a basket cycle under supervision'],
  ['Scrape and wash the removable utensil', 'Rinse off detergent', 'Sanitize to label instructions', 'Air-dry before storing']
];
export function ShiftLab({index,onReady}:{index:number;onReady:(v:boolean)=>void}){
  const [cursor,setCursor]=useState(0);
  const [feedback,setFeedback]=useState('');
  const [values,setValues]=useState([800,15,50,30,90,70]);
  const [attendance,share,peak,minutes,cooking,handoff]=values;
  const orders=Math.ceil(attendance*share/100*peak/100);
  const capacity=Math.floor(Math.min(cooking,handoff)*minutes/60);
  const labels=['Event attendance','Share buying from your truck (%)','Orders in the rush (%)','Rush window (minutes)','Tested cook rate (orders/hour)','Tested handoff rate (orders/hour)'];
  if(index===10)return <div className="ou-planner"><p>Model the rush. In this example 800 guests yield 60 peak orders. Try staggered pickup windows and see when the crew can keep up.</p>{labels.map((label,i)=><label key={label}>{label}<input type="number" min={1} max={i===1||i===2?100:100000} value={values[i]||''} onChange={e=>{const next=[...values];next[i]=Math.min(Number(e.target.max),Math.max(0,Math.floor(Number(e.target.value))));setValues(next);onReady(false);}}/></label>)}<output aria-live="polite">{orders} peak orders expected · {capacity} can be served · {orders>capacity?(orders-capacity)+' orders over capacity':(capacity-orders)+' orders of headroom'}</output><p>The lower of cooking and handoff sets capacity. Replace both rates with timed trials before quoting an event.</p><Button variant="secondary" disabled={values.some(n=>n<1)} onClick={()=>onReady(true)}>Check practice estimate</Button></div>;
  const tasks=rehearsals[index-7];
  return <div><p>Rehearse the shift. Select the next action in order.</p>{[...tasks.slice(1),tasks[0]].map(task=><Button variant="ghost" className="ou-answer" key={task} disabled={tasks.indexOf(task)<cursor} onClick={()=>{
    if(task!==tasks[cursor]){setFeedback('Check what must happen before that action.');return;}
    const next=cursor+1;setCursor(next);setFeedback(next===tasks.length?'Sequence complete.':'Correct. Choose the next action.');onReady(next===tasks.length);
  }}>{tasks.indexOf(task)<cursor?'✓ ':''}{task}</Button>)}<p role="status">{feedback}</p></div>;
}
