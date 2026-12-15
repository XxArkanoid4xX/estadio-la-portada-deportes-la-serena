import assert from 'node:assert/strict';
import test from 'node:test';
import { findSeat, locations, seatDistance, seatsInRow } from '../src/data/locations.ts';
import { FIELD, LOWER_ROWS, PERIMETER, ROWS, STRAIGHT, TRACK, ovalPoint, step } from '../src/model/layout.ts';
import { createCamera } from '../src/view/camera.ts';
import { seatPose, SEATED_EYE_HEIGHT } from '../src/view/seat-camera.ts';

test('La pista de ocho carriles rodea el campo de 105 × 68 m',()=>{
  assert.deepEqual(FIELD,{width:68,length:105});
  assert.equal(TRACK.lanes,8);
  assert.ok(Math.hypot(FIELD.width/2,FIELD.length/2-STRAIGHT/2)<TRACK.inner);
  assert.ok(Math.abs(2*STRAIGHT+2*Math.PI*(TRACK.inner+.3)-400)<.1);
  assert.deepEqual(ovalPoint(PERIMETER,TRACK.outer,0),ovalPoint(0,TRACK.outer,0));
});

test('Sectores únicos, dos niveles y catálogo alineado a gradas con separación lateral',()=>{
  const ids=new Set<string>();
  for(const stand of locations){
    assert.equal(stand.sections.length,stand.curved?6:7);
    for(const block of stand.sections){
      for(let row=1;row<=ROWS;row++){
        const seats=seatsInRow(block,row);
        assert.ok(seats.length>15);
        for(const [i,seat] of seats.entries()){
          assert.ok(!ids.has(seat.id),seat.id);
          ids.add(seat.id);
          assert.equal(seat.position[1],step(row).height);
          assert.equal(findSeat(seat.id),seat);
          if(i){
            const [x,,z]=seat.position,[u,,v]=seats[i-1].position;
            assert.ok(Math.hypot(x-u,z-v)>.52);
          }
        }
      }
    }
  }
  assert.ok(ids.size>12000);
  assert.ok(step(LOWER_ROWS+1).height-step(LOWER_ROWS).height>1.5);
  assert.equal(findSeat(' p b3 f5 a7 ')?.id,'P-B03-F05-A07');
  assert.equal(findSeat('N-B00-F01-A01'),undefined);
  assert.equal(findSeat('S-B02-F99-A02'),undefined);
  assert.equal(findSeat('A-B02-F12-A00'),undefined);
});

test('Fila, tribuna y número cambian la posición o el ángulo de visión',()=>{
  const near=findSeat('P-B03-F01-A07')!, next=findSeat('P-B03-F01-A08')!;
  const high=findSeat('P-B03-F22-A07')!, north=findSeat('N-B03-F04-A07')!;
  assert.equal(seatPose(near,1.5).position[1],1.9+SEATED_EYE_HEIGHT);
  assert.equal(seatPose(near,1.5).position[1],seatPose(next,1.5).position[1]);
  assert.notEqual(seatPose(near,1.5).position[2],seatPose(next,1.5).position[2]);
  assert.ok(seatPose(high,1.5).position[1]>seatPose(near,1.5).position[1]);
  assert.ok(seatDistance(high)>seatDistance(near));
  assert.ok(seatPose(north,1.5).position[2]<-85);
  assert.deepEqual(seatPose(north,1.5).target,[0,.35,0]);
});

test('Giro, zoom y restablecimiento conservan el asiento y la transición llega al siguiente',t=>{
  const original=Object.getOwnPropertyDescriptor(globalThis,'window');
  let reduced=true;
  Object.defineProperty(globalThis,'window',{value:{matchMedia:()=>({matches:reduced})},configurable:true});
  t.after(()=>{
    if(original)Object.defineProperty(globalThis,'window',original);
    else Reflect.deleteProperty(globalThis,'window');
  });
  const canvas=Object.assign(new EventTarget(),{style:{},clientHeight:560,getRootNode:()=>new EventTarget(),ownerDocument:new EventTarget()}) as unknown as HTMLCanvasElement;
  const rig=createCamera(canvas,()=>{});
  t.after(()=>rig.dispose());
  const first=findSeat('P-B03-F01-A07')!,other=findSeat('N-B03-F08-A07')!;
  rig.go('seat',first,true);
  const origin=seatPose(first,rig.camera.aspect).position;
  const direction=rig.camera.quaternion.toArray();
  assert.deepEqual(rig.camera.position.toArray(),origin);
  canvas.dispatchEvent(Object.assign(new Event('keydown'),{key:'ArrowLeft'}));
  const fov=rig.camera.fov;
  rig.zoom(.83);
  assert.ok(rig.camera.fov<fov);
  assert.notDeepEqual(rig.camera.quaternion.toArray(),direction);
  assert.deepEqual(rig.camera.position.toArray(),origin);
  rig.go('seat',first,true);
  assert.deepEqual(rig.camera.quaternion.toArray(),direction);
  reduced=false;
  rig.go('seat',other);
  const time=performance.now();
  const destination=seatPose(other,rig.camera.aspect).position;
  assert.equal(rig.update(time+205),true);
  assert.notDeepEqual(rig.camera.position.toArray(),origin);
  assert.notDeepEqual(rig.camera.position.toArray(),destination);
  assert.equal(rig.update(time+550),false);
  assert.deepEqual(rig.camera.position.toArray(),destination);
});
