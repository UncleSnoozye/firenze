// Les gens qui vivent derriere les portes. Un foyer par logement, toujours le meme (il decoule de la porte), plus ou moins present selon l'heure.
// Chacun va d'un poste a l'autre : chaise, canape, plan de travail, fenetre... et salue quand on entre.
import { W } from './world.js';
import { rng } from './materials.js';
import { crowd, CL, newAgent, setClip, advance, souple, semer } from './people.js';
import { troupe, dissoudre, rejoue } from './partage.js';
const S=Math.sin,C=Math.cos,PI=Math.PI,TAU=PI*2,R=Math.random,pick=a=>a[(R()*a.length)|0],ang=d=>((d+PI*3)%TAU+TAU)%TAU-PI;
const HOMMES='h01 h05 h08 h11 h16 h03 h13'.split(' '),FEMMES='g01 g02 g03 g08 g12 g17 g15 g05'.split(' '),ENFANTS=['e1','e3','e4'];
const GESTES={table:[CL.sit,CL.sit,CL.drink],assis:[CL.sit],cuisine:[CL.serve,CL.idle,CL.serve],fenetre:[CL.admire,CL.phone,CL.idle,CL.hips],regarde:[CL.admire,CL.hips,CL.point],cause:[CL.talk,CL.idle,CL.hips],courrier:[CL.serve,CL.idle],attend:[CL.phone,CL.idle]},SEANT=new Set(['table','assis']),geste=(a,p)=>{const c=pick(GESTES[p.k]);return c===CL.drink&&a.boit==='tasse'?CL.tasse:c;};
const taille={appartement:[1,2,2,3,3,4],maison:[1,2,2,3,4,5],studio:[1,1,1,2],immeuble:[0,1,1,2,3]};
// part du foyer presente : la journee on travaille, le soir on rentre, la nuit presque tout le monde dort
const presence=h=>h<6.5?.10:h<9?.85:h<12?.50:h<14.5?.70:h<18?.45:h<23?.92:.35;
function foyer(I,h){ const r=rng(I.graine%999983+11),n=taille[I.genre],N=n[(r()*n.length)|0],q=rng((I.graine+(h/3|0)*7919)%999983+5),L=[]; for(let i=0;i<3;i++){r();q();} const f=r()<.5,hall=I.genre==='immeuble';
  for(let i=0;i<N;i++){ const e=!hall&&i>=2||!hall&&i===1&&r()<.18,M=e?ENFANTS:(i%2?!f:f)?FEMMES:HOMMES,nom=M[(r()*M.length)|0]; semer(r);const a=newAgent(0,0,{st:'hab',p:Math.max(0,crowd.PP.findIndex(p=>p.n===nom))});semer(); a.bag=a.glace=null;a.cv=a.lu=0;a.boit=r()<.6?'tasse':'verre';a.vm=(e?.85:.75)+r()*.3; if(q()<(hall?.3+.6*presence(h):presence(h)))L.push(a); } return L; }
// ---- se deplacer dans le logement : parcours en largeur sur une grille de 20 cm, puis lignes droites
const G_=.2;
function libre(I,x,z){ let b=null,m=1.6;for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){const d=Math.hypot(i,j)*.16;if(d<m&&I.sdf(x+i*.16,z+j*.16)>.30){m=d;b=[x+i*.16,z+j*.16];}}return b; }
function chemin(I,a,b){ const w=Math.ceil((I.x1-I.x0)/G_)+1,h=Math.ceil((I.z1-I.z0)/G_)+1,K=(x,z)=>Math.round((z-I.z0)/G_)*w+Math.round((x-I.x0)/G_),de=new Int32Array(w*h).fill(-1),s=K(...b),t=K(...a),F=[s];de[s]=s; const ok=(x,z)=>I.sdf(I.x0+x*G_,I.z0+z*G_)>.25;
  for(let k=0;k<F.length&&de[t]<0;k++){const i=F[k],x=i%w,z=i/w|0;for(const[dx,dz]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+dx,Z=z+dz,j=Z*w+X;if(X<0||Z<0||X>=w||Z>=h||de[j]>=0||j!==t&&!ok(X,Z))continue;de[j]=i;F.push(j);}} if(de[t]<0)return null;
  const L=[a];for(let i=t;i!==s;i=de[i])L.push([I.x0+(i%w)*G_,I.z0+(i/w|0)*G_]);L.push(b); const vue=(p,q)=>{const d=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(d/.1);for(let i=1;i<n;i++)if(I.sdf(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n)<.25)return false;return true;},O=[];let i=0;while(i<L.length-1){let j=L.length-1;while(j>i+1&&!vue(L[i],L[j]))j--;O.push(L[j]);i=j;}return O; }
