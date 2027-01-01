// Santa Maria Novella, l'exterieur complet : facade d'Alberti, mur des avelli et cimetiere, nef et bas-cotes, transept, choeur, chapelles, clocher.
// Repere local : a vers l'est, b vers le nord depuis le milieu de la facade (plan OpenStreetMap, axe incline de 1,9 degre).
import { src } from './appareil.js';
import * as THREE from 'three';
import { LAY, rng } from './materials.js';
import { Geo, norm, ngon, cw } from './geo.js';
import { Fac, M } from './ornament.js';
import { face } from './monuments.js';
import { atelier, rond, dec, tranche, couronne, bande, verre, revers } from './batisseur.js';
import { vantaux } from './portes.js';
import { chapiteau } from './nef.js';
import { Z, og, Incrust, contourVolute, VB, VH, COURBE } from './smn_atlas.js';
const ma=LAY.marble,W_=M.W,G_=M.G,CV=M.CV,PI=Math.PI,C=Math.cos,S_=Math.sin,OR=[-478.5,-388.5],EA=[.99945,.0332],EB=[.0332,-.99945];
const PIE=[.45,.35,.24],PIC=[.50,.40,.28],BRI=[.40,.17,.115],VIT=[.030,.038,.048],ENDUIT=[.58,.49,.37];
export const P=(a,b)=>[OR[0]+EA[0]*a+EB[0]*b,OR[1]+EA[1]*a+EB[1]*b];
// mur vu du dehors, de gauche (p) a droite (q)
function mur(g,st,p,q){ const A=P(...p),B=P(...q),L=Math.hypot(B[0]-A[0],B[1]-A[1]),rx=(B[0]-A[0])/L,rz=(B[1]-A[1])/L,nx=-rz,nz=rx,f=new Fac(g,face((A[0]+B[0])/2,(A[1]+B[1])/2,nx,nz),st,Math.atan2(nx,nz)); f.L=L;f.l=L/2; return f; }
// ecu et croix fleuronnee des sarcophages
const ecu=(f,a,y,w,h,o,t=.05)=>{ const p=[[0,0],[w*.55,h*.16],[w*.92,h*.45],[w,h],[-w,h],[-w*.92,h*.45],[-w*.55,h*.16]].map(q=>[a+q[0],y+q[1]]);f.sheet(p,[],o+t);tranche(f,p,o+t,o,-1,true); };
const croixFleur=(f,a,y,r,o)=>{ f.box(a-.035,a+.035,y-r*.8,y+r*.8,o,o+.04);f.box(a-r*.8,a+r*.8,y-.035,y+.035,o,o+.04);for(let k=0;k<4;k++)couronne(f,a+C(k*PI/2)*r*.72,y+S_(k*PI/2)*r*.72,0,r*.24,o,o+.05,7);couronne(f,a,y,0,r*.25,o,o+.06,7); };
const sarcophage=(f,c,w,y0,y1,o,k=0)=>{ const u=w*2/3,h=y1-y0; for(let i=0;i<3;i++){ const a=c-w+u*(i+.5);f.frame(a-u/2+.03,a+u/2-.03,y0+.04,y1-.04,o,.055,CV,.04);f.m(ma,CV);(i+k)%2?croixFleur(f,a,(y0+y1)/2,h*.33,o):ecu(f,a,y0+h*.14,u*.29,h*.70,o); } };

