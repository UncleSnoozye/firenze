// Carrosseries : break (taxi et voitures particulieres), citadine, compacte, 4x4 de ville (tools/taxi.py, memes volumes etires),
// fourgon et minibus electrique (tools/autos.py). Dessin par lots : proches, lointaines, roues, halos de phares, ombres de contact.
// Canal metal de la texture : 0 peinture teintable, 20 vitre et plastique, 40 feu arriere, 70 phare.
import * as THREE from 'three';
import { lit } from './materials.js';
import { W } from './world.js';
import { G as MOD, M_ } from './modeles.js';
import { atlas } from './modeles_rue.js';
import { PETIT } from './appareil.js';
const S=Math.sin,C=Math.cos,PO=PETIT?130:270,DP=PETIT?13:26,DL=PETIT?34:62,O=new THREE.Object3D(); O.rotation.order='YXZ';
// z et y : points de controle [origine, arrivee] ; ro : essieux ; r : rayon des roues ; lo : demi-longueur ; e : ecart des roues
export const TYPES=[
  {n:'break',s:'taxi',ro:[-1.32,1.36],r:.325,lo:2.2,e:.80},
  {n:'citadine',s:'taxi',z:[[-2.25,-1.66],[-1.72,-1.47],[-.92,-.67],[.96,.72],[1.76,1.52],[2.2,1.86]],y:[[0,0],[.74,.74],[1.03,1.0],[1.6,1.53]],x:.93,ro:[-1.07,1.12],r:.305,lo:1.76,e:.745},
  {n:'compacte',s:'taxi',z:[[-2.25,-1.90],[-1.72,-1.65],[-.92,-.85],[.96,.90],[1.76,1.70],[2.2,2.08]],y:[[0,0],[1.03,1.02],[1.6,1.50]],x:.98,ro:[-1.25,1.30],r:.318,lo:2.0,e:.785},
  {n:'suv',s:'taxi',z:[[-2.25,-2.14],[-1.72,-1.72],[-.92,-.92],[.96,.96],[1.76,1.76],[2.2,2.14]],y:[[0,.02],[.19,.27],[.70,.76],[1.05,1.15],[1.6,1.74]],x:1.04,ro:[-1.32,1.36],r:.352,lo:2.15,e:.835},
  {n:'fourgon',s:'furgone',ro:[-1.62,1.72],r:.345,lo:2.72,e:.865},
  {n:'minibus',s:'minibus',ro:[-1.75,1.95],r:.36,lo:3.05,e:.885}];
