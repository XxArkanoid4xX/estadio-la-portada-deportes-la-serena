export type Point = [x:number,y:number,z:number];
export type SectorId = 'pacifico'|'andes'|'norte'|'sur';
export const FIELD={width:68,length:105} as const;
export const STRAIGHT=84.39;
export const TRACK={inner:36.5,lane:1.22,lanes:8,outer:46.26} as const;
export const DATUM_RADIUS=55;
const bend=Math.PI*DATUM_RADIUS;
const shoulder=21;
export const PERIMETER=2*(STRAIGHT+bend);
export const STREET=3.6;
export const LOWER_ROWS=7;
export const UPPER_ROWS=17;
export const ROWS=LOWER_ROWS+UPPER_ROWS;
export const ROOF_OUTER=73.3;

export interface Stand {
  id:SectorId;
  label:string;
  name:string;
  start:number;
  end:number;
  detail:string;
  curved:boolean;
}

export const SECTORS:readonly Stand[]=[
  {id:'pacifico',label:'Pacífico',name:'Tribuna Pacífico',start:STRAIGHT+bend-shoulder,end:STRAIGHT*2+bend+shoulder,curved:false,
    detail:'Lado poniente, con marquesina central y vista hacia la tribuna Martín Badía.'},
  {id:'andes',label:'Andes',name:'Tribuna Andes',start:-shoulder,end:STRAIGHT+shoulder,curved:false,
    detail:'Tribuna oriente Martín Badía. Desde aquí se ve el volumen central de Pacífico.'},
  {id:'norte',label:'Norte',name:'Galería Norte',start:STRAIGHT+shoulder,end:STRAIGHT+bend-shoulder,curved:true,
    detail:'Vista detrás del arco norte, con la curva de la pista en primer plano.'},
  {id:'sur',label:'Sur',name:'Galería Sur',start:STRAIGHT*2+bend+shoulder,end:PERIMETER-shoulder,curved:true,
    detail:'Galería Mauricio Salazar. Desde la curva sur se aprecia la longitud de la cancha.'},
];

export function ovalPoint(station:number,radius:number,height:number):Point {
  let s=((station%PERIMETER)+PERIMETER)%PERIMETER;
  if(s<STRAIGHT)return [radius,height,STRAIGHT/2-s];
  s-=STRAIGHT;
  if(s<bend)return [radius*Math.cos(s/DATUM_RADIUS),height,-STRAIGHT/2-radius*Math.sin(s/DATUM_RADIUS)];
  s-=bend;
  if(s<STRAIGHT)return [-radius,height,-STRAIGHT/2+s];
  s-=STRAIGHT;
  return [-radius*Math.cos(s/DATUM_RADIUS),height,STRAIGHT/2+radius*Math.sin(s/DATUM_RADIUS)];
}

export function turnAt(station:number) {
  const s=((station%PERIMETER)+PERIMETER)%PERIMETER;
  return (s>=STRAIGHT&&s<STRAIGHT+bend)||s>=2*STRAIGHT+bend;
}

export function facing(station:number) {
  const [x,,z]=ovalPoint(station,1,0);
  const [ox,,oz]=ovalPoint(station,0,0);
  return Math.atan2(ox-x,oz-z);
}

export function step(row:number) {
  if(row<=LOWER_ROWS)return {depth:48.5+(row-1)*.77,height:1.90+(row-1)*.35,width:.77,upper:false};
  return {depth:55.7+(row-LOWER_ROWS-1)*.83,height:6.1+(row-LOWER_ROWS-1)*.43,width:.83,upper:true};
}

export function focusPoint(sector:Stand) {
  return ovalPoint((sector.start+sector.end)/2,60,8.1);
}