const assis=p=>SEANT.has(p.k);
function prendre(a,p){ if(a.po)a.po.q=null;a.po=p;p.q=a; }
function poserA(a,p){ prendre(a,p);a.x=p.x;a.z=p.z;a.yaw=p.yaw;a.et='la';a.v=0;a.st=assis(p)?'sit':'hab';a.y=assis(p)?p.h-.505*a.sc:0;a.clip=a.c2=geste(a,p);a.bl=0;a.t=5+R()*22; }
function poste(I,a){ const L=I.postes.filter(p=>!p.q&&p!==a.po&&!(a.enf&&p.k==='cuisine'));return L.length?pick(L):null; }
const BONJOUR=h=>h<14?['Buongiorno!','Oh, buongiorno! Entri pure.','Salve! Prego, si accomodi.']:h<17.5?['Salve!','Buon pomeriggio! Si accomodi.','Prego, entri pure.']:h<23?['Buonasera!','Buonasera! Prego, si accomodi.','Oh, salve!']:['A quest’ora?','Shh… dormono tutti.'],SUITE=['Un caffè?','Faccia come a casa sua.','Le piace Firenze?','Scusi il disordine.','Bella giornata, vero?'],ENTREE=['Salve.','Buongiorno.','Cerca qualcuno?','Il portone, lo chiuda bene, grazie.'];
let tr=null,ici=null,tp=0,dit=0;
const dire=(t,a)=>{window.__g?.dire?.(t,a);};
function installe(I,h){ for(const p of I.postes)p.q=null; const L=foyer(I,h); return L.filter(a=>{const p=poste(I,a);if(!p)return false;poserA(a,p);return true;}); }
export function habitants(dt,pl,h,out){ let I=W.interieur(pl);if(I&&!I.postes)I=null; if(I!==ici){ if(tr){dissoudre(tr);tr=null;}W.habitants=null;ici=I;tp=0;dit=0; if(I)tr=troupe('l'+I.graine,(I.x0+I.x1)/2,(I.z0+I.z1)/2,{creer:()=>W.habitants=installe(I,h),etat:()=>tr?tr.gens.map(a=>[I.postes.indexOf(a.po),a.boit,a.st]):null,
    poser:(G,X)=>{for(const p of I.postes)p.q=null;W.habitants=G;range(I,G,X);},maj:X=>range(I,W.habitants||[],X),reprise:()=>{for(const a of W.habitants){a.vm=.8;a.t=2+R()*6;if(a.st==='sit'&&a.po){const p=a.po;a.et='la';a.x=p.x;a.z=p.z;}else{a.et='la';a.t=0;}}}}); } if(!I||!tr)return; tp+=dt;
  const ami=W.reseau?.deux&&crowd.ami&&W.interieur(crowd.ami)===I?crowd.ami:null,J=ami?[pl,ami]:[pl];
  for(const a of tr.gens){ if(tr.loin){rejoue(a,dt);out.push(a);continue;} a.t-=dt; let pr=pl,d=9;for(const j of J){const e=Math.hypot(j.x-a.x,j.z-a.z);if(e<d){d=e;pr=j;}} const vers=ang(Math.atan2(pr.x-a.x,pr.z-a.z)-a.yaw);
    if(a.et==='la'){ a.v=0;const p=a.po,acc=a.accueil>0; if(acc)a.accueil-=dt; const but=acc&&!assis(p)?a.yaw+vers:p.yaw,w=ang(but-a.yaw);a.yaw+=Math.max(-2.6*dt,Math.min(2.6*dt,w*dt*5)); a.rg=d<5&&Math.abs(vers)<1.9?Math.max(-1.1,Math.min(1.1,vers)):0;
      if(a.t<0&&!acc){ const q=R()<(a.enf?.75:.42)?poste(I,a):null; if(q&&partir(I,a,q)){} else {setClip(a,geste(a,p));a.t=7+R()*20;} } }
    else if(a.et==='leve'||a.et==='assoit'){ a.k=Math.min(1,a.k+dt/.75);const e=a.k*a.k*(3-2*a.k),u=a.de,v=a.a_;a.x=u[0]+(v[0]-u[0])*e;a.z=u[1]+(v[1]-u[1])*e;a.y=u[2]+(v[2]-u[2])*e;a.yaw+=ang(v[3]-a.yaw)*Math.min(1,dt*6);a.v=0; if(a.k>=1){if(a.et==='leve'){a.et='va';a.st='hab';a.y=0;}else{a.et='la';a.yaw=v[3];a.t=12+R()*35;}} }
    else if(a.et==='va'){ const p=a.L[0],dx=p[0]-a.x,dz=p[1]-a.z,D=Math.hypot(dx,dz),w=ang(Math.atan2(dx,dz)-a.yaw); a.yaw+=Math.max(-3.6*dt,Math.min(3.6*dt,w*dt*7));a.rg=0; let bloque=0;for(const b of[...J,...tr.gens])if(b!==a){const ex=b.x-a.x,ez=b.z-a.z,e=Math.hypot(ex,ez);if(e<.75&&(ex*dx+ez*dz)/(e*D+.001)>.45)bloque=1;} a.att_=bloque?(a.att_||0)+dt:0; const vv=bloque&&a.att_<3.5?0:Math.min(a.vm,D*2+.15)*Math.max(.1,C(Math.min(1.5,Math.abs(w))));a.v+=(vv-a.v)*Math.min(1,dt*6); const pas=Math.min(D,a.v*dt),s=Math.abs(w)<.9?1:0;a.x+=dx/(D||1)*pas*s;a.z+=dz/(D||1)*pas*s; const c=a.v>.15||!bloque?CL.stroll:CL.idle;if(a.clip!==c&&a.bl<.02)setClip(a,c);
      if(D<.07){ a.L.shift();if(!a.L.length){ const p=a.po;a.v=0; if(assis(p)){a.et='assoit';a.k=0;a.de=[a.x,a.z,0];a.a_=[p.x,p.z,p.h-.505*a.sc,p.yaw];a.st='sit';setClip(a,CL.sit);} else {a.et='la';a.t=7+R()*16;setClip(a,geste(a,p));} } } }
    advance(a,dt,2.4);souple(a,dt);out.push(a); }
  // on salue celui qui entre, puis on lui parle s'il reste tout pres
  if(!tr.loin&&tr.gens.length&&tp>1.1){ const L=tr.gens.filter(a=>!a.enf||tr.gens.length===1);let m=null,b=9,qui=pl;for(const j of J)for(const a of L){const e=Math.hypot(j.x-a.x,j.z-a.z);if(e<b){b=e;m=a;qui=j;}} const hall=I.genre==='immeuble',parle=t=>{dire(t,m);if(ami)W.reseau.dis({e:'cri',i:m.id,t});}; if(m&&!dit&&b<7){dit=1;tp=1.2;m.accueil=3.6;if(m.et==='la'&&m.st!=='sit')setClip(m,CL.hail);parle(pick(hall?ENTREE:BONJOUR(h)));} else if(m&&dit<4&&tp>22&&b<2.4){dit++;tp=1.2;if(m.et==='la'&&m.st!=='sit'){m.accueil=4;setClip(m,CL.talk);}parle(pick(hall?ENTREE:SUITE));} } }