export function santaMariaNovella({S,W,statues,scene}){
  const ROOF=W.ROOFC[1],inc=new Incrust(),tf=new THREE.TextureLoader().load(src('assets/smn/facciata.jpg')),sec=(a,b)=>{const p=P(a,b);return S(p[0],p[1]);}; const pierre=(f,c=PIE,t=0)=>f.m(LAY.oldstone,c,t);
  tf.colorSpace=THREE.SRGBColorSpace;tf.anisotropy=8;inc.fr=new Incrust(tf); // fresques d'Ulisse Ciocchi, 1616-1618
  facade(sec(0,2),inc,W,statues,ROOF);
  const {arch,versant,lancette,oculus,paroi,rosace,lesene,pignon,rampArcs,quad,fleche,gablets,pinacle,tourelle}=atelier({S,W,statues},{O:OR,A:EA,B:EB,ROOF});
  // ================= NEF ET BAS-COTES
  const BB=[5.6,17.2,29.4,41,51.4,60.2],LZ=[11.4,23.3,35.2,46.2,55.8],A1=16.45,A0=7.7,B1=65.6,YB=13.1,YH=16.6,YN=23.8,YF=27.8;
  for(const s of[-1,1]){ const g=sec(s*12,32),X=s<0?15.4+1.0:A1,bas=(u,v)=>s>0?[[X,u],[X,v]]:[[-X+.9*(u/60),u],[-X+.9*(v/60),v]].reverse(),l=(b,L)=>s>0?b-L/2:L/2-b;
    { const [p,q]=bas(.9,B1),L=B1-.9,f=paroi(g,p,q,YB,BB.map(b=>lancette(l(b-.9,L),7.9,.62,3.5)).filter((_,i)=>s<0||i<5),{t:YB});for(const b of LZ)lesene(f,l(b-.9,L),1.1,0,YB-.75);arch(f,-f.l,f.l,YB-.75); versant(g,[s*(A1+.55),.8,YB-.05],[s*(A1+.55),B1,YB-.05],[s*A0,B1,YH],[s*A0,.8,YH]); }
    { const g2=sec(s*7,34),p=[s*A0,.9],q=[s*A0,B1],L=B1-.9,f=paroi(g2,...(s>0?[p,q]:[q,p]),YN,BB.map(b=>oculus(l(b-.9,L),19.3,.92)),{t:YN});for(const b of LZ)lesene(f,l(b-.9,L),1.0,YH-.4,YN-.72);arch(f,-f.l,f.l,YN-.72);versant(g2,[s*(A0+.6),.8,YN-.1],[s*(A0+.6),81,YN-.1],[0,81,YF],[0,.8,YF]); } }
  // ================= TRANSEPT : pignons a tourelles
  const T0=65.6,T1=81,TM=(T0+T1)/2,TL=(T1-T0)/2,YT=23.4,YS=28.4;
  for(const s of[-1,1]){ const X=s>0?22.5:-20.3,g=sec(X*.8,TM),p=[X,T0],q=[X,T1],f=paroi(g,...(s>0?[p,q]:[q,p]),pignon(TL,YT,YS),s>0?[oculus(0,16.8,2.25)]:[oculus(0,17.5,1.1)],{t:YS});
    // grande arcade aveugle et corbeaux rampants
    { const a=dec(og(1.75,4.6,2.0,9),0,21.6);pierre(f,PIC);bande(f,a,dec(og(2.15,5.05,2.45,9),0,21.6),0,.14); for(const k of[-1,1])arch(f,k<0?-TL+1.9:2.3,k<0?-2.3:TL-1.9,YT-.7,BRI,.6,LAY.brick); }
    for(const b of[T0+.55,T1-.55])tourelle(g,X-s*.35,b,1.3,-.2,YT+2.1,false);
    for(const [b,k] of[[T0,-1],[T1,1]]){ const aa=s>0?[A0,X]:[X,-A0],u=[aa[0],b],v=[aa[1],b],w=paroi(g,...(k<0?[u,v]:[v,u]),YT-.5,[],{t:YT});arch(w,-w.l,w.l,YT-1.2);versant(g,[aa[0],b+k*.55,YT-.5],[aa[1],b+k*.55,YT-.5],[aa[1],TM,YS-.25],[aa[0],TM,YS-.25]); }
    versant(g,[s*.2,T0-.5,YT-.5],[s*(A0+.3),T0-.5,YT-.5],[s*(A0+.3),TM,YS-.25],[s*.2,TM,YS-.25]); }
  // ================= CHOEUR
  { const g=sec(0,95),K=8.15,BN=102.55,YC=24.6,YG=28.9; for(const s of[-1,1]){const p=[s*K,T1],q=[s*K,BN],f=paroi(g,...(s>0?[p,q]:[q,p]),YC-.3,[],{t:YC});arch(f,-f.l,f.l,YC-1.0);versant(g,[s*(K+.5),T1-7,YC-.4],[s*(K+.5),BN-.25,YC-.4],[0,BN-.25,YG-.2],[0,T1-7,YG-.2]);}
    const f=mur(g,statues,[K,BN],[-K,BN]),G=dec(og(4.45,16.4,5.2,14),0,3.0);pierre(f,PIE,YC).sheet(pignon(K,YC,YG+.1),[G],0); bande(f.m(ma,PIC),G,dec(og(4.85,16.95,5.6,14),0,3.0),0,.12); f.m(ma,[.47,.40,.30]);tranche(f,G,0,-.7);f.box(-4.5,4.5,2.7,3.0,-.7,.18);
    const L=[[-2.78,10.6],[0,12.5],[2.78,10.6]].map(([a,h])=>dec(og(.98,h,1.35,9),a,3.05)),O=[[0,17.55,.82],[-2.25,15.35,.72],[2.25,15.35,.72]];pierre(f,PIC).sheet(G,[...L,...O.map(o=>rond(...o,20))],-.7);f.m(ma,[.47,.40,.30]);for(const l of L){tranche(f,l,-.7,-1.1);verre(f,l,-1.1,1.15,1);}for(const o of O){tranche(f,rond(...o,20),-.7,-1.1,1,true);f.m(ma,VIT).sheet(rond(...o,20),[],-1.1);f.m(ma,[.47,.40,.30]);couronne(f,o[0],o[1],o[2],o[2]+.16,-.7,-.58,20);for(let k=0;k<3;k++){const t=k*PI/3,c=C(t)*o[2],s=S_(t)*o[2],n=[-S_(t)*.05,C(t)*.05];f.p([[o[0]-c-n[0],o[1]-s-n[1],-1],[o[0]+c-n[0],o[1]+s-n[1],-1],[o[0]+c+n[0],o[1]+s+n[1],-1],[o[0]-c+n[0],o[1]-s+n[1],-1]],[0,0,1]);}}
    rampArcs(f,K-1.3,YC,YG,BRI,LAY.brick); f.m(ma,[.16,.12,.09]);f.box(-.09,.09,25.6,27.6,0,.05);f.box(-.8,.8,26.65,26.83,0,.05); for(const s of[-1,1])tourelle(g,s*(K-.35),BN+.15,1.3,-.2,YC+1.4,true); }
  // ================= CHAPELLES DU CHEVET
  const frise=(f,a0,a1,y)=>{ f.m(LAY.brick,BRI).box(a0,a1,y,y+1.9,0,.07,{bottom:true});f.mach(a0,a1,y+.15,.75,.12,.62,.07,{par:0,lay:LAY.brick,c:BRI});f.m(LAY.brick,BRI).mach(a0,a1,y+1.15,.6,.22,.62,.07,{par:0,lay:LAY.brick,c:BRI}); };
  const contrefort=(g,a,b,na,nb,y1)=>{ const s=.78;g.mat(LAY.oldstone,PIC);quad(g,a+na*.4,b+nb*.4,s+.12,-.2,y1-2.2);quad(g,a+na*.3,b+nb*.3,s,y1-2.2,y1);g.mat(LAY.brick,BRI);quad(g,a+na*.3,b+nb*.3,s+.05,y1-1.7,y1+.1);pinacle(g,a+na*.3,b+nb*.3,s-.02,y1+.1); };
  for(const s of[-1,1]){ const g=sec(s*15,90),x1=s>0?22.4:-21.6,bn=s>0?97.9:90.9,y=13.9,w=(a0,a1)=>s>0?[[a1,bn],[a0,bn]]:[[a1,bn],[a0,bn]],lo=s>0?8.5:x1,hi=s>0?x1:-7.9,f=paroi(g,[hi,bn],[lo,bn],y,[{a:(hi+lo)/2-(hi-lo)*.25-(hi+lo)/2,y:8.0,w:1.5,h:2.5,r:.75,t:'l'},s>0?lancette((hi-lo)*.25,3.6,.85,5.6):{a:(hi-lo)*.25,y:8.0,w:1.5,h:2.5,r:.75,t:'l'}],{t:y}); frise(f,-f.l,f.l,y-2.0);
    for(const a of[lo+(s<0?.3:.2),(lo+hi)/2,hi-(s>0?.3:.2)])if(Math.abs(a)>9)contrefort(g,a,bn,0,1,y); const e=mur(g,statues,...(s>0?[[x1,T1],[x1,bn]]:[[x1,bn],[x1,T1]])),el=e.l,hd=16.6;pierre(e,PIE,y).sheet(s>0?[[-el,-.3],[el,-.3],[el,y],[-el,hd]]:[[-el,-.3],[el,-.3],[el,hd],[-el,y]],[],0);frise(e,-el,el,y-2.0);if(s>0)contrefort(g,x1,bn-.4,1,0,y);
    versant(g,[lo-(s<0?.5:0),bn+.55,y-.02],[hi+(s>0?.5:0),bn+.55,y-.02],[hi+(s>0?.5:0),T1-.1,hd],[lo-(s<0?.5:0),T1-.1,hd]); }
  // ================= CHAPELLE RUCELLAI (est) ET DE STROZZI (ouest)
  { const g=sec(28,76),y=13.0,q=[[22.5,66.2],[34.4,66.2],[29.9,86.9],[22.5,87.3]],F=[];for(let i=0;i<3;i++){const L=Math.hypot(q[i+1][0]-q[i][0],q[i+1][1]-q[i][1]);const f=paroi(g,q[i],q[i+1],y,i===1?[lancette(-3.3,3.6,.62,5.0),lancette(3.3,3.6,.62,5.0),oculus(0,10.0,.85)]:[],{t:y});arch(f,-f.l,f.l,y-.75);F.push(f);}
    const t=[22.4,71.5,16.4],u=[22.4,81.5,16.4],E=(a,b)=>[a,b,y-.08];versant(g,E(35.0,65.7),E(30.3,87.4),u,t);versant(g,E(22.4,65.7),E(35.0,65.7),t,t);versant(g,E(30.3,87.4),E(22.4,87.9),u,u); }
  { const g=sec(-23,68),y=14.2,q=[[-20.2,76.3],[-26.7,76.3],[-26.9,59.3],[-15.5,59.0]];for(let i=0;i<3;i++){const f=paroi(g,q[i],q[i+1],y,i===1?[lancette(-3.4,7.2,.7,4.6),lancette(3.4,7.2,.7,4.6)]:[],{t:y});arch(f,-f.l,f.l,y-.75);}versant(g,[-27.4,76.5,y-.1],[-27.4,58.7,y-.1],[-16,58.7,17.4],[-16,76.5,17.4]); }
  // ================= CHAPELLE DE LA PURA : sgraffites au-dessus du mur des avelli
  const MUR=[[40.3,.4],[34.95,54],[34.5,66.1]];
  { const g=sec(27,60),y=12.4,q=[[17,54],[34.95,54],[34.5,66.1]];for(let i=0;i<2;i++){const f=mur(g,statues,q[i],q[i+1]),h=i?5.1:0,i2=new Fac(inc,f.F,statues,f.yaw),k=12/f.L,L=f.l,mp=(a,yy)=>[i?a*k:a-(L-6),(yy-5.1)/(y-5.1)*7.3];inc.zone(Z.G,mp);if(i)i2.sheet([[-L,5.1],[L,5.1],[L,y],[-L,y]],[rond(0,8.75,1.05)],0);else{i2.sheet([[L-12,5.1],[L,5.1],[L,y],[L-12,y]],[],0);pierre(f,PIE,y).sheet([[-L,-.3],[L,-.3],[L,5.1],[L-12,5.1],[L-12,y],[-L,y]],[],0);}if(i){f.m(ma,[.47,.40,.30]);tranche(f,rond(0,8.75,1.05),0,-.5,1,true);couronne(f,0,8.75,1.05,1.3,0,.08);verre(f,rond(0,8.75,1.05),-.5,.6,2);}f.m(ma,[.42,.36,.27]).cor(-L,L,y-.05,.25,.3);}
    versant(g,[35.6,53.4,y+.15],[35.1,66.1,y+.15],[16.4,66.1,14.9],[16.4,53.4,14.9]);const f=mur(g,statues,[17,54],[34.95,54]);pierre(f,PIE).p([[-f.l,y,0],[f.l,y,0],[-f.l,14.7,0]],[0,0,1]); }
  // ================= CLOCHER
  clocher(sec(-23.3,79.8),inc,{mur:(p,q)=>null,ROOF,statues,quad,fleche,gablets});
  // ================= MUR DES AVELLI ET CIMETIERE
  { const g=sec(37,25),st=(p,q,r=.38)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/.55);for(let i=0;i<=n;i++){const t=i/n,w=P(p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t);W.stamp(w[0],w[1],r);}};
    const at=b=>[40.3-(b-.4)/53.6*5.35,b],GA=46.6; avelli(g,inc,statues,[20.9,.4],[40.3,.4]); avelli(g,inc,statues,at(.4),at(GA-2.15)); portail(g,inc,statues,at(GA-2.15),at(GA+2.15)); avelli(g,inc,statues,at(GA+2.15),[34.5,66.1]);
    st([20.9,.7],[40.1,.7]);st([39.95,.5],[34.25,66]); const c=P(40.3,.4);g.mat(ma,W_);{const r=cw([[39.6,-.06],[40.42,-.06],[40.36,1.1],[39.6,1.1]].map(p=>P(...p)));g.ring(r,0,5.35);g.cap(r,5.4);}
    // portillon ouvert contre la facade
    { const f=mur(g,statues,[20.9,.4],[20.9,2.3]);grille(f,-.9,.9,0,2.7,.05); }
    W.reserve=(x,z)=>{const u=x-OR[0],v=z-OR[1],a=u*EA[0]+v*EA[1],b=u*EB[0]+v*EB[1];return a>-22&&a<43.5&&b>-5&&b<70;}; }
  { const f=mur(sec(-19,0),statues,[-20.6,-.9],[-17.75,-.9]);grille(f,-f.l,f.l,0,3.1,0);const a=P(-20.4,-.9),b=P(-18,-.9);for(let t=0;t<=1;t+=.25)W.stamp(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,.15); }
  for(const a of[-15.47,-3.73,3.73,15.47,-16.9,16.9]){const p=P(a,-.95);W.stamp(p[0],p[1],.5);}
  scene.add(inc.mesh(),inc.fr.mesh());
}
const grille=(f,a0,a1,y0,h,o)=>{ f.m(LAY.bronze,[.035,.033,.03]);const n=Math.round((a1-a0)/.14);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n,t=i%4===0?.3:0;f.box(a-.014,a+.014,y0+.1,y0+h-.25+t,o-.014,o+.014);f.p([[a-.04,y0+h-.25+t,o],[a+.04,y0+h-.25+t,o],[a,y0+h-.02+t,o]],[0,0,1]);}for(const y of[.15,h*.45,h-.45])f.box(a0,a1,y0+y,y0+y+.05,o-.025,o+.025); };
// mur d'avelli : tombes arquees, ecus, corniche ; revers de pierre
function avelli(g,inc,st,p,q){ const f=mur(g,st,p,q),fi=new Fac(inc,f.F,st,f.yaw),n=Math.max(1,Math.round(f.L/2.62)),u=f.L/n; for(let i=0;i<n;i++){ const c=-f.l+u*(i+.5),e=u/2,h=dec(og(1.0,2.45,1.18,9),c,1.82); inc.zone(Z.U,(a,y)=>[(a-c)*1.31/e,y]);fi.sheet([[c-e,0],[c+e,0],[c+e,5.2],[c-e,5.2]],[h],0);
    f.m(LAY.plaster,ENDUIT);tranche(f,h,0,-.62);f.sheet(h,[],-.62);f.m(LAY.brick,[.36,.19,.13]).p([[c-1,1.84,.0],[c+1,1.84,.0],[c+1,2.2,-.62],[c-1,2.2,-.62]],[0,1,.6]); f.m(ma,W_).box(c-e,c+e,1.72,1.84,0,.07);sarcophage(f,c,e-.1,.86,1.72,0,i);f.m(LAY.carved,CV);for(const s of[-1,1])f.box(c+s*1.0,c+s*(e+.0),3.05,3.27,-.02,.07);f.m(ma,CV);ecu(f,c,4.28,.15,.34,.04,.06); f.m(ma,W_).cor(c-e,c+e,.52,.12,.10); }
  f.m(ma,W_).cor(-f.l,f.l,5.15,.28,.26);f.m(LAY.slabs,[.42,.39,.33]).box(-f.l,f.l,5.43,5.5,-.85,.24);f.m(LAY.oldstone,PIE);f.p([[-f.l,-.2,-.8],[f.l,-.2,-.8],[f.l,5.45,-.8],[-f.l,5.45,-.8]],[0,0,-1],[[0,0],[f.L,0],[f.L,5.6],[0,5.6]]);for(const s of[-1,1])f.p([[s*f.l,-.2,0],[s*f.l,-.2,-.8],[s*f.l,5.45,-.8],[s*f.l,5.45,0]],[s,0,0]); }
