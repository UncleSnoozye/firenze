// Portes monumentales qui s'ouvrent : une niche d'ombre creusee dans la facade et deux battants articules.
import * as THREE from 'three';
import { W } from './world.js';
import { Geo } from './geo.js';
import { LAY } from './materials.js';
import { Fac } from './ornament.js';
export const PORTES={};
// f : repere de facade ; ga,y,w,h : axe, seuil, demi-largeur, hauteur ; o : plan des battants ; sol : hauteur du sol de la niche
export function vantaux(nom,f,ga,y,w,h,o,c,lay,rows=5,sol=y,vitre=null){ const N=[.022,.017,.013],D=2.3,q=(p,n)=>f.p(p,n); f.m(LAY.marble,N);
  q([[ga-w,sol,o],[ga-w,sol,o-D],[ga-w,y+h,o-D],[ga-w,y+h,o]],[1,0,0]);q([[ga+w,sol,o],[ga+w,sol,o-D],[ga+w,y+h,o-D],[ga+w,y+h,o]],[-1,0,0]);q([[ga-w,y+h,o],[ga+w,y+h,o],[ga+w,y+h,o-D],[ga-w,y+h,o-D]],[0,-1,0]);
  f.m(LAY.marble,[.0006,.0005,.0004]);q([[ga-w,sol,o-D],[ga+w,sol,o-D],[ga+w,y+h,o-D],[ga-w,y+h,o-D]],[0,0,1]); f.m(LAY.slabs,[.16,.14,.12]);q([[ga-w,sol,o],[ga+w,sol,o],[ga+w,sol,o-D],[ga-w,sol,o-D]],[0,1,0]);
  const G=[]; for(const s of[-1,1]){ const g=new Geo(3000),F=new Fac(g,(a,Y,O)=>[a,Y,O],[],0),L=w-.012,A=(u,v)=>s<0?[u,v]:[-v,-u],b=(u,v,y0,y1,o0,o1)=>{const [p,r]=A(u,v);F.box(p,r,y0,y1,o0,o1);}; F.m(lay,c);b(0,L,0,h-.02,-.11,0);
    for(const face of[0,1])for(let j=0;j<rows;j++){ const y0=.14+j*(h-.22)/rows,y1=.14+(j+1)*(h-.22)/rows-.06,O=face?[-.155,-.11]:[0,.05],P=face?[-.14,-.11]:[0,.03]; F.m(lay,c.map(v=>v*1.25));b(.09,L-.07,y0,y0+.07,...O);b(.09,L-.07,y1-.07,y1,...O);b(.09,.16,y0,y1,...O);b(L-.14,L-.07,y0,y1,...O); vitre?F.m(...vitre):F.m(lay===LAY.wood?LAY.wood:face?LAY.bronze:LAY.carved,c.map(v=>v*1.1));b(.23,L-.21,y0+.14,y1-.14,...P); }
    const m=g.mesh(W.mCity),e=f.F(ga+s*w,y,o); m.position.set(...e);m.userData.y0=f.yaw;m.userData.s=s;m.rotation.y=f.yaw;m.updateMatrix();m.updateMatrixWorld(true);m.castShadow=m.receiveShadow=true;G.push(m); } PORTES[nom]={m:G,k:0,but:0}; }
export function poserPortes(scene){ W.portes=PORTES;W.calePorte=cale; for(const n in PORTES)for(const m of PORTES[n].m)scene.add(m); }
// place les battants a l'ouverture k, tout de suite : changer P.k seul laisserait l'ancienne position a l'image
export const cale=(P,k=P.k)=>{ P.k=k;const t=k*k*(3-2*k)*1.42; for(const m of P.m){m.rotation.y=m.userData.y0-m.userData.s*t;m.updateMatrix();m.updateMatrixWorld(true);} };
export function majPortes(dt){ for(const n in PORTES){ const P=PORTES[n]; if(P.k===P.but)continue; const d=P.but-P.k;P.k+=Math.sign(d)*Math.min(Math.abs(d),dt*(P.but?1.05:.6)); cale(P); } }
