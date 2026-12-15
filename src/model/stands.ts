import * as T from 'three';
import { blockBounds, locations } from '../data/locations.ts';
import { LOWER_ROWS, PERIMETER, ROWS, ovalPoint, step, type SectorId } from './layout.ts';
import { MeshBatch, mergedBoxes, metal } from './mesh.ts';
import { strip } from './rings.ts';

export function buildStands(){
  const group=new T.Group(),cement=new MeshBatch(),rails=new MeshBatch(),facings=new MeshBatch();
  const proxyMaterial=new T.MeshBasicMaterial({side:T.DoubleSide});
  const activeMaterial=new T.MeshBasicMaterial({color:'#fa645d',side:T.DoubleSide});
  const hitMeshes:T.Mesh[]=[],highlights=new Map<SectorId,T.Mesh>();
  const first=step(1),lowerBack=step(LOWER_ROWS),upperFront=step(LOWER_ROWS+1),upperBack=step(ROWS);
  strip(cement,0,PERIMETER,48.35,48.35,.025,1.78,'#a39b8f');
  strip(cement,0,PERIMETER,48.35,first.depth,1.78,first.height,'#b6a99a');
  strip(cement,0,PERIMETER,lowerBack.depth+lowerBack.width,56.1,lowerBack.height,lowerBack.height,'#b3a89c');
  strip(cement,0,PERIMETER,54.8,71.6,5.48,12.59,'#a8a094');
  strip(facings,0,PERIMETER,54.8,54.8,5.48,6.1,'#6e443b');
  strip(cement,0,PERIMETER,54.8,upperFront.depth,6.1,6.1,'#c3b9ae');
  strip(cement,0,PERIMETER,upperBack.depth+upperBack.width,72,upperBack.height,upperBack.height,'#c3b9ae');
  for(const stand of locations){
    const pick=new MeshBatch(),line=new MeshBatch();
    strip(line,stand.start,stand.end,48.37,48.54,1.9,1.9,'#ffffff');
    for(const block of stand.sections){
      for(let row=1;row<=ROWS;row++){
        const {depth,height,width,upper}=step(row);
        const base=row===1?1.83:row===LOWER_ROWS+1?6.04:step(row-1).height;
        strip(cement,block.start,block.end,depth,depth+width,height,height,row%2?'#b5a99b':'#c4b7a6');
        strip(cement,block.start,block.end,depth,depth,base,height,'#a9a093');
        strip(pick,block.start,block.end,depth,depth+width,height+.045,height+.045,'#ffffff',3.5);
        const [a,b]=blockBounds(block,depth,upper);
        if(row!==1&&row!==LOWER_ROWS+1){
          for(const [start,end] of [[block.start,a],[b,block.end]]){
            strip(cement,start,end,depth-width*.52,depth,height-.16,height-.16,'#cec3b4');
          }
        }
        if(row%3===0&&row!==LOWER_ROWS&&row!==LOWER_ROWS-1&&row<ROWS-2){
          const ahead=step(row+3);
          rails.beam(ovalPoint(a,depth+.2,height),ovalPoint(a,depth+.2,height+.88),.034,'#6c6d65');
          rails.beam(ovalPoint(a,depth+.2,height+.86),ovalPoint(a,ahead.depth+.2,ahead.height+.86),.034,'#a5a298');
        }
      }
    }
    const proxy=pick.mesh(proxyMaterial,false);
    proxy.visible=false;
    proxy.userData.sector=stand.id;
    const glow=line.mesh(activeMaterial,false);
    glow.visible=false;
    hitMeshes.push(proxy);
    highlights.set(stand.id,glow);
    group.add(proxy,glow);
  }
  for(const [r,y] of [[48.32,1.83],[54.89,6.06],[71.6,upperBack.height]]){
    for(let at=0;at<PERIMETER;at+=2.75){
      const end=Math.min(at+2.75,PERIMETER);
      rails.beam(ovalPoint(at,r,y),ovalPoint(at,r,y+.98),.038,'#8f9189');
      for(const offset of [.22,.95]){
        rails.beam(ovalPoint(at,r,y+offset),ovalPoint(end,r,y+offset),.033,'#aaa99c');
      }
    }
  }
  const chairs=locations.flatMap(stand=>stand.seats.flat(2));
  const shape=mergedBoxes([
    {size:[.432,.10,.375],position:[0,.31,.01]},
    {size:[.428,.35,.069],position:[0,.47,-.14],pitch:-.10},
    {size:[.14,.26,.13],position:[0,.13,-.035]},
  ]);
  const mesh=new T.InstancedMesh(shape,new T.MeshStandardMaterial({roughness:.77}),chairs.length);
  const matrix=new T.Object3D(),colors=['#a52f38','#a7343d','#80232d','#bc4148','#ba9e88','#492e2d'].map(color=>new T.Color(color));
  chairs.forEach((seat,i)=>{
    matrix.position.set(...seat.position);
    matrix.rotation.y=seat.yaw;
    matrix.updateMatrix();
    mesh.setMatrixAt(i,matrix.matrix);
    const central=seat.block.stand==='pacifico'&&[3,4].includes(seat.block.number)&&seat.row>LOWER_ROWS+7;
    const accent=seat.row%6===0 || seat.number%17===0;
    mesh.setColorAt(i,colors[central?5:accent?4:(seat.row*17+seat.number*5)%4]);
  });
  mesh.receiveShadow=true;
  mesh.computeBoundingSphere();
  group.add(mesh,cement.mesh(),rails.mesh(metal,false),facings.mesh(undefined,false));
  return {group,hitMeshes,highlights};
}