function portail(g,inc,st,p,q){ const f=mur(g,st,p,q),fi=new Fac(inc,f.F,st,f.yaw),l=f.l,h=og(1.5,5.0,1.75,12),ex=og(2.15,5.95,2.42,12).slice(1,-1); inc.zone(Z.O,(a,y)=>[-Math.abs(a),y]); for(const s of[-1,1]){ const m=Math.floor(h.length/2),A=(s<0?h.slice(0,m+1):h.slice(m).reverse()),B=(s<0?ex.slice(0,Math.floor(ex.length/2)+1):ex.slice(Math.floor(ex.length/2)).reverse());fi.sheet([...A,...B.slice().reverse(),[s*l,0]],[],.1); }
  f.m(LAY.oldstone,PIC);tranche(f,h,.1,-.8);f.m(ma,W_);tranche(f,ex,.1,-.8,-1);bande(f,ex,og(2.3,6.12,2.55,12).slice(1,-1),-.8,.22);for(const s of[-1,1]){f.box(s*l-.02,s*1.5,3.2,3.45,-.1,.18);f.p([[s*l,0,.1],[s*l,0,-.8],[s*l,3.6,-.8],[s*l,3.6,.1]],[s,0,0]);}
  f.m(LAY.oldstone,PIE);{const e=f.F,t=[[-l,-.2],...h.slice(0,1),...h.slice(1,-1),h[h.length-1],[l,-.2],[l,3.5],...ex.slice().reverse(),[-l,3.5]];const V=og(1.5,5.0,1.75,12),X=[[-l,0],...ex,[l,0]];for(let i=0;i<V.length-1;i++)f.p([[...V[i],-.8],[...V[i+1],-.8],[...X[Math.min(X.length-1,i+1)],-.8],[...X[i],-.8]],[0,0,-1]);}
  f.m(ma,CV);ecu(f,0,5.1,.24,.55,.1,.1);grille(f,-1.48,1.48,0,2.9,-.35); }

