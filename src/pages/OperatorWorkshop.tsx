import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { UnionMarketplace } from './UnionMarketplace';
import { references, workshops } from './operatorWorkshops';

type Workshop = typeof workshops[number];
type Run = {id:string; label:string; step:number; notes:string[]; numbers:number[]; completed:string; passed:boolean};
type Workbook = {selected:string; runs:Run[]};
const prefix='vendibook.owner-workshop.v1.';
function fresh(course:Workshop):Run {
  return {id:crypto.randomUUID(),label:'My operating plan',step:0,notes:course.chapters.map(()=>''),numbers:course.id==='commissary'?[25,20,90,8]:course.id==='finance-the-route'?[10,50,7,2400,600,2]:[108,8],completed:'',passed:false};
}
function read(course:Workshop):Workbook {
  try {
    const saved=JSON.parse(localStorage.getItem(prefix+course.id)||'null');
    if(Array.isArray(saved?.runs) && saved.runs.length && saved.runs.every((r:Run)=>typeof r?.id==='string' && Number.isInteger(r.step) && r.step>=0 && r.step<=course.chapters.length && Array.isArray(r.notes) && Array.isArray(r.numbers))) return saved;
  } catch { /* Start a workbook when storage is unavailable. */ }
  const run=fresh(course);
  return {selected:run.id,runs:[run]};
}
function RouteBudget({values,change}:{values:number[];change:(v:number[])=>void}){
  const [shifts,orders,margin,needs,payment,lost]=values;
  const labels=['Monthly shifts','Orders per shift','Contribution per order ($)','Other monthly cash needs ($)','Proposed monthly payment ($)','Shifts lost in a slow month'];
  const remaining=(count:number)=>(count*orders*margin-needs-payment).toLocaleString('en-US',{style:'currency',currency:'USD'});
  return <div className="ou-planner ou-sheet"><h3>Can the route carry the payment?</h3>{labels.map((label,i)=><label key={label}>{label}<input type="number" min="0" step="any" value={values[i]} onChange={e=>{const next=[...values];next[i]=Math.max(0,Number(e.target.value));change(next);}}/></label>)}<output aria-live="polite">Planned month: {remaining(shifts)} remaining. Slow month: {remaining(Math.max(0,shifts-lost))} remaining.</output><small>Other cash needs stay fixed in this scenario. Enter your own assumptions.</small></div>;
}
function PracticeSheet({course,run,change}:{course:Workshop;run:Run;change:(values:number[])=>void}){
  const kitchen=course.id==='commissary';
  const labels=kitchen?['Hourly kitchen rate ($)','Reserved hours per month','Monthly storage ($)','Service shifts per month']:['Tax-inclusive receipts ($)','Example tax rate (%)'];
  const [amount,quantity,storage,shifts]=run.numbers;
  const net=amount/(1+quantity/100);
  const money=(value:number)=>value.toLocaleString('en-US',{style:'currency',currency:'USD'});
  return <div className="ou-planner ou-sheet"><h3>{kitchen?'Kitchen cost worksheet':'Tax-inclusive ticket worksheet'}</h3>{labels.map((label,i)=><label key={label}>{label}<input type="number" min={i===3?1:0} step="any" value={run.numbers[i]??''} onChange={e=>{const values=[...run.numbers];values[i]=Math.max(0,Number(e.target.value));change(values);}}/></label>)}<output aria-live="polite">{kitchen?(shifts>0?money((amount*quantity+storage)/shifts)+' per shift before travel':'Enter at least one shift.'):(money(net)+' in sales + '+money(amount-net)+' in tax')}</output></div>;
}
export function OperatorWorkshop({course}:{course:Workshop}){
  const [book,setBook]=useState(()=>read(course));
  const [storageError,setStorageError]=useState(false);
  const [quiz,setQuiz]=useState('');
  const title=useRef<HTMLHeadingElement>(null);
  const run=book.runs.find(r=>r.id===book.selected)||book.runs[0];
  const chapter=course.chapters[run.step];
  useEffect(()=>{try{localStorage.setItem(prefix+course.id,JSON.stringify(book));setStorageError(false);}catch{setStorageError(true);}},[book,course.id]);
  useEffect(()=>{title.current?.focus();setQuiz('');},[run.step,run.id]);
  function update(values:Partial<Run>){setBook(prev=>({...prev,runs:prev.runs.map(r=>r.id===run.id?{...r,...values}:r)}));}
  function exportPlan(){
    const lines=[course.title,run.label,'Completion: '+(run.completed||'In progress'),'Assessment: '+(run.passed?'Passed':'Optional'),...course.chapters.flatMap((c,i)=>['',c.title,c.task,run.notes[i]||'(No field notes yet)',...c.sources.map(s=>references[s].join(' — '))])];
    if(course.id==='commissary'){const [rate,hours,storage,shifts]=run.numbers;lines.push('Kitchen worksheet: $'+rate+'/hour × '+hours+' hours + $'+storage+' storage; '+shifts+' shifts.');}
    if(course.id==='finance-the-route')lines.push('Route budget (shifts, orders/shift, contribution/order, other cash needs, payment, lost shifts): '+run.numbers.join(', '));
    if(course.id==='vendor-taxes')lines.push('Ticket worksheet: $'+run.numbers[0]+' inclusive at '+run.numbers[1]+'%.');
    const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=course.id+'-workbook.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  return <div className="ou-player"><aside className="ou-coursecover" style={{backgroundImage:`linear-gradient(0deg,#111a1e 10%,transparent 110%),url(/images/blog/${course.image}.jpg)`}}><div><p className="ou-kicker">Field workshop · {course.minutes} min with fieldwork</p><h1>{course.title}</h1><p>{course.product}</p><ol>{course.chapters.map((c,i)=><li key={c.title} aria-current={i===run.step?'step':undefined}><button onClick={()=>update({step:i})}>{i+1} · {c.title}</button></li>)}</ol></div></aside>
  <article className="ou-panel"><div className="ou-worktools"><label>Saved workbook<select value={run.id} onChange={e=>setBook({...book,selected:e.target.value})}>{book.runs.map((r,i)=><option key={r.id} value={r.id}>{i+1}. {r.label||'Untitled plan'}{r.completed?' ✓':''}</option>)}</select></label><button onClick={()=>{const next=fresh(course);next.label='Operating plan '+(book.runs.length+1);setBook({...book,selected:next.id,runs:[...book.runs,next]});}}>+ New plan</button></div>
  {storageError&&<p role="alert">Browser storage is unavailable. Download your workbook before leaving.</p>}
  <small>{chapter?'Chapter '+(run.step+1)+' of '+course.chapters.length:'Workshop review'}</small><h2 ref={title} tabIndex={-1}>{chapter?.title||'Your operating plan'}</h2>
  {chapter?<><p>{chapter.reading}</p><div className="ou-example"><h3>Worked example</h3><p>{chapter.example}</p></div>
  {run.step===2 && ['commissary','vendor-taxes'].includes(course.id) && <PracticeSheet course={course} run={run} change={numbers=>update({numbers})}/>}
  {course.id==='finance-the-route' && run.step===3 && <RouteBudget values={run.numbers} change={numbers=>update({numbers})}/>}
  {course.id==='finance-the-route' && run.step===6 && <aside className="ou-example"><h3>Financing on Vendibook</h3><p>Compare written quotes from your bank, a local credit union and an SBA-participating lender. For a convenient starting point inside the marketplace, Vendibook also partners with a network of equipment lenders. Each participating lender determines its offers.</p><a className="ou-partner" href="https://financing.approvepayments.com/vendibook" target="_blank" rel="noreferrer">Explore with <img src="/brand/approve-logo-primary.svg" alt="APPROVE"/> ↗</a></aside>}
  <section className="ou-writing"><h3>Apply it to your operation</h3>{run.step===0&&<label>Plan name<input value={run.label} maxLength={100} onChange={e=>update({label:e.target.value})}/></label>}
  <label>{chapter.task}<textarea rows={4} maxLength={5000} value={run.notes[run.step]||''} onChange={e=>{const notes=[...run.notes];notes[run.step]=e.target.value;update({notes});}}/></label><small>Saved on this device. Use roles and business locations; omit private IDs and medical details.</small></section>
  <div className="ou-reading"><h3>Read the source</h3>{chapter.sources.map(s=><a key={s} href={references[s][1]} target="_blank" rel="noreferrer">{references[s][0]} ↗</a>)}</div></>:
  <><p>{run.completed?'Completed '+new Date(run.completed).toLocaleDateString():course.product}</p>{course.chapters.map((c,i)=><details key={c.title}><summary>{c.title}</summary><p>{run.notes[i]||'No field notes yet.'}</p><button className="underline" onClick={()=>update({step:i})}>Edit field notes</button></details>)}<button className="ou-secondary" onClick={exportPlan}>Download workbook</button>{course.id==='finance-the-route'&&<UnionMarketplace/>}{run.passed?<strong>✓ Assessment passed</strong>:<fieldset><legend>Optional assessment · {course.quiz[0]}</legend>{(workshops.indexOf(course)%2?[1,2]:[2,1]).map(i=><button className="ou-answer" key={i} onClick={()=>{if(i===1)update({passed:true});else setQuiz('Revisit the worked examples and try again.');}}>{course.quiz[i]}</button>)}<p role="status">{quiz}</p></fieldset>}</>}
  <footer>{run.step>0&&<button onClick={()=>update({step:run.step-1})}>← Back</button>}{chapter?<button className="ou-cta" onClick={()=>update({step:run.step+1})}>{run.step===course.chapters.length-1?'Review workbook':'Continue'} →</button>:run.completed?<Link className="ou-cta" to="?">Training library →</Link>:<button className="ou-cta" onClick={()=>update({completed:new Date().toISOString()})}>Complete workshop ✓</button>}</footer></article></div>;
}
export function WorkshopCatalog(){
  return <section className="ou-library"><header><h2>Operator field workshops</h2></header><div className="ou-cards">{workshops.map(w=>{
    let status='';try{const runs:Run[]=JSON.parse(localStorage.getItem(prefix+w.id)||'null')?.runs||[];if(runs.some(r=>r.completed))status='✓ Completed';else if(runs.length)status='In progress';}catch{}
    return <Link className="ou-card" key={w.id} to={'?workshop='+w.id}><div className="ou-photo"><img src={'/images/blog/'+w.image+'.jpg'} alt="" loading="lazy"/>{status&&<span>{status}</span>}</div><div className="ou-cardbody"><small>{w.chapters.length} chapters · {w.minutes} min with fieldwork</small><h3>{w.title}</h3><p>{w.product}</p><strong>{status?'Open workbook':'Start workshop'} ↗</strong></div></Link>;
  })}</div></section>;
}
