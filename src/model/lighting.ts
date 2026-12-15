import * as T from 'three';
import { ovalPoint, SECTORS, facing } from './layout.ts';
import { MeshBatch, metal } from './mesh.ts';

export type LightMode='day'|'night';

export function buildLighting(shadows:boolean){
  const group=new T.Group(),rails=new MeshBatch(),lamps=new MeshBatch();
  const fill=new T.HemisphereLight('#dbe9fb','#ae8f73',1.64);
  const sun=new T.DirectionalLight('#ffe6c8',2.19);
  sun.position.set(-83,111,53);
  sun.castShadow=shadows;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-105,right:105,top:122,bottom:-122,near:1,far:350});
  sun.shadow.bias=-.00018;
  sun.shadow.normalBias=.14;
  sun.shadow.autoUpdate=false;
  sun.shadow.needsUpdate=true;
  const glow=new T.MeshStandardMaterial({vertexColors:true,emissive:'#e0e9ff',emissiveIntensity:0,roughness:.62});
  const lights:T.SpotLight[]=[];
  for(const side of SECTORS.filter(stand=>!stand.curved)){
    const west=side.id==='pacifico';
    const y=17.24;
    for(let i=0;i<22;i++){
      const s=side.start+33+(side.end-side.start-66)*i/21;
      const d=west?58.2:64.78;
      rails.box(ovalPoint(s,d,y),[1.83,.31,.36],'#b9b6b0',facing(s));
      lamps.box(ovalPoint(s,d-.2,y-.06),[1.55,.21,.12],'#f2eddf',facing(s));
    }
    for(const fraction of [.21,.5,.79]){
      const point=ovalPoint(side.start+(side.end-side.start)*fraction,west?58.1:64.7,17.24);
      const light=new T.SpotLight('#e6eeff',0,180,.77,.83,1.55);
      light.position.set(...point);
      light.target.position.set(west?-10:10,.05,(fraction-.5)*115);
      group.add(light,light.target);
      lights.push(light);
    }
  }
  group.add(rails.mesh(metal,false),lamps.mesh(glow,false),fill,sun,sun.target);
  function setMode(mode:LightMode){
    const night=mode==='night';
    fill.intensity=night?1.18:1.64;
    fill.color.set(night?'#a6b8e8':'#dbe9fb');
    fill.groundColor.set(night?'#514858':'#ae8f73');
    sun.intensity=night?.22:2.19;
    sun.color.set(night?'#a8b9e7':'#ffe6c8');
    for(const light of lights)light.intensity=night?490:0;
    glow.emissiveIntensity=night?3.45:0;
  }
  return {group,setMode};
}
