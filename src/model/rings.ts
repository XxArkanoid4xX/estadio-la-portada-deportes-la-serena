import { ovalPoint, type Point } from './layout.ts';
import type { MeshBatch } from './mesh.ts';

export function rimPoints(start:number,end:number,radius:number,height:number,interval=2):Point[] {
  const count=Math.max(1,Math.ceil((end-start)/interval));
  return Array.from({length:count+1},(_,i)=>ovalPoint(start+(end-start)*i/count,radius,height));
}

export function strip(batch:MeshBatch,start:number,end:number,inner:number,outer:number,yInner:number,yOuter:number,
  color:string,interval=2) {
  const innerPoints=rimPoints(start,end,inner,yInner,interval);
  const outerPoints=rimPoints(start,end,outer,yOuter,interval);
  for(let i=1;i<innerPoints.length;i++){
    batch.quad(innerPoints[i-1],innerPoints[i],outerPoints[i],outerPoints[i-1],color);
  }
}