function clocher(g,inc,{statues,quad,fleche,gablets}){ const a=-23.3,b=79.8,s=3.55,CO=[[a-s,b-s],[a+s,b-s],[a+s,b+s],[a-s,b+s]],Y=[21.4,27.6,33.8,40.0,46.6],BR=[.40,.28,.18];
  for(let i=0;i<4;i++){ const f=mur(g,statues,CO[i],CO[(i+1)%4]),e=.16,trou=[];
    const baie=(n,w,y,h)=>{ const u=w*2/n,q=[];for(let k=0;k<n;k++){const c=-w+u*(k+.5),r=u/2-.09;q.push(dec(og(r,h,r,6),c,y));}trou.push(...q);return{n,w,y,h,u,q}; };
    const B=[baie(1,.62,22.3,2.5),baie(2,.95,28.6,2.6),baie(3,1.42,34.8,2.9),baie(3,1.75,41.0,3.6)];
    f.m(LAY.oldstone,BR,46.6).sheet([[-s,-.3],[s,-.3],[s,46.6],[-s,46.6]],trou,-e); for(const k of[-1,1])f.box(k*s,k*(s-.62),-.3,46.6,-e,0,{top:false,bottom:false});
    for(const y of Y){f.m(LAY.oldstone,BR).mach(-s+.62,s-.62,y-1.15,.6,e,.72,-e,{par:0,lay:LAY.oldstone,c:BR});f.m(LAY.brick,[.42,.24,.16]).box(-s-.1,s+.1,y-.22,y,-e,.12);}
    B.forEach((q,k)=>{ f.m(LAY.brick,[.38,.22,.15]);const W=q.w+.12,top=k===1?[[.98,.0]]:0;for(const h of q.q){const c=(h[0][0]+h[h.length-1][0])/2,r=(h[h.length-1][0]-h[0][0])/2;f.m(ma,[.42,.33,.23]);tranche(f,h,-e,-.85);bande(f.m(LAY.brick,[.40,.23,.15]),dec(og(r,q.h,r,6).slice(1,-1),c,q.y),dec(og(r+.16,q.h+.16,r+.16,6).slice(1,-1),c,q.y),-e,-e+.05);if(k<3)f.m(ma,[.012,.011,.01]).sheet(h,[],-.84);}
      for(let j=1;j<q.n;j++){const c=-q.w+q.u*j;f.m(ma,[.66,.62,.54]).col(c,q.y,q.y+q.h-q.u*.5+.1,.085,-.32,{n:10,cc:[.66,.62,.54]});}f.m(ma,[.45,.37,.27]).box(-W-.1,W+.1,q.y-.2,q.y,-e-.1,.06);
      if(k===1){f.m(ma,[.70,.66,.58]);const r=1.0;bande(f.m(LAY.brick,[.40,.23,.15]),dec(og(r,3.35,r,10).slice(1,-1),0,q.y),dec(og(r+.25,3.6,r+.25,10).slice(1,-1),0,q.y),-e,-e+.06);} });
    // interieur de la chambre des cloches
    f.m(LAY.oldstone,[.20,.15,.10]);{const h=B[3].q.map(t=>t.map(v=>v)),y0=40.3,y1=46.3,X=s-.85;const px=[-X,...h.flatMap(t=>[t[0][0],t[t.length-1][0]]),X];for(let k=0;k<px.length-1;k++)if(k%2===0)f.p([[px[k],y0,-.85],[px[k+1],y0,-.85],[px[k+1],y1,-.85],[px[k],y1,-.85]],[0,0,-1]);for(const t of h)for(let j=0;j<t.length-1;j++)if(t[j+1][0]>t[j][0]+1e-4)f.p([[t[j][0],t[j][1],-.85],[t[j+1][0],t[j+1][1],-.85],[t[j+1][0],y1,-.85],[t[j][0],y1,-.85]],[0,0,-1]);for(const t of h)f.p([[t[0][0],y0,-.85],[t[t.length-1][0],y0,-.85],[t[t.length-1][0],41.0,-.85],[t[0][0],41.0,-.85]],[0,0,-1]);}
    f.m(LAY.oldstone,BR).mach(-s,s,46.45,.75,.42,.62,0,{par:0,lay:LAY.oldstone,c:BR}); }
  const k=s-.75,R=[[a-k,b-k],[a+k,b-k],[a+k,b+k],[a-k,b+k]].map(p=>P(...p));g.mat(LAY.wood,[.12,.085,.05]);g.cap(R,40.6,1);g.cap(R,46.2,-1);
  // cloches
  for(const [x,z,r] of[[-1,0,.62],[1.05,.2,.5],[0,-1.2,.42]]){const c=P(a+x,b+z);g.mat(LAY.bronze,[.16,.13,.08]);g.lathe(c[0],c[1],[[r,42.1],[r*.98,42.2],[r*.72,42.6],[r*.58,43.0],[r*.5,43.3],[.05,43.45]],16);}g.mat(LAY.wood,[.12,.085,.05]);{const c=P(a,b);g.box(c[0],43.5,c[1],5.2,.25,.28,.033);}
  // dalle, fleche de brique, gables a oculus, lanternon
  const t=s+.5,D=[[a-t,b-t],[a+t,b-t],[a+t,b+t],[a-t,b+t]].map(p=>P(...p));g.mat(ma,[.42,.34,.25]);g.ring(cw(D),47.15,47.5);g.cap(D,47.5,1);g.cap(D,47.15,-1); g.mat(LAY.brick,BRI);fleche(g,a,b,3.5,47.5,66.5);gablets(g,a,b,3.52,47.5,2.5,5.6,.06);
  for(let i=0;i<4;i++){const f=mur(g,statues,[CO[i][0],CO[i][1]],CO[(i+1)%4]);f.m(ma,[.5,.42,.32]);couronne(f,0,49.3,.62,.8,0,.16,20);f.m(ma,[.02,.018,.016]).sheet(rond(0,49.3,.62,18),[],.10);f.m(ma,[.03,.025,.02]).box(-.07,.07,51.0,51.9,0,.06);f.box(-.25,.25,51.5,51.62,0,.06);for(let y=54;y<62;y+=1.5)f.p([[-.1,y,-(y-47.5)*3.5/19+.06],[.1,y,-(y-47.5)*3.5/19+.06],[.1,y+.45,-(y-47.05)*3.5/19+.06],[-.1,y+.45,-(y-47.05)*3.5/19+.06]],[0,.2,1]);}
  const c=P(a,b);g.mat(ma,[.5,.43,.34]);g.lathe(c[0],c[1],[[.62,63.2],[.66,63.6],[.48,63.7],[.44,64.6],[.62,64.75],[.60,64.9],[.20,65.0],[.16,65.3],[.40,65.5],[.52,65.85],[.40,66.2],[.08,66.4],[.03,66.6],[.025,69]],12); }