// teintes courantes ici : blanc, gris, noir d'abord
export const TEINTES=[['#f2f2ef',26],['#c3c6c8',14],['#8d9194',12],['#4a4d51',13],['#1b1c1f',15],['#7c1519',5],['#1f3f73',6],['#5b7fa0',3],['#b9a78c',2],['#2f4a3a',2],['#c9431f',1],['#d9c9a0',1]].map(([h,p])=>{const c=new THREE.Color(h);return [[c.r/.8,c.g/.8,c.b/.79],p];});
export const teinte=r=>{let u=r*TEINTES.reduce((a,t)=>a+t[1],0);for(const [c,p] of TEINTES)if((u-=p)<0)return c;return TEINTES[0][0];};
const pli=(T,v)=>{ if(!T)return [v,1]; let i=0;while(i<T.length-2&&v>T[i+1][0])i++; const [a,b]=T[i],[c,d]=T[i+1],k=(d-b)/(c-a);return [b+(v-a)*k,k]; };
function etire(g,t){ if(!t.z)return g; const o=g.clone(),P=o.attributes.position,N=o.attributes.normal,A=new Float32Array(P.count*3),B=new Float32Array(P.count*3),n=new THREE.Vector3(); for(let i=0;i<P.count;i++){ const [z,kz]=pli(t.z,P.getZ(i)),[y,ky]=pli(t.y,P.getY(i)); A.set([P.getX(i)*t.x,y,z],i*3); n.set(N.getX(i)/t.x,N.getY(i)/ky,N.getZ(i)/kz).normalize();B.set([n.x,n.y,n.z],i*3); } o.setAttribute('position',new THREE.BufferAttribute(A,3));o.setAttribute('normal',new THREE.BufferAttribute(B,3)); return o; }
async function lire(f){ const b=await new Response((await fetch(`assets/voitures/${f}.bin`)).body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),n=new DataView(b).getUint32(0,true); let o=4+n; const G={};
  for(const [k,v,t] of JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)))){ const g=new THREE.BufferGeometry(),p=new Float32Array(v*3),i16=new Int16Array(b.slice(o,o+v*6));for(let i=0;i<v*3;i++)p[i]=i16[i]/8000;o+=v*6; g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',new THREE.BufferAttribute(new Int8Array(b,o,v*4),4,true));o+=v*4; const uv=new Float32Array(v*2),u=new Uint16Array(b.slice(o,o+v*4));for(let i=0;i<v*2;i++)uv[i]=u[i]/65535;o+=v*4; g.setAttribute('uv',new THREE.BufferAttribute(uv,2)); g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o,o+t*6)),1));o+=t*6;G[k]=g; } return G; }
let M=null; const TX=[1,1,1];
export async function buildVoitures(sc){ atlas();
  const tx=async(f,srgb)=>{ let t=await new THREE.TextureLoader().loadAsync('assets/voitures/'+f); if(PETIT){const k=document.createElement('canvas');k.width=t.image.width>>1;k.height=t.image.height>>1;k.getContext('2d').drawImage(t.image,0,0,k.width,k.height);t.dispose();t=new THREE.CanvasTexture(k);t.flipY=false;} t.flipY=false; if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=PETIT?2:8;return t; };
  const SR={}; await Promise.all(['taxi','furgone','minibus'].map(async s=>{ const [g,c,r]=await Promise.all([lire(s),tx(s+'.jpg',1),tx(s+'_orm.jpg',0)]);
    const m=lit(new THREE.MeshStandardMaterial({map:c,roughnessMap:r,metalnessMap:r,bumpMap:r,bumpScale:1.2,color:0xd6d6d6,roughness:1,metalness:1,envMapIntensity:1.25}),{key:'auto2',v:'attribute vec4 aT;varying vec4 vT;varying float vZ;\n',vm:'vT=aT;vZ=position.z;',f:'varying vec4 vT;varying float vZ;',
      map:`#include <map_fragment>
        float mq=texture2D(roughnessMap,vRoughnessMapUv).b,pein=1.-smoothstep(.025,.055,mq); diffuseColor.rgb*=mix(vec3(1.),vT.rgb,pein);`,
      metal:`float metalnessFactor=.08+.22*pein*(1.-smoothstep(.55,.95,max(vT.r,vT.b)));`,
      emi:`if(vT.w>-.5){ float ph=smoothstep(.20,.24,mq)*step(.5,vZ),fe=smoothstep(.11,.135,mq)*(1.-smoothstep(.18,.205,mq))*step(vZ,-.5); totalEmissiveRadiance+=vec3(1.,.94,.82)*ph*(uNight*2.6+.10)+vec3(1.,.045,.02)*fe*(uNight*.45+vT.w*1.5); }`});
    SR[s]={g,m}; }));
  // boitier lumineux du toit des taxis
  const k=document.createElement('canvas');k.width=512;k.height=128;const g=k.getContext('2d');g.fillStyle='#f6f1dc';g.fillRect(0,0,512,128);g.fillStyle='#16130f';g.font='700 92px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';if('letterSpacing' in g)g.letterSpacing='14px';g.fillText('TAXI',262,68);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
  const bo=new THREE.BoxGeometry(.56,.13,.13);{const u=bo.attributes.uv;for(let i=0;i<24;i++)if(i<16){u.setXY(i,.02,.05);}bo.translate(0,1.625,-.02);} const mb=lit(new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.35}),{key:'boitier'});
  const inst=(g,m,N,ombre,at=1)=>{ if(at){const h=new THREE.BufferGeometry();h.index=g.index;for(const a in g.attributes)h.setAttribute(a,g.attributes[a]);g=h;g.setAttribute('aT',new THREE.InstancedBufferAttribute(new Float32Array(N*4),4).setUsage(THREE.DynamicDrawUsage));} const q=new THREE.InstancedMesh(g,m,N);q.frustumCulled=false;q.castShadow=ombre;q.receiveShadow=true;q.count=0;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.cap=N;sc.add(q);return q; };
  const L=TYPES.map(t=>({t,pres:inst(etire(SR[t.s].g.pres,t),SR[t.s].m,t.s==='taxi'?18:8,true),loin:inst(etire(SR[t.s].g.loin,t),SR[t.s].m,t.s==='taxi'?(PETIT?14:30):10,true),fond:inst(etire(SR[t.s].g.fond,t),SR[t.s].m,t.s==='taxi'?(PETIT?40:130):24,false)}));
  // roues : detaillees de pres, simples de loin
  const rg=MOD.taxiRoue(),rm=M_(sc,rg),mr=rm.material; sc.remove(rm); const ro=inst(rg,mr,PETIT?64:140,true,0),rl=(()=>{ const a=new THREE.CylinderGeometry(.325,.325,.20,12,1);a.rotateZ(Math.PI/2);const n=a.attributes.position.count,K=new Float32Array(n*3),Q=new Float32Array(n*3);for(let i=0;i<n;i++){const c=a.attributes.normal.getX(i);K.set(Math.abs(c)>.9?[.10,.105,.11]:[.008,.008,.009],i*3);Q.set([.7,.1,0],i*3);}a.setAttribute('aC',new THREE.BufferAttribute(K,3));a.setAttribute('aM',new THREE.BufferAttribute(Q,3));a.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(n*2),2));return inst(a,mr,PETIT?160:420,false,0); })();
  // ombre de contact et nappe des phares
  const tache=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const v=f((i+.5)/w*2-1,(j+.5)/h*2-1);d.data.set([255,255,255,255*Math.max(0,Math.min(1,v))],(j*w+i)*4);}x.putImageData(d,0,0);return new THREE.CanvasTexture(c);};
  const pl=new THREE.PlaneGeometry(2,2);pl.rotateX(-Math.PI/2); const so=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);};
  const om=new THREE.InstancedMesh(pl,new THREE.MeshBasicMaterial({color:0x000000,map:null,alphaMap:null,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),PETIT?60:160); om.material.map=tache(64,64,(x,y)=>.66*(1-so(.62,1,Math.abs(x)))*(1-so(.80,1,Math.abs(y)))); om.frustumCulled=false;om.renderOrder=2;sc.add(om);
  const fa=new THREE.InstancedMesh(pl,new THREE.MeshBasicMaterial({color:0xffe2b0,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),PETIT?10:28); fa.material.map=tache(64,128,(x,y)=>{const v=(1-y)/2,l=.22+.62*v,u=Math.abs(x);return .8*(Math.exp(-(((u-.28)/(l*.55))**2))*.9)*so(0,.10,v)*(1-so(.25,1,v))*(1-so(.85,1,u));}); fa.frustumCulled=false;fa.renderOrder=3;sc.add(fa);
  M={L,bo:inst(bo,mb,(W.taxis?.length||0)+6,true,0),mb,ro,rl,om,fa}; }
const A=new THREE.Matrix4(),B=new THREE.Matrix4(),E=new THREE.Euler(0,0,0,'YXZ'),Q_=new THREE.Quaternion(),V=new THREE.Vector3(),U=new THREE.Vector3();
// une voiture a dessiner : x,y,z,a (cap), tg (tangage), k (type), c (teinte), r (roues), br (braquage), fr (frein), feux
function met(o,k,c,x,y,z,a,feux,pl){ const d=Math.hypot(x-pl.x,z-pl.z,((pl.y||0)-y)*.8); if(d>PO)return; const T=M.L[k],t=T.t,q=d<DP&&T.pres.count<T.pres.cap?T.pres:d<DL&&T.loin.count<T.loin.cap?T.loin:T.fond; if(q.count>=q.cap)return; A.compose(V.set(x,y,z),Q_.setFromEuler(E.set(o.tg||0,a,0)),U.set(1,1,1)); q.setMatrixAt(q.count,A); q.geometry.attributes.aT.setXYZW(q.count++,c[0],c[1],c[2],feux?(o.fr||0):-1);
  if(k===0&&o.taxi)M.bo.count<M.bo.cap&&M.bo.setMatrixAt(M.bo.count++,A);
  if(!o.sansRoues&&d<160){ const R=d<DP*1.5?M.ro:M.rl,s=t.r/.325; for(const w of t.ro)for(const e of[-1,1]){ if(R.count>=R.cap)break; B.compose(V.set(e*t.e,t.r,w),Q_.setFromEuler(E.set((o.r||0)*.325/t.r,w>0?o.br||0:0,0)),U.set(1,s,s)).premultiply(A);R.setMatrixAt(R.count++,B); } }
  if(d<(PETIT?50:95)&&!o.sansOmbre&&M.om.count<M.om.instanceMatrix.count){ B.compose(V.set(0,.030,0),Q_.identity(),U.set(1.16*(t.x||1)*(t.r>.34&&t.s!=='taxi'?1.14:1),1,t.lo+.28)).premultiply(A);M.om.setMatrixAt(M.om.count++,B); }
  if(feux&&nuit>.25&&d<80&&M.fa.count<M.fa.instanceMatrix.count){ B.compose(V.set(0,.034,t.lo+5.6),Q_.identity(),U.set(3.1,1,5.6)).premultiply(A);M.fa.setMatrixAt(M.fa.count++,B); } }
let nuit=0;
export function voitures(pl){ if(!M)return; pl=window.__g?.cam?.position||pl; const g=W.lampGlass?.emissiveIntensity||0; nuit=Math.min(1,g*2.5); const tous=[M.bo,M.ro,M.rl,M.om,M.fa]; for(const q of M.L)tous.push(q.pres,q.loin,q.fond); for(const q of tous)q.count=0;
  for(const t of W.taxis||[])if(!t.off){t.taxi=t.sansRoues=t.sansOmbre=1;met(t,0,TX,t.x,t.y||0,t.z,t.yaw,0,pl);}
  for(const t of W.taxisRoul||[])if(t.x!==undefined){t.taxi=t.sansRoues=1;met(t,0,TX,t.x,t.y||0,t.z,t.a,1,pl);}
  for(const c of W.trafic||[])met(c,c.k,c.c,c.x,c.y||0,c.z,c.a,1,pl);
  for(const c of W.garees||[])met(c,c.k,c.c,c.x,0,c.z,c.a,0,pl);
  for(const q of tous){ q.visible=q.count>0; q.instanceMatrix.needsUpdate=true; if(q.geometry.attributes.aT)q.geometry.attributes.aT.needsUpdate=true; } M.fa.material.opacity=nuit*.55; M.mb.emissiveIntensity=g>.05?.34:0; }
