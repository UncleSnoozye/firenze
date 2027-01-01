// Santa Croce, l'exterieur complet derriere la facade : bas-cotes a pignons, portique des Pinzochere, nef, transept, chapelles,
// choeur a pans, clocher de Baccani (78 m), loggia du cloitre et chapelle des Pazzi.
// Repere local : a vers le sud (droite de la facade), b en profondeur vers l'est. Plan OpenStreetMap, elevations d'apres photographies.
import { LAY } from './materials.js';
import { atelier, rond, dec, tranche, couronne, bande, verre, revers, PIC, VIT, SER } from './batisseur.js';
import { og } from './smn_atlas.js';
const ma=LAY.marble,PI=Math.PI,MUR=[.47,.365,.245],OCRE=[.68,.52,.27],l_=Math.hypot(.868,.497);
export const REPERE={O:[555.55,226.5],A:[-.497/l_,.868/l_],B:[.868/l_,.497/l_]};
export const SANS=new Set([307539769,307539783,662908308,307539790]); // maisons du plan remplacees par ce modele

export function santaCroceDehors({S,W,statues}){
  const T=atelier({S,W,statues},{...REPERE,ROOF:W.ROOFC[0]}),{P,sec,mur,pierre,arch,versant,tuile,lancette,oculus,paroi,lesene,rampArcs,quad,gablets,marche,tronc,arcade}=T,o={c:MUR};
  const croix=(f,a,y,r,z=0)=>{ f.m(ma,[.66,.56,.40]);f.box(a-.10*r,a+.10*r,y-r,y+r,z,z+.06);f.box(a-.72*r,a+.72*r,y+.16*r,y+.36*r,z,z+.06); };
  // contour en dents de scie : liste [a,y] de gauche a droite
  const scie=(L,bas,pts)=>[[-L,bas],[L,bas],...pts.slice().reverse()];
  const chaperon=(f,pts)=>{ f.m(LAY.roof,W.ROOFC[0]);for(let i=0;i<pts.length-1;i++){const[a,y]=pts[i],[b,z]=pts[i+1],s=z>y?-1:1;f.p([[a,y+.02,-.1],[b,z+.02,-.1],[b,z+.02,.34],[a,y+.02,.34]],[0,1,0]);f.p([[a,y-.16,.34],[b,z-.16,.34],[b,z+.02,.34],[a,y+.02,.34]],[0,0,1]);f.p([[a,y-.16,0],[b,z-.16,0],[b,z-.16,.34],[a,y-.16,.34]],[0,-1,0]);} };
  // ================= NEF ET BAS-COTES : sept travees, un pignon par travee
  const B0=.9,B1=93,N=7,s=(B1-B0)/N,AE=20,AN=8.8,YV=17.5,YP=20.9,YN=30,YF=34.8,BF=103.6;
  for(const k of[-1,1]){ const L=(B1-B0)/2,or=(u,v)=>k>0?[u,v]:[v,u],z=[];for(let i=0;i<=N;i++){z.push([-L+i*s,YV]);if(i<N)z.push([-L+(i+.5)*s,YP]);}
    for(let j=0;j<2;j++){ const b0=B0+j*L,b1=b0+L,g=sec(k*15,b0+L/2),n=z.filter(p=>p[0]>-L+j*L-.01&&p[0]<-L+(j+1)*L+.01).map(p=>[p[0]-(j-.5)*L,p[1]]),c=[]; for(let i=0;i<N;i++){const m=-L+(i+.5)*s-(j-.5)*L;if(m>-L/2&&m<=L/2)c.push(m);}
      // le mur est symetrique : meme dessin des deux cotes
      const Z=k>0?n:n.map(p=>[-p[0],p[1]]).reverse(),f=paroi(g,...or([k*AE,b0],[k*AE,b1]),scie(L/2,-.3,Z),c.map(m=>k>0?m:-m).filter(m=>Math.abs(m)<L/2-1.5).map(m=>lancette(m,11.1,1.05,5.0)),{...o,t:YP,trou:YV});chaperon(f,Z);
      for(const p of Z)if(p[1]===YV&&Math.abs(p[0])<L/2-.3)lesene(f,p[0],1.0,0,YV-.2,.22); }
    // baie de la travee centrale, a cheval sur les deux moities
    { const f=mur(sec(k*15,47),...or([k*AE,B0],[k*AE,B1]));f.m(ma,[.47,.40,.30]);bande(f,dec(og(1.05,5,1.31,8),0,11.1),dec(og(1.5,5.6,1.7,8),0,11.1),0,.06);verre(f,dec(og(1.05,5,1.31,8),0,11.1),.02,1,1); }
    for(let i=0;i<N;i++){ const g=sec(k*14,B0+(i+.5)*s),b=B0+i*s,m=b+s/2;for(const e of[b,b+s])versant(g,[k*(AE+.25),e,YV],[k*(AN-.1),e,YV],[k*(AN-.1),m,YP],[k*(AE+.25),m,YP]); }
    for(let j=0;j<2;j++){ const b0=B0+j*51.35,b1=b0+51.35,g=sec(k*7,b0+25),c=[];for(let i=0;i<N;i++){const m=B0+(i+.5)*s-(b0+b1)/2;if(Math.abs(m)<24.5)c.push(k>0?m:-m);}const f=paroi(g,...or([k*AN,b0],[k*AN,b1]),YN,c.map(m=>lancette(m,22.6,.78,5.0)),{...o,t:YN,bas:17});f.m(ma,PIC).cor(-f.l,f.l,YN-.45,.45,.5);versant(g,[k*(AN+.75),b0-(j?0:.0),YN-.05],[k*(AN+.75),b1+(j?.5:0),YN-.05],[0,b1+(j?.5:0),YF],[0,b0,YF]); } }
  { const f=mur(sec(0,-1),[-20.6,0],[20.6,0]);revers(f,[[-20.6,0],[20.6,0],[20.6,20],[13.9,27.4],[8.9,22],[8.9,30],[0,38.8],[-8.9,30],[-8.9,22],[-13.9,27.4],[-20.6,20]],-.08); }
  { const g=sec(0,104),f=paroi(g,[AN,BF],[-AN,BF],[[-AN,20],[AN,20],[AN,YN],[0,YF],[-AN,YN]],[oculus(0,31.2,.8)],{...o,t:YF});f.m(LAY.plaster,[.66,.53,.32]);rampArcs(f,AN-.3,YN,YF,OCRE,LAY.plaster); }
  // ================= TRANSEPT
  const T1=BF,TM=(B1+T1)/2,TL=(T1-B1)/2,YT=23,YS=27.8,AX=[-30.9,29.8];
  for(const k of[-1,1]){ const X=k>0?AX[1]:AX[0],g=sec(X*.75,TM),u=[X,B1],v=[X,T1],f=paroi(g,...(k>0?[u,v]:[v,u]),T.pignon(TL,YT,YS),k>0?[oculus(0,17.6,1.72)]:[oculus(0,20.4,.95),lancette(0,13.2,.7,4.2)],{...o,t:YS,trou:YT});chaperon(f,[[-TL,YT],[0,YS],[TL,YT]]);croix(f,0,25.6,.75);for(const a of[-TL+.45,TL-.45])lesene(f,a,.9,0,YT-.3,.22);
    const a0=k*AN,w=(y)=>k>0?[[a0,B1],[X,B1]]:[[X,B1],[a0,B1]],q=paroi(g,...w(),YT,[],{...o,t:YT,bas:k>0?11:12});q.m(ma,PIC).cor(-q.l,q.l,YT-.4,.4,.4);versant(g,[a0-k*.1,B1-.55,YT-.1],[X+k*.3,B1-.55,YT-.1],[X+k*.3,TM,YS],[a0-k*.1,TM,YS]);versant(g,[a0-k*.1,T1+.1,YT],[X+k*.3,T1+.1,YT],[X+k*.3,TM,YS],[a0-k*.1,TM,YS]); }
  // mur oriental : deux rangs de pignons, hauts (transept) et bas (chapelles)
  const BC=114,sud=[[9.4,19.6],[13.5,16.2],[17.55,20.2],[21.6,16.2],[25.7,20.2],[29.8,16.2]],nord=[[-29,16.2],[-26.9,18.6],[-24.9,16.2],[-20.8,20.2],[-16.7,16.2],[-12.6,20.2],[-8.5,16.2],[-4.4,19.6]];
  for(const [pts,ch] of[[sud,[11.5,15.5,19.6]],[nord,[-26.9,-22.8,-18.8,-14.6,-10.5,-6.5]]]){ const a0=pts[0][0],a1=pts.at(-1)[0],c=(a0+a1)/2,L=(a1-a0)/2,g=sec(c,109),Z=pts.map(p=>[c-p[0],p[1]]).reverse();
    const f=paroi(g,[a1,BC],[a0,BC],scie(L,-.3,Z),ch.map(a=>lancette(c-a,6.2,.72,6.0)),{...o,t:20.2,trou:16.2});chaperon(f,Z);f.m(LAY.ashlar,[.40,.32,.23]).box(-L,L,0,1.7,0,.16,{bottom:false}); for(const p of Z)if(p[1]===16.2&&Math.abs(p[0])<L-.3){lesene(f,p[0],.55,0,16,.16);f.m(ma,[.12,.11,.10]).box(p[0]-.05,p[0]+.05,0,16,.16,.28);}
    for(let i=0;i<pts.length-1;i++){const[u,y]=pts[i],[v,z]=pts[i+1],q=(a,b,h)=>[a,b,h];versant(g,...(y<z?[q(u,BC+.3,y),q(u,T1,y),q(v,T1,z),q(v,BC+.3,z)]:[q(v,BC+.3,z),q(v,T1,z),q(u,T1,y),q(u,BC+.3,y)]));}
    // rang haut
    const H=pts.map(([a,y])=>[a,y<17?YT:y>19?26.4:24.9]),Zh=H.map(p=>[c-p[0],p[1]]).reverse(),h=paroi(g,[a1,T1],[a0,T1],scie(L,15,Zh),pts.filter(p=>p[1]>18&&Math.abs(c-p[0])<L-1).map(p=>lancette(c-p[0],19.2-(p[1]<19?.4:0),.55,3.3)),{...o,t:26.4});chaperon(h,Zh);for(const p of Zh)if(p[1]>26&&Math.abs(p[0])<L-1)croix(h,p[0],24.4,.72);
    for(let i=0;i<H.length-1;i++){const[u,y]=H[i],[v,z]=H[i+1],lo=y<z?[u,y]:[v,z],hi=y<z?[v,z]:[u,y];tuile(g,[lo[0],T1+.3,lo[1]],[hi[0],T1+.3,hi[1]],[hi[0],TM+TL*(YS-hi[1])/(YS-YT),hi[1]]);} }
  { const g=sec(29,108),f=paroi(g,[29.8,T1],[29.8,BC],16.2,[lancette(0,7,.7,5)],{...o,t:16.2}); }
  // ================= CHAPELLE NICCOLINI ET CORPS DU FLANC NORD
  { const g=sec(-34,109),c=[[-29,BC],[-39.3,BC],[-39.3,T1],[-30.9,T1]],y=15.4;for(let i=0;i<3;i++){const f=paroi(g,c[i],c[i+1],y,i===1?[lancette(0,9.0,.95,3.6)]:[],{...o,t:y});f.m(LAY.ashlar,[.46,.37,.26]).cor(-f.l,f.l,y-.5,.5,.45);if(i===1){f.cor(-f.l,f.l,7.4,.35,.25);for(const a of[-f.l+.5,f.l-.5])f.box(a-.5,a+.5,0,y-.5,0,.25);f.m(LAY.marble,[.50,.47,.41]);for(const e of[-1,1])f.box(e*1.05,e*1.5,0,4.3,0,.3);f.box(-1.7,1.7,4.3,4.9,0,.42);f.cor(-1.8,1.8,4.9,.3,.25,.3);f.door(0,0,1.05,4.3,.06,[.13,.08,.05],LAY.wood,4);}}
    const e=[[-28.8,T1-.3],[-28.8,BC+.4],[-39.8,BC+.4],[-39.8,T1-.3]].map(p=>[...p,y+.02]),m=[-34.3,108.8,18.0];for(let i=0;i<4;i++)tuile(g,e[i],e[(i+1)%4],m); const q=P(-34.3,108.8);g.mat(LAY.plaster,[.60,.52,.38]);g.ngon(q[0],q[1],2.5,8,16,19.0,.3);g.mat(ma,SER).ngon(q[0],q[1],2.75,8,18.8,19.15,.3);g.mat(LAY.roof,W.ROOFC[0]).ngon(q[0],q[1],2.85,8,19.15,20.9,.3,.6);g.mat(ma,[.62,.59,.52]);g.ngon(q[0],q[1],.55,8,20.8,22.4,.3);g.ngon(q[0],q[1],.75,8,22.4,22.6,.3);g.ngon(q[0],q[1],.6,8,22.6,23.9,.3,.05);
    const g2=sec(-31,90),h=12.3,r=[[-30.9,T1],[-39,T1],[-38.4,82.1],[-20,82.1]];for(let i=0;i<3;i++){const f=paroi(g2,r[i],r[i+1],h,i===1?[lancette(-5.5,7.4,.8,2.5,.85),lancette(4.5,7.4,.8,2.5,.85),lancette(0,2.2,.6,2.2,.65)]:i===2?[lancette(4.6,7.4,.8,2.5,.85)]:[],{...o,t:h});f.m(LAY.brick,[.40,.18,.12]).cor(-f.l,f.l,h-.4,.4,.35);}
    versant(g2,[-39.4,81.7,h],[-39.9,T1,h],[-30.9,T1,15.2],[-30.9,81.7,15.2]);versant(g2,[-30.9,81.7,15.2],[-20,81.7,15.2],[-20,B1,16.4],[-30.9,B1,16.4]);{const f=mur(g2,[-38.4,82.1],[-20,82.1]);pierre(f,MUR).sheet([[-f.l,h],[f.l,h],[f.l,15.2],[-f.l+7.5,15.2]],[],0);} }
  // ================= CHOEUR A PANS
  { const g=sec(2.5,114),V=28.4,Y=32,K=[2.5,109.8,32.1],c=[[9.4,T1],[9.4,116],[5.9,121.2],[-.9,121.2],[-4.4,116],[-4.4,T1]],O=[2.5,115.4,32.1];
    for(let i=0;i<5;i++){ const lat=i===0||i===4,f=paroi(g,c[i],c[i+1],[[0,0]],[],{...o}),L=f.l,pr=[[-L,V],[0,Y],[L,V]]; const q=paroi(g,c[i],c[i+1],scie(L,-.3,pr),lat?[{...lancette((i?-1:1)*3.1,8.2,.88,17.5,1.25)},oculus(0,28.6,.5)]:[lancette(0,7.2,i===2?1.0:.9,19.6,1.3),oculus(0,28.9,.42)],{...o,t:Y,trou:V});chaperon(q,pr);croix(q,0,30.5,.62);
      const m=[(c[i][0]+c[i+1][0])/2,(c[i][1]+c[i+1][1])/2,Y],a=[...c[i],V],b=[...c[i+1],V];if(lat){const R=[2.5,T1,32.1];tuile(g,a,m,i?O:R);tuile(g,a,i?O:R,K);tuile(g,a,K,m);tuile(g,b,m,K);tuile(g,b,K,i?R:O);}else{tuile(g,a,m,O);tuile(g,m,b,O);}
      q.m(LAY.ashlar,[.40,.32,.23]).box(-L,L,0,2.2,0,.2,{bottom:false}); }
    for(const p of c.slice(1,5)){g.mat(LAY.oldstone,[.44,.34,.23]);quad(g,p[0],p[1],.5,-.2,V-.2);const w=P(...p);g.mat(ma,[.10,.09,.08]).ngon(w[0]+.5,w[1],.07,6,0,V,0);} }
  clocher(sec(24.4,118),T);
  // ================= PORTIQUE DES PINZOCHERE (nord)
  { const g=sec(-23,40),n=11,A_=-25.1,F0=[A_,82],F1=[A_,3.1],f=mur(g,F0,F1),sp=f.L/n,yc=5.7,V=9.15,Y=10.75,haute=8,dy=i=>i===haute?.75:0; const h=[];for(let i=0;i<=n;i++){const a=-f.l+i*sp;if(i===haute){h.push([a-.001,V],[a+.001,V+.75]);}else if(i===haute+1){h.push([a-.001,V+.75],[a+.001,V]);}else h.push([a,V]);if(i<n)h.push([a+sp/2,Y+(i===haute?.95:0)]);}
    arcade(f,n,1.9,yc,h,{c:OCRE,voute:4.9,dy});chaperon(f,h.filter((p,i,t)=>!i||Math.abs(p[0]-t[i-1][0])>.01));
    f.m(LAY.plaster,OCRE).box(-f.l,f.l,.35,1.75,-.45,0);f.m(LAY.ashlar,[.42,.38,.31]);f.box(-f.l,f.l,0,.4,-.5,.10);f.box(-f.l,f.l,1.75,1.9,-.55,.10);
    f.m(ma,[.06,.06,.055]);for(let i=0;i<n;i++){const a=-f.l+i*sp;f.box(a+.25,a+sp-.25,3.0,3.05,-.25,-.20);f.box(a+.25,a+sp-.25,2.45,2.48,-.24,-.21);for(let x=a+.35;x<a+sp-.25;x+=.34)f.box(x-.012,x+.012,1.9,3.15,-.24,-.21,{top:false});}
    // sol, versants, pignon d'entree
    { const q=[[A_+.4,3.2],[AE*-1,3.2],[AE*-1,82],[A_+.4,82]].map(p=>P(...p));g.mat(LAY.slabs,[.36,.33,.28]).cap(q,.8); }
    for(let i=0;i<n;i++){ const b0=82-i*sp,b1=b0-sp,m=(b0+b1)/2,u=i===haute?.75:0,y=V+u,t=Y+(u?.95:0);for(const b of[b0,b1])versant(g,[A_-.3,b,y],[-AE,b,y],[-AE,m,t],[A_-.3,m,t]); }
    const e=mur(g,[A_,3.1],[-20.2,3.1]);arcade(e,1,1.9,yc,[[-e.l,V],[0,Y],[e.l,V]],{c:OCRE,e:.45});e.m(LAY.plaster,OCRE).box(-e.l,e.l,.35,1.9,-.45,0);e.m(LAY.ashlar,[.42,.38,.31]).box(-e.l,e.l,0,.4,-.45,.1);chaperon(e,[[-e.l,V],[0,Y],[e.l,V]]);
    // ecussons et pierres tombales sur le mur du fond
    const w=mur(g,[-AE-.02,82],[-AE-.02,3.1]);for(let i=0;i<22;i++){const a=-w.l+1.8+i*3.5;w.m(LAY.carved,[.52,.48,.40]).box(a-.45,a+.45,2.6,3.9,0,.10);}
    f.m(LAY.slabs,[.40,.38,.33]);marche(f,-f.l,f.l,.55,4,.17,.38); }
  // ================= LOGGIA DU PREMIER CLOITRE (sud)
  { const g=sec(24,42),f=mur(g,[27.2,8.3],[27.2,78]),st=3.2,yc=6.7,Y=10;pierre(f,MUR).box(-f.l,f.l,0,st,-.5,0);f.m(ma,SER).box(-f.l,f.l,st,st+.16,-.6,.10);arcade(f,13,st+.16,yc,[[-f.l,Y],[f.l,Y]],{c:[.66,.57,.42],voute:6.9,rc:.19});
    f.m(ma,SER);for(let i=0;i<13;i++){const m=-f.l+(i+.5)*f.L/13,r=f.L/26-.24,a=[],b=[];for(let j=0;j<=14;j++){const t=PI*(1-j/14);a.push([m+Math.cos(t)*r,yc+Math.sin(t)*r]);b.push([m+Math.cos(t)*(r+.2),yc+Math.sin(t)*(r+.2)]);}bande(f,a,b,0,.05);}
    { const q=[[19.8,3.2],[26.8,3.2],[26.8,93],[19.8,93]].map(p=>P(...p));g.mat(LAY.slabs,[.36,.30,.24]).cap(q,st); } const w=mur(g,[20.05,8],[20.05,78]);w.m(LAY.plaster,[.46,.27,.17]).p([[-w.l,st,.02],[w.l,st,.02],[w.l,Y,.02],[-w.l,Y,.02]],[0,0,1],[[-w.l,0],[w.l,0],[w.l,7],[-w.l,7]]);for(let i=0;i<20;i++){const a=-w.l+2+i*3.5;w.m(LAY.carved,[.56,.52,.44]).box(a-.5,a+.5,5.2,6.3,.02,.12);}
    versant(g,[28.1,8,Y-.05],[28.1,78.3,Y-.05],[AE-.1,78.3,11.0],[AE-.1,8,11.0]);
    const c=[[20,3.1],[25.8,3.1],[25.8,8.3],[27.2,8.3]],pl={c:[.62,.53,.38],t:9.6};for(let i=0;i<3;i++){const e=mur(g,c[i],c[i+1]);e.m(LAY.plaster,pl.c,9.6).sheet([[-e.l,-.3],[e.l,-.3],[e.l,9.6],[-e.l,9.6]],[],0);e.m(ma,SER).cor(-e.l,e.l,9.2,.4,.35);if(!i){for(const k of[-1,1])e.box(k*1.0,k*1.35,0,3.6,0,.16);e.box(-1.5,1.5,3.6,4.1,0,.24);e.door(0,0,1,3.6,.04,[.15,.09,.055],LAY.wood,4);}}versant(g,[26.2,2.7,9.6],[26.2,8.4,9.6],[AE,8.4,10.9],[AE,2.7,10.9]);
    const d=[[27.2,78],[29.8,78],[29.8,93],[20,93]];for(let i=0;i<2;i++){const e=paroi(g,d[i],d[i+1],11,i?[lancette(0,6,.6,2.6)]:[],{...o,t:11});}versant(g,[30.2,77.7,11],[30.2,93,11],[AE,93,12.4],[AE,77.7,12.4]); }
  pazzi(sec(39,80),T,W);
}

