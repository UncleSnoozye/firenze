// Une seule foule pour les deux PC. Chaque personne est menee par un PC et rejouee par l'autre, avec un leger retard qui lisse le mouvement ;
// quand celui qui la mene s'en eloigne, elle passe a l'autre sans disparaitre. Les gens attaches a un lieu (terrasse, etal, boutique, logement,
// monument) forment une troupe, menee par le premier arrive. En solo, rien de tout cela ne sert : troupe() cree simplement les gens.
import { W } from './world.js';
import { crowd, newAgent, setClip, advance, souple, accroche } from './people.js';
import { GAIT } from './pose.js';
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,ang=d=>((d+Math.PI*3)%TAU+TAU)%TAU-Math.PI,r2=v=>Math.round(v*100)/100,r3=v=>Math.round(v*1000)/1000,tri=t=>t?t.map(r2):0;
const RETARD=190,PAS=.1,OCT=22,PRES=185,LOIN=205,LIEU=150;
export const troupes=new Map(); let P=null;
// carte d'identite d'une personne : tout ce qu'il faut pour la refaire a l'identique
export const carte=a=>({i:a.id,n:crowd.PP[a.p].n,T:tri(a.T),k:r3(a.skin),s:r3(a.sc),b:tri(a.bag),c:a.cv|0,l:a.lu|0,C:tri(a.CT),g:tri(a.glace),p:[r3(a.x),r3(a.y||0),r3(a.z),r3(a.yaw)],v:r2(a.v||0),q:a.clip,f:r3((a.ph%1+1)%1),S:a.st,t:r2(Math.min(99,a.t||0)),w:r2(a.sp||1.2),L:a.lead&&!a.lead.dead?a.lead.id:0,M:a.main&&!a.main.dead?a.main.id:0,d:r3(a.side||0),y:a.ty===undefined?null:r3(a.ty),D:a.chien||0});
export function recree(c){ const a=newAgent(c.p[0],c.p[2],{st:c.S,p:Math.max(0,crowd.PP.findIndex(p=>p.n===c.n))}); Object.assign(a,{id:c.i,y:c.p[1],yaw:c.p[3],T:c.T||[1,1,1],skin:c.k,sc:c.s,bag:c.b||null,cv:c.c,lu:c.l,CT:c.C||a.CT,glace:c.g||null,v:c.v,clip:c.q,c2:c.q,ph:c.f,t:c.t,sp:c.w,li:c.L,mi:c.M,side:c.d,ty:c.y??undefined,S:[],loin:1}); if(c.D)W.mettreChien?.(a,c.D); return a; }
// o : creer() -> gens, poser(gens,etat) range les gens venus de l'autre PC, etat() -> detail transmissible, maj(etat), fixe : rien a rejouer
export function troupe(cle,x,z,o){ const g={cle,x,z,loin:0,dit:0,...o},d=P?.actif&&P.recues.get(cle); if(d)P.monte(g,d);else g.gens=o.creer(g)||[]; troupes.set(cle,g);return g; }
export function dissoudre(g){ if(!g)return;if(troupes.get(g.cle)===g)troupes.delete(g.cle);P?.quitteLieu(g); }
export const cleDe=(l,o)=>l+Math.round(o.x*10)+'_'+Math.round(o.z*10);
// une personne menee par l'autre PC : position interpolee entre deux envois
export function rejoue(a,dt){ const B=a.S||(a.S=[]),T=P?P.temps:0; while(B.length>1&&B[1].t<=T)B.shift(); const s=B[0],n=B[1]; let x=a.x,y=a.y,z=a.z,w=a.yaw,v=a.v||0;
  if(!s||s.t>T&&a.rac===1){ v*=Math.exp(-dt*.6);x+=S(w)*v*dt;z+=C(w)*v*dt; } // tout juste cedee : elle continue sur sa lancee
  else { const k=n&&T>s.t?Math.min(1,(T-s.t)/Math.max(1,n.t-s.t)):0,m=k>.5?n:s,f=n||s; x=s.x+(f.x-s.x)*k;y=s.y+(f.y-s.y)*k;z=s.z+(f.z-s.z)*k;w=s.w+ang(f.w-s.w)*k;v=s.v+(f.v-s.v)*k; if(!n&&T-s.t>700)v=0;
    if(a.rac){ a.ex=a.x-x;a.ey=a.y-y;a.ez=a.z-z;a.ew=ang(a.yaw-w);if(Math.hypot(a.ex,a.ez)>6)a.ex=a.ey=a.ez=a.ew=0;a.rac=0; } if(a.ex||a.ez||a.ew){const q=Math.exp(-dt*2.6);a.ex*=q;a.ey*=q;a.ez*=q;a.ew*=q;if(Math.abs(a.ex)+Math.abs(a.ez)+Math.abs(a.ew)<.002)a.ex=a.ey=a.ez=a.ew=0;x+=a.ex;y+=a.ey;z+=a.ez;w+=a.ew;}
    a.rg=m.g; if(a.clip!==m.c&&a.nx!==m.c){ setClip(a,m.c);if(a.clip===m.c&&!GAIT.has(m.c))a.ph=m.f; } else if(a.clip===m.c&&GAIT.has(m.c)&&a.bl<.02)a.ph+=(((m.f-a.ph)%1+1.5)%1-.5)*Math.min(1,dt*1.5); }
  a.x=x;a.y=y;a.z=z;a.yaw=w;a.v=v;advance(a,dt,2.8);const p=crowd.pl;if(p&&Math.abs(x-p.x)<45&&Math.abs(z-p.z)<45)souple(a,dt); }
