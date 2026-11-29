import SEO from '@/components/SEO';
import OwnerEvents from './OwnerEvents';
import { TrainingLab } from './TrainingLab';
import { useEffect } from 'react';
import OwnerFieldwork from './OwnerFieldwork';
import { useState } from 'react';
import { Link } from 'react-router-dom';

const lessons = [
  {
    name: 'Equip for your menu', image: 'burger-food-truck-prep-station',
    brief: 'Trace one order from cold storage to handoff. For each step, write down the appliance, its footprint, its utilities and how many portions it can handle in a rush.',
    question: 'Your griddle makes 8 burgers every 4 minutes. Lunch demand is 30 burgers every 15 minutes. What should you check before buying a second griddle?',
    choices: ['Whether prep and assembly keep pace with 2 burgers per minute', 'Whether the larger griddle matches your counter finish'],
    answer: 0, reason: 'The griddle already matches average demand on paper. Time the entire order, including restocking and cleaning, to find the slowest station.'
  },
  {
    name: 'Move through the kitchen', image: 'chef-cooking-food-truck-kitchen',
    brief: 'Tape the layout on the floor at full size. Mark the swing of each door and the space a cook occupies while bending or turning. Walk a lunch order through with a second person carrying an empty tray.',
    question: 'Two cooks fit in the aisle until the refrigerator opens across the exit. What should change?',
    choices: ['Keep the layout and open the fridge between orders', 'Move or reorient the fridge and repeat the walk-through'],
    answer: 1, reason: 'The usable aisle changes when equipment opens. Test the exit, restocking path and handoff under realistic service conditions.'
  },
  {
    name: 'Measure height and reach', image: 'food-truck-kitchen-handoff-inspection',
    brief: 'Measure from the finished floor to the lowest hood edge, light or shelf. Have the crew rehearse reaching, turning and lifting. Separately record exterior travel height including rooftop equipment.',
    question: 'The shell has 82 inches of headroom. A raised floor uses 2 inches and a fixture drops another 5. What clearance should you mock up at that point?',
    choices: ['80 inches', '75 inches', '82 inches'],
    answer: 1, reason: '82 minus 2 minus 5 leaves 75 inches at that fixture. Repeat at each station and confirm installation clearances with the builder.'
  },
  {
    name: 'Plan generator loads', image: 'food-trailer-shore-power-cafe',
    brief: 'List the running watts for equipment used together and the starting watts for motors. Check both continuous and surge ratings with your installer. Plan an approved outdoor generator location with exhaust away from openings and people.',
    question: 'Other appliances draw 2,000 W. Your fridge draws 400 W running and 1,200 W total while starting. What demand occurs as it starts?',
    choices: ['2,400 W', '3,600 W', '3,200 W'],
    answer: 2, reason: 'Add 2,000 W and the 1,200 W starting draw. Once running, the total falls to 2,400 W. This example is a load estimate, not a generator specification.'
  },
  {
    name: 'Choose a service site', image: 'coffee-truck-serving-window-parked-lot',
    brief: 'Visit during your planned service hours. Sketch the ordering line, pickup line, vehicle access and waste route. Ask the operator about fees, power, water, restrooms and permission to vend.',
    question: 'A market charges $120 per day. Each meal contributes $6 after ingredients and packaging. How many meals cover the site fee alone?',
    choices: ['20 meals', '12 meals', '72 meals'],
    answer: 0, reason: 'Divide $120 by $6. Your full break-even target also needs to cover labor, fuel and the rest of your operating costs.'
  },
  {
    name: 'Maintain the equipment', image: 'food-truck-cold-prep-containers-counter',
    brief: 'Create a service log with the model, manual, inspection interval, last service and person responsible. Before opening, check equipment condition and record refrigeration temperatures under your food safety plan.',
    question: 'The cooler reading is drifting upward over several shifts. What is the best next step?',
    choices: ['Wait for it to stop cooling completely', 'Verify the reading, follow the food safety plan and arrange service'],
    answer: 1, reason: 'A trend can reveal a developing fault. Record the reading and corrective action, protect the food and have a qualified technician assess the equipment.'
  },
  {
    name: 'Prepare for permits', image: 'food-truck-street-service-window-new-york',
    brief: 'Build a folder for each city where you intend to trade. Ask the local health, fire and vending authorities which reviews apply to your menu, vehicle and site. Track documents, inspection dates, renewals and written approvals.',
    question: 'A second city invites you to an event. What should you verify before committing?',
    choices: ['Whether the organizer likes your menu', 'Whether your first permit has time left', 'Which local and event approvals apply at this address'],
    answer: 2, reason: 'Take the site address, service dates, menu and equipment list to the local authorities. Record their answers and who owns each next step.'
  }
];
const key = 'vendibook.owner-university.v1';
export default function OwnerUniversity() {
  const [done, setDone] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(key) || '[]');
      return lessons.filter(l => Array.isArray(stored) && stored.includes(l.name)).map(l => l.name);
    } catch { return []; }
  });
  const [resume] = useState(() => {
    try { const value=JSON.parse(localStorage.getItem(key+'.screen') || 'null'); if(value && Number.isInteger(value.index) && lessons[value.index] && [0,1,2].includes(value.step)) return value as {index:number;step:number}; } catch {}
    return null;
  });
  const [step,setStep]=useState(resume?.step ?? 0);
  const [ready,setReady]=useState(false);
  const [index, setIndex] = useState(() => resume?.index ?? Math.max(0, lessons.findIndex(l => !done.includes(l.name))));
  const [choice, setChoice] = useState<number | null>(null);
  useEffect(()=>{try { localStorage.setItem(key+'.screen', JSON.stringify({index, step})); } catch {}},[index,step]);
  const lesson = lessons[index];
  function select(i: number) { setIndex(i); setChoice(null); setStep(0); setReady(false); }
  function respond(i: number) {
    setChoice(i);
    if (i === lesson.answer && !done.includes(lesson.name)) {
      const next = [...done, lesson.name];
      setDone(next);
      try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Progress remains available during this visit. */ }
    }
  }
  return <main className="min-h-screen bg-[#faf9f6] pb-36 text-[#202329]">
    <SEO title="Food Truck Owner University | Vendibook" description="Interactive training for food truck owners." noindex /><nav aria-label="University" className="flex justify-between border-b bg-white px-[5%] py-5"><Link to="/" aria-label="Vendibook home"><img className="w-32" src="/brand/vendibook-logo-email.png" alt="Vendibook" /></Link><Link to="/build-studio">Build Studio ↗</Link></nav>
    <header className="relative isolate flex min-h-72 items-end overflow-hidden bg-black px-[6%] py-10 text-white">
      <img alt="" src="/images/blog/food-truck-editorial-hero.jpg" className="absolute inset-0 -z-20 h-full w-full object-cover" /><div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/95 via-black/75 to-black/30" />
      <div><h1 className="max-w-2xl text-4xl font-bold tracking-tight md:text-6xl">Food Truck Owner University</h1><p className="mt-4 max-w-xl">Practice the decisions behind your first service, from choosing a griddle to finding a place to park.</p></div>
    </header>
    <div className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-[17rem_1fr]">
      <aside><h2 className="text-xl font-bold">Your training</h2><p className="my-2 text-sm">{done.length} of {lessons.length} lessons complete on this device</p><progress aria-label="Course progress" className="mb-4 w-full accent-orange-600" value={done.length} max={lessons.length}/>
        <nav aria-label="Lessons" className="grid gap-1">{lessons.map((l,i)=><button key={l.name} aria-current={index===i?'step':undefined} onClick={()=>select(i)} className={'rounded-lg px-4 py-3 text-left font-medium '+(index===i?'bg-slate-900 text-white':'hover:bg-white')}>{done.includes(l.name)?'✓ ':''}{l.name}</button>)}</nav></aside>
      <article className="mx-auto flex w-full max-w-xl flex-col self-start overflow-hidden rounded-2xl border bg-white shadow-md md:aspect-square">
        <div className="flex justify-between bg-slate-900 px-5 py-3 text-sm text-white"><span>{lesson.name}</span><span>Screen {step+1} / 3</span></div>
        <div className="h-1 bg-stone-200"><div className="h-full bg-orange-500 motion-safe:transition-all" style={{width:((step+1)/3*100)+'%'}}/></div>
        <div key={index+'-'+step} className="flex-1 space-y-4 p-5 md:p-8 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2">
        <h2 className="text-2xl font-bold">{[lesson.name,'Try the scenario','Check your understanding'][step]}</h2>
        {step===0 && <><img className="h-44 w-full rounded-lg object-cover" alt="" src={'/images/blog/'+lesson.image+'.jpg'}/><p>{lesson.brief}</p></>}
        {step===1 && <><TrainingLab index={index} onReady={setReady}/><p aria-live="polite">{ready?'Target reached. Continue to the knowledge check.':'Adjust the control until you reach the target.'}</p></>}
        {step===2 && <><fieldset><legend className="mb-3 font-semibold">{lesson.question}</legend>{lesson.choices.map((label,i)=><button key={label} aria-pressed={choice===i} className={'mb-2 block w-full rounded-xl border p-3 text-left hover:border-orange-600 '+(choice===i?'border-orange-600 bg-orange-50':'')} onClick={()=>respond(i)}>{label}</button>)}</fieldset><p role="status">{choice!==null && (choice===lesson.answer?'Correct. '+lesson.reason:'Try again. '+lesson.reason)}</p></>}
        </div><footer className="flex items-center justify-between border-t p-4"><button disabled={step===0} className="p-2 disabled:opacity-30" onClick={()=>{setStep(step-1);setReady(false);}}>Back</button>
        {step===2 && choice===lesson.answer && done.length===lessons.length?<span>Course complete ✓</span>:<button disabled={(step===1&&!ready)||(step===2&&choice!==lesson.answer)} className="rounded-full bg-slate-900 px-5 py-3 text-white hover:bg-slate-700 disabled:opacity-40" onClick={()=>step<2?setStep(step+1):select(lessons.findIndex(l=>!done.includes(l.name)))}>Continue →</button>}</footer>
      </article>
    </div>
    <OwnerEvents />    <OwnerFieldwork />
  </main>;
}
