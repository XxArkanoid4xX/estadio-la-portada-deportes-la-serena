import * as T from 'three';
import { PERIMETER, STRAIGHT, TRACK, ovalPoint } from './layout.ts';
import { makeLineSegments, MeshBatch } from './mesh.ts';
import { rimPoints, strip } from './rings.ts';

export function buildTrack() {
  const group=new T.Group(),track=new MeshBatch(),marks=new MeshBatch();
  const inner=rimPoints(0,PERIMETER,TRACK.inner,-.009);
  const shape=new T.Shape(inner.map(([x,,z])=>new T.Vector2(x,-z)));
  const turf=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshStandardMaterial({color:'#676f3d',roughness:.98}));
  turf.rotation.x=-Math.PI/2;
  turf.receiveShadow=true;
  for(let lane=0;lane<TRACK.lanes;lane++){
    const r=TRACK.inner+lane*TRACK.lane;
    strip(track,0,PERIMETER,r,r+TRACK.lane,.009,.009,lane%2?'#9f5048':'#9a4c45',1.65);
    strip(marks,0,PERIMETER,r-.027,r+.026,.025,.025,'#dfcfc1',1.65);
  }
  strip(track,0,PERIMETER,TRACK.outer,48.35,.011,.018,'#966c59',1.7);
  strip(marks,0,PERIMETER,TRACK.outer-.025,TRACK.outer+.028,.025,.025,'#dfcfc1',1.65);
  const paint=[];
  for(let lane=0;lane<TRACK.lanes;lane++){
    const r=TRACK.inner+lane*TRACK.lane;
    for(const s of [STRAIGHT-12,STRAIGHT+17+lane*3,PERIMETER*.5+STRAIGHT-12]){
      paint.push([ovalPoint(s,r+.11,.035),ovalPoint(s,r+TRACK.lane-.11,.035)]);
    }
  }
  group.add(turf,track.mesh(undefined,false),marks.mesh(undefined,false),makeLineSegments(paint,0xe7ddd2,.9));
  return group;
}