// ================= FACADE
function facade(g,inc,W,statues,ROOF){
  const f=mur(g,statues,[-17.6,-.35],[17.6,-.35]),i=new Fac(inc,f.F,statues,f.yaw),D=[-1,1],mir=(p,s)=>s<0?p:p.map(q=>[-q[0],q[1]]),demi=(a,y)=>[-Math.abs(a),y],CT=[-13.525,-10.875,-8.225,-5.575],blanc=()=>f.m(ma,W_);
  const baie=c=>{const p=[[c-1.125,5.52]];for(let k=0;k<=16;k++){const t=PI-PI*k/16;p.push([c+C(t)*1.125,9.24+S_(t)*1.125]);}p.push([c+1.125,5.52]);return p;};
  for(const s of D){ inc.zone(Z.L,demi); const tomb=CT.filter(c=>c!==-8.225).map(c=>dec(og(1.09,2.66,1.35,10),c,1.94)),c0=-8.225,pte=[[c0-.86,.13],[c0+.86,.13],[c0+.86,4.2],[c0-.86,4.2]],lun=dec(og(.90,1.05,1.02,10),c0,4.93);
    for(const c of CT)i.sheet(mir(baie(c),s),[],0);
    i.sheet(mir([[-16.25,0],[-3.3,0],[-3.3,10.85],[-16.25,10.85]],s),[...CT.map(baie),...tomb,pte,lun].map(h=>mir(h,s)),.14);
    blanc();for(const c of CT)tranche(f,mir(baie(c),s),.14,0,1,true);
    for(const h of tomb){ const q=mir(h,s),x0=Math.min(...q.map(v=>v[0])),x1=Math.max(...q.map(v=>v[0]));f.m(LAY.plaster,ENDUIT);tranche(f,q,.14,-.8);f.sheet(q,[],-.8);f.m(LAY.brick,[.36,.19,.13]).p([[x0,1.96,.14],[x1,1.96,.14],[x1,2.55,-.8],[x0,2.55,-.8]],[0,1,.6]); }
    CT.forEach((c,k)=>{ const x=-s*c; if(c!==c0){blanc().box(x-1.16,x+1.16,1.80,1.95,.14,.24);f.run(x-1.16,x+1.16,.60,[[0,.02],[.05,.12],[.14,.14],[.20,.02]],.14,false);sarcophage(f,x,1.14,1.02,1.80,.14,k);} });
    // pilastres, impostes, chapiteaux menus, archivoltes
    for(const p of[-14.85,-12.2,-9.55,-6.9,-4.25]){ const x=-s*p;blanc().box(x-.17,x+.17,5.5,8.66,.14,.20,{bottom:false,top:false});f.m(LAY.carved,CV).box(x-.17,x+.17,8.66,9.02,.14,.24);f.box(x-.22,x+.22,8.80,9.04,.14,.27);blanc().box(x-.28,x+.28,9.04,9.24,.14,.34);f.m(LAY.carved,CV).box(x-.27,x+.27,3.12,3.33,.14,.26);blanc().box(x-.27,x+.27,1.86,2.08,.14,.25); }
    for(const c of CT){const x=-s*c,ar=r=>Array.from({length:17},(_,k)=>{const t=PI-PI*k/16;return[x+C(t)*r,9.24+S_(t)*r];});blanc();bande(f,ar(1.33),ar(1.41),.14,.20);bande(f,ar(1.125),ar(1.17),.14,.18);}
    blanc();for(const [u,v] of[[-15.1,c0-1.32],[c0+1.32,-4.0]])f.run(Math.min(-s*u,-s*v),Math.max(-s*u,-s*v),5.30,[[0,.02],[.05,.07],[.10,.08],[.15,.14],[.20,.16],[.22,.02]],.14,false);
    porteLaterale(f,i,inc,-s*c0,pte,lun,s,mir);
    // pile d'angle rayee, demi-colonnes vertes sur piedestal
    { const a0=-17.7,a1=-16.22,b=(u,v)=>s<0?[u,v]:[-v,-u];inc.zone(Z.L,demi,-17.5);i.box(...b(a0,a1),1.9,9.9,-1.3,.52,{top:false,bottom:false});blanc().box(...b(a0-.05,a1+.05),0,1.55,-1.3,.60);f.cor(...b(a0-.05,a1+.05),1.55,.20,.14,.58);f.cor(...b(a0-.03,a1+.03),1.72,.20,.08,.52);f.box(...b(a0-.10,a1+.10),0,.24,-1.3,.70);
      blanc().box(...b(a0,a1),9.9,10.82,-1.3,.50);f.m(LAY.carved,CV).box(...b(a0-.07,a1+.07),10.52,10.82,-1.3,.62);blanc();for(let k=0;k<9;k++){const x=a0+.10+k*(a1-a0-.2)/8;f.box(...b(x-.045,x+.045),9.95,10.5,.50,.55);} }
    for(const c of[-15.47,-3.73])colonne(f,g,inc,-s*c,.50);
  }
  portailCentral(f,i,inc,g);
  // entablement ressautant : architrave, frise aux voiles, oves, corniche
  for(const [a0,a1,o,bords] of[[-17.9,-14.95,.62],[14.95,17.9,.62],[-4.3,-3.16,.68],[3.16,4.3,.68],[-15,-4.25,.20],[4.25,15,.20],[-3.2,3.2,.20]]){ blanc().box(a0,a1,10.82,11.0,-1.2,o);f.box(a0-.03,a1+.03,11.0,11.20,-1.2,o+.04);f.m(LAY.carved,CV).box(a0-.05,a1+.05,11.20,11.27,-1.2,o+.06);blanc().box(a0-.08,a1+.08,11.27,11.40,-1.2,o+.10);
    inc.zone(Z.L,(a,y)=>[Math.abs(a)>17.7?-17.7:-Math.abs(a),y],-17);if(a0<0&&a1>0){i.box(a0,0,11.40,11.96,-.2,o,{top:false,bottom:false});i.box(0,a1,11.40,11.96,-.2,o,{top:false,bottom:false});}else i.box(a0,a1,11.40,11.96,-1.2,o,{top:false,bottom:false});
    f.m(LAY.carved,CV);f.run(a0,a1,11.96,[[0,.02],[.06,.05],[.18,.14],[.24,.15]],o);f.box(a0,a1,11.96,12.2,-1.2,o);blanc();f.cor(a0-.1,a1+.1,12.20,.42,.42,o);f.box(a0-.1,a1+.1,12.15,12.62,-1.2,o); }
  // attique a carres incrustes
  for(const s of D){ inc.zone(Z.A,(a,y)=>[-Math.abs(a),y]);i.sheet(mir([[-16.3,12.55],[-7.8,12.55],[-7.8,15.66],[-16.3,15.66]],s),[],.06);inc.zone(Z.A,(a,y)=>[-Math.abs(a)-8.08,y]);i.sheet(mir([[-7.8,12.55],[0,12.55],[0,15.66],[-7.8,15.66]],s),[],.06); const b=(u,v)=>s<0?[u,v]:[-v,-u]; inc.zone(Z.A,(a,y)=>[-Math.abs(a),y],-17.5);i.box(...b(-17.62,-16.32),13.0,15.7,-1.3,.50,{top:false,bottom:false});blanc().box(...b(-17.72,-16.22),12.62,13.02,-1.3,.60);
    f.m(ma,CV);{const x=-s*-16.97;ecu(f,x,14.0,.46,1.35,.5,.14);f.box(x-.55,x+.55,15.25,15.55,.5,.58);couronne(f,x,15.75,0,.24,.5,.8,10);for(let k=0;k<5;k++)for(let j=0;j<4;j++)f.box(x-.28+k*.13-(j%2)*.05,x-.2+k*.13-(j%2)*.05,14.42+j*.2,14.47+j*.2,.63,.665);} blanc();f.cor(...b(-17.75,-16.2),15.66,.62,.48,.50);f.box(...b(-17.75,-16.2),15.6,16.26,-1.3,.50);
    f.m(ma,W_).box(...b(-16.25,-7.6),12.5,16.28,-1.2,-.02,{bottom:false}); }
  f.m(ma,W_).dent(-16.2,16.2,15.70,.13,.10,.17,.06);f.cor(-16.25,16.25,15.66,.62,.48,.06);f.box(-16.2,16.2,16.2,16.3,-1.25,.08);
  // volutes : dessin incruste, tranche et revers de pierre
  for(const s of D){ const v=mir(contourVolute(),s);inc.zone(Z.A,demi);i.sheet(v,[],-.08);f.m(ma,[.60,.57,.49]);tranche(f,v,-.08,-.85,-1,true);f.m(LAY.oldstone,PIE);revers(f,v,-.85);blanc();couronne(f,-s*VB[0],VB[1],VB[2]-.08,VB[2]+.01,-.1,.0,28);couronne(f,-s*VH[0],VH[1],VH[2]-.08,VH[2]+.01,-.1,.0,28); }
  temple(f,i,inc,ROOF,mir,blanc); marches(f,W); instruments(f); }
