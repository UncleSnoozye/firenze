// Lieux repris d'apres photos : debouche des Offices sur l'Arno, loggia dei Lanzi sur son estrade, loggia du Mercato Nuovo.
import { LAY } from './materials.js';
import { cw, offset, strip, norm, SOLS, piedLigne } from './geo.js';
// ---------- repere local d'un batiment : s le long de la facade, o vers l'interieur
export const repere=(P,Q)=>{ const L=Math.hypot(Q[0]-P[0],Q[1]-P[1]),d=[(Q[0]-P[0])/L,(Q[1]-P[1])/L],n=[-d[1],d[0]]; const at=(s,o)=>[P[0]+d[0]*s+n[0]*o,P[1]+d[1]*s+n[1]*o]; return {L,d,n,at,yaw:Math.atan2(-d[1],d[0]),rect:(s0,s1,o0,o1)=>cw([at(s0,o0),at(s1,o0),at(s1,o1),at(s0,o1)]),loc:(x,z)=>[(x-P[0])*d[0]+(z-P[1])*d[1],(x-P[0])*n[0]+(z-P[1])*n[1]]}; };
// ---------- voute d'aretes sur une travee rectangulaire ; prof 1 = plein cintre, >1 = brise
export function voute(g,R,s0,s1,o0,o1,y0,rise,{n=10,nerv=.16,c=[.72,.68,.58],cn=[.40,.36,.29],prof=1,bord=true}={}){
  const h=u=>{ u=Math.min(1,Math.abs(u)); if(prof===1) return Math.sqrt(1-u*u); const k=prof,r=(1+k)/2+.5*(k-1)*0,cx=k-1; const rr=1+cx; return Math.sqrt(Math.max(0,rr*rr-(u+cx)*(u+cx)))/Math.sqrt(rr*rr-cx*cx); };
  const Y=(u,v)=>y0+rise*Math.max(h(u),h(v)),P=(u,v,e=0)=>{ const q=R.at((s0+s1)/2+u*(s1-s0)/2,(o0+o1)/2+v*(o1-o0)/2); return [q[0],Y(u,v)-e,q[1]]; };
  const T=i=>{ const t=i/n*2-1; return Math.sign(t)*Math.sin(Math.abs(t)*Math.PI/2); };
  g.mat(LAY.plaster,c); const N=(u,v)=>{ const e=.012,U=q=>Math.max(-1,Math.min(1,q)),in_=Math.abs(u)>Math.abs(v)?1:0; const a=P(U(u+e),v),b=P(U(u-e),v),p=P(u,U(v+e)),q=P(u,U(v-e)); const A=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],B=[p[0]-q[0],p[1]-q[1],p[2]-q[2]]; let m=norm([A[1]*B[2]-A[2]*B[1],A[2]*B[0]-A[0]*B[2],A[0]*B[1]-A[1]*B[0]]); return m[1]>0?m.map(w=>-w):m; };
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){ const a=T(i),b=T(i+1),p=T(j),q=T(j+1); const same=(i<n/2)===(j<n/2); const V=[[a,p],[b,p],[b,q],[a,q]]; const tri=same?[[0,1,2],[0,2,3]]:[[0,1,3],[1,2,3]]; for(const t of tri){ const w=t.map(k=>V[k]),c0=w.reduce((s,e)=>[s[0]+e[0]/3,s[1]+e[1]/3],[0,0]); const pts=w.map(e=>P(...e)); g.polyN(pts,w.map(e=>N(e[0]*.96+c0[0]*.04,e[1]*.96+c0[1]*.04)),w.map(e=>[e[0]*(s1-s0)/2,e[1]*(o1-o0)/2])); } }
  if(nerv){ g.mat(LAY.ashlar,cn); const K=16; for(const [du,dv] of[[1,1],[1,-1]]) nervure(g,Array.from({length:K+1},(_,i)=>{ const t=T_(i/K*2-1); return P(t*du,t*dv,0); }),nerv,nerv*1.5); if(bord) for(const [a,b] of[[[-1,-1],[1,-1]],[[-1,1],[1,1]],[[-1,-1],[-1,1]],[[1,-1],[1,1]]]) nervure(g,Array.from({length:K+1},(_,i)=>{ const t=T_(i/K*2-1)*.5+.5; return P(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,0); }),nerv*1.6,nerv*1.8); } }
