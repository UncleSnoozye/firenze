// Vie des rues : clients attables qui mangent et boivent, serveurs et plateaux, vendeurs qui interpellent les passants.
import * as THREE from 'three';
import { W } from './world.js';
import { crowd, CL, newAgent, setClip, advance, souple, boneMatrix, vendeur } from './people.js';
import { PRISE } from './pose.js';
import { G as MOD, Lot, Mod } from './modeles.js';
import { leger } from './mobilier.js';
import { troupe, dissoudre, cleDe, rejoue } from './partage.js';
const R=Math.random,pick=a=>a[(R()*a.length)|0],TAU=Math.PI*2,ang=d=>((d+Math.PI*3)%TAU)-Math.PI;
const O=new THREE.Object3D(),M=new THREE.Matrix4(),N=new THREE.Matrix4(),Q=new THREE.Quaternion();
const NOM=n=>crowd.PP.findIndex(p=>p.n===n);
let L={},X=[],T=[],scan=0,scene,dire=()=>{},rythme=0;
export function buildVie(sc,opt={}){ scene=sc; dire=opt.dire||dire; const l=(n,g,cap,o=true)=>L[n]=new Lot(sc,g,cap,o);
  l('couvert',leger(MOD.couvert(),.006),90,false);l('pizza',MOD.pizza(),40,false);{ const m=new Mod(),A='#c4c6c8',o={me:.9,ro:.25}; m.tube([[0,0,-.09],[0,.004,0],[0,0,.075]],.0028,A,{...o,s:3}).box(.020,.003,.030,0,-.001,.088,A,o);for(const q of[-.0075,-.0025,.0025,.0075])m.box(.0026,.002,.034,q,0,.118,A,o); l('fourchette',m.geo(),40,false); } l('verre',MOD.verre(),90,false);l('spritz',MOD.spritz(),60,false);l('tasse',leger(MOD.tasse(),.005),50,false);l('tasseN',leger(MOD.tasse(1),.005),40,false);l('soucoupe',MOD.soucoupe(),40,false);l('plateau',MOD.plateau(),14);
  { const m=new Mod(); m.loft([[0,-.02,.0,.165,.115],[0,-.18,.0,.185,.135],[0,-.42,.012,.20,.15],[0,-.52,.016,.205,.155]],'#1b1b1d',{ro:.9,n:20}); l('tablier',m.geo(),14); }
  { const m=new Mod(); m.lat([[.026,0],[.036,.03],[.030,.10],[.030,.105],[.005,.105]],0,0,0,'#f4f1ea',{ro:.5,n:14}); l('gobelet',m.geo(),30,false); }
}
// ---- objets tenus : position dans le repere de la main
export const main=(a,S,dx,dy,dz,rx=0,ry=0,rz=0)=>{ const h=crowd.PP[a.p].rig,k=h.B['hand'+S],j=boneMatrix(a,k,N); return N.multiply(M.makeTranslation(j.x,j.y,j.z)).multiply(M.makeRotationFromQuaternion(Q.copy(h.A[k]).invert())).multiply(M.makeTranslation(dx,dy,dz)).multiply(M.makeRotationFromEuler(E.set(rx,ry,rz))); };
const E=new THREE.Euler(),V=new THREE.Vector3();
const MENU={cr:['spritz','tasse','verre'],r:['couvert','pizza','couvert']};
const assis=(c,t)=>{ const a=newAgent(c.x+Math.sin(c.yaw)*.03,c.z+Math.cos(c.yaw)*.03,{st:'sit'}); a.y=W.height(c.x,c.z);a.yaw=c.yaw;a.bag=null;a.clip=CL.sit;a.v=0;a.table=t;a.tc=2+R()*9;a.ch=c; return a; };
// a deux, une terrasse deja garnie chez l'autre joueur est reprise telle quelle : memes clients, memes plats
function ouvrir(t,h){ t.g=troupe(cleDe('t',t),t.x,t.z,{creer:()=>{garnir(t,h);return t.gens;},
  etat:()=>({q:t.gens.map(a=>a.st==='serv'?[-1,a.cote||0]:[t.tables.indexOf(a.table),a.i,a.rep?1:0]),b:t.tables.map(b=>[b.plats,b.boit,b.att?1:0,b.vide?1:0]),s:t.serv.map(a=>[a.plat?1:0,a.pose?1:0,a.charge||null])}),
  poser:(G,X)=>{ t.gens=G;t.serv=[];for(const b of t.tables){b.qui=[];b.plats=[null,null];b.boit=[null,null];b.pris=0;b.dep=60+R()*90;} G.forEach((a,k)=>{ const[i,j,r]=X.q[k]||[0,0,0]; if(i<0){a.cote=j;a.et='porte';a.tq=3+R()*6;a.v=0;t.serv.push(a);return;} const b=t.tables[i];if(!b||!b.ch[j]){a.off=1;a.table={plats:[],boit:[]};a.i=0;a.tc=1e9;return;} a.table=b;a.i=j;a.rep=!!r;a.ch=b.ch[j];a.tc=2+R()*9;b.qui.push(a); }); etale(t,X); },
  maj:X=>etale(t,X),reprise:()=>{for(const a of t.serv){a.et='porte';a.tq=2;a.plat=a.pose=0;a.b=null;setClip(a,CL.walk);}for(const b of t.tables)b.pris=0;} }); }