function clocher(g,T){ const {P,mur,quad,tronc,lancette}=T,a=24.4,b=116.85,c=P(a,b),PI_=[.49,.385,.26],co=s=>[[a-s,b-s],[a+s,b-s],[a+s,b+s],[a-s,b+s]],faces=(s,fn)=>{const q=co(s);for(let i=0;i<4;i++)fn(mur(g,q[i],q[(i+1)%4]),i);};
  const pan=(f,y0,y1,H,t=78)=>f.m(LAY.ashlar,PI_,0).sheet([[-f.l,y0],[f.l,y0],[f.l,y1],[-f.l,y1]],H,0),corn=(s,y,h,out)=>faces(s,f=>{f.m(LAY.marble,[.50,.40,.28]).cor(-f.l,f.l,y,h,out);});
  // souche : grande niche ogivale sur chaque face
  faces(3.05,(f,i)=>{ const h=dec(og(1.25,13.2,1.6,10),0,9);pan(f,-.3,25.6,i?[h]:[]);if(!i)return;bande(f,h,dec(og(1.6,13.8,2.0,10),0,9),0,.10);f.m(LAY.ashlar,PI_);tranche(f,h,0,-1.0);f.m(LAY.ashlar,[.30,.235,.16]).sheet(h,[],-1.0);f.m(ma,[.02,.018,.016]).sheet(dec(og(.35,3.2,.45,5),0,14),[],-.98); }); corn(3.05,25.4,.9,.55);g.mat(LAY.ashlar,PI_).cap(co(3.05).map(p=>P(...p)),26.3,1);
  // deuxieme etage : lancette et oculus
  faces(2.72,f=>{ const h=dec(og(.62,7.2,.8,8),0,30.2),q=rond(0,41.2,.68,20);pan(f,26.3,44.4,[h,q]);bande(f,h,dec(og(.95,7.7,1.1,8),0,30.2),0,.12);f.m(LAY.ashlar,PI_);tranche(f,h,0,-.7);f.m(ma,[.02,.018,.016]).sheet(h,[],-.7);couronne(f.m(ma,[.50,.40,.28]),0,41.2,.68,.95,0,.10,20);tranche(f,q,0,-.5,1,true);f.m(ma,[.02,.018,.016]).sheet(q,[],-.5);f.m(LAY.ashlar,[.52,.41,.28]);for(const k of[-1,1])f.box(k*2.72,k*2.2,26.3,44.4,0,.14,{bottom:false}); }); corn(2.72,44.2,.75,.5);g.mat(LAY.ashlar,PI_).cap(co(2.72).map(p=>P(...p)),44.95,1);
  // chambre des cloches : baies geminees ouvertes sous gables
  faces(2.6,f=>{ const h=dec(og(1.32,6.4,1.7,9),0,45.8);pan(f,44.9,53.2,[h]);bande(f,h,dec(og(1.62,6.95,2.0,9),0,45.8),0,.14);f.m(LAY.ashlar,PI_);tranche(f,h,0,-.6);f.m(ma,[.52,.42,.29]).col(0,45.8,49.9,.13,-.3,{cc:[.52,.42,.29],n:8});for(const k of[-1,1])bande(f,dec(og(.5,1.5,.62,6),k*.66,49.4).slice(1,-1),dec(og(.64,1.75,.78,6),k*.66,49.4).slice(1,-1),-.38,-.22);
    for(const k of[-1,1])f.m(ma,[.52,.42,.29]).col(k*2.45,45.2,53,.16,.10,{cc:[.52,.42,.29],n:8});f.m(LAY.ashlar,PI_).sheet([[-2.75,53.1],[2.75,53.1],[0,59.6]],[],.12);f.m(ma,[.52,.42,.29]);for(const k of[-1,1]){f.p([[k*2.75,53.1,.3],[0,59.6,.3],[0,60.1,.3],[k*3.0,53.1,.3]],[0,0,1]);f.p([[k*3.0,53.1,.3],[0,60.1,.3],[0,60.1,-2.3],[k*3.0,53.1,-.3]],[k*6.5,2.8,0]);}couronne(f,0,55.2,.42,.62,.12,.24,16);f.m(ma,[.02,.018,.016]).sheet(rond(0,55.2,.42,14),[],.14);f.m(ma,[.60,.50,.35]).box(-.08,.08,56.7,58,.12,.2);f.box(-.38,.38,57.3,57.46,.12,.2); });
  g.mat(ma,[.03,.026,.022]);quad(g,a,b,1.5,45,53);g.mat(LAY.ashlar,PI_).cap(co(2.6).map(p=>P(...p)),53.15,-1);
  // fleche, galerie, lanternon
  g.mat(LAY.ashlar,[.50,.39,.27]);tronc(g,a,b,2.55,1.02,53,66.8);g.mat(LAY.ashlar,[.52,.42,.29]);g.ngon(c[0],c[1],1.35,8,66.4,67.5,.13,1.95,false);g.ngon(c[0],c[1],1.95,8,67.5,68.7,.13);g.ngon(c[0],c[1],2.05,8,68.7,68.85,.13);for(let i=0;i<8;i++){const t=.13+i*PI/4+PI/8,x=c[0]+Math.cos(t)*1.62,z=c[1]+Math.sin(t)*1.62;g.mat(ma,[.05,.04,.03]).box(x,66.75,z,.5,.5,.5,-t);}
  g.mat(LAY.ashlar,[.52,.42,.29]);g.ngon(c[0],c[1],.92,8,68.7,72.2,.13);g.ngon(c[0],c[1],1.12,8,72.2,72.5,.13);g.ngon(c[0],c[1],.98,8,72.5,76.9,.13,.1);for(let i=0;i<8;i++){const t=.13+i*PI/4+PI/8,x=c[0]+Math.cos(t)*.86,z=c[1]+Math.sin(t)*.86;g.mat(ma,[.03,.025,.02]).box(x,69.5,z,.02,1.9,.3,-t);}
  g.mat(ma,[.55,.42,.16]);g.lathe(c[0],c[1],[[.06,76.7],[.26,77.0],[.06,77.3],[.03,78.5]],8); }