const T_=t=>Math.sign(t)*Math.sin(Math.abs(t)*Math.PI/2);
// moulure de section carree qui pend sous une courbe
export function nervure(g,pts,w,h){ for(let i=0;i<pts.length-1;i++){ const a=pts[i],b=pts[i+1],t=norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),l=Math.hypot(t[0],t[2])||1,s=[-t[2]/l,0,t[0]/l]; let d=[t[1]*s[2]-t[2]*s[1],t[2]*s[0]-t[0]*s[2],t[0]*s[1]-t[1]*s[0]]; if(d[1]>0)d=d.map(q=>-q); const Q=(p,u,v)=>[p[0]+s[0]*u*w/2+d[0]*v,p[1]+d[1]*v,p[2]+s[2]*u*w/2+d[2]*v]; g.poly([Q(a,-1,h),Q(b,-1,h),Q(b,1,h),Q(a,1,h)],d); for(const k of[-1,1]) g.poly([Q(a,k,-.05),Q(b,k,-.05),Q(b,k,h),Q(a,k,h)],[s[0]*k,0,s[2]*k]); } }
// pilier compose : noyau carre + demi-colonnes, base et chapiteau
export function pilier(g,x,z,r,y0,y1,{yaw=0,c=[.44,.37,.27],lay=LAY.ashlar,cap=1.0,base=.7}={}){ g.mat(lay,c); const q=(a,b)=>[x+a*Math.cos(yaw)+b*Math.sin(yaw),z-a*Math.sin(yaw)+b*Math.cos(yaw)]; g.box(x,y0,z,r*1.45,y1-y0,r*1.45,yaw); for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){ const p=q(a*r*.72,b*r*.72); g.lathe(p[0],p[1],[[r*.42,y0],[r*.42,y1]],10); } const k=(y,h,e)=>g.box(x,y,z,r*2*e,h,r*2*e,yaw); g.mat(LAY.marble,c); k(y0,base*.6,1.34); k(y0+base*.6,base*.4,1.24); k(y1-cap,cap*.18,1.2); k(y1-cap*.82,cap*.5,1.26); k(y1-cap*.32,cap*.32,1.44); }
// balustrade droite de a a b (monde)
export function balustrade(g,a,b,y,h=1,step=.32,c){ if(c)g.mat(LAY.marble,c); const L=Math.hypot(b[0]-a[0],b[1]-a[1]),yaw=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2]; g.box(m[0],y,m[1],L,.12*h,.26,yaw); g.box(m[0],y+h*.88,m[1],L,.12*h,.30,yaw); const n=Math.max(1,Math.round(L/step)); for(let i=0;i<n;i++){ const t=(i+.5)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t; g.lathe(x,z,[[.07,y+.12*h],[.045,y+.25*h],[.085,y+.45*h],[.04,y+.75*h],[.07,y+.88*h]],6); } }