export class Partage{
  constructor(net){ this.net=net;P=this;this.ids=new Map();this.recues=new Map();this.A=null;this.te=0;this.n=1;this.otes=[];this.vols=[];W.partage=this; }
  get actif(){ return this.net.deux; }
  get temps(){ return performance.now()-(this.net.off??0)-RETARD; }
  nouveau(a){ if(a.id&&this.ids.get(a.id)===a)return a.id; do{this.n=(this.n+1)%32767;a.id=this.n*2+this.cote;}while(!this.n||this.ids.has(a.id));this.ids.set(a.id,a);return a.id; }
  // ---- debut et fin de la liaison. L'invite prend la foule de l'hote
  debut(){ this.cote=this.net.maitre?0:1;this.ids.clear();this.recues.clear();this.otes=[];this.vols=[];this.A=null;this.te=0; for(const a of crowd.agents){a.id=0;a.dit=0;} for(const g of troupes.values()){g.dit=0;for(const a of g.gens){a.id=0;a.dit=0;}} if(this.net.maitre)this.net.dis({e:'betes',B:W.betes?.etat()});else{crowd.agents.length=0;crowd.init=false;crowd.gel=.5;} }
  fin(){ const L=crowd.agents.filter(a=>a.loin);for(const a of L)this.adopte(a,1);for(const a of L)this.liens(a); for(const g of troupes.values())if(g.loin)this.reprend(g); this.ids.clear();this.recues.clear();this.A=null;W.betes?.libre(); }
  adopte(a,tard){ a.loin=0;a.S=null;a.rac=0;a.ex=a.ey=a.ez=a.ew=0;a.fx=a.fz=undefined;a.w=0;a.att=a.fini=a.ev=0;a.stk=0;if(!tard)this.liens(a); }
  liens(a){ if(a.li){const l=this.ids.get(a.li);if(l&&!l.dead)a.lead=l;} if(a.mi){const m=this.ids.get(a.mi);if(m&&!m.dead)a.main=m;} a.li=a.mi=0; if(!a.lead)accroche(a); }
  // ---- l'autre joueur : ou il est, ce qu'il voit
  voit([x,z,yaw]){ this.A={x,z,s:S(yaw),c:C(yaw)}; }
  dist(x,z){ return this.A?Math.hypot(x-this.A.x,z-this.A.z):1e9; }
  devant(x,z,d){ const A=this.A;return d<4||((x-A.x)*A.s+(z-A.z)*A.c)/d>.3; }
  vu(L){ if(!this.actif||!this.A)return false; for(const a of L){const d=this.dist(a.x,a.z);if(d<28||d<95&&this.devant(a.x,a.z,d))return true;}return false; }
  // la foule veut se defaire de quelqu'un ; renvoie 1 s'il peut partir, 0 s'il reste
  lache(a,range){ if(a.loin)return 0;if(!this.actif)return 1;const d=this.dist(a.x,a.z),v=d<176&&this.devant(a.x,a.z,d); if(a.lead&&!a.lead.dead)return 0; // la famille suit celui qui la mene
    if(a.dead||range==='trop')return v||d<48?0:1; if(d<124||v){this.cede(a);return 0;} return 1; }
  famille(a){ return[a,...crowd.agents.filter(b=>b.lead===a&&!b.loin)]; }
  cede(a){ const F=this.famille(a);for(const b of F)this.nouveau(b);this.net.dis({e:'cede',L:F.map(carte)}); for(const b of F){b.li=b.lead?.id||0;b.mi=b.main?.id||0;b.lead=b.main=null;b.loin=1;b.dit=0;b.S=[];b.rac=1;} }
  ote(a){ if(a.dit&&!a.loin){this.otes.push(a.id);a.dit=0;} if(a.id&&this.ids.get(a.id)===a)this.ids.delete(a.id); }
  // teleportation : ceux que l'autre a sous les yeux lui restent
  vide(){ const A=crowd.agents; for(const a of A.slice())if(!a.loin&&!(a.lead&&!a.lead.dead)){const d=this.dist(a.x,a.z);if(d<124||d<176&&this.devant(a.x,a.z,d))this.cede(a);} for(const a of A)if(!a.loin){this.ote(a);a.dead=1;} const R=A.filter(a=>a.loin);A.length=0;A.push(...R);crowd.gel=.45; }
  // ---- les lieux
  monte(g,d){ g.loin=1;g.dit=0;g.gens=d.L.map(recree);for(const a of g.gens)if(a.id)this.ids.set(a.id,a);g.poser(g.gens,d.X,g); }
  reprend(g){ g.loin=0;g.dit=0;for(const a of g.gens){a.loin=0;a.S=null;a.ex=a.ez=a.ey=a.ew=0;} g.reprise?.(g); }
  quitteLieu(g){ if(!this.actif)return; for(const a of g.gens)if(a.id&&this.ids.get(a.id)===a)this.ids.delete(a.id); if(!g.loin&&g.dit){for(const a of g.gens)if(a.id)a.dit=0;this.net.dis({e:'grpfin',c:g.cle,L:g.gens.map(carte),X:g.etat?.(g)});} }
  envoieLieu(g){ for(const a of g.gens)this.nouveau(a);g.dit=1;const X=g.etat?.(g);g.xs=JSON.stringify(X);this.net.dis({e:'grp',c:g.cle,L:g.gens.map(carte),X}); }
  joue(a,dt){ rejoue(a,dt); }
  // ---- a chaque image
  maj(dt){ if(this.vols.length){this.net.dis({e:'vol',V:this.vols});this.vols=[];} this.te+=dt;if(this.te<PAS)return;this.te=Math.min(.03,this.te-PAS);if(!this.A)return; const net=this.net,t=performance.now(),N=[],E=[];
    for(const a of crowd.agents){ if(a.loin||a.dead)continue;const d=this.dist(a.x,a.z); if(!a.dit&&d<PRES){this.nouveau(a);N.push(a);}else if(a.dit&&d>LOIN){this.ote(a);continue;} if(a.dit||d<PRES)E.push(a); }
    for(let i=0;i<N.length||i===0&&this.otes.length;i+=60){ const q=N.slice(i,i+60);net.dis({e:'gens',L:q.map(carte),O:i?[]:this.otes});if(!i)this.otes=[];for(const a of q){a.dit=1;a.en=null;} }
    for(const g of troupes.values()){ if(g.loin)continue;const pres=this.dist(g.x,g.z)<LIEU; if(pres&&!g.dit)this.envoieLieu(g);else if(!pres&&g.dit){g.dit=0;net.dis({e:'grpoubli',c:g.cle});}else if(pres&&g.etat){const X=g.etat(g),s=JSON.stringify(X);if(s!==g.xs){g.xs=s;net.dis({e:'grpx',c:g.cle,X});}} if(pres&&!g.fixe)for(const a of g.gens)E.push(a); }
    const b=new DataView(new ArrayBuffer(8+E.length*OCT));let n=0,o=8; for(const a of E){ const e=a.en,x=a.x,z=a.z,y=a.y||0,w=ang(a.yaw),g=a.rg||0,c=a.clip,v=a.v||0; if(e&&t-e.t<1000&&e.c===c&&Math.abs(e.x-x)+Math.abs(e.z-z)+Math.abs(e.y-y)<.015&&Math.abs(ang(e.w-w))<.02&&Math.abs(e.g-g)<.1&&!(v>.05)!==!!(e.v>.05))continue; a.en={t,x,z,y,w,g,c,v};
      b.setUint16(o,a.id);b.setUint8(o+2,c);b.setInt8(o+3,Math.max(-127,Math.min(127,g*60)));b.setFloat32(o+4,x);b.setFloat32(o+8,z);b.setInt16(o+12,Math.max(-32e3,Math.min(32e3,y*500)));b.setInt16(o+14,w*10000);b.setUint16(o+16,Math.min(65000,v*1000));b.setUint16(o+18,((a.ph%1+1)%1)*65535);o+=OCT;n++; }
    if(n){b.setUint8(0,1);b.setUint16(2,n);b.setUint32(4,Math.round(t)>>>0);net.octets(b.buffer.slice(0,o));} const q=W.betes?.flux(this);if(q)net.octets(q); }
  binaire(buf){ const b=new DataView(buf);if(b.getUint8(0)===2){W.betes?.lis(b);return;} if(b.getUint8(0)!==1)return; const n=Math.min(b.getUint16(2),(buf.byteLength-8)/OCT|0),t=b.getUint32(4);for(let i=0,o=8;i<n;i++,o+=OCT){ const a=this.ids.get(b.getUint16(o));if(!a||!a.loin)continue;const B=a.S||(a.S=[]);B.push({t,c:b.getUint8(o+2),g:b.getInt8(o+3)/60,x:b.getFloat32(o+4),z:b.getFloat32(o+8),y:b.getInt16(o+12)/500,w:b.getInt16(o+14)/10000,v:b.getUint16(o+16)/1000,f:b.getUint16(o+18)/65535});if(B.length>12)B.shift(); } }
  recoit(m){ switch(m.e){
    case'gens':{ if(m.O?.length){const O=new Set(m.O),A=crowd.agents;for(let i=A.length-1;i>=0;i--)if(A[i].loin&&O.has(A[i].id)){A[i].dead=1;this.ids.delete(A[i].id);A[i]=A[A.length-1];A.pop();}} for(const c of m.L){const v=this.ids.get(c.i);if(v&&!v.dead)continue;const a=recree(c);this.ids.set(c.i,a);crowd.agents.push(a);} return 1; }
    case'cede':{ const L=m.L.map(c=>{let a=this.ids.get(c.i);if(!a||a.dead){a=recree(c);this.ids.set(c.i,a);crowd.agents.push(a);}a.li=c.L;a.mi=c.M;a.side=c.d;a.st=c.S;a.t=c.t;a.sp=c.w;a.ty=c.y??undefined;a.dit=1;a.en=null;return a;});for(const a of L)this.adopte(a,1);for(const a of L)this.liens(a);return 1; }
    case'grp':{ const g=troupes.get(m.c);if(g&&!g.loin&&this.net.maitre)return 1;this.recues.set(m.c,m);if(g){for(const a of g.gens){a.dead=1;if(a.id&&this.ids.get(a.id)===a)this.ids.delete(a.id);}this.monte(g,m);}return 1; }
    case'grpx':{ const d=this.recues.get(m.c),g=troupes.get(m.c);if(d)d.X=m.X;if(g?.loin)(g.maj||(()=>{}))(m.X,g);return 1; }
    case'grpfin':{ const g=troupes.get(m.c);this.recues.delete(m.c);if(g?.loin){for(const a of g.gens)this.ids.delete(a.id);this.reprend(g);}return 1; }
    case'grpoubli':{ const g=troupes.get(m.c);this.recues.delete(m.c);if(g?.loin)this.reprend(g);return 1; }
    case'chien':{ const a=this.ids.get(m.i);if(a?.loin)W.mettreChien?.(a,m.D);return 1; }
    case'cri':{ const a=this.ids.get(m.i);if(a)window.__g?.dire?.(m.t,a);return 1; }
    case'vol':W.betes?.envols(m.V);return 1; case'betes':W.betes?.pose(m.B);return 1; } return 0; }
}
