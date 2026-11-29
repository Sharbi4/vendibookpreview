import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SEO from '@/components/SEO';
import OwnerEvents from './OwnerEvents';
import OwnerFieldwork from './OwnerFieldwork';
import { ShiftLab } from './ShiftLab';
import { TrainingLab } from './TrainingLab';
import { StationStudy } from './StationStudy';
import { lessons, studios } from './universityCourses';
import { UnionCommunity } from './UnionCommunity';
import { UnionMarketplace } from './UnionMarketplace';
import { OperatorWorkshop, WorkshopCatalog } from './OperatorWorkshop';
import { workshops } from './operatorWorkshops';
import { EquipmentGuides } from './EquipmentGuides';
import './OwnerUniversity.css';

const key = 'vendibook.owner-university.v2';
const screens = ['Briefing','Station study','Practice','Field assignment','Completion'];
type RecordEntry = {step:number; completed?:string; passed?:boolean; seconds?:number};
type Journal = Record<string,RecordEntry>;

function loadJournal():Journal {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || 'null');
    if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
      return Object.fromEntries(Object.entries(saved).filter((pair): pair is [string, RecordEntry] => {
        const [id, entry] = pair;
        return studios.some(s=>s.id===id) && !!entry && typeof entry==='object' && 'step' in entry && typeof entry.step==='number' && Number.isInteger(entry.step) && entry.step>=0 && entry.step<screens.length;
      }));
    }
    const old = JSON.parse(localStorage.getItem('vendibook.owner-university.v1') || '[]');
    const journal:Journal = {};
    lessons.forEach((lesson,i)=>{if(Array.isArray(old) && old.includes(lesson.name)) journal[studios[i].id]={step:4,completed:'previous',passed:true};});
    const resume = JSON.parse(localStorage.getItem('vendibook.owner-university.v1.screen') || 'null');
    if(resume && studios[resume.index] && !journal[studios[resume.index].id] && [0,1,2].includes(resume.step)) journal[studios[resume.index].id]={step:[0,2,3][resume.step]};
    return journal;
  } catch {return {};}
}
function duration(seconds:number) {
  return seconds<60 ? 'Under a minute' : Math.floor(seconds/60)+' min';
}

