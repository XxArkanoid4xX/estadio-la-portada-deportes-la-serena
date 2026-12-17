import * as T from 'three';
import { PERIMETER, STREET } from './layout.ts';
import { MeshBatch } from './mesh.ts';
import { rimPoints } from './rings.ts';

export function buildCity() {
  const group=new T.Group(),paving=new MeshBatch(),buildings=new MeshBatch(),details=new MeshBatch();
  const land=new T.Shape([new T.Vector2(-520,-520),new T.Vector2(520,-520),new T.Vector2(520,520),new T.Vector2(-520,520)]);
  land.holes.push(new T.Path(rimPoints(0,PERIMETER,72.8,0).map(([x,,z])=>new T.Vector2(x,-z))));
  const ground=new T.Mesh(new T.ShapeGeometry(land),new T.MeshStandardMaterial({color:'#9b9381',roughness:.97,side:T.DoubleSide}));
  ground.rotation.x=-Math.PI/2;ground.position.y=STREET-.10;ground.receiveShadow=true;
  group.add(ground);
  // Relieve distante de referencia. Los volúmenes urbanos quedan en el plano de calle.
  const landscape=new T.PlaneGeometry(1150,1150,43,43).rotateX(-Math.PI/2);
  const verts=landscape.getAttribute('position');
  const tones=[];
  const bases=[[271,-188,41,153,101],[357,54,64,111,145],[238,284,44,127,132],[458,311,75,145,158]];
  const low=new T.Color('#ab9d88'),high=new T.Color('#848477'),shade=new T.Color();
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),z=verts.getZ(i);
    const border=T.MathUtils.smoothstep(Math.hypot(x,z),194,292);
    const elev=bases.reduce((sum,[cx,cz,h,sx,sz])=>sum+h*Math.exp(-(((x-cx)/sx)**2+((z-cz)/sz)**2)),0);
    const lift=border*(elev+3.5*Math.sin(x*.047)*Math.sin(z*.038));
    verts.setY(i,-.75+lift);
    shade.copy(low).lerp(high,Math.min(.92,Math.max(0,lift/88)));
    tones.push(shade.r,shade.g,shade.b);
  }
  landscape.setAttribute('color',new T.Float32BufferAttribute(tones,3));
  landscape.computeVertexNormals();
  group.add(new T.Mesh(landscape,new T.MeshStandardMaterial({vertexColors:true,roughness:1})));
  const y=STREET;
  paving.box([-96,y,0],[40,.19,235],'#706764');
  paving.box([-109.0,y+.02,0],[4.7,.18,140],'#b8ad9f');
  // Gradual transition between Avenida Estadio and the western forecourt.
  for (let step=0;step<5;step++) {
    const x=-106 + step*2.8;
    paving.box([x,y+.03+step*.055,0],[3.2,.17,25.5],'#b9ac9d');
    details.box([x,y+.12+step*.055,12.6],[2.8,.09,.34],'#a0988e');
  }
  for (const z of [-11.75,11.75]) {
    details.box([-103,y+.62,z],[.15,1.24,.15],'#686b65');
    details.box([-102.84,y+1.01,z],[.48,.35,.24],'#94928a');
  }
  for(const x of [-118.5,87.9]){
    paving.box([x,y-.018,0],[10.9,.10,410],'#615f5c');
    for(const dx of [-7,7])paving.box([x+dx,y+.055,0],[2.9,.19,410],'#c3b7a3');
  }
  for(const z of [-126.7,129.3]){
    paving.box([0,y-.012,z],[360,.13,10.6],'#615b58');
    for(const dz of [-6.8,6.8])paving.box([0,y+.065,z+dz],[350,.17,2.6],'#c3b7a3');
  }
  for(const x of [-110,-98,-93,-81]){
    for(let z=-103;z<=105;z+=3.45){
      details.box([x,y+.103,z],[5,.013,.095],'#d9cdb9');
    }
  }
  for(const x of [-118.5,87.9]){
    for(const z of [-121,121.7]){
      for(let j=0;j<10;j++)details.box([x-4.6+j*1.03,y+.062,z],[.46,.013,2.8],'#d4c8b4');
    }
  }
  for(let z=-108;z<=110;z+=7.4){
    details.box([-118.5,y+.045,z],[.10,.012,3.4],'#afa99c');
    details.box([87.9,y+.045,z],[.10,.012,3.4],'#afa99c');
  }
  buildings.box([-86,y+4.15,111],[25,8.3,26],'#99695b');
  buildings.box([-86,y+8.35,111],[26.8,.48,27.3],'#b3ac94');
  const colors=['#c4ad90','#c6bba4','#ae9e8d','#a58879','#d2bfa3','#a9aba0'];
  for(const side of [-1,1]){
    for(let row=0;row<3;row++){
      const x=side*(108+row*29)-14*Number(side===-1);
      for(let i=0;i<18;i++){
        const z=(i-8.5)*17.6;
        const n=i+row*13+(side+1)*7;
        const h=3.05+(n*17%13)*.48;
        const w=12.3+(n*11%7)*.57,d=9.4+(n*4%8)*.51;
        buildings.box([x,y+h/2,z],[w,h,d],colors[n%colors.length]);
        buildings.box([x,y+h+.28,z],[w+.65,.56,d+.51],n%3?'#9d7865':'#9d968a');
        if(row===0){
          for(const dz of [-2.25,2.25]){
            details.box([x-side*(w/2+.06),y+Math.min(h-.6,2.05),z+dz],[.16,.93,1.38],'#71695f');
          }
        }
      }
    }
    for(let row=0;row<2;row++){
      for(let i=0;i<11;i++){
        const x=(i-5)*17.9,z=side*(143+row*24),h=2.7+((i+row*7)*11%10)*.53;
        buildings.box([x,y+h*.5,z],[13.2,h,13],colors[(i+row)%colors.length]);
        buildings.box([x,y+h+.21,z],[13.6,.43,13.65],'#a48b77');
      }
    }
  }
  const trunks=new MeshBatch(),positions:[number,number][]=[];
  for(let i=0;i<16;i++)positions.push([77.8+Math.cos(i)*1.1,(i-7.5)*13.2],[-123.9,(i-7.5)*12.8]);
  for(let i=0;i<12;i++)positions.push([(i-5.5)*12,-121.1],[(i-5.5)*12,122.6]);
  const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:.99}),positions.length*2);
  const pose=new T.Object3D(),color=new T.Color();
  positions.forEach(([x,z],i)=>{
    const h=2.4+(i*17%9)*.15;
    trunks.beam([x,y,z],[x,y+h,z],.105,'#665649');
    for(let crown=0;crown<2;crown++){
      pose.position.set(x+(crown-.5)*1.6,y+h+.45+crown*.42,z+Math.sin(i)*.46);
      pose.scale.set(1.18+(i%3)*.28,1.17+(i%4)*.28,1.17+(i%5)*.21);
      pose.rotation.y=i*1.8;
      pose.updateMatrix();
      leaves.setMatrixAt(i*2+crown,pose.matrix);
      leaves.setColorAt(i*2+crown,color.set(['#6d7954','#4e6547','#718053'][i%3]));
    }
  });
  const cars=['#a9b2b9','#d7d4cc','#895251','#454a4b'];
  for(let i=0;i<19;i++){
    const z=(i-9)*10.7,x=[-95,-108,-85][i%3];
    details.box([x,y+.72,z],[4.15,1.18,1.72],cars[i%cars.length]);
    details.box([x+.19,y+1.25,z],[2.12,.52,1.56],'#a9aaa2');
  }
  group.add(paving.mesh(undefined,false),buildings.mesh(undefined,false),details.mesh(undefined,false),trunks.mesh(undefined,false),leaves);
  return group;
}