// ================= OFFICES, COTE ARNO : trois arches ouvrent la cour sur le quai
export function officesArno({g,W,addWin,face,plate,corbels,UC,SER,sc},R,h){
  let i=R.findIndex((a,k)=>{ const c=R[(k+1)%R.length]; return Math.hypot(c[0]-a[0],c[1]-a[1])>45&&a[1]>300&&c[1]>300; }); const a=R[i],c=R[(i+1)%R.length],F=repere(a,c),H=repere([-7.4,311.5],[5.8,315.6]); // F : facade du quai (o>0 = dehors) ; H : salle, o vers le fleuve
  const D=4.2,E0=-D,E1=H.L+D,CH=8.3,TH=1.15; const sA=F.loc(...H.at(E0,11.5))[0],sB=F.loc(...H.at(E1,11.5))[0],W3=sB-sA;
  // facade : ailes pleines, pavillon central a trois arches
  g.mat(LAY.plaster,UC,{top:h}); const w=(s0,s1,y0,y1)=>{ const p=F.at(s0,0),q=F.at(s1,0); g.wall(p[0],p[1],q[0],q[1],y0,y1,s0); }; w(0,sA,0,h); w(sB,F.L,0,h);
  const pil=1.35,la=(W3-pil*4)/3,arcs=[0,1,2].map(k=>({s0:pil+k*(la+pil),s1:pil+k*(la+pil)+la,spring:4.9,rise:la/2})); g.mat(LAY.ashlar,[.47,.41,.31],{top:h}); g.archWall(F.at(sA,0),F.at(sB,0),0,9.2,arcs,TH,18); g.mat(LAY.plaster,[.66,.58,.43],{top:h}); w(sA,sB,9.2,h);
  const f=face(...F.at((sA+sB)/2,0),F.n[0],F.n[1]); g.mat(LAY.marble,SER); for(const [y0,y1,o] of[[8.9,9.6,.42],[15.6,16.2,.34],[h-1.1,h,.7]]) plate(g,f,-W3/2-.3,W3/2+.3,y0,y1,o); for(let k=0;k<4;k++){ const q=-W3/2+pil/2+k*(la+pil); plate(g,f,q-.42,q+.42,0,8.9,.22); plate(g,f,q-.52,q+.52,0,.9,.32); plate(g,f,q-.52,q+.52,4.55,4.95,.32); plate(g,f,q-.34,q+.34,9.6,15.6,.2); plate(g,f,q-.34,q+.34,16.2,h-1.1,.18); }
  const yaw=Math.atan2(F.n[0],F.n[1]),W_=(s,y,hw,hh,t,r)=>{ const p=F.at(s,.02); addWin(p[0],y,p[1],yaw,hw,hh,t,r,sc); }; for(let k=0;k<3;k++){ const s=sA+pil+la/2+k*(la+pil); W_(s,12.5,1.25,2.35,3,.2+k*.21); for(const e of[-1,1]) W_(s+e*la*.36,12.0,.42,1.35,2,.3+k*.13); for(const e of[-1.35,0,1.35]) W_(s+e,18.3,.5,1.1,2,.61+k*.1); }
  for(const [u,v] of[[0,sA],[sB,F.L]]){ const n=Math.floor((v-u)/4); for(let q=0;q<n;q++) for(const y of[3.2,10.5,17]) W_(u+(q+.5)*(v-u)/n,y,.65,1.2,2,(q*.17+y*.1+u*.01)%1); }
  // salle : murs, plafond a caissons plats, arcs doubleaux
  const wl=(e0,o0,e1,o1,y0,y1)=>{ const p=H.at(e0,o0),q=H.at(e1,o1); g.wall(p[0],p[1],q[0],q[1],y0,y1); }; const o0=-F.loc(...H.at(E0,0))[1]-TH,o1=-F.loc(...H.at(E1,0))[1]-TH;
  g.mat(LAY.paving,[.20,.195,.185]); g.poly([H.at(E0,-D),H.at(E1,-D),H.at(E1,o1+TH+1.5),H.at(E0,o0+TH+1.5)].map(p=>[p[0],.014,p[1]]),[0,1,0]);
  g.mat(LAY.plaster,UC); wl(E0,o0+.1,E0,-.2,0,CH); wl(E1,-.2,E1,o1+.1,0,CH); wl(E0,D,E1,D,6.3,CH); g.mat(LAY.plaster,[.72,.68,.58]); { const r=[H.at(E0,D),H.at(E1,D),H.at(E1,o1),H.at(E0,o0)]; g.poly(r.map(p=>[p[0],CH,p[1]]),[0,-1,0]); for(const e of[[E0,.0],[H.L,E1]]){ const q=e[1]===.0?[H.at(E0,0),H.at(0,0),H.at(0,D),H.at(E0,D)]:[H.at(H.L,0),H.at(E1,0),H.at(E1,D),H.at(H.L,D)]; g.poly(q.map(p=>[p[0],6.3,p[1]]),[0,-1,0]); } }
  g.mat(LAY.marble,SER); for(let k=0;k<=4;k++){ const e=E0+(E1-E0)*k/4,p=H.at(Math.min(E1-.2,Math.max(E0+.2,e)),D),q=H.at(Math.min(E1-.2,Math.max(E0+.2,e)),o0); g.box((p[0]+q[0])/2,CH-.45,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1]),.46,.5,Math.atan2(-(q[1]-p[1]),q[0]-p[0])); }
  // collisions : la salle est ouverte de la cour au quai, sauf les quatre piles
  W.carve([H.at(E0+.05,-.6),H.at(E1-.05,-.6),H.at(E1-.05,o1+TH+2.2),H.at(E0+.05,o0+TH+2.2)]); const M=(s0,s1)=>W.fill([F.at(s0,.25),F.at(s1,.25),F.at(s1,-TH),F.at(s0,-TH)]); for(let k=0;k<4;k++){ const q=sA+k*(la+pil); M(q,q+pil); } M(sA-3.5,sA+.05); M(sB-.05,sB+3.5); for(const e of[E0-1.2,E1]) W.fill([H.at(e,-.4),H.at(e+1.2,-.4),H.at(e+1.2,o0+.5),H.at(e,o0+.5)]);
  for(const e of[0,H.L]){ const p=H.at(e,.5); W.stamp(p[0],p[1],.5); }
  return i; }

