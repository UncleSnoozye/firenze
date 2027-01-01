// Carrosserie des taxis (tools/taxi.py) : ceux qui attendent en file et ceux qui roulent. Les roues sont posees par le mobilier et animaux.js.
import * as THREE from 'three';
import { lit } from './materials.js';
import { W } from './world.js';
let M=null; const PO=170,O=new THREE.Object3D();
export async function buildVoitures(sc){
  const b=await new Response((await fetch('assets/voitures/taxi.bin')).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true); let o=4+n; const G={};
  for(const [k,v,t] of JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))){ const g=new THREE.BufferGeometry(),p=new Float32Array(v*3),i16=new Int16Array(b,o,v*3);for(let i=0;i<v*3;i++)p[i]=i16[i]/8000;o+=v*6; g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b,o,v*4),4,true));o+=v*4; const uv=new Float32Array(v*2),u=new Uint16Array(b.slice(o,o+v*4));for(let i=0;i<v;i++){uv[i*2]=u[i*2]/65535;uv[i*2+1]=1-u[i*2+1]/65535;}o+=v*4; g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+t*6)),1));o+=t*6;G[k]=g; }
  const tx=async(f,srgb)=>{const t=await new THREE.TextureLoader().loadAsync('assets/voitures/'+f);if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;},[c,r]=await Promise.all([tx('taxi.jpg',1),tx('taxi_orm.jpg',0)]);
  const ma=lit(new THREE.MeshStandardMaterial({map:c,roughnessMap:r,metalnessMap:r,bumpMap:r,bumpScale:1.2,color:0xd6d6d6,roughness:1,metalness:1,envMapIntensity:1.25}),{key:'auto'});
  // boitier lumineux du toit
  const k=document.createElement('canvas');k.width=512;k.height=128;const g=k.getContext('2d');g.fillStyle='#f6f1dc';g.fillRect(0,0,512,128);g.fillStyle='#16130f';g.font='700 92px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';if('letterSpacing' in g)g.letterSpacing='14px';g.fillText('TAXI',262,68);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const bo=new THREE.BoxGeometry(.56,.13,.13);{const u=bo.attributes.uv;for(let i=0;i<24;i++)if(i<16){u.setXY(i,.02,.05);}bo.translate(0,1.625,-.02);} const mb=lit(new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.35}),{key:'boitier'});
  const N=(W.taxis?.length||0)+4,inst=(g,m,ombre)=>{const q=new THREE.InstancedMesh(g,m,N);q.frustumCulled=false;q.castShadow=ombre;q.receiveShadow=true;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);sc.add(q);return q;}; M={pres:inst(G.pres,ma,true),loin:inst(G.loin,ma,true),bo:inst(bo,mb,true),mb};
}
export function voitures(pl){ if(!M)return; let a=0,b=0,c=0; const met=(x,y,z,yaw)=>{ const d=Math.hypot(x-pl.x,z-pl.z);if(d>PO)return; O.position.set(x,y,z);O.rotation.y=yaw;O.updateMatrix(); if(d<30)M.pres.setMatrixAt(a++,O.matrix);else M.loin.setMatrixAt(b++,O.matrix); M.bo.setMatrixAt(c++,O.matrix); };
  for(const t of W.taxis||[])if(!t.off)met(t.x,t.y||0,t.z,t.yaw); for(const t of W.voitures||[])if(t.x!==undefined)met(t.x,t.y||0,t.z,t.a);
  M.pres.count=a;M.loin.count=b;M.bo.count=c;for(const k of['pres','loin','bo'])M[k].instanceMatrix.needsUpdate=true; M.mb.emissiveIntensity=(W.lampGlass?.emissiveIntensity||0)>.05?.34:0; }
