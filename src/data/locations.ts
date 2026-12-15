import { DATUM_RADIUS, ROWS, SECTORS, facing, ovalPoint, step, turnAt, type Point, type SectorId } from '../model/layout.ts';

export interface Block {
  id:string;
  stand:SectorId;
  number:number;
  start:number;
  end:number;
  edgeStart:boolean;
  edgeEnd:boolean;
}

export interface Seat {
  id:string;
  block:Block;
  row:number;
  number:number;
  position:Point;
  yaw:number;
}

const codes:Record<SectorId,string>={pacifico:'P',andes:'A',norte:'N',sur:'S'};
const pad=(number:number)=>String(number).padStart(2,'0');

export const locations=SECTORS.map(stand=>{
  const count=stand.curved?6:7;
  const span=(stand.end-stand.start)/count;
  const sections=Array.from({length:count},(_,index):Block=>({
    id:codes[stand.id]+'-B'+pad(index+1),stand:stand.id,number:index+1,
    edgeStart:index===0,edgeEnd:index===count-1,
    start:stand.start+span*index,end:stand.start+span*(index+1),
  }));
  const seats=sections.map(block=>Array.from({length:ROWS},(_,index)=>generateRow(block,index+1)));
  return {...stand,sections,seats};
});

function rowScale(block:Block,radius:number) {
  const a=turnAt(block.start+.001),b=turnAt(block.end-.001);
  if(a&&b)return radius/DATUM_RADIUS;
  return a||b?Math.min(1,radius/DATUM_RADIUS):1;
}

export function blockBounds(block:Block, radius:number, upper:boolean) {
  const factor=rowScale(block,radius);
  const edge=upper?1.72:.85;
  const start=upper&&block.edgeStart?edge+.60:edge;
  const end=upper&&block.edgeEnd?edge+.60:edge;
  return [block.start+start/factor,block.end-end/factor] as const;
}

function generateRow(block:Block,row:number):Seat[] {
  const {depth,height,width,upper}=step(row);
  const radius=depth+width*.61;
  const [a,b]=blockBounds(block,radius,upper);
  const factor=rowScale(block,radius);
  const count=Math.floor((b-a)*factor/(upper?.58:.55));
  return Array.from({length:count},(_,i)=>{
    const station=a+(b-a)*(i+.5)/count;
    return {id:block.id+'-F'+pad(row)+'-A'+pad(i+1),block,row,number:i+1,
      position:ovalPoint(station,radius,height),yaw:facing(station)};
  });
}

export function seatsInRow(block:Block,row:number) {
  return locations.find(stand=>stand.id===block.stand)?.seats[block.number-1]?.[row-1]??[];
}

export function findSeat(value:string):Seat|undefined {
  const match=value.trim().toUpperCase().match(/^([PANS])[\s-]*B(\d{1,2})[\s-]*F(\d{1,2})[\s-]*A(\d{1,2})$/);
  if(!match)return;
  const id=match[1]+'-B'+pad(Number(match[2]));
  const block=locations.flatMap(stand=>stand.sections).find(item=>item.id===id);
  return block?seatsInRow(block,Number(match[3]))[Number(match[4])-1]:undefined;
}

export function seatDistance(seat:Seat) {
  return Math.hypot(seat.position[0],seat.position[2]);
}
