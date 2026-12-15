import * as T from 'three';
import { PERIMETER, ROOF_OUTER, SECTORS, STREET, ovalPoint, type Point } from './layout.ts';
import { MeshBatch, metal } from './mesh.ts';
import { strip } from './rings.ts';

const west=SECTORS[0];
const middle=(west.start+west.end)/2;

function screen(group:T.Group,frame:MeshBatch) {
  const [x,y,z]=ovalPoint(PERIMETER*.77,70.7,14.08);
  const angle=Math.atan2(-x,-z);
  frame.box([x,y,z],[8.25,3.75,.43],'#414140',angle);
  const canvas=document.createElement('canvas');
  canvas.width=512; canvas.height=224;
  const paint=canvas.getContext('2d')!;
  paint.fillStyle='#101614';paint.fillRect(0,0,512,224);
  paint.fillStyle='#e5c9a8';paint.font='700 45px system-ui';paint.textAlign='center';
  paint.fillText('LA PORTADA',256,75);
  paint.font='700 83px system-ui';paint.fillText('0  :  0',256,171);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(7.85,3.43),new T.MeshStandardMaterial({map,roughness:.76}));
  panel.position.set(x+Math.sin(angle)*.23,y,z+Math.cos(angle)*.23);
  panel.rotation.y=angle;
  group.add(panel);
  for(const d of [-2.82,2.82]){
    const offset:Point=[x+Math.cos(angle)*d,12.1,z-Math.sin(angle)*d];
    frame.beam(offset,[offset[0],10.14,offset[2]],.11,'#555555');
  }
}

export function buildArchitecture() {
  const group=new T.Group(),structure=new MeshBatch(),steel=new MeshBatch(),cover=new MeshBatch(),brick=new MeshBatch(),glass=new MeshBatch();
  const frames=54;
  for(let i=0;i<frames;i++){
    const a=PERIMETER*i/frames,b=PERIMETER*(i+1)/frames;
    const special=a>=west.start&&b<=west.end&&Math.abs((a+b)/2-middle)<30;
    const inner=special?58.4:65;
    const crown=17.35;
    strip(cover,a,b,inner,ROOF_OUTER,16.6,crown,i%3===0?'#f1ebe0':'#e4ded2',2.1);
    strip(cover,a,b,ROOF_OUTER,ROOF_OUTER,16.76,17.42,'#ddd8cd',2.1);
    strip(cover,a,b,inner,inner,16.54,16.67,'#ddd7cd',2.15);
    const point=(s:number,r:number,y:number)=>ovalPoint(s,r,y);
    for(const r of [inner,ROOF_OUTER-.22]){
      const y=r===inner?16.62:17.39;
      steel.beam(point(a,r,y),point(b,r,y),.092,'#f2eee7');
      steel.beam(point(a,r,y+.83),point(b,r,y+.83),.059,'#f2eee7');
      steel.beam(point(a,r,y),point((a+b)/2,r,y+.83),.036,'#f2eee7');
      steel.beam(point((a+b)/2,r,y+.83),point(b,r,y),.036,'#f2eee7');
    }
    steel.beam(point(a,inner,16.65),point(a,ROOF_OUTER,17.35),.115,'#efede5');
    const below=point(a,72.8,STREET),top=point(a,71.55,16.91);
    const [bx,,bz]=below,[tx,,tz]=top;
    const pts=(x:number,z:number)=>Math.atan2(x-tx,z-tz);
    const yaw=pts(bx,bz);
    for(const [bottom,upper,depth] of [[STREET,10.6,72.8],[10.6,14.6,71.99],[14.6,16.7,71.67]]){
      const center=point(a,depth,(bottom+upper)/2);
      structure.box(center,[.9,upper-bottom,.87],'#a9a499',yaw);
    }
    strip(structure,a,b,71.05,72.8,10.45,10.45,'#aaa397',2.5);
    strip(structure,a,b,72.75,72.75,10.14,10.49,'#b8ada0',2.5);
    strip(structure,a,b,73.1,73.1,7.17,7.53,'#a6a197',2.5);
    steel.beam(below,point(b,72.7,10.25),.105,'#dedad1');
    if(i%2===1)steel.beam(point(a,72.7,10.25),point(b,72.8,STREET),.102,'#dedad1');
    if(i%7===2){
      for(let n=0;n<6;n++)structure.box(point((a+b)/2,73+n*.55,STREET+.65-n*.105),[3.5,.27,.65],'#b6ad9f',yaw);
      brick.box(point((a+b)/2,71.5,4.7),[3.8,2.25,.55],'#874245',yaw);
    }
  }

  // Frente de Pacífico, volumen de servicios sobre la explanada de Avenida Estadio.
  brick.box([-74.8,6.05,0],[7.5,4.9,73],'#9d5550');
  structure.box([-76.1,4.2,0],[12.4,1.0,76],'#c1b2a1');
  structure.box([-76.25,8.8,0],[11.7,.5,77.0],'#c6baaa');
  brick.box([-75.2,12.12,0],[7.2,2.3,60.8],'#8a5148');
  structure.box([-75.1,13.31,0],[8.25,.32,61.7],'#d0c5b4');
  glass.box([-71.44,11.6,0],[.12,1.36,58.5],'#444542');
  for(let z=-34;z<=34;z+=5.2){
    glass.box([-78.58,6.05,z],[.16,2.35,3.45],'#3c403b');
    structure.box([-78.92,5.89,z+2.1],[.55,3.25,.41],'#bdab9f');
  }
  for(const z of [-17,0,17]){
    structure.box([-80.1,4.55,z],[4.5,1.25,7.2],'#aa9c8c');
    brick.box([-78.0,5.16,z],[.45,2.78,7.0],'#7f4942');
    for(let s=0;s<5;s++)structure.box([-81.9-s*.5,4.45-s*.17,z],[.62,.45,7.6],'#b1a595');
  }
  const signage=document.createElement('canvas');
  signage.width=768;signage.height=104;
  const ctx=signage.getContext('2d')!;
  ctx.fillStyle='#944142';ctx.fillRect(0,0,768,104);
  ctx.fillStyle='#f4e9dc';ctx.font='700 53px system-ui';ctx.textAlign='center';ctx.fillText('ESTADIO LA PORTADA',384,72);
  const map=new T.CanvasTexture(signage);map.colorSpace=T.SRGBColorSpace;
  const plaque=new T.Mesh(new T.PlaneGeometry(23.3,3.16),new T.MeshStandardMaterial({map,roughness:.84}));
  plaque.rotation.y=-Math.PI/2;plaque.position.set(-78.87,11.94,0);
  group.add(plaque);

  for(const z of [-12.6,12.6]){
    structure.box([-47.15,.23,z],[1.92,.34,8.75],'#aa9b8a');
    steel.box([-47.15,.55,z],[.64,.25,7.65],'#683c3a');
    for(const end of [-1,1]){
      const e=z+end*4.22;
      steel.beam([-47.99,.13,e],[-47.99,1.85,e],.038,'#c0bcad');
      steel.beam([-47.99,1.85,e],[-46.22,2.15,e],.048,'#c0bcad');
    }
    glass.quad([-47.96,1.85,z-4.2],[-46.22,2.15,z-4.2],[-46.22,2.15,z+4.2],[-47.96,1.85,z+4.2],'#96a29c');
  }

  screen(group,steel);
  group.add(structure.mesh(),steel.mesh(metal),cover.mesh(),brick.mesh(),
    glass.mesh(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63,metalness:.15}),false));
  return group;
}
