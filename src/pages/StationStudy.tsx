import { useState, type CSSProperties } from 'react';
import { studios } from './universityCourses';

export function StationStudy({index}:{index:number}) {
  const [station,select] = useState(0);
  const [angle,rotate] = useState(-26);
  const studio = studios[index];
  return <section className="ou-study">
    <div className="ou-view" aria-hidden="true">
      <div className="ou-deck" style={{transform:`rotateX(54deg) rotateZ(${angle}deg)`}}>
        {studio.stations.map((name,i)=><div key={name} className={'ou-block '+(i===station?'selected':'')} style={{'--rise':i===station?'36px':'20px',left:(8+i*30)+'%'} as CSSProperties}><b>{i+1}</b><i/><em/></div>)}
      </div>
    </div>
    <label className="ou-angle">Rotate study <input type="range" min="-65" max="40" value={angle} onChange={e=>rotate(Number(e.target.value))}/></label>
    <div className="ou-stations">{studio.stations.map((name,i)=><button key={name} aria-pressed={station===i} onClick={()=>select(i)}>{i+1} · {name}</button>)}</div>
    <p aria-live="polite">{studio.notes[station]}</p>
  </section>;
}