// Chapelle des Pazzi : portique a six colonnes, grand arc central, tambour a oculi et toit conique
function pazzi(g,T,W){ const {P,mur,versant,tuile}=T,C_=[.68,.60,.46],c=[29.8,48.2],m=39,b0=70.5,b1=75.6,f=mur(g,[c[0],b0],[c[1],b0]),L=f.l,y0=.75,yc=5.9,r=1.95,se=f=>f.m(ma,SER);
  const s=(L-.35-2.35)/2,X=[-2.35-2*s,-2.35-s,-2.35,2.35,2.35+s,2.35+2*s],arc=(R,n=16)=>Array.from({length:n+1},(_,k)=>{const t=PI-PI*k/n;return[Math.cos(t)*R,6.35+Math.sin(t)*R];});
  f.m(LAY.slabs,[.42,.39,.33]).box(-L,L,0,y0,-5,.9);for(const x of X)se(f).col(x,y0,yc,.33,-.4,{cc:SER,n:14}); se(f).box(-L,-2.0,yc,6.35,-.75,0);f.box(2.0,L,yc,6.35,-.75,0);
  f.m(LAY.plaster,C_).sheet([[-L,6.35],[-r-.35,6.35],...arc(r+.35),[r+.35,6.35],[L,6.35],[L,10],[-L,10]],[],-.06);bande(se(f),arc(r),arc(r+.38),-.75,0);f.cor(-L,L,9.7,.55,.45,-.06);f.box(-L,L,6.35,6.6,-.06,.02);for(let k=0;k<2;k++)for(const e of[-1,1])for(let i=0;i<3;i++){const x=e*(3.2+i*2.0);f.frame(x-.85,x+.85,6.85+k*1.45,8.1+k*1.4,-.06,.10,SER,.05);}
  for(let i=0;i<=8;i++)se(f).col(-L+.3+i*(2*L-.6)/8,10.3,12.3,.12,-.4,{cc:SER,n:8});versant(g,[c[0]-.5,b0-.7,12.35],[c[1]+.5,b0-.7,12.35],[c[1]+.5,b1+.6,14.2],[c[0]-.5,b1+.6,14.2]);{const q=[[c[0],b0],[c[1],b0],[c[1],b1],[c[0],b1]].map(p=>P(...p));g.mat(LAY.plaster,[.62,.55,.42]).cap(q,9.9,-1);g.cap(q,10.3,1);}
  const q=[[c[0],90.4],[c[0],b1],[c[1],b1],[c[1],90.4]],Y=14.2;for(let i=0;i<4;i++){const e=mur(g,q[i],q[(i+1)%4]);e.m(LAY.plaster,C_,Y).sheet([[-e.l,-.3],[e.l,-.3],[e.l,Y],[-e.l,Y]],[],0);se(e).cor(-e.l,e.l,Y-.5,.5,.45);if(i===1){for(const x of[-6.4,-3.6,3.6,6.4]){e.m(ma,VIT).sheet([[x-.5,2.4],[x+.5,2.4],...[0,1,2,3,4,5,6].map(k=>[x+.5*Math.cos(k*PI/6),5.0+.5*Math.sin(k*PI/6)])],[],.03);e.frame(x-.62,x+.62,2.3,5.7,.03,.12,SER,.06);}e.door(0,y0,1.05,4.1,.05,[.16,.09,.05],LAY.wood,5);se(e);for(const k of[-1,1])e.box(k*1.05,k*1.45,y0,5,0,.2);e.cor(-1.6,1.6,4.9,.5,.3);}}
  const e=[[c[0]-.5,b1-.5],[c[1]+.5,b1-.5],[c[1]+.5,90.9],[c[0]-.5,90.9]].map(p=>[...p,Y]),K=[m,83,17.2];for(let i=0;i<4;i++)tuile(g,e[i],e[(i+1)%4],K);
  const w=P(m,82.8);g.mat(LAY.plaster,C_).ngon(w[0],w[1],5.6,24,14.4,18.3,0);g.mat(ma,SER).ngon(w[0],w[1],5.85,24,18.2,18.6,0);g.mat(ma,VIT);for(let i=0;i<12;i++){const t=(i+.5)/12*2*PI,x=w[0]+Math.cos(t)*5.56,z=w[1]+Math.sin(t)*5.56;g.box(x,16.3,z,.12,1.05,1.05,-t);}g.mat(LAY.roof,W.ROOFC[0]).ngon(w[0],w[1],6.2,24,18.55,23.0,0,.8);
  g.mat(ma,[.66,.62,.54]);g.ngon(w[0],w[1],.95,8,22.8,23.2);g.ngon(w[0],w[1],.45,8,23.2,25.0);g.ngon(w[0],w[1],.85,8,25.0,25.2);g.ngon(w[0],w[1],.78,8,25.2,27.2,0,.05);g.mat(ma,[.55,.42,.16]).lathe(w[0],w[1],[[.05,27.1],[.2,27.35],[.05,27.6],[.02,28.4]],8);
  const a=[[42.2,90.4],[42.2,96.8],[36.9,96.8],[36.9,90.4]];for(let i=0;i<3;i++){const n=mur(g,a[i],a[i+1]);n.m(LAY.plaster,C_,11).sheet([[-n.l,-.3],[n.l,-.3],[n.l,11],[-n.l,11]],[],0);}const d=[[42.6,90],[42.6,97.2],[36.5,97.2],[36.5,90]].map(p=>[...p,11]);for(let i=0;i<4;i++)tuile(g,d[i],d[(i+1)%4],[39.5,92.5,12.9]); }