function etale(t,X){ X.b.forEach((q,i)=>{const b=t.tables[i];if(b){b.plats=q[0];b.boit=q[1];b.att=q[2];b.vide=q[3];}});X.s.forEach((q,i)=>{const a=t.serv[i];if(a){a.plat=q[0];a.pose=q[1];a.charge=q[2];}}); }
function garnir(t,h){ // garnit une terrasse
  const midi=h>11.6&&h<14.8,soir=h>18.8&&h<23.2,cafe=h>7.5&&h<24,occ=!cafe?0:midi||soir?.80:.52; t.gens=[];t.serv=[]; for(const b of t.tables){ b.plats=[null,null];b.boit=[null,null];b.att=0;b.qui=[];
    if(R()<occ){ const n=R()<.80?2:1,rep=b.nappe&&(midi||soir)||R()<(midi||soir?.5:.1); for(let i=0;i<n;i++){ const c=b.ch[(i+(n===1&&R()<.5?1:0))%2],a=assis(c,b);a.i=b.ch.indexOf(c);b.qui.push(a);t.gens.push(a); if(R()<.86){ b.boit[a.i]=rep?'verre':pick(MENU.cr);if(rep&&R()<.8)b.plats[a.i]=pick(MENU.r); } else b.att=1; a.rep=rep; } } }
  if(t.gens.length){ const n=t.tables.length>=8?2:1; for(let i=0;i<n;i++){ const e=n>1?(i?-.62:.62):0,a=newAgent(t.x+t.nx*.7+t.ux*e,t.z+t.nz*.7+t.uz*e,{st:'serv',p:NOM(SERV[(R()*SERV.length)|0])}); a.T=[.62,.62,.62];a.bag=null;a.cv=a.lu=0;a.yaw=t.yaw;a.tq=1+R()*8+i*6;a.et='porte';a.v=0;a.sc*=1;a.y=W.height(a.x,a.z);a.cote=e;t.serv.push(a);t.gens.push(a); } } }
