import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { blockBounds, findSeat, locations, seatsInRow, type Block, type Seat } from '../data/locations.ts';
import { FIELD, LOWER_ROWS, PERIMETER, ROWS, TRACK, type SectorId } from '../model/layout.ts';
import { rimPoints } from '../model/rings.ts';

export interface Placement {
  stand:SectorId|null;
  block:Block|null;
  row:number|null;
}

interface Props {
  placement:Placement;
  seat:Seat|null;
  onStand:(id:SectorId)=>void;
  onBlock:(block:Block|null)=>void;
  onRow:(row:number|null)=>void;
  onSeat:(seat:Seat)=>void;
  onPreview:(seat:Seat)=>void;
}

const labels:Record<SectorId,{x:number;z:number}>={
  pacifico:{x:-59,z:0},andes:{x:59,z:0},norte:{x:0,z:-103},sur:{x:0,z:103},
};
const bounds={x:77,z:118};
const example='P-B03-F05-A07';
const rowNumbers=Array.from({length:ROWS},(_,i)=>i+1);
const points=(start:number,end:number,r:number)=>rimPoints(start,end,r,0).map(([x,,z])=>x.toFixed(1)+','+z.toFixed(1));

const diagram=locations.map(stand=>({
  id:stand.id,
  blocks:stand.sections.map(block=>{
    const strip=(near:number,far:number,upper:boolean)=>{
      const [a,b]=blockBounds(block,near,upper);
      return points(a,b,near).concat(points(a,b,far).reverse()).join(' ');
    };
    return {block,lower:strip(48.5,54.0,false),upper:strip(55.7,69.7,true)};
  }),
}));
const track=points(0,PERIMETER,TRACK.outer).join(' ');

export function SeatPlan({placement,seat,onStand,onBlock,onRow,onSeat,onPreview}:Props){
  const [query,setQuery]=useState('');
  const [error,setError]=useState(false);
  const {block,row}=placement;
  const stand=locations.find(item=>item.id===placement.stand);
  const seats=block&&row?seatsInRow(block,row):[];

  function search(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const chosen=findSeat(query);
    setError(!chosen);
    if(chosen){
      setQuery(chosen.id);
      onSeat(chosen);
      requestAnimationFrame(()=>document.getElementById('preview-seat')?.focus());
    }
  }

  return <aside id="plano" className="seat-plan" aria-labelledby="plan-title" tabIndex={-1}>
    <div className="panel-title"><h3 id="plan-title">Plano de localidades</h3><span>Referencial</span></div>
    <div className="map" role="group" aria-label="Tribunas en el plano">
      <svg viewBox={[-bounds.x,-bounds.z,bounds.x*2,bounds.z*2].join(' ')} aria-hidden="true">
        <polygon points={track} fill="#61333c" stroke="#b27576" strokeWidth=".8"/>
        <polygon points={points(0,PERIMETER,TRACK.inner).join(' ')} fill="#363b38" stroke="#9d746c" strokeWidth=".55"/>
        <rect x={-FIELD.width/2} y={-FIELD.length/2} width={FIELD.width} height={FIELD.length} fill="#394542" stroke="#939b93" strokeWidth=".70"/>
        <g fill="none" stroke="#939b93" strokeWidth=".60" pointerEvents="none">
          <path d={`M${-FIELD.width/2} 0 h${FIELD.width} M-20 -52.5 v16 h40 v-16 M-20 52.5 v-16 h40 v16`}/>
          <circle r="9.15"/>
        </g>
        {diagram.map(item=><g key={item.id} data-active={placement.stand===item.id}>
          {item.blocks.map(({block:segment,lower,upper})=><g key={segment.id} data-active={placement.block?.id===segment.id}>
            <polygon points={lower} onClick={()=>onBlock(segment)}/>
            <polygon points={upper} onClick={()=>onBlock(segment)}/>
          </g>)}
        </g>)}
        {seat&&<circle className="map-pin" cx={seat.position[0]} cy={seat.position[2]} r="2.7"/>}
      </svg>
      {locations.map(item=>{
        const point=labels[item.id];
        return <button key={item.id} type="button" aria-label={item.name+' en el plano'} aria-pressed={item.id===placement.stand}
          onClick={()=>onStand(item.id)} style={{left:(point.x+bounds.x)/(bounds.x*2)*100+'%',top:(point.z+bounds.z)/(bounds.z*2)*100+'%'}}>
          {item.label}
        </button>;
      })}
    </div>
    <div className="plan-fields">
      <div><label htmlFor="plan-sector">Sector</label>
        <select id="plan-sector" value={block?.id??''} disabled={!stand}
          onChange={event=>onBlock(stand?.sections.find(item=>item.id===event.target.value)??null)}>
          <option value="">{stand?'Elige un sector':'Elige una tribuna'}</option>
          {stand?.sections.map(item=><option key={item.id} value={item.id}>Sector {item.number}</option>)}
        </select>
      </div>
      <div><label htmlFor="plan-row">Fila</label>
        <select id="plan-row" value={row??''} disabled={!block} onChange={event=>onRow(Number(event.target.value)||null)}>
          <option value="">Elige una fila</option>
          {block&&<><optgroup label="Nivel bajo">{rowNumbers.slice(0,LOWER_ROWS).map(i=><option key={i} value={i}>Fila {i}</option>)}</optgroup>
          <optgroup label="Nivel alto">{rowNumbers.slice(LOWER_ROWS).map(i=><option key={i} value={i}>Fila {i}</option>)}</optgroup></>}
        </select>
      </div>
    </div>
    {seats.length>0&&<div className="plan-seats">
      <p>Asientos · Fila {row}</p>
      <div className="plan-numbers" role="group" aria-label={`Asientos de fila ${row}`}>
        {seats.map(item=><button key={item.id} type="button" aria-label={'Asiento '+item.number}
          aria-pressed={seat?.id===item.id} onClick={()=>onSeat(item)}>{item.number}</button>)}
      </div>
    </div>}
    {seat&&<div className="plan-selection">
      <div aria-live="polite"><strong>{stand?.name} · Sector {seat.block.number}</strong>
        <span>Fila {seat.row} · Asiento {seat.number} · {seat.id}</span></div>
      <button type="button" className="button primary" id="preview-seat" onClick={()=>onPreview(seat)}>Ver desde mi asiento <ArrowUpRight size={15} aria-hidden="true"/></button>
    </div>}
    <form className="seat-search" onSubmit={search} role="search" aria-label="Buscar un asiento">
      <label htmlFor="seat-code">Buscar por código</label>
      <div><input id="seat-code" value={query} required maxLength={32} autoCapitalize="characters" autoComplete="off" spellCheck={false}
        placeholder={example} aria-invalid={error} aria-describedby="code-help"
        onChange={event=>{setQuery(event.target.value);setError(false);}}/>
        <button type="submit" aria-label="Buscar asiento"><Search size={18} aria-hidden="true"/></button></div>
      <p id="code-help" role={error?'alert':undefined}>{error?'No encontramos ese asiento. Revisa el código del plano.':'Ejemplo referencial: '+example}</p>
    </form>
  </aside>;
}
