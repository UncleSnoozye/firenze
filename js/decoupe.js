// Gros maillages de la ville : decoupes en cases pour ne dessiner que ce qui est a l'ecran, avec une version simplifiee (silhouette seule) pour les ombres lointaines.
// Les sommets restent communs a toutes les cases ; seul l'index change : [complet | simplifie].
import * as THREE from 'three';
import { MeshoptSimplifier as MS } from 'three/addons/libs/meshopt_simplifier.module.js';
import { PETIT } from './appareil.js';
const CASE=46,MAXI=16000,ERR=PETIT?.13:.09,V=new THREE.Vector3();
export const pretADecouper=()=>MS.ready;
export function decoupe(m){ const g=m.geometry,P=g.attributes.position.array,I=g.index.array,nt=I.length/3; const B=new Map(),cle=new Int32Array(nt);
  const un=nt<MAXI,D=new Map(); if(un)B.set(0,nt);else{ for(let t=0;t<nt;t++){ const a=I[t*3]*3,b=I[t*3+1]*3,c=I[t*3+2]*3,k=Math.floor((P[a]+P[b]+P[c])/3/CASE)*4096+Math.floor((P[a+2]+P[b+2]+P[c+2])/3/CASE);cle[t]=k;B.set(k,(B.get(k)||0)+1); } for(const [k,n] of B)D.set(k,{J:new Uint32Array(n*3),o:0}); for(let t=0;t<nt;t++){const d=D.get(cle[t]),J=d.J;J[d.o++]=I[t*3];J[d.o++]=I[t*3+1];J[d.o++]=I[t*3+2];} }
  const L=[]; for(const [k,n] of B){ let J; if(un)J=I instanceof Uint32Array?I:new Uint32Array(I);else{J=D.get(k).J;D.delete(k);}
    const bb=new THREE.Box3();for(let i=0;i<J.length;i++){const q=J[i]*3;V.set(P[q],P[q+1],P[q+2]);bb.expandByPoint(V);} // sommets ranges localement : la simplification ne travaille que sur ceux de la case
    let S=null; if(n>1500){ const num=new Map(),loc=new Uint32Array(J.length),inv=[];for(let i=0;i<J.length;i++){let q=num.get(J[i]);if(q===undefined){q=inv.length;num.set(J[i],q);inv.push(J[i]);}loc[i]=q;} const p=new Float32Array(inv.length*3);for(let i=0;i<inv.length;i++){const q=inv[i]*3;p[i*3]=P[q];p[i*3+1]=P[q+1];p[i*3+2]=P[q+2];} const r=MS.simplifySloppy(loc,p,3,null,0,ERR/MS.getScale(p,3))[0]; if(r.length>30&&r.length<J.length*.72){S=new Uint32Array(r.length);for(let i=0;i<r.length;i++)S[i]=inv[r[i]];} }
    const h=new THREE.BufferGeometry();for(const a in g.attributes)h.setAttribute(a,g.attributes[a]); let T=J;if(S){T=new Uint32Array(J.length+S.length);T.set(J);T.set(S,J.length);} h.setIndex(new THREE.BufferAttribute(T,1)); h.boundingBox=bb;h.boundingSphere=bb.getBoundingSphere(new THREE.Sphere());
    const c=new THREE.Mesh(h,m.material);c.name=m.name+(un?'':'_'+k);c.castShadow=c.receiveShadow=true;c.matrixAutoUpdate=false;c.layers.mask=m.layers.mask;
    if(S){ const a=J.length,b=S.length,plein=()=>{h.drawRange.start=0;h.drawRange.count=a;},simple=()=>{h.drawRange.start=a;h.drawRange.count=b;}; h.userData.plage=1; // hors dessin, l'index entier reste declare
      c.onBeforeShadow=(r,o,cam,sc)=>{ sc.right-sc.left>(PETIT?40:110)?simple():plein(); }; c.onAfterShadow=plein; plein(); }
    L.push(c); } return L; }