const SERV=['h06','h11','g02','h08'];
const vers=(a,x,z,v,dt)=>{ const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz); const w=ang(Math.atan2(dx,dz)-a.yaw); a.yaw+=Math.max(-3.4*dt,Math.min(3.4*dt,w*dt*7)); const want=d<.12?0:Math.min(v,d*2.2+.12)*Math.max(.15,Math.cos(w)); a.v+=(want-a.v)*(1-Math.exp(-dt*6)); const s=Math.min(d,a.v*dt); if(Math.abs(w)<1.2){a.x+=dx/(d||1)*s;a.z+=dz/(d||1)*s;} return d<.14; };
const tourne=(a,y,dt)=>{ const w=ang(y-a.yaw);a.yaw+=Math.max(-3*dt,Math.min(3*dt,w*dt*6));return Math.abs(w)<.12; };
// ---- serveur : prend un plateau a la porte, longe la terrasse, pose les plats, debarrasse, revient
function servir(t,a,dt){ a.tq-=dt; const b=a.b; const loc=(u,v)=>[t.x+t.ux*u+t.nx*v,t.z+t.uz*u+t.nz*v];
  if(a.et==='porte'){ a.v*=Math.exp(-dt*6); tourne(a,t.yaw,dt); if(a.tq<0){ const c=t.tables.filter(q=>q.qui.length&&!q.pris); const p=c.filter(q=>q.att).concat(c.filter(q=>q.vide)); a.b=p[0]||pick(c); if(!a.b){a.tq=6;return;} a.b.pris=1; a.charge=a.b.qui.map(q=>[a.b.rep||q.rep?pick(MENU.r):null,q.rep?'verre':pick(MENU.cr)]); const du=(a.b.x-t.x)*t.ux+(a.b.z-t.z)*t.uz,dv=(a.b.x-t.x)*t.nx+(a.b.z-t.z)*t.nz,sd=du>0?1:-1,large=t.tables.length>3||dv>1.5; a.ch=large?[loc(0,1.0),loc(du+(sd>0?-.88:.88),1.0),loc(du+(sd>0?-.88:.88),dv-.0)]:[loc(du*.4,1.45),loc(du-sd*.1,1.42)]; a.pas=0;a.et='aller';setClip(a,CL.tray);a.plat=1; } return; }
  if(a.et==='aller'){ const p=a.ch[a.pas]; if(vers(a,p[0],p[1],1.35,dt)&&++a.pas>=a.ch.length){a.et='poser';a.tq=.35;a.v=0;} if(a.clip!==CL.tray&&a.bl<.02)setClip(a,CL.tray); return; }
  if(a.et==='poser'){ a.v=0; if(tourne(a,Math.atan2(b.x-a.x,b.z-a.z),dt)&&a.tq<0){ if(a.clip!==CL.serve){setClip(a,CL.serve);a.ph=0;a.tq=3.4;a.fait=0;} else { if(!a.fait){a.fait=1;} a.et='rentrer';a.pas=a.ch.length-2;setClip(a,CL.walk);a.plat=0;b.pris=0;b.vide=0;b.att=0; } } if(a.clip===CL.serve&&a.tq<1.7&&!a.pose){a.pose=1;b.qui.forEach((q,i)=>{const c=a.charge[i];if(c){if(c[0])b.plats[q.i]=c[0];b.boit[q.i]=c[1];b.dep=60+R()*90;}});} if(a.et==='rentrer')a.pose=0; return; }
  if(a.et==='rentrer'){ const p=a.pas<0?loc(a.cote,.7):a.ch[a.pas]; if(vers(a,p[0],p[1],1.4,dt)&&--a.pas<-1){a.et='porte';a.tq=5+R()*13;setClip(a,CL.hips);} } }