function colonne(f,g,inc,a,o){ const c=f.F(a,0,o),r=.35,B=(w,y0,y1,d)=>f.m(ma,W_).box(a-w,a+w,y0,y1,-.1,o+d); B(.60,0,.24,.60);B(.56,.24,.34,.56);B(.52,.34,1.38,.52);f.cor(a-.52,a+.52,1.38,.18,.10,o+.50);B(.55,1.54,1.60,.55);
  g.mat(ma,W_);g.lathe(c[0],c[2],[[r*1.42,1.60],[r*1.45,1.68],[r*1.38,1.75],[r*1.18,1.79],[r*1.16,1.84],[r*1.28,1.88],[r*1.24,1.95],[r*1.04,1.99]],22);
  inc.zone(Z.F,null);const n=22,y0=1.97,y1=9.9;for(let k=0;k<n;k++){const t=k/n*2*PI,u=(k+1)/n*2*PI;const Q=(v,y,R)=>[c[0]+C(v)*R,y,c[2]+S_(v)*R],s=inc.P.length/3;for(const [v,y,R] of[[t,y0,r],[u,y0,r],[u,y1,r*.93],[t,y1,r*.93]]){inc.P.push(...Q(v,y,R));inc.Q.push(C(v),0,S_(v));inc.T.push((Z.F.x+v/(2*PI)*2.2*Z.F.k)/4096,1-(Z.F.y+(Z.F.y1-y)*Z.F.k)/4096);}inc.I.push(s,s+2,s+1,s,s+3,s+2);}
  g.mat(ma,W_);g.lathe(c[0],c[2],[[r*.94,9.84],[r*1.06,9.88],[r*1.06,9.93],[r*.92,9.96]],22);chapiteau(g,ngon(c[0],c[2],r*.90,16,0),9.95,.87,.24,W_,CV); }
function porteLaterale(f,i,inc,x,pte,lun,s,mir){ const H=4.07,y=.13; f.m(ma,W_);tranche(f,mir(pte,s),.14,-.45);tranche(f,mir(lun,s),.14,-.25,1,true); {const fr=new Fac(inc.fr,f.F,f.st,f.yaw);inc.fr.zone({brut:1},(a,yy)=>[(1240+(a-x+.9)/1.8*800)/2048,1-(456*(1-(yy-4.93)/1.05)+(s<0?470:0))/1024]);fr.sheet(mir(lun,s),[],-.25);}
  f.m(LAY.wood,[.085,.040,.026]).box(x-.86,x+.86,y,y+H,-.50,-.45);for(const k of[-1,1]){for(const [a,b] of[[.25,1.6],[1.75,2.9]])f.m(ma,VIT).box(x+k*.10,x+k*.72,y+a,y+b,-.45,-.44);f.m(LAY.wood,[.11,.052,.034]);f.box(x+k*.02,x+k*.10,y,y+H,-.45,-.40);f.box(x+k*.72,x+k*.84,y,y+H,-.45,-.40);for(const q of[0,1.6,2.9,3.9])f.box(x+k*.02,x+k*.84,y+q,y+q+.15,-.45,-.40);f.m(ma,[.40,.46,.50]).box(x+k*.80,x+k*.86,y,y+H-.02,-.45,.18);}
  for(const k of[-1,1]){ f.m(ma,W_).col(x+k*1.08,.5,4.62,.085,.27,{n:10,cc:CV});f.m(ma,G_).box(x+k*.88,x+k*.98,.5,4.2,.14,.19);f.m(ma,W_).box(x+k*.90,x+k*1.22,.13,.55,.14,.36); } f.m(ma,W_).box(x-1.0,x+1.0,4.2,4.66,.14,.24);f.cor(x-1.24,x+1.24,4.66,.24,.20,.16);
  const a=(w,h,r)=>dec(og(w,h,r,10).slice(1,-1),x,4.93);f.m(ma,W_);bande(f,a(1.10,1.28,1.24),a(1.22,1.44,1.38),.14,.30);bande(f,a(.88,1.03,1.0),a(.93,1.09,1.06),.14,.20);
  // gable a crochets
  const e0=[1.30,6.18],ap=[0,7.64],L=Math.hypot(e0[0],ap[1]-e0[1]),nx=(ap[1]-e0[1])/L,ny=e0[0]/L;for(const k of[-1,1]){const q=(t,d,o)=>[x+k*(e0[0]*(1-t)+nx*d),e0[1]+(ap[1]-e0[1])*t+ny*d,o];f.m(ma,W_).p([q(0,-.10,.30),q(1,-.10,.30),q(1,.04,.34),q(0,.04,.34)],[0,0,1]);f.p([q(0,.04,.34),q(1,.04,.34),q(1,.04,.14),q(0,.04,.14)],[k*nx,ny,0]);f.p([q(0,-.10,.30),q(1,-.10,.30),q(1,-.10,.14),q(0,-.10,.14)],[-k*nx,-ny,0]);f.m(LAY.carved,CV);for(let t=0;t<9;t++){const c=q((t+.5)/9,.05,.24);f.crocket(c[0],c[1],c[2],.085);}f.m(LAY.carved,CV).box(x+k*1.16,x+k*1.40,6.04,6.24,.14,.38);}f.m(LAY.carved,CV);couronne(f,x,7.78,0,.13,.16,.36,8);f.crocket(x,7.84,.26,.12); }
