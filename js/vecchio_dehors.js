// Palazzo Vecchio vu de derriere : Salone dei Cinquecento et ses deux pignons, corps d'Ammannati et Buontalenti sur la via dei Leoni,
// terrasse de Saturne au sud, cour, toits. D'apres photographies (via dei Leoni, piazza del Grano, palazzo Gondi, clocher de Giotto).
import { LAY } from './materials.js';
import { offset, cw } from './geo.js';
import { atelier, tranche, VIT, SER, BRI, PIC } from './batisseur.js';
import { cintre, travees } from './brunelleschi.js';
const ma=LAY.marble,PIERRE=[.45,.35,.225],CREME=[.76,.68,.52],BL=[.72,.68,.60],NOIR=[.024,.026,.029],MET=[.10,.095,.085];
// fenetres a meneaux, grilles et baies cintrees posees en applique
const grille=(f,a,w,y,h,o)=>{ f.m(ma,MET);for(let i=1;i<6;i++)f.box(a-w+i*w/3-.015,a-w+i*w/3+.015,y,y+h,o,o+.03);for(let j=1;j<h/.35;j++)f.box(a-w,a+w,y+j*.35-.015,y+j*.35+.015,o,o+.03); };
const croisee=(f,a,w,y,h,o)=>{ f.m(ma,VIT).box(a-w,a+w,y,y+h,o,o+.02);f.m(LAY.wood,[.30,.26,.20]);f.box(a-.05,a+.05,y,y+h,o+.02,o+.07);f.box(a-w,a+w,y+h*.62-.05,y+h*.62+.05,o+.02,o+.07);for(const s of[-1,1])f.box(a+s*(w-.07),a+s*w,y,y+h,o+.02,o+.07); };
export const fen=(f,a,w,y,h,{c=PIERRE,e=.28,o=0,cor=0,app=0,gr=0}={})=>{ f.m(ma,c.map(v=>v*1.08));for(const s of[-1,1])f.box(a+s*w,a+s*(w+e),y,y+h+e,o,o+.16);f.box(a-w,a+w,y+h,y+h+e,o,o+.16);f.box(a-w-e-.1,a+w+e+.1,y-.22,y,o,o+.26);if(cor){f.box(a-w-e,a+w+e,y+h+e,y+h+e+.4,o,o+.12);f.cor(a-w-e-.15,a+w+e+.15,y+h+e+.4,.34,.42,o);}if(app)for(const s of[-1,1])f.box(a+s*(w-.05),a+s*(w+.25),y-.8,y-.22,o,o+.2);croisee(f,a,w,y,h,o);if(gr)grille(f,a,w,y,h,o+.10); };
export const arc=(f,a,w,y,h,{c=PIC,o=0,e=.3}={})=>{ f.m(ma,VIT).fill(a,y,w,h,o+.02,false,10);f.m(ma,c).arc(a,y,[w+e,h+e,o+.12],[w,h,o+.12],false,10);f.arc(a,y,[w+e,h+e,o],[w+e,h+e,o+.12],false,10);f.box(a-w-e,a+w+e,y-.2,y,o,o+.2);f.m(LAY.wood,[.30,.26,.20]);f.box(a-.04,a+.04,y,y+h,o+.02,o+.07);f.box(a-w,a+w,y+h-w-.04,y+h-w+.04,o+.02,o+.07); };
export function palazzoVecchioDehors({S,W,statues},F0){
  const T=atelier({S,W,statues},{O:[0,0],A:[1,0],B:[0,1],ROOF:W.ROOFC[1]}),{mur,tuile}=T,H=27.6;
  const mi=(p,q)=>S((p[0]+q[0])/2,(p[1]+q[1])/2);
  // ---- mur a bossage des architectes du duc
  const bossage=(f,l0,l1,n)=>{ f.m(LAY.rustic,PIERRE,24).sheet([[l0,-.3],[l1,-.3],[l1,H],[l0,H]],[],0);f.m(LAY.ashlar,PIERRE);f.box(l0,l1,0,.9,0,.30,{bottom:false});f.cor(l0,l1,.9,.2,.1,.24);f.m(ma,PIERRE.map(v=>v*1.06));f.box(l0,l1,11.5,11.85,0,.14);f.cor(l0,l1,12.3,.45,.36);f.cor(l0,l1,21.2,.3,.22);
    for(let i=0;i<n;i++){const a=l0+(i+.5)*(l1-l0)/n;fen(f,a,.62,1.9,1.3,{gr:1,e:.22});fen(f,a,.78,5.0,2.5,{gr:1});fen(f,a,.6,9.3,1.0,{e:.2});fen(f,a,.85,13.6,3.0,{cor:1,app:1});fen(f,a,.62,18.9,1.05,{e:.2});fen(f,a,.70,22.4,2.5,{e:.2});} };
  const N0=[119,134.2],N1=[123.1,134.6],NE=[174.6,141.6],E1=[150.2,193.8],SE=[132.7,216],SO=[110.2,198.2],NO=[93.1,134.2],SW=[83.7,186.3];
  const coin=(p,y0,y1,c=PIERRE)=>{};
  { const f=mur(mi(NE,N1),NE,N1);bossage(f,-f.l,f.l,10);const e=mur(mi(N1,N0),N1,N0);e.m(LAY.rustic,PIERRE,24).sheet([[-e.l,-.3],[e.l,-.3],[e.l,H],[-e.l,H]],[],0); }
  { const f=mur(mi(E1,NE),E1,NE);bossage(f,-f.l,f.l,11);f.m(ma,MET).box(-.04,.04,11,20,.5,.58); }
  // angle sud-est : bossage en bas, enduit creme, fenetres a fronton, loggia de Saturne
  for(const[p,q,sud]of[[SE,E1,0],[SO,SE,1]]){ const f=mur(mi(p,q),p,q),l=f.l,n=sud?5:5,s=2*l/n;f.m(LAY.oldstone,PIERRE,24).sheet([[-l,-.3],[l,-.3],[l,12],[-l,12]],[],0);
    const lo=sud?[l-9.2,l-.9]:[-l+.9,-l+6.2],C=[[-l,12],[l,12],[l,H],[-l,H]],tr=[[lo[0],23.2],[lo[1],23.2],[lo[1],26.9],[lo[0],26.9]];f.m(LAY.plaster,CREME,0).sheet(C,[tr],0);tranche(f.m(LAY.plaster,CREME.map(v=>v*.9)),tr,0,-3,1,true);f.m(LAY.plaster,[.50,.42,.30]).sheet(tr,[],-3);f.m(ma,SER);const k=sud?3:2;for(let i=1;i<k;i++)f.col(lo[0]+i*(lo[1]-lo[0])/k,23.9,26.9,.2,-.3,{cc:SER,n:12});f.m(LAY.plaster,CREME).box(lo[0],lo[1],23.2,23.9,-.35,0);
    for(let i=0;i<n;i++){const a=-l+(i+.5)*s;arc(f,a,1.05,0,2.9,{o:0});f.m(ma,MET);for(let j=1;j<8;j++)f.box(a-1.05+j*.2625-.015,a-1.05+j*.2625+.015,0,2.4,.03,.08);fen(f,a,.5,5.0,1.0,{e:.2});fen(f,a,.72,8.2,2.4,{cor:1});
      fen(f,a,.85,13.4,3.0,{c:PIERRE});f.m(ma,PIERRE.map(v=>v*1.1));{const w=1.3,y=16.75,R=(w*w+.75*.75)/1.5;for(let j=0;j<8;j++){const t=-Math.asin(w/R)+j*2*Math.asin(w/R)/8,u=t+2*Math.asin(w/R)/8,q=(t,r,o)=>[a+Math.sin(t)*r,y+.75-R+Math.cos(t)*r,o];f.p([q(t,R,.5),q(u,R,.5),q(u,R+.2,.5),q(t,R+.2,.5)],[0,0,1]);f.p([q(t,R+.2,0),q(u,R+.2,0),q(u,R+.2,.5),q(t,R+.2,.5)],[Math.sin(t),Math.cos(t),0]);f.p([q(t,R,0),q(u,R,0),q(u,R,.5),q(t,R,.5)],[0,-1,0]);}f.box(a-w-.1,a+w+.1,y-.12,y+.08,0,.5);}
      arc(f,a,.72,18.9,2.0,{c:PIERRE});if(a<lo[0]-.9||a>lo[1]+.9)arc(f,a,.72,23.3,2.0,{c:PIERRE}); }
    // balcon sur consoles
    f.m(ma,PIERRE);f.box(-l,l,12.2,12.55,0,1.25);f.cor(-l,l,12.05,.2,.15,1.1);for(let i=0;i<=n*3;i++){const a=-l+.3+i*(2*l-.6)/(n*3);f.box(a-.14,a+.14,11.5,12.2,0,.95);}f.m(ma,MET);f.box(-l,l,13.5,13.55,1.14,1.2);for(let a=-l;a<l;a+=.16)f.box(a-.012,a+.012,12.55,13.5,1.155,1.185);
    // chaine d'angle
    const u=sud?[l-1.5,l]:[-l,-l+1.5];f.m(LAY.rustic,PIERRE).box(u[0],u[1],0,12,0,.28);f.m(LAY.ashlar,PIERRE);for(let y=12.7;y<H-.6;y+=.62)f.box(sud?l-.9-(Math.round(y/.62)%2)*.35:-l,sud?l:-l+.9+(Math.round(y/.62)%2)*.35,y,y+.56,0,.10); }
  // ---- Salone dei Cinquecento : deux pignons, grandes baies
  const Y0=26.6,YF=33.4;
  { const f=mur(mi(N0,NO),N0,NO),l=f.l,c=[.47,.36,.235];const G=[[-l,-.3],[l,-.3],[l,Y0],[0,YF],[-l,Y0]];f.m(LAY.oldstone,c,26).sheet(G,[],0);for(const a of[-7.4,0,7.4]){arc(f,a,1.35,20.4,3.9,{c:BRI,e:.4});fen(f,a+1,.8,3.2,2.4,{gr:1});}arc(f,-8.2,.95,7.2,2.6,{c:PIERRE});arc(f,4,.95,7.2,2.6,{c:PIERRE});arc(f,9.3,.95,10.6,3.0,{c:PIERRE});
    // finestrone de Bandinelli
    const a=-3.2;f.m(ma,BL);for(const s of[-1,1]){f.box(a+s*1.75,a+s*2.55,10.4,15.0,0,.45);f.m(LAY.carved,BL).box(a+s*1.68,a+s*2.62,15.0,15.6,0,.55);f.m(ma,BL);}f.box(a-2.8,a+2.8,9.9,10.4,0,.6);f.cor(a-2.8,a+2.8,15.6,.55,.5,.1);f.arc(a,10.4,[2.55,8.0,.45],[1.75,7.1,.45],false,14);f.arc(a,10.4,[2.55,8.0,0],[2.55,8.0,.45],false,14);f.m(ma,VIT).fill(a,10.4,1.75,7.1,.04,false,14);f.m(ma,NOIR);for(let i=1;i<6;i++)f.box(a-1.75+i*.583-.03,a-1.75+i*.583+.03,10.4,16,.04,.12);for(let j=1;j<9;j++)f.box(a-1.7,a+1.7,10.4+j*.7-.03,10.4+j*.7+.03,.04,.12);
    f.m(LAY.brick,[.46,.25,.155]);for(let i=0;i<6;i++){const m=-l+2.4+i*4.1;f.arc(m,16.9,[2.05,2.5,.55],[1.45,1.9,.55],false,10);f.arc(m,16.9,[1.45,1.9,.55],[1.45,1.9,0],false,10);f.box(m-2.05,m-1.45,16.0,16.9,0,.55);f.box(m+1.45,m+2.05,16.0,16.9,0,.55);}f.box(-l+.3,l-.3,19.35,19.65,0,.6);f.m(ma,NOIR).box(-.4,.4,28.6,29.9,0,.02);f.m(LAY.brick,[.46,.25,.155]).frame(-.6,.6,28.4,30.1,0,.2,BRI,.08); }
  { const f=mur(mi(SW,SO),SW,SO),l=f.l;f.m(LAY.oldstone,PIERRE,26).sheet([[-l,-.3],[l,-.3],[l,11.5],[-l,11.5]],[],0);f.m(LAY.plaster,CREME).sheet([[-l,11.5],[l,11.5],[l,Y0],[0,YF],[-l,Y0]],[],0);for(const a of[-8.4,0,8.4]){arc(f,a,1.45,19.6,4.2,{c:PIERRE});arc(f,a,1.0,12.9,3.0,{c:PIERRE});fen(f,a,.7,8,1.9,{});fen(f,a+2,.55,4.2,1.1,{gr:1,e:.2});}f.m(ma,NOIR).box(-.4,.4,28.4,29.6,0,.02);f.m(ma,PIERRE).box(-l,l,11.4,11.7,0,.14); }
  { const m0=[(N0[0]+NO[0])/2,(N0[1]+NO[1])/2],m1=[(SW[0]+SO[0])/2,(SW[1]+SO[1])/2],g=S(102,165),v=(p,q,r,s)=>{tuile(g,p,q,r);tuile(g,p,r,s);};v([...NO,Y0],[...SW,Y0],[...m1,YF],[...m0,YF]);v([...SO,Y0],[...N0,Y0],[...m0,YF],[...m1,YF]);for(const[p,q]of[[SO,N0],[NO,SW]]){const f=mur(g,p,q);f.m(LAY.oldstone,PIERRE).sheet([[-f.l,20],[f.l,20],[f.l,Y0],[-f.l,Y0]],[],0);} }
  // ---- corps de la cour : versants exterieurs et interieurs
  { const CR=[[123.9,157.1],[144.8,161],[134.6,183.1],[120.8,172.4]],ex=cw([N0,NE,E1,SE,SO].map(p=>p.slice())),ev=offset(ex,1.5),vers=[0,1,2,2,3],id=p=>[N0,NE,E1,SE,SO].findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<.1),g=S(140,175),YC=H+4.1,bord=ev.map((p,i)=>{const k=id(ex[i]),c=CR[vers[k]];return{e:[...p,H-.35],r:[(ex[i][0]+c[0])/2,(ex[i][1]+c[1])/2,YC],c:[...c,H-1.1]};});
    for(let i=0;i<5;i++){const a=bord[i],b=bord[(i+1)%5];tuile(g,a.e,b.e,b.r);tuile(g,a.e,b.r,a.r);if(Math.hypot(a.c[0]-b.c[0],a.c[1]-b.c[1])<.1)tuile(g,a.r,b.r,b.c);else{tuile(g,a.c,b.c,b.r);tuile(g,a.c,b.r,a.r);}}
    // chevrons sous l'egout
    for(const[p,q]of[[NE,N1],[E1,NE],[SE,E1],[SO,SE]]){const f=mur(g,p,q);f.m(LAY.wood,[.17,.10,.055]).dent(-f.l,f.l,H-.62,.24,1.35,.85,0,.26);f.m(LAY.wood,[.14,.085,.05]).box(-f.l,f.l,H-.95,H-.62,0,.3);}
    const h=cw(CR.map(p=>p.slice())).reverse();for(let i=0;i<4;i++){const f=mur(g,h[i],h[(i+1)%4]);f.m(LAY.plaster,CREME).sheet([[-f.l,-.3],[f.l,-.3],[f.l,H-1],[-f.l,H-1]],[],0);f.m(ma,SER);for(const y of[6,12.2,18.4])f.cor(-f.l,f.l,y,.35,.3);const n=Math.max(2,Math.round(f.L/4.6));for(let k=0;k<n;k++){const a=-f.l+(k+.5)*f.L/n;arc(f,a,1.3,.2,4.6,{c:SER});for(const y of[7.6,13.8,20])fen(f,a,.65,y,2.1,{c:SER,e:.2});}} }
  // ---- toit de tuiles derriere les merlons du palais medieval
  { const r=offset(F0,-.4),g=S(72,155);let x=0,z=0;for(const p of r){x+=p[0]/r.length;z+=p[1]/r.length;}r.forEach((p,i)=>{const q=r[(i+1)%r.length];tuile(g,[...p,40.35],[...q,40.35],[x,z,45.2]);}); }
}