function convive(a,dt){ const b=a.table; a.tc-=dt; if(a.tc<0){ const m=b.plats[a.i],v=b.boit[a.i],u=R(); a.tc=7+R()*12; setClip(a,m&&u<.62?CL.eat:v&&u<(m?.85:.55)?(v==='tasse'?CL.tasse:CL.drink):CL.sit); } if(b.dep!==undefined){b.dep-=dt*.5;if(b.dep<0&&R()<.01){b.plats[a.i]=null;b.vide=1;b.dep=40;}} }
// ---- vendeurs
const CRI={cuir:['Ciao! Leather bags, real leather!','Prego, prego! Vera pelle!','Belt, wallet, good price for you!','Signora, guardi che bella borsa!'],kiosque:['Magnets, postcards, prego!','Buongiorno! Cartoline, calendari!','Hello! Map of Florence, two euro!'],souvenirs:['Ciao amico! Souvenir di Firenze!','Hello my friend, just have a look!','Three magnets, five euro!'],fleurs:['Fiori freschi!','Una rosa, signora?'],boutique:['Prego, come in, have a look!','Buongiorno! Tutto a dieci euro!']};
const GEN={barroccino:'cuir',bancoCuir:'cuir',bancoEtoffe:'boutique',bancoSouvenir:'souvenirs',edicola:'kiosque',souvenirs:'souvenirs',fleurs:'fleurs',boutique:'boutique'},DEV={barroccino:[1.95,.95],bancoCuir:[1.42,.72],bancoEtoffe:[1.42,.72],bancoSouvenir:[-1.42,.72],edicola:[-1.35,1.75],souvenirs:[1.5,.95],fleurs:[1.75,.5],boutique:[.95,.75]};
function tenir(s){ let [u,v]=DEV[s.k]; if(s.cote)u=Math.abs(u)*s.cote; const c=Math.cos(s.yaw),n=Math.sin(s.yaw); let x=s.x+c*u+n*v,z=s.z-n*u+c*v; if(W.sdf(x,z)<.02){u=-u;x=s.x+c*u+n*v;z=s.z-n*u+c*v;} const a=newAgent(x,z,{st:'vend',p:vendeur()}); a.bag=null;a.cv=a.lu=0;a.yaw=a.y1=s.yaw+(R()-.5)*.5;a.y=W.height(x,z);a.clip=CL.idle;a.tc=R()*6;a.v=0;s.a=a;return a; }
function vendre(s,a,moi,dt,h){ a.tc-=dt; const m2=W.reseau?.deux&&crowd.ami,pl=m2&&Math.hypot(m2.x-a.x,m2.z-a.z)<Math.hypot(moi.x-a.x,moi.z-a.z)?m2:moi,d=Math.hypot(pl.x-a.x,pl.z-a.z); let but=a.y1; if(d<7){ but=Math.atan2(pl.x-a.x,pl.z-a.z); if(!a.vu){ a.vu=1;a.tc=Math.min(a.tc,.25);a.joueur=1; } } else if(d>11)a.vu=0; else if(a.cl&&!a.cl.dead)but=Math.atan2(a.cl.x-a.x,a.cl.z-a.z); if(Math.abs(ang(but-s.yaw))>1.9)but=a.y1; tourne(a,but,dt);
  if(a.tc<0){ a.tc=5+R()*8; const q=a.joueur?1:R(); if(a.joueur||q<.42){ a.cl=null;let m=36;for(const c of crowd.agents){const e=(c.x-a.x)**2+(c.z-a.z)**2;if(e<m&&c.st==='walk'){m=e;a.cl=c;}} setClip(a,R()<.7?CL.hail:CL.point);a.tc=6; if(d<13&&(a.joueur||R()<.5)){const t=pick(CRI[GEN[s.k]]);dire(t,a);if(m2&&s.g?.dit)W.reseau.dis({e:'cri',i:a.id,t});} a.joueur=0; } else setClip(a,q<.62?CL.talk:q<.82?CL.hips:CL.idle); } }
export function vie(dt,pl,h){ if(!L.verre)return; const px=pl.x,pz=pl.z; scan-=dt;
  if(scan<0){ scan=.6; for(const t of W.terrasses){ const d=Math.hypot(t.x-px,t.z-pz); if(!t.gens&&d<62)ouvrir(t,h); else if(t.gens&&d>84){dissoudre(t.g);t.g=t.gens=null;} } for(const s of W.stands){ const d=Math.hypot(s.x-px,s.z-pz),ouv=h>8.5&&h<(s.k==='barroccino'?20:22.5); if(!s.a&&d<70&&ouv)s.g=troupe(cleDe('s',s),s.x,s.z,{creer:()=>[tenir(s)],poser:G=>{const a=G[0];s.a=a;a.y1=s.yaw+(R()-.5)*.5;a.tc=2+R()*5;}}); else if(s.a&&(d>92||!ouv)){dissoudre(s.g);s.g=s.a=null;} }
    T=W.terrasses.filter(t=>t.gens&&t.gens.length);X=W.stands.filter(s=>s.a); }
  const G=[];for(const t of T){if(!t.gens)continue;const d=Math.hypot(t.x-px,t.z-pz);for(const a of t.gens){if(t.g.loin){rejoue(a,dt);G.push(a);continue;}advance(a,dt,2.6);if(a.st==='serv'){servir(t,a,dt);if(d<40)souple(a,dt);}else convive(a,dt);G.push(a);}} for(const s of X)if(s.a){if(s.g.loin){rejoue(s.a,dt);G.push(s.a);continue;}advance(s.a,dt,2.6);vendre(s,s.a,pl,dt,h);souple(s.a,dt);G.push(s.a);}
  for(const f of plus)f(dt,pl,h,G); crowd.extra=G; }