function portailCentral(f,i,inc,g){ const R0=2.45,arc=(r,n=22)=>Array.from({length:n+1},(_,k)=>{const t=PI-PI*k/n;return[C(t)*r,7.5+S_(t)*r];}),demi=(a,y)=>[-Math.abs(a),y],bl=()=>f.m(ma,W_);
  inc.zone(Z.L,demi);for(const s of[-1,1]){const q=arc(R0).slice(0,12).map(p=>[s*-p[0]*-1,p[1]]),p=q.map(v=>[-Math.abs(v[0])*(s<0?1:-1),v[1]]);i.sheet([[s*3.4,0],[s*3.4,10.85],[0,10.85],...p.slice().reverse(),[s*R0,0]],[],.02);}
  // archivolte, intrados a caissons, lunette
  bl();bande(f,arc(R0),arc(2.62),.02,.20);f.m(LAY.carved,CV);bande(f,arc(2.62),arc(2.80),.02,.17);bl();bande(f,arc(2.80),arc(2.88),.02,.24);f.m(LAY.carved,CV);bande(f,arc(2.88),arc(3.0),.02,.30);bl();bande(f,arc(3.0),arc(3.06),.02,.33);tranche(f,arc(R0),.20,-.78);f.m(LAY.carved,CV);for(let k=0;k<9;k++){const t=PI*(k+.5)/9,w=.11,q=(u,o)=>[C(u)*(R0-.012),7.5+S_(u)*(R0-.012),o];f.p([q(t-w,-.08),q(t+w,-.08),q(t+w,-.62),q(t-w,-.62)],[-C(t),-S_(t),0]);}
  {const fr=new Fac(inc.fr,f.F,f.st,f.yaw);inc.fr.zone({brut:1},(a,y)=>[(a+2.45)/4.9*1228/2048,1-614*(1-(y-7.5)/2.45)/1024]);fr.sheet([...arc(R0)],[],-.78);} f.m(ma,CV);ecu(f,0,9.75,.30,.78,.22,.16);f.m(LAY.carved,CV).box(-.16,.16,10.35,10.72,.02,.30);
  for(const s of[-1,1]){f.p([[s*R0,0,.02],[s*R0,0,-.8],[s*R0,7.5,-.8],[s*R0,7.5,.02]],[-s,0,0]);}
  // pilastres canneles et chapiteaux
  for(const s of[-1,1]){ const x=s*2.645,w=.37; bl().box(x-w-.10,x+w+.10,0,.62,-.1,.34);f.run(x-w,x+w,.62,[[0,.10],[.10,.11],[.15,.05],[.24,.07],[.30,0]],.20);f.box(x-w,x+w,.62,6.05,-.1,.14,{top:false});for(let k=0;k<=6;k++){const a=x-w+.04+k*(2*w-.08)/6;f.box(a-.032,a+.032,1.0,5.95,.14,.20);}f.box(x-w,x+w,5.95,6.05,.1,.21);
    const c=f.F(x,0,.02),r=[[-w,-.16],[w,-.16],[w,.16],[-w,.16]].map(([u,o])=>{const q=f.F(x+u,0,.02+o);return[q[0],q[2]];}),r1=cw(r);chapiteau(g,r1,6.05,.66,.20,W_,CV); }
  // entablement du portail
  for(const [a0,a1,o] of[[-3.10,-2.20,.26],[2.20,3.10,.26],[-2.25,2.25,-.20]]){ bl().box(a0,a1,6.70,6.84,-.8,o);f.box(a0-.02,a1+.02,6.84,6.98,-.8,o+.03);f.m(ma,G_).box(a0,a1,6.98,7.20,-.8,o);f.m(ma,W_);const n=Math.max(1,Math.round((a1-a0)/.42));for(let k=0;k<n;k++){const x=a0+(k+.5)*(a1-a0)/n;for(const t of[.5,1.57,2.64])f.p([[x,7.0,o+.012],[x+C(t-.25)*.11,7.0+S_(t-.25)*.11,o+.012],[x+C(t)*.19,7.0+S_(t)*.17,o+.012],[x+C(t+.25)*.11,7.0+S_(t+.25)*.11,o+.012]],[0,0,1]);f.box(x-.2,x+.2,7.155,7.18,o,o+.012);}bl();f.cor(a0,a1,7.20,.30,.18,o);f.box(a0,a1,7.15,7.5,-.8,o); }
  // chambranle aux guirlandes de fruits
  const o=-.48,d=.27;f.m(ma,G_).box(-2.45,2.45,6.34,6.72,-.9,o-.04);for(const s of[-1,1])f.box(s*2.24,s*2.46,0,6.4,-.9,o-.04);bl();for(const s of[-1,1]){f.box(s*1.62,s*2.24,0,6.30,-.9,o);f.box(s*2.12,s*2.24,0,6.30,o,o+.10);f.box(s*1.62,s*1.72,0,5.78,o,o+.06);}f.box(-2.24,2.24,5.67,6.30,-.9,o);f.box(-2.24,2.24,6.18,6.30,o,o+.10);f.box(-1.72,1.72,5.67,5.77,o,o+.06);
  f.m(LAY.carved,CV);const fruit=(x,y,k)=>{const q=f.F(x,0,o+.01);for(const [u,v,r] of[[0,0,.095],[-.075,.085,.07],[.075,.085,.07],[0,.16,.06],[-.06,-.08,.06],[.065,-.075,.06]]){const e=f.F(x+(k?v:u),0,o+.02);bosse(f,x+(k?v:u),y+(k?u:v),r,o);}};for(const s of[-1,1])for(let y=.75;y<5.6;y+=.49)fruit(s*1.92,y,0);for(let x=-1.5;x<1.6;x+=.5)fruit(x,5.97,1);
  bl().box(-1.75,1.75,0,d,-.9,.10);f.m(ma,[.42,.24,.19]).box(-.55,.55,d-.005,d+.004,-.44,-.1);
  vantaux('smn',f,0,d,1.62,5.40,-.55,[.42,.49,.54],ma,3,d,[ma,[.44,.51,.56]]); }
