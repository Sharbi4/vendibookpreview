import { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { BookOpen, Users, MapPin, Truck, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SEO from '@/components/SEO';
import OwnerEvents from './OwnerEvents';
import { ShiftLab } from './ShiftLab';
import { TrainingLab } from './TrainingLab';
import { StationStudy } from './StationStudy';
import { lessons, studios } from './universityCourses';
import { UnionCommunity } from './UnionCommunity';
import { UnionMarketplace } from './UnionMarketplace';
import { OperatorWorkshop, WorkshopCatalog } from './OperatorWorkshop';
import { workshops } from './operatorWorkshops';
import { EquipmentGuides } from './EquipmentGuides';
import { KnowledgeAssessment } from './KnowledgeAssessment';
import { skillDeepDives, skillQuestions } from './skillKnowledge';
import './OwnerUniversity.css';

const key = 'vendibook.owner-university.v2';
const screens = ['Briefing','Station study','Practice','Field assignment','Completion'];
type RecordEntry = {step:number; completed?:string; passed?:boolean; seconds?:number; knowledgeVersion?:number};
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
  const location = useLocation();
  const sections = [
    { id: 'workshops', label: 'Training', icon: BookOpen },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'events', label: 'Local events', icon: MapPin },
    { id: 'buying-plan', label: 'Marketplace', icon: Truck },
  ];
  const activeSection = sections.some(s => '#'+s.id === location.hash) ? location.hash.slice(1) : 'workshops';
  const [journal,save] = useState(loadJournal);
  const index = studios.findIndex(s=>s.id===params.get('course'));
  const workshop = workshops.find(w=>w.id===params.get('workshop'));
  const studio = studios[index];
  const lesson = lessons[index];
  const record = journal[studio?.id] || {step:0};
  const step = record.step;
  const [ready,setReady] = useState(false);
  useEffect(()=>{try {localStorage.setItem(key,JSON.stringify(journal));} catch {/* In-memory progress remains usable. */}},[journal]);
  useEffect(()=>{window.scrollTo(0,0);setReady(false);},[index,step]);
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
    <nav className="ou-nav"><Link to="/"><img src="/brand/vendibook-logo-email-white.png" alt="Vendibook"/></Link>{(studio || workshop)?<Button variant="ghost" onClick={()=>setParams({})}>← Training library</Button>:<Link to="/dashboard">My dashboard <ArrowRight size={16}/></Link>}</nav>
    {workshop ? <OperatorWorkshop key={workshop.id} course={workshop}/> : !studio ? <>
      <header className="ou-hero"><img src="/images/blog/food-truck-editorial-hero.jpg" alt="Food truck at a neighborhood service"/><div><p className="ou-kicker">For the people behind the counter · By Vendibook</p><h1>Food Truck Union</h1><p>Sharpen your skills. Connect with operators.<br/>Find your next opportunity.</p><Button asChild className="ou-cta"><Link to={'?course='+next.id}>{completed===lessons.length?'Review training':journal[next.id]?'Resume training':'Start training'} <ArrowRight/></Link></Button></div></header>
      <nav className="ou-links" aria-label="Food Truck Union sections">{sections.map(({id,label,icon:Icon})=><Button asChild variant="ghost" key={id} className="ou-tab"><Link to={{pathname:location.pathname,hash:'#'+id}} aria-current={activeSection===id?'page':undefined}><Icon size={18}/>{label}</Link></Button>)}</nav>
      <div className="ou-content" id={activeSection}>
      {activeSection==='workshops' && <>
      <WorkshopCatalog/>
      <section className="ou-library"><header><h2>Skills training</h2><div>{completed} of {lessons.length} completed on this device<progress aria-label="Completed trainings" value={completed} max={lessons.length}/></div></header>
      <div className="ou-cards">{[7,8,9,10,0,1,2,3,4,5,6].map(i=>{const item=lessons[i], s=studios[i], entry=journal[s.id];return <Link key={s.id} className="ou-card" to={'?course='+s.id}><div className="ou-photo"><img src={'/images/blog/'+item.image+'.jpg'} alt="" loading="lazy"/>{entry && <span>{entry.completed?'✓ Completed':'In progress'}</span>}</div><div className="ou-cardbody"><small>{s.category} · {s.minutes} min estimated</small><h3>{item.name}</h3><p>{s.outcome}</p><strong>{entry?.completed?'Review training':entry?'Resume training':'Open training'} <b>↗</b></strong></div></Link>;})}</div></section>
      <details className="ou-resource"><summary>Equipment reference guides</summary><EquipmentGuides/></details>
      </>}
      {activeSection==='community' && <UnionCommunity/>}
      {activeSection==='events' && <OwnerEvents/>}
      {activeSection==='buying-plan' && <UnionMarketplace/>}
      </div>
    </> : <div className="ou-player ou-learning">
      <aside className="ou-coursecover ou-syllabus"><img className="ou-syllabus-photo" src={'/images/blog/'+lesson.image+'.jpg'} alt=""/><div><p className="ou-kicker">{studio.category} · Skills module</p><h1>{lesson.name}</h1><p>{studio.outcome}</p><ol>{screens.map((name,i)=><li aria-current={i===step?'step':undefined} key={name}>{i<step?'✓':String(i+1).padStart(2,'0')} <span>{name}</span></li>)}</ol></div></aside>
      <article key={studio.id+step} className="ou-panel"><small>Screen {step+1} of 5</small><h2>{screens[step]}</h2>
      {step===0 && <><p className="ou-lede">{lesson.brief}</p><div className="ou-lesson-reading"><h3>{skillDeepDives[index]?.[0]}</h3>{skillDeepDives[index]?.slice(1).map(p=><p key={p}>{p}</p>)}</div><h3>Learning objectives</h3><ul>{studio.stations.map((s,i)=><li key={s}><strong>{s}:</strong> {studio.notes[i]}</li>)}</ul></>}
      {step===1 && <><StationStudy index={index}/><div className="ou-lesson-reading">{studio.stations.map((s,i)=><section key={s}><h3>{s}</h3><p>{studio.notes[i]}</p><p>For your operation, record the observation, its source and the person responsible for verification. Compare the result with the actual equipment instructions or applicable operating plan before relying on it.</p></section>)}</div></>}
      {step===2 && <>{index<7?<TrainingLab index={index} onReady={setReady}/>:<ShiftLab index={index} onReady={setReady}/>}<p role="status">{ready?'Practice complete. Continue when ready.':index<7?'Adjust the control to meet the target.':''}</p></>}
      {step===3 && <><p className="ou-lede">{studio.takeaway}</p><EquipmentGuides course={index}/></>}
      {step===4 && <><p className="ou-kicker">Knowledge assessment</p><p>{record.seconds?duration(record.seconds)+' in training':''}</p><p>{studio.takeaway}</p>{record.knowledgeVersion===2?<strong>✓ Knowledge assessment passed · Saved on this device</strong>:<KnowledgeAssessment key={studio.id} questions={skillQuestions(lesson,studio)} onPass={()=>update({passed:true,knowledgeVersion:2,completed:record.completed||new Date().toISOString()})}/>}</>}
      <footer>{step>0 && <Button variant="ghost" onClick={()=>update({step:step===4?0:step-1})}>{step===4?'Review training':'← Back'}</Button>}{step===4?<Button className="ou-cta" onClick={()=>setParams({})}>Training library →</Button>:<Button className="ou-cta" disabled={step===2&&!ready} onClick={()=>update({step:step+1})}>{step===3?'Start assessment':'Continue'} →</Button>}</footer>
      </article></div>}
  </main>;
}