// ================= LOGGIA DEI LANZI
export function loggiaLanzi({g,W,statues,pedG,face,plate,corbels}){
  const P=[5,152.7],Q=[40.9,167.8],F=repere(P,Q),L=F.L,PR=13.0,FH=1.12,pw=1.7,w=(L-4*pw)/3,C=[.44,.36,.25],CP=[.47,.42,.33]; const Yf=Math.atan2(-F.n[0],-F.n[1]);
  SOLS.push(FH,FH+.84);
  // --- estrade : sol, gradin en banc sur la facade et le retour, escalier dans l'arche centrale
  const m0=pw*1.5+w+.95,m1=pw*1.5+w*2+pw-.95+0, ST=2.45; const slab=(s0,s1,o0,o1,y,c=CP)=>{ g.mat(LAY.slabs,c); const r=F.rect(s0,s1,o0,o1); g.ring(r,0,y); g.cap(r,y); };
  g.mat(LAY.paving,[.23,.22,.205]); g.cap(F.rect(-.3,L+.3,ST,PR),FH); g.cap(F.rect(-.3,m0,-.1,ST),FH); g.cap(F.rect(m1,L+.3,-.1,ST),FH);
  slab(-.55,m0,-1.35,-.62,.46); slab(m1,L+.55,-1.35,-.62,.46); g.mat(LAY.ashlar,CP); g.ring(F.rect(-.55,m0,-.62,ST),0,FH-.16); g.ring(F.rect(m1,L+.55,-.62,PR),0,FH-.16); g.mat(LAY.marble,CP); g.box(...(p=>[p[0],FH-.16,p[1]])(F.at((m0-.62)/2,-.40)),m0+.62,.17,.62,F.yaw); g.box(...(p=>[p[0],FH-.16,p[1]])(F.at((m1+L+.62)/2,-.40)),L+.62-m1,.17,.62,F.yaw); g.box(...(p=>[p[0],FH-.16,p[1]])(F.at(L+.35,PR/2-.4)),.62,.17,PR+.2,F.yaw); slab(L+.55,L+1.25,-1.35,PR-1,.46);
  const N=7; for(let i=0;i<N;i++){ const o=-.75+i*(ST+.75)/N,y=(i+1)*FH/N; g.mat(LAY.marble,CP); const r=F.rect(m0,m1,o,ST+.02); g.ring(r,y-FH/N,y); g.cap(r,y); piedLigne(F.at(m0,o),F.at(m1,o),y-FH/N,.62); }
  piedLigne(F.at(-.55,-1.35),F.at(m0,-1.35),0); piedLigne(F.at(m1,-1.35),F.at(L+1.25,-1.35),0); piedLigne(F.at(L+1.25,-1.35),F.at(L+1.25,PR-1),0); piedLigne(F.at(-.55,-.62),F.at(m0,-.62),.46); piedLigne(F.at(m1,-.62),F.at(L+.55,-.62),.46); piedLigne(F.at(0,PR-1.35),F.at(L-1.6,PR-1.35),FH);
  // --- facade
  const arcs=[0,1,2].map(i=>({s0:pw+i*(w+pw),s1:pw+i*(w+pw)+w,spring:10.4,rise:w/2})); g.mat(LAY.ashlar,C,{top:21}); g.archWall(Q,P,0,20.2,arcs.map(a=>({...a,s0:L-a.s1,s1:L-a.s0})).reverse(),1.4,22); const R2=F.at(L,PR),L2=PR; g.archWall(R2,Q,0,20.2,[{s0:1.5,s1:L2-1.7,spring:10.4,rise:(L2-3.2)/2}],1.2,18);
  // archivoltes moulurees
  const f=face(...F.at(L/2,0),-F.n[0],-F.n[1]); const X=s=>L/2-s; for(const a of arcs){ const cx=(a.s0+a.s1)/2,r0=w/2; g.mat(LAY.marble,CP); for(const [ri,ro,o] of[[0,.34,.16],[.34,.62,.26]]) for(let i=0;i<24;i++){ const t=Math.PI*i/24,u=Math.PI*(i+1)/24,p=(r,q,k)=>f(X(cx)+Math.cos(q)*r,a.spring+Math.sin(q)*r,k); const nn=[-F.n[0],0,-F.n[1]]; g.poly([p(r0+ri,t,o),p(r0+ro,t,o),p(r0+ro,u,o),p(r0+ri,u,o)],nn); g.poly([p(r0+ro,t,0),p(r0+ro,u,0),p(r0+ro,u,o),p(r0+ro,t,o)],null); g.poly([p(r0+ri,u,0),p(r0+ri,t,0),p(r0+ri,t,o),p(r0+ri,u,o)],null); } }
  // ecus des Vertus entre les arches
  for(let i=0;i<4;i++){ const s=X(pw/2+i*(w+pw)),k=i===0?-1:i===3?1:0; const q=s; g.mat(LAY.marble,[.20,.23,.33]); for(let e=0;e<8;e++){ const t=e*Math.PI/4,u=t+Math.PI/4; g.poly([f(q,16.7,.08),f(q+Math.cos(t)*.62,16.7+Math.sin(t)*.74,.08),f(q+Math.cos(u)*.62,16.7+Math.sin(u)*.74,.08)],[-F.n[0],0,-F.n[1]]); } g.mat(LAY.marble,[.70,.67,.60]); plate(g,f,q-.24,q+.24,16.15,17.1,.24); plate(g,f,q-.14,q+.14,17.05,17.4,.26); plate(g,f,q-.66,q+.66,15.85,15.98,.2); }
  // corniche a consoles + balustrade ajouree
  const r=F.rect(0,L,0,PR); g.mat(LAY.marble,CP); for(const s of[-1,1]) 0; g.cornice(r,17.95,.35,.28,2); corbels(g,r,18.4,1.5,.85,.92); g.cornice(offset(r,.85),19.9,.5,.35,2); g.cap(offset(r,1.2),20.4); const b=offset(r,.95); g.mat(LAY.marble,CP); for(const [i,j] of[[0,1],[1,2],[2,3],[3,0]]){ const A=b[i],B=b[j],l=Math.hypot(A[0]-B[0],A[1]-B[1]),n=Math.round(l/4); for(let k=0;k<n;k++){ const p=[A[0]+(B[0]-A[0])*k/n,A[1]+(B[1]-A[1])*k/n],q=[A[0]+(B[0]-A[0])*(k+1)/n,A[1]+(B[1]-A[1])*(k+1)/n]; balustrade(g,p,q,20.4,1.25,.42); g.box(p[0],20.4,p[1],.45,1.4,.45,F.yaw); } }
  // --- interieur : murs, banc a gradins, voutes d'ogives sur piliers et consoles
  g.mat(LAY.plaster,[.70,.65,.53]); const wl=(s0,o0,s1,o1,y0,y1)=>{ const p=F.at(s0,o0),q=F.at(s1,o1); g.wall(p[0],p[1],q[0],q[1],y0,y1); }; wl(L,PR,0,PR,FH,18); wl(0,PR,0,0,FH,18); g.mat(LAY.plaster,[.55,.47,.34]); wl(0,PR+.35,L,PR+.35,0,20.2); wl(-.02,0,-.02,PR,0,20.2);
  for(let k=0;k<3;k++){ const o=PR-.45*(3-k),y=FH+.42*(k+1); g.mat(LAY.ashlar,CP); const p=F.rect(0,L-1.6,o,PR); g.ring(p,FH,y); g.cap(p,y); const q=F.rect(0,.45*(3-k),1.6,PR); g.ring(q,FH,y); g.cap(q,y); }
  for(let i=0;i<3;i++) voute(g,F,pw/2+i*(w+pw),pw/2+(i+1)*(w+pw),.7,PR-.1,10.8,6.6,{n:12,nerv:.34,c:[.74,.70,.60],cn:CP});
  for(let i=0;i<4;i++){ const s=.85+i*(w+pw),p=F.at(s,.7); g.mat(LAY.ashlar,C); pilier(g,p[0],p[1],.92,FH-.4,10.9,{yaw:F.yaw,c:C,cap:1.5,base:1.5}); W.stamp(p[0],p[1],1.1); if(i>0&&i<3){ const q=F.at(s,PR-.3); g.mat(LAY.marble,CP).lathe(q[0],q[1],[[.05,8.2],[.35,8.8],[.55,9.6],[.95,10.3],[1.0,10.9]],12); } } { const p=F.at(L-.8,PR-.8); pilier(g,p[0],p[1],.8,FH-.4,10.9,{yaw:F.yaw,c:C,cap:1.5}); W.stamp(p[0],p[1],1); }
  // --- statues, a leur vraie place
  const pose=(s,o,k,sz,h,a,d,{y=FH,bronze,mir,yaw=Yf,r}={})=>{ const p=F.at(s,o); pedG(g,p[0],p[1],y,a,h,d,yaw); statues.push({x:p[0],y:y+h,z:p[1],yaw,s:sz,k,bronze,mir}); W.stamp(p[0],p[1],r||Math.max(a,d)*.5); }; const mid=i=>pw+w/2+i*(w+pw);
  pose(mid(2),2.3,'perseus',1.5,2.1,1,1,{bronze:1}); pose(mid(0),2.3,'sabines',1.38,1.55,1.25,1.25); pose(mid(0)+1.2,8.2,'nessus',1.15,1.2,1.1,2.1); pose(mid(1),7.4,'menelas',1.35,1.2,1.2,1.95); pose(mid(2)+.4,8.2,'polyxene',1.2,1.2,2.05,1.7); pose(m0-.55,.55,'lion',1.2,.95,.85,2.2,{r:.55}); pose(m1+.55,.55,'lion2',1.2,.95,.85,2.2,{r:.55}); for(let i=0;i<6;i++) pose(5.4+i*(L-11.4)/5,PR-.62,['matrone2','matrone1','matrone1','thusnelda','matrone2','matrone1'][i],1.3,.55,.8,.8,{y:FH+.84});
  // --- hauteur du sol et collisions
  const c=F.at(L/2,PR/2-.3); W.steps.push({x:c[0],z:c[1],c:F.d[0],s:F.d[1],w:L/2+.6,d:PR/2+.75,f:(a,b)=>{ const s=a+L/2,o=b+PR/2-.3; if(s>m0&&s<m1&&o<ST) return Math.max(0,Math.min(N,Math.floor((o+.75)*N/(ST+.75))+1))*FH/N; return o<-.62?.46:FH; }});
  const fil=(s0,s1,o0,o1)=>W.fill([F.at(s0,o0),F.at(s1,o0),F.at(s1,o1),F.at(s0,o1)]); fil(-.6,m0-.02,-1.35,.15); fil(m1+.02,L+1.25,-1.35,.15); fil(L-.1,L+1.25,-1.2,PR); fil(0,L-1.6,PR-1.35,PR+.6); fil(-.5,1.35,.1,PR); }