function range(I,G,X){ X?.forEach((q,i)=>{const a=G[i];if(!a)return;if(a.po&&a.po.q===a)a.po.q=null;a.po=I.postes[q[0]]||null;if(a.po)a.po.q=a;a.boit=q[1];a.st=q[2];}); }
function partir(I,a,q){ const p=a.po,d=assis(p)?libre(I,p.x+S(p.yaw)*.25,p.z+C(p.yaw)*.25):[a.x,a.z],f=assis(q)?libre(I,q.x+S(q.yaw)*.25,q.z+C(q.yaw)*.25):[q.x,q.z]; if(!d||!f)return false; const L=chemin(I,d,f);if(!L)return false; prendre(a,q);a.L=L; if(assis(p)){a.et='leve';a.k=0;a.de=[a.x,a.z,a.y];a.a_=[d[0],d[1],0,Math.atan2(d[0]-a.x,d[1]-a.z)];setClip(a,CL.idle);}else{a.et='va';setClip(a,CL.stroll);} return true; }
// ---- postes : reperes poses par les plans (repere du logement), verifies une fois les meubles en place
export const postesDe=(o,sdf,s,ox)=>o.postes.map(([k,x,z,ry,h])=>({k,x:s*x+ox,z,yaw:s*ry,h})).filter(p=>{ if(SEANT.has(p.k))return true;if(sdf(p.x,p.z)>.27)return true;let b=null,m=.6;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const d=Math.hypot(i,j)*.12;if(d<m&&sdf(p.x+i*.12,p.z+j*.12)>.28){m=d;b=[p.x+i*.12,p.z+j*.12];}}if(!b)return false;[p.x,p.z]=b;return true; });