const plus=[]; export const ajouterVie=f=>plus.push(f);
// ---- vaisselle, apres la mise a jour des corps
export function vaisselle(cx,cz){ if(!L.verre)return; for(const k in L)L[k].debut(); const pose=(n,x,y,z,yaw,s=1)=>{O.position.set(x,y,z);O.rotation.set(0,yaw,0);O.scale.setScalar(s);O.updateMatrix();L[n].mettre(O.matrix);};
  for(const t of T){ if(!t.gens||(t.x-cx)**2+(t.z-cz)**2>38*38)continue; for(const b of t.tables){ const y=W.height(b.x,b.z)+.762; for(const a of b.qui||[]){ const s=Math.sin(a.yaw),c=Math.cos(a.yaw),m=b.plats[a.i],v=b.boit[a.i],bx=b.x-s*.33,bz=b.z-c*.33; if(m)pose(m,bx,y-.002,bz,a.yaw,.95); if(m&&a.clip===CL.eat&&a.bl<.4)L.fourchette.mettre(main(a,'R',.035,-.085,.05,1.15,.25,.0)); if(v){ if(boit(a)){ L[v==='tasse'?'tasseN':v].mettre(main(a,'R',...TENU[v]));if(v==='tasse')pose('soucoupe',b.x-s*.14-c*.17,y,b.z-c*.14+s*.17,a.yaw); } else pose(v,b.x-s*.14-c*.17,y,b.z-c*.14+s*.17,a.yaw); } } }
    for(const a of t.serv){ { const j=boneMatrix(a,crowd.PP[a.p].rig.B.pelvis,N);L.tablier.mettre(N.multiply(M.makeTranslation(j.x,j.y+.06,j.z+.012))); } if(a.plat&&(a.clip===CL.tray||a.clip===CL.serve)){ const m=main(a,'L',...PLAT);V.setFromMatrixPosition(m);const y=V.y+.028;pose('plateau',V.x,y,V.z,a.yaw);if(!a.pose)(a.charge||[]).forEach((q,i)=>{const e=(i-.5)*.17,c=Math.cos(a.yaw),n=Math.sin(a.yaw);if(q[1])pose(q[1],V.x+c*e,y+.012,V.z-n*e,a.yaw);if(q[0]==='pizza'&&!i)pose('pizza',V.x-n*.16,y+.03,V.z-c*.16,a.yaw);}); } } }
  for(const a of W.habitants||[]){ if(!a.po||a.po.k!=='table'||a.st!=='sit'||a.enf&&a.boit==='verre')continue; const v=a.boit; if(boit(a))L[v==='tasse'?'tasseN':v].mettre(main(a,'R',...TENU[v]));else if(a.v<.05){const p=a.po,s=Math.sin(p.yaw),c=Math.cos(p.yaw);pose(v,p.x+s*.40-c*.16,.758,p.z+c*.40+s*.16,p.yaw);} }
  for(const k in L)L[k].fin(); }
// l'axe du recipient suit l'axe des jointures (z de la main), la paume est du cote +x
export const boit=a=>{const c=a.bl<.5?a.clip:a.c2;return c===CL.drink||c===CL.tasse||c===CL.toast||c===CL.verreM;};
export const TENU={verre:[...PRISE.verre.d,Math.PI/2,0,0],spritz:[PRISE.verre.d[0]-.011,PRISE.verre.d[1],PRISE.verre.d[2]-.010,Math.PI/2,0,0],tasse:[...PRISE.tasse.d,Math.PI/2,Math.PI*.9,0]},PLAT=[.03,-.09,.0];