// ================= LOGGIA DEL MERCATO NUOVO (il Porcellino)
export function mercato({g,W,statues,pedG,face,plate,win},b){
  const r=[]; for(let i=0;i<b.p[0].length;i+=2) r.push([b.p[0][i],-b.p[0][i+1]]); const R=cw(r); // 4 coins
  const C=[.45,.38,.27],CP=[.50,.45,.36],H=9.6,FH=.36; W.mercato={R}; const cx=R.reduce((s,p)=>s+p[0]/4,0),cz=R.reduce((s,p)=>s+p[1]/4,0);
  g.mat(LAY.slabs,CP); for(let k=0;k<2;k++){ const o=offset(R,.75-k*.38); g.ring(o,0,FH*(k+1)/2); g.cap(o,FH*(k+1)/2); for(let i=0;i<4;i++) piedLigne(o[i],o[(i+1)%4],FH*k/2,.6); } SOLS.push(FH); g.mat(LAY.paving,[.24,.225,.205]).cap(offset(R,-1.3),FH+.004); // dallage
  W.carve(offset(R,1.2)); const lens=[]; for(let i=0;i<4;i++){ const a=R[i],c=R[(i+1)%4],F=repere(c,a),L=F.L,long=L>27,n=long?4:3,co=2.7,pi=1.15,w=(L-co*2-pi*(n-1))/n; lens.push([a,c,F,n,w,co,pi]);
    const arcs=Array.from({length:n},(_,k)=>({s0:co+k*(w+pi),s1:co+k*(w+pi)+w,spring:4.6,rise:w/2})); g.mat(LAY.ashlar,C,{top:H}); g.archWall(a,c,FH*0,H,arcs,1.15,18); const f=face(...F.at(L/2,0),-F.n[0],-F.n[1]); g.mat(LAY.marble,CP); plate(g,f,-L/2,L/2,H-1.15,H-.75,.22); plate(g,f,-L/2,L/2,H-.4,H,.4);
    for(let k=0;k<n;k++){ const s=arcs[k],x=L/2-(s.s0+s.s1)/2; for(let i=0;i<20;i++){ const t=Math.PI*i/20,u=Math.PI*(i+1)/20,p=(q,rr,o)=>f(x+Math.cos(q)*rr,4.6+Math.sin(q)*rr,o); g.poly([p(t,w/2,.14),p(t,w/2+.34,.14),p(u,w/2+.34,.14),p(u,w/2,.14)],[-F.n[0],0,-F.n[1]]); g.poly([p(t,w/2+.34,0),p(u,w/2+.34,0),p(u,w/2+.34,.14),p(t,w/2+.34,.14)],null); } plate(g,f,x-.2,x+.2,4.6+w/2-.1,4.6+w/2+.75,.26); }
    for(let k=1;k<n;k++){ const q=L/2-(co+k*(w+pi)-pi/2); plate(g,f,q-pi/2-.1,q+pi/2+.1,4.2,4.62,.13); plate(g,f,q-pi/2-.08,q+pi/2+.08,FH,1.0,.12); const p=F.at(co+k*(w+pi)-pi/2,.55); W.stamp(p[0],p[1],.72); }
    // niches d'angle avec statue
    for(const e of[0,1]){ const q=e?L/2-co/2:-L/2+co/2,d=F.at(e?co/2:L-co/2,-.02); win(g,f,1.9,.62,3.1,{pointed:false,lights:1,fc:CP,frame:.22,out:.24,dark:[.16,.13,.09],ga:q}); plate(g,f,q-1.0,q+1.0,1.45,1.85,.42); plate(g,f,q-1.0,q+1.0,5.15,5.4,.38); g.poly([f(q-1.05,5.4,.38),f(q+1.05,5.4,.38),f(q,6.05,.38)],[-F.n[0],0,-F.n[1]]); for(const m of[-1,1]) g.poly([f(q+m*1.05,5.4,0),f(q+m*1.05,5.4,.38),f(q,6.05,.38),f(q,6.05,0)],[0,1,0]); const s=f(q,1.85,.16); statues.push({x:s[0],y:1.85,z:s[2],yaw:Math.atan2(-F.n[0],-F.n[1]),s:1.02,k:['matteo','marco','luca','jacopo','filippo','eligio','andrea','tommaso'][(i*2+e)%8]}); } }
  for(const p of offset(R,-1.3)) W.stamp(p[0],p[1],1.55);
  // colonnes interieures et voutes
  const [a,c,F,n]=lens.find(q=>q[3]===4),L=F.L,PR=repere(R[1],R[2]).L>27?repere(R[0],R[3]).L:Math.min(...lens.map(q=>q[2].L)); const s0=1.1,s1=L-1.1,o0=1.1,o1=PR-1.1; W.mercato.F=F; W.mercato.L=L; W.mercato.PR=PR; for(let i=0;i<4;i++)for(let j=0;j<3;j++){ const A=s0+(s1-s0)*i/4,B=s0+(s1-s0)*(i+1)/4,D=o0+(o1-o0)*j/3,E=o0+(o1-o0)*(j+1)/3; voute(g,F,A,B,D,E,5.9,2.6,{n:8,nerv:.16,c:[.74,.70,.60],cn:CP}); if(i&&j){ const p=F.at(A,D); g.mat(LAY.marble,[.40,.38,.34]).lathe(p[0],p[1],[[.55,FH],[.55,FH+.25],[.44,FH+.4],[.40,FH+.5],[.345,4.7],[.40,4.78],[.36,4.85],[.42,5.2],[.62,5.55],[.64,5.7]],16); g.box(p[0],5.7,p[1],1.15,.28,1.15,F.yaw); W.stamp(p[0],p[1],.45); } }
  // la « pietra dello scandalo » : disque de marbre au centre
  { const p=F.at(L/2,PR/2); for(let i=0;i<6;i++){ const t=i*Math.PI/3; g.mat(LAY.marble,i%2?[.72,.70,.64]:[.10,.14,.12]); const q=(u,rr)=>[p[0]+Math.cos(u)*rr,FH+.012,p[1]+Math.sin(u)*rr]; for(let k=0;k<4;k++) g.poly([q(0,0),q(t+k*Math.PI/12,1.05),q(t+(k+1)*Math.PI/12,1.05)],[0,1,0]); } }
  const hx=c_=>c_; W.steps.push({x:cx,z:cz,c:F.d[0],s:F.d[1],w:L/2+.75,d:PR/2+.75,f:(u,v)=>Math.abs(u)<L/2+.37&&Math.abs(v)<PR/2+.37?FH:FH/2}); W.roofOf(b,g,W.ROOFC[1]);
  return {H,FH}; }