const bosse=(f,x,y,r,o)=>{ const n=7;for(let k=0;k<n;k++){const t=k/n*2*PI,u=(k+1)/n*2*PI;f.p([[x,y,o+r*.95],[x+C(t)*r*.7,y+S_(t)*r*.7,o+r*.65],[x+C(u)*r*.7,y+S_(u)*r*.7,o+r*.65]],[C((t+u)/2)*.4,S_((t+u)/2)*.4,1]);f.p([[x+C(t)*r*.7,y+S_(t)*r*.7,o+r*.65],[x+C(u)*r*.7,y+S_(u)*r*.7,o+r*.65],[x+C(u)*r,y+S_(u)*r,o],[x+C(t)*r,y+S_(t)*r,o]],[C((t+u)/2),S_((t+u)/2),.4]);} };
function temple(f,i,inc,ROOF,mir,bl){ const demi=(a,y)=>[-Math.abs(a),y],OY=19.15,H=[];
  const demiRond=(r,s,n=20)=>Array.from({length:n+1},(_,k)=>{const t=PI/2+PI*k/n;return[C(t)*r*(s<0?1:-1),OY+S_(t)*r];});
  inc.zone(Z.T,demi);for(const s of[-1,1]){const q=demiRond(2.58,s);i.sheet([[s*8.05,16.25],[s*8.05,25.0],[0,25.0],...q,[0,16.25]],[],.0);}
  bl();couronne(f,0,OY,2.98,3.12,0,.16,48);couronne(f,0,OY,2.52,2.60,0,.10,48);{const n=48;f.m(ma,[.60,.57,.50]);for(let k=0;k<n;k++){const t=k/n*2*PI,u=(k+1)/n*2*PI,q=(r,v,o)=>[C(v)*r,OY+S_(v)*r,o];f.p([q(2.54,t,0),q(2.54,u,0),q(2.43,u,-.5),q(2.43,t,-.5)],[-C(t),-S_(t),.3]);}f.m(ma,[.045,.062,.075]).sheet(rond(0,OY,2.44,44),[],-.5);f.m(ma,[.05,.05,.05]);for(const k of[-.33,.33]){const d=Math.sqrt(1-k*k)*2.43;f.box(k*2.43-.025,k*2.43+.025,OY-d,OY+d,-.5,-.45);f.box(-d,d,OY+k*2.43-.025,OY+k*2.43+.025,-.5,-.45);}couronne(f,0,OY,1.05,1.09,-.5,-.46,28);couronne(f,0,OY,2.0,2.04,-.5,-.46,32);}
  for(const x of[-7.615,-3.585,3.585,7.615]){ inc.zone(Z.T,demi,Math.abs(x)>5?-7.9:-3.9);i.box(x-.41,x+.41,17.3,24.4,0,.20,{top:false,bottom:false});bl().box(x-.50,x+.50,16.25,17.15,0,.30);f.run(x-.43,x+.43,17.12,[[0,.10],[.07,.11],[.12,.04],[.18,.06],[.24,0]],.2);f.box(x-.42,x+.42,24.38,24.92,0,.21);for(let k=0;k<7;k++){const a=x-.34+k*.68/6;f.box(a-.03,a+.03,24.42,24.86,.21,.25);}f.m(LAY.carved,CV).box(x-.50,x+.50,24.86,25.06,0,.32);for(const k of[-1,1])couronne(f,x+k*.44,24.92,0,.10,.2,.34,10); }
  // architrave, inscription, denticules, oves, modillons, corniche
  bl();for(const [y0,y1,o] of[[25.0,25.2,.24],[25.2,25.42,.28],[25.48,25.72,.34]])f.box(-8.08,8.08,y0,y1,-.9,o);f.m(LAY.carved,CV).box(-8.12,8.12,25.42,25.48,-.9,.33); for(const [z,s] of[[Z.I1,-1],[Z.I2,1]]){inc.zone(z,(a,y)=>[a,y-25.72]);i.sheet(s<0?[[-8.2,25.72],[0,25.72],[0,26.38],[-8.2,26.38]]:[[0,25.72],[8.2,25.72],[8.2,26.38],[0,26.38]],[],.24);}bl();for(const s of[-1,1])f.p([[s*8.2,25.72,.24],[s*8.2,25.72,-.9],[s*8.2,26.38,-.9],[s*8.2,26.38,.24]],[s,0,0]);
  const E=8.35;bl().box(-E,E,26.38,26.5,-.9,.30);f.dent(-E,E,26.5,.14,.10,.17,.28);f.box(-E,E,26.5,26.64,-.9,.28);f.m(LAY.carved,CV).box(-E-.05,E+.05,26.64,26.92,-.9,.42);bl();f.box(-E,E,26.92,27.22,-.9,.44);f.m(ma,G_).box(-E+.02,E-.02,26.95,27.2,.44,.45);bl();f.dent(-E-.1,E+.1,26.94,.27,.42,.43,.44,.42);f.box(-E-.55,E+.55,27.22,27.40,-.9,.98);f.cor(-E-.55,E+.55,27.38,.24,.12,.96);
  // tympan et rampants
  const YB=27.6,AP=32.75,X=9.05,Lr=Math.hypot(X,AP-YB),nx=(AP-YB)/Lr,ny=X/Lr;inc.zone(Z.P,(a,y)=>[-Math.abs(a),y]);for(const s of[-1,1])i.sheet([[s*8.6,27.6],[0,27.6],[0,32.3]],[],.10);
  for(const s of[-1,1]){ const q=(t,d,o)=>[s*(X*(1-t)-nx*d*0)-s*0,0,o],R=(t,d,o)=>[s*(X*(1-t)),YB+(AP-YB)*t-d/ny,o],b=(d0,d1,o,lay,c,t0=0)=>{f.m(lay,c);f.p([R(t0,d0,o),R(1,d0,o),R(1,d1,o),R(t0,d1,o)],[0,0,1],[[0,0],[Lr,0],[Lr,.45],[0,.45]]);f.p([R(t0,d1,o),R(1,d1,o),R(1,d1,.1),R(t0,d1,.1)],[-s*nx,-ny,0]);};
    b(-.05,.20,1.10,ma,W_);b(.20,.34,.98,ma,W_);b(.34,.62,.46,ma,G_);b(.62,.90,.42,LAY.carved,CV,.06);b(.90,1.02,.28,ma,W_,.09);
    f.m(ma,W_);const mod=(t,w,d0,d1,o0,o1)=>{const e=w/Lr/2,A=R(t-e,d0,o1),B=R(t+e,d0,o1),Cc=R(t+e,d1,o1),D=R(t-e,d1,o1),z=p=>[p[0],p[1],o0];f.p([A,B,Cc,D],[0,0,1]);f.p([D,Cc,z(Cc),z(D)],[-s*nx,-ny,0]);f.p([A,D,z(D),z(A)],[s,-.4,0]);f.p([B,Cc,z(Cc),z(B)],[-s,.4,0]);};for(let k=0;k<22;k++)mod(.07+k*.0415,.18,.34,.60,.44,.90);for(let k=0;k<52;k++)mod(.10+k*.0172,.09,1.02,1.13,.1,.20);
    // petit toit de tuiles et revers
    f.m(LAY.roof,ROOF).p([R(-.02,-.10,1.18),R(1,-.10,1.18),R(1,-.10,-1.75),R(-.02,-.10,-1.75)],[s*nx,ny,0]);f.m(ma,W_).p([R(-.02,-.10,1.18),R(1,-.10,1.18),R(1,-.02,1.14),R(-.02,-.02,1.14)],[0,0,1]);f.p([R(-.02,-.10,1.18),R(-.02,.25,1.05),R(-.02,.25,-1.7),R(-.02,-.10,-1.75)],[s,0,0]);f.m(LAY.wood,[.2,.14,.09]).p([R(-.02,.02,-.9),R(1,.02,-.9),R(1,.02,-1.75),R(-.02,.02,-1.75)],[-s*nx,-ny,0]); }
  const dos=[[-8.2,15.5],[8.2,15.5],[8.2,27.5],[8.6,27.6],[0,32.5],[-8.6,27.6],[-8.2,27.5]];revers(f,dos,-.95);f.m(LAY.oldstone,PIE);for(const s of[-1,1])f.p([[s*8.1,16,.0],[s*8.1,16,-.95],[s*8.1,27.4,-.95],[s*8.1,27.4,.0]],[s,0,0]);
  f.m(LAY.bronze,[.08,.075,.07]).box(-.025,.025,32.7,34.6,-.1,-.05);f.box(-.38,.38,34.0,34.05,-.1,-.05); }
// sphere armillaire et quadrant d'Ignazio Danti (1572-1574)
function instruments(f){ f.m(LAY.bronze,[.10,.13,.11]); const anneau=(x,y,o,r,u,v)=>{const n=30,q=(t,k)=>[x+(C(t)*u[0]+S_(t)*v[0])*(r+k),y+(C(t)*u[1]+S_(t)*v[1])*(r+k),o+(C(t)*u[2]+S_(t)*v[2])*(r+k)];const N=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],e=.022,dc=(p,s)=>p.map((w,j)=>w+N[j]*e*s);for(let k=0;k<n;k++){const a=k/n*2*PI,b=(k+1)/n*2*PI;for(const s of[-1,1])f.p([dc(q(a,-.025),s),dc(q(b,-.025),s),dc(q(b,.025),s),dc(q(a,.025),s)],N.map(w=>w*s));for(const s of[-1,1])f.p([dc(q(a,.025*s),-1),dc(q(b,.025*s),-1),dc(q(b,.025*s),1),dc(q(a,.025*s),1)],[0,1,2].map(j=>(C(a)*u[j]+S_(a)*v[j])*s));}};
  const x=-13.7,y=8.35,o=.95;anneau(x,y,o,.68,[1,0,0],[0,.72,.69]);anneau(x,y,o,.68,[0,1,0],[.25,0,.968]);f.box(x-.03,x+.03,7.5,8.0,.14,1.0);f.box(x-.035,x+.035,7.05,7.55,.14,.22);for(const s of[-1,1])f.box(x+s*.3-.02,x+s*.3+.02,7.0,7.1,.14,.5);
  f.m(ma,[.66,.63,.57]);const X=13.75;f.box(X-.07,X+.07,6.5,8.25,.14,1.25);f.box(X-.5,X+.5,6.55,8.1,.14,.22);f.m(LAY.bronze,[.10,.09,.07]);f.box(X+.07,X+.5,7.9,7.93,.7,.73);f.box(X-.5,X-.07,7.9,7.93,.7,.73);f.m(ma,CV).box(X-.3,X+.3,6.3,6.55,.14,.5); }
function marches(f,W){ f.m(LAY.slabs,[.36,.34,.30]).box(-18.6,18.6,-.02,.13,-.2,3.0,{bottom:false});const q=f.F(0,0,1.45);W.steps.push({x:q[0],z:q[2],c:EA[0],s:EA[1],w:18.6,d:1.6,f:(a,b)=>Math.abs(a)<1.75&&b<-1.3?.27:.13}); }