export default function OwnerUniversity() {
  const [params,setParams] = useSearchParams();
  const [journal,save] = useState(loadJournal);
  const index = studios.findIndex(s=>s.id===params.get('course'));
  const workshop = workshops.find(w=>w.id===params.get('workshop'));
  const studio = studios[index];
  const lesson = lessons[index];
  const record = journal[studio?.id] || {step:0};
  const step = record.step;
  const [ready,setReady] = useState(false);
  const [assessment,showAssessment] = useState(false);
  const [choice,choose] = useState<number|null>(null);
  useEffect(()=>{try {localStorage.setItem(key,JSON.stringify(journal));} catch {/* In-memory progress remains usable. */}},[journal]);
  useEffect(()=>{window.scrollTo(0,0);setReady(false);choose(null);showAssessment(false);},[index,step]);
  useEffect(()=>{
    if(!studio || step===4)return;
    let start = document.hidden ? 0 : Date.now();
    function checkpoint(){
      if(start){
        const elapsed=Math.floor((Date.now()-start)/1000);
        if(elapsed)save(prev=>{const entry=prev[studio.id]||{step};return {...prev,[studio.id]:{...entry,seconds:(entry.seconds||0)+elapsed}};});
      }
      start=document.hidden?0:Date.now();
    }
    const timer=window.setInterval(checkpoint,5000);
    document.addEventListener('visibilitychange',checkpoint);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',checkpoint);checkpoint();};
  },[studio,step]);
  function update(change:Partial<RecordEntry>){
    save(prev=>({...prev,[studio.id]:{step,...prev[studio.id],...change}}));
  }
  const completed = Object.values(journal).filter(r=>r.completed).length;
  const next = studios.find(s=>journal[s.id]&&!journal[s.id].completed) || (journal[studios[7].id]?.completed ? undefined : studios[7]) || studios.find(s=>!journal[s.id]?.completed) || studios[0];
  return <main className="ou">
    <SEO title={(workshop?.title || lesson?.name || 'Food Truck Union')+' | Vendibook'} description="Hands-on training for food truck owners." noindex/>
    <nav className="ou-nav"><Link to="/"><img src="/brand/vendibook-logo-email.png" alt="Vendibook"/></Link>{(studio || workshop)?<button onClick={()=>setParams({})}>← Training library</button>:<Link to="/build-studio">Build Studio ↗</Link>}</nav>
    {workshop ? <OperatorWorkshop key={workshop.id} course={workshop}/> : !studio ? <>
      <header className="ou-hero"><img src="/images/blog/food-truck-editorial-hero.jpg" alt=""/><div><p className="ou-kicker">By Vendibook</p><h1>Food Truck<br/>Union</h1><p>Train for service, build your operating plan and trade ideas with food truck owners.</p><Link className="ou-cta" to={'?course='+next.id}>{completed===lessons.length?'Review training':journal[next.id]?'Resume training':'Start training'} →</Link></div></header>
      <nav className="ou-links" aria-label="Food Truck Union sections"><a href="#workshops">Trainings</a><a href="#community">Community</a><a href="#events">Local festivals</a><a href="#creation">Creation tools</a><a href="#buying-plan">Browse listings</a></nav>
      <div id="workshops"><WorkshopCatalog/></div>
      <section className="ou-library"><header><h2>Skills training</h2><div>{completed} of {lessons.length} completed on this device<progress aria-label="Completed trainings" value={completed} max={lessons.length}/></div></header>
      <div className="ou-cards">{[7,8,9,10,0,1,2,3,4,5,6].map(i=>{const item=lessons[i], s=studios[i], entry=journal[s.id];return <Link key={s.id} className="ou-card" to={'?course='+s.id}><div className="ou-photo"><img src={'/images/blog/'+item.image+'.jpg'} alt="" loading="lazy"/>{entry && <span>{entry.completed?'✓ Completed':'In progress'}</span>}</div><div className="ou-cardbody"><small>{s.category} · {s.minutes} min estimated</small><h3>{item.name}</h3><p>{s.outcome}</p><strong>{entry?.completed?'Review training':entry?'Resume training':'Open training'} <b>↗</b></strong></div></Link>;})}</div></section>
      <div className="ou-library"><EquipmentGuides/></div><UnionCommunity/><div id="events"><OwnerEvents/></div><section id="creation" className="ou-library"><header><h2>Startup creation tools</h2></header><div className="ou-stations"><a className="ou-secondary" href="https://vendibook.com/build-studio">Design your truck ↗</a><a className="ou-secondary" href="?workshop=finance-the-route">Build a financing plan →</a><a className="ou-secondary" href="https://vendibook.com/tools/permitpath">Research permit requirements ↗</a></div></section><UnionMarketplace/><OwnerFieldwork/>
    </> : <div className="ou-player">
      <aside className="ou-coursecover" style={{backgroundImage:`linear-gradient(0deg,#111a1e 5%,transparent 100%),url(/images/blog/${lesson.image}.jpg)`}}><div><p className="ou-kicker">{studio.category} · {studio.minutes} min estimated</p><h1>{lesson.name}</h1><p>{studio.outcome}</p><ol>{screens.map((name,i)=><li aria-current={i===step?'step':undefined} key={name}>{i<step?'✓':String(i+1).padStart(2,'0')} <span>{name}</span></li>)}</ol></div></aside>
      <article key={studio.id+step} className="ou-panel"><small>Screen {step+1} of 5</small><h2>{screens[step]}</h2>
      {step===0 && <><p className="ou-lede">{lesson.brief}</p><h3>What you’ll practice</h3><p>{studio.outcome}</p><ul>{studio.stations.map(s=><li key={s}>{s}</li>)}</ul></>}
      {step===1 && <StationStudy index={index}/>}
      {step===2 && <>{index<7?<TrainingLab index={index} onReady={setReady}/>:<ShiftLab index={index} onReady={setReady}/>}<p role="status">{ready?'Practice complete. Continue when ready.':index<7?'Adjust the control to meet the target.':''}</p></>}
      {step===3 && <><p className="ou-lede">{studio.takeaway}</p><EquipmentGuides course={index}/></>}
      {step===4 && <><p className="ou-kicker">✓ Training completed</p><p>{record.completed && record.completed!=='previous' && new Date(record.completed).toLocaleDateString(undefined,{month:'long',day:'numeric',year:'numeric'})} {record.seconds? ' · '+duration(record.seconds)+' in training':''}</p><p>{studio.takeaway}</p>
      {record.passed?<strong>✓ Assessment passed</strong>:assessment?<fieldset><legend>{lesson.question}</legend>{lesson.choices.map((c,i)=><button className="ou-answer" key={c} aria-pressed={choice===i} onClick={()=>{choose(i);if(i===lesson.answer)update({passed:true});}}>{c}</button>)}{choice!==null && <p role="status">Try again. {lesson.reason}</p>}</fieldset>:<button className="ou-secondary" onClick={()=>showAssessment(true)}>Take optional assessment</button>}</>}
      <footer>{step>0 && <button onClick={()=>update({step:step===4?0:step-1})}>{step===4?'Review training':'← Back'}</button>}{step===4?<button className="ou-cta" onClick={()=>setParams({})}>Training library →</button>:<button className="ou-cta" disabled={step===2&&!ready} onClick={()=>update(step===3?{step:4,completed:record.completed||new Date().toISOString()}:{step:step+1})}>{step===3?'Complete training':'Continue'} →</button>}</footer>
      </article></div>}
  </main>;
}
