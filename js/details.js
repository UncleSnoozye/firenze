// Petits objets modeles dans Blender (tools/details.py) : chaque objet est un assemblage de parties coloriees ici. L'occlusion est cuite dans les sommets.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { charge, GENRE } from './modeles.js';
const K={}; let PRET=null;
export const chargeDetails=()=>PRET||(PRET=charge('details/kit.bin').then(L=>{ for(const q of L){const [o,p]=q.k.split('.');(K[o]??={})[p]=q;} }).catch(e=>console.warn('details',e)));
const col=new THREE.Color();
// c : {partie:'#rrggbb'} ou {partie:['#rrggbb',{ro,me,k}]} ; les parties non citees sont omises
function forme(nom,c){ const L=[]; for(const p in c){ const q=K[nom]?.[p]; if(!q)continue; const [h,o={}]=Array.isArray(c[p])?c[p]:[c[p]],n=q.p.length/3,P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),M=new Float32Array(n*3); col.set(h); const k=typeof o.k==='string'?GENRE[o.k]:o.k||0;
    for(let i=0;i<n;i++){ const a=.38+.62*Math.max(0,q.n[i*4+3])/127; for(let j=0;j<3;j++){P[i*3+j]=q.p[i*3+j]/1e4;N[i*3+j]=q.n[i*4+j]/127;} C[i*3]=col.r*a;C[i*3+1]=col.g*a;C[i*3+2]=col.b*a; M[i*3]=o.ro??.4;M[i*3+1]=o.me||0;M[i*3+2]=k; }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));g.setAttribute('aC',new THREE.BufferAttribute(C,3));g.setAttribute('aM',new THREE.BufferAttribute(M,3));g.setAttribute('aU',new THREE.BufferAttribute(new Float32Array(n*2),2));g.setIndex(new THREE.BufferAttribute(q.f,1));L.push(g); }
  return L.length?mergeGeometries(L):null; }
const CACHE=new Map();
// geometrie indexee, pour un lot d'instances ; parties : [[nom,couleurs],...]
export const assemble=L=>mergeGeometries(L.map(([n,c])=>forme(n,c)).filter(Boolean));
// pose dans un Mod ; s : echelle ou [x,y,z]
export function det(m,nom,x,y,z,s=1,ry=0,c={},rx=0,rz=0){ const cle=nom+JSON.stringify(c); let g=CACHE.get(cle); if(!g){ g=forme(nom,c);if(!g)return m;g=g.toNonIndexed();CACHE.set(cle,g); } g=g.clone(); Array.isArray(s)?g.scale(...s):s!==1&&g.scale(s,s,s); if(rx)g.rotateX(rx);if(rz)g.rotateZ(rz);if(ry)g.rotateY(ry);g.translate(x,y,z); m.g.push(g);return m; }
export const OR=['#d9bd84',{me:.82,ro:.24}], INOX=['#c9cccd',{me:.85,ro:.25}];
// ------------------------------------------------------------------ canards de bain : douze deguisements
const NR=['#141414',{ro:.12}],BE=['#e8701c',{ro:.28}],T=['#ffffff',{ro:.16,k:3}];
const COIF=[[],['haut',{c:'#1a1a1e',r:'#b3202c'}],['couronne',{c:OR,p:['#c8202c',{ro:.1}]}],['lunettes',{c:['#101114',{ro:.06}]}],['noel',{c:['#c0202a',{ro:.9}],b:['#f5f2ea',{ro:.95}]}],['pirate',{c:['#1b1b1f',{ro:.7}],b:['#0e0e10',{ro:.5}]}],['toque',{c:['#f6f4ee',{ro:.9}]}],['lapin',{c:'#f3ece4',r:'#f09ab0'}],['punk',{c:'#e0308a'}],['viking',{c:['#a9adb0',{me:.8,ro:.35}],r:'#efe6cf'}],['dante',{c:['#b01f26',{ro:.8}],r:['#3f7030',{ro:.6}]}],['casque',{c:['#26282c',{ro:.3}]}],['ailes',{c:['#f4f4f0',{ro:.6}]}]];
export const canardGeo=(v,loin)=>assemble([[loin?'canardloin':'canard',{corps:T,bec:BE,oeil:NR}],...(COIF[v]?.length?[COIF[v]]:[])]);
export const DEGUIS=COIF.length;
export const canardFin=(m,x,y,z,s,ry,c='#f4c81e',v=0)=>{ det(m,'canardfin',x,y,z,s,ry,{corps:[c,{ro:.14}],bec:BE,oeil:NR,blanc:['#ffffff',{ro:.1}]}); if(COIF[v]?.length)det(m,COIF[v][0],x,y,z,s,ry,COIF[v][1]); return m; };
export const requin=(m,x,y,z,s,ry)=>det(m,'requin',x,y,z,s,ry,{corps:['#6fb6d2',{ro:.16}],ventre:['#eef2f2',{ro:.18}],gueule:['#8a1420',{ro:.3}],dents:['#fbfaf4',{ro:.15}],visage:['#f6c81e',{ro:.14}],bec:BE,oeil:NR,blanc:['#fbfbf8',{ro:.1}]});
