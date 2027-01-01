// Memoire : les copies des geometries cote processeur sont rendues des que la carte graphique les a recues,
// et, sur telephone, les grands interieurs ne se construisent qu'a l'approche de leur porte.
import { W } from './world.js';
import { INTERIEURS } from './interieurs.js';
const VIDE=new Float32Array(0);
export function libere(scene,min=1e6){ let n=0;scene.traverse(o=>{ const g=o.geometry;if(!g||g.userData.libre||g.isInstancedBufferGeometry)return;const L=Object.values(g.attributes);if(g.index)L.push(g.index);
    if(L.some(a=>a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.usage!==35044))return;let b=0;for(const a of L)b+=a.array.byteLength;if(b<min)return;
    g.userData.libre=1;n+=b;g.boundingSphere||g.computeBoundingSphere();g.boundingBox||g.computeBoundingBox();for(const a of L){const T=a.array.constructor;a.onUpload(function(){this.array=new T(0);});} });return n; }
// L : [nom, x, z, nx, nz, construire]. Une entree provisoire garde la porte sur la carte.
export function paresseux(scene,L,{dire,pret}){ const att=L.map(([nom,x,z,nx,nz,f])=>{const I={nom,x0:1e9,x1:1e9,z0:1e9,z1:1e9,attente:1,porte:{x,z,n:[nx,nz],yaw:Math.atan2(nx,nz)},seuil:[1e9,1e9],arrivee:[1e9,1e9,0],obstacles:[],objets:[],visibles:[]};INTERIEURS.push(I);return{I,f,t:0};});let occ=false,T=0;
  return (dt,p)=>{ if((T-=dt)>0||occ||p.x>900)return;T=.5; let c=null,b=34;for(const a of att){if(a.ok||a.t>2)continue;const d=Math.hypot(a.I.porte.x-p.x,a.I.porte.z-p.z);if(d<b){b=d;c=a;}}if(!c)return; occ=true;c.t++;if(b<12)dire(c.I.nom+' : les portes s’ouvrent…');
    // laisse le message s'afficher avant le travail
    setTimeout(async()=>{ try{await c.f(scene);c.ok=1;INTERIEURS.splice(INTERIEURS.indexOf(c.I),1);const I=INTERIEURS[INTERIEURS.length-1];for(const m of I.visibles)m.visible=false;pret&&pret(I);}catch(e){console.error(e);}occ=false; },60); }; }
