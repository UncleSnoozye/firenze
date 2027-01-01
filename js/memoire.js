// Memoire : les copies des geometries cote processeur sont rendues des que la carte graphique les a recues,
// et, sur telephone, les grands interieurs ne se construisent qu'a l'approche de leur porte.
import * as THREE from 'three';
import { W } from './world.js';
import { INTERIEURS } from './interieurs.js';
// Soude les sommets identiques d'un maillage sans index (meubles, etals, sculptures) : 2 a 5 fois moins de sommets a stocker et a calculer, image inchangee.
const faits=new Map();
function soude(g){ const A=[],F=[];for(const k in g.attributes){const a=g.attributes[k];if(a.isInstancedBufferAttribute)continue;if(a.isInterleavedBufferAttribute||a.usage!==35044||!a.array.length)return 0;A.push([k,a]);} const p=g.attributes.position;if(g.index||!p||p.count<900||g.morphAttributes?.position||g.groups.length)return 0;
  const n=p.count;if(A.some(([,a])=>a.count!==n))return 0;let r=faits.get(p);
  if(!r){ // mots de 32 bits de chaque sommet
    const V=[];for(const [,a] of A){const o=a.itemSize*a.array.BYTES_PER_ELEMENT;if(o%4||a.array.byteOffset%4){const c=new Uint32Array(n);if(o>4)return 0;for(let i=0;i<n;i++){let v=0;for(let j=0;j<a.itemSize;j++)v=Math.imul(v,65599)+(a.array[i*a.itemSize+j]|0)|0;c[i]=v;}V.push([c,1]);}else V.push([new Uint32Array(a.array.buffer,a.array.byteOffset,n*o/4),o/4]);}
    let T=1;while(T<n*1.6)T*=2;const tab=new Int32Array(T).fill(-1),num=new Uint32Array(n),garde=new Uint32Array(n);let m=0;
    for(let i=0;i<n;i++){ let h=2166136261;for(const [u,c] of V)for(let j=i*c,e=j+c;j<e;j++){h=Math.imul(h^u[j],16777619);h^=h>>>13;} let q=(h^h>>>16)&T-1; for(;;){const t=tab[q];if(t<0){tab[q]=m;garde[m]=i;num[i]=m++;break;} const k=garde[t];let ok=true;for(const [u,c] of V){for(let j=0;j<c;j++)if(u[k*c+j]!==u[i*c+j]){ok=false;break;}if(!ok)break;} if(ok){num[i]=t;break;}q=q+1&T-1;} }
    if(m>n*.86){faits.set(p,r={});}else{ const N={};for(const [k,a] of A){const s=a.itemSize,o=new a.array.constructor(m*s);for(let i=0;i<m;i++)for(let j=0,d=garde[i]*s;j<s;j++)o[i*s+j]=a.array[d+j];const b=N[k]=new THREE.BufferAttribute(o,s,a.normalized);b.gpuType=a.gpuType;if(a.isFloat16BufferAttribute)b.isFloat16BufferAttribute=true;} faits.set(p,r={N,ix:new THREE.BufferAttribute(m<65536?new Uint16Array(num):num,1),gain:1}); } }
  if(!r.N)return 0;for(const k in r.N)if(!g.attributes[k]||g.attributes[k].isInstancedBufferAttribute)return 0; if(!g.boundingSphere)g.computeBoundingSphere();for(const k in r.N)g.setAttribute(k,r.N[k]);g.setIndex(r.ix);return n; }
const rendre=function(){this.array=new this.array.constructor(0);};
export function libere(scene,min=1e6){ let n=0;faits.clear();scene.traverse(o=>{ const g=o.geometry;if(!g||g.userData.libre)return;if(!g.userData.soude){g.userData.soude=1;soude(g);} const L=Object.values(g.attributes).filter(a=>!a.isInstancedBufferAttribute);if(g.index)L.push(g.index);
    if(g.drawRange.count!==Infinity&&!g.userData.plage||L.some(a=>a.isInterleavedBufferAttribute||a.usage!==35044))return;let b=0;for(const a of L)b+=a.array.byteLength;if(b<min)return;
    g.userData.libre=1;n+=b;g.boundingSphere||g.computeBoundingSphere();g.boundingBox||g.computeBoundingBox();for(const a of L)a.onUpload(rendre); });faits.clear();return n; }
// L : [nom, x, z, nx, nz, construire]. Une entree provisoire garde la porte sur la carte.
export function paresseux(scene,L,{dire,pret}){ const att=L.map(([nom,x,z,nx,nz,f])=>{const I={nom,x0:1e9,x1:1e9,z0:1e9,z1:1e9,attente:1,porte:{x,z,n:[nx,nz],yaw:Math.atan2(nx,nz)},seuil:[1e9,1e9],arrivee:[1e9,1e9,0],obstacles:[],objets:[],visibles:[]};INTERIEURS.push(I);return{I,f,t:0};});let occ=false,T=0;
  return (dt,p)=>{ if((T-=dt)>0||occ||p.x>900)return;T=.5; let c=null,b=34;for(const a of att){if(a.ok||a.t>2)continue;const d=Math.hypot(a.I.porte.x-p.x,a.I.porte.z-p.z);if(d<b){b=d;c=a;}}if(!c)return; occ=true;c.t++;if(b<12)dire(c.I.nom+' : les portes s’ouvrent…');
    // laisse le message s'afficher avant le travail
    setTimeout(async()=>{ try{await c.f(scene);c.ok=1;INTERIEURS.splice(INTERIEURS.indexOf(c.I),1);const I=INTERIEURS[INTERIEURS.length-1];for(const m of I.visibles)m.visible=false;pret&&pret(I);}catch(e){console.error(e);}occ=false; },60); }; }
