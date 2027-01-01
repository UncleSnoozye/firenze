// Palazzo Pitti, d'apres les vues de rue et des photographies : 23 travees sur la place, corps central de 13 travees a trois etages,
// bossages poses un par un, balustrades filantes, fenetres a fronton et tetes de lion, ailes basses a arcades (les « rondo ») sous terrasse.
import { LAY, rng } from './materials.js';
import { fac } from './monuments.js';
import { M } from './ornament.js';
export const PF=[.60,.43,.245],PA=[.60,.48,.33],PS=[.52,.41,.27],FER=[.045,.045,.05],BOIS=[.20,.115,.06];
const Y1=12.7,Y2=24.5,Y3=36;
// outils du tailleur de pierre, communs a tous les palais
export function tailleur(g,statues,R,P=7.5){
  const mk=(p,q)=>{ const l=Math.hypot(q[0]-p[0],q[1]-p[1]),x=(q[0]-p[0])/l,z=(q[1]-p[1])/l,f=fac(g,statues,(p[0]+q[0])/2,(p[1]+q[1])/2,-z,x);f.L=l;return f; };
  // ---- pierre a bossage : face avant et quatre biseaux
  const ton=(c,k=.13)=>{const v=1-k+R()*k*1.7,t=(R()-.5)*.05;return [c[0]*v*(1+t),c[1]*v,c[2]*v*(1-t)];};
  const bloc=(f,q,o,e,c)=>{ f.m(LAY.plaster,ton(c)); let cx=0,cy=0;for(const p of q){cx+=p[0]/4;cy+=p[1]/4;} const r=q.map(p=>{const dx=cx-p[0],dy=cy-p[1];return [p[0]+Math.sign(dx)*Math.min(Math.abs(dx)*.5,e),p[1]+Math.sign(dy)*Math.min(Math.abs(dy)*.5,e),o];}); const du=R()*9,dv=R()*9; f.p(r,[0,0,1],r.map(p=>[p[0]+du,p[1]+dv]));
    for(let i=0;i<4;i++){const j=(i+1)%4,m=[(q[i][0]+q[j][0])/2-cx,(q[i][1]+q[j][1])/2-cy];const s=Math.hypot(...m)||1;f.p([[q[i][0],q[i][1],0],[q[j][0],q[j][1],0],r[j],r[i]],[m[0]/s,m[1]/s,.35]);} };
  // T : baies [a, demi-largeur, bas, naissance de l'arc (ou haut), arc ?, couronne]
  const larg=(t,y0,y1)=>{ const [a,w,yb,ys,arc,k]=t; if(y1<=yb+.05)return 0; if(!arc)return y0>=ys-.05?0:w; if(y0<ys-.05)return w; const r=w+k*.72,h=y1-ys; return h>=r?0:Math.sqrt(r*r-h*h); };
  const assises=(f,a0,a1,y0,y1,hc,T,o,c=PF)=>{ const n=Math.round((y1-y0)/hc),h=(y1-y0)/n; for(let j=0;j<n;j++){ const u=y0+j*h,v=u+h; let I=[[a0,a1]]; for(const t of T){const w=larg(t,u,v);if(w<=0)continue;const J=[];for(const [p,q] of I){ if(t[0]+w<=p||t[0]-w>=q){J.push([p,q]);continue;} if(t[0]-w>p+.12)J.push([p,t[0]-w]);if(t[0]+w<q-.12)J.push([t[0]+w,q]); }I=J;}
      for(const [p,q] of I){ let s=p; while(s<q-.02){ let w=1.1+R()*R()*2.3;if(q-s-w<.75)w=q-s; const e=.018; bloc(f,[[s+e,u+e],[s+w-e,u+e],[s+w-e,v-e],[s+e,v-e]],o*(.72+R()*.5),.075,c); s+=w; } } } };
  const rayons=(f,[a,w,yb,ys,arc,k],o,n=13,c=PF)=>{ for(let i=0;i<n;i++){ const t0=Math.PI*i/n+.012,t1=Math.PI*(i+1)/n-.012,m=(t0+t1)/2,r=w+k*(.86+.30*Math.sin(m)**6+(i%2?.10:-.04)); bloc(f,[[a+Math.cos(t0)*w,ys+Math.sin(t0)*w],[a+Math.cos(t0)*r,ys+Math.sin(t0)*r],[a+Math.cos(t1)*r,ys+Math.sin(t1)*r],[a+Math.cos(t1)*w,ys+Math.sin(t1)*w]],o*(.9+R()*.3),.06,c); } };
  const trou=([a,w,yb,ys,arc])=>{ if(!arc)return [[a-w,yb],[a+w,yb],[a+w,ys],[a-w,ys]]; const p=[[a-w,yb],[a+w,yb]];for(let i=0;i<=16;i++){const t=Math.PI*i/16;p.push([a+Math.cos(t)*w,ys+Math.sin(t)*w]);}return p; };
  const paroi=(f,a0,a1,y0,y1,T,c=PF)=>{ f.m(LAY.plaster,c.map(v=>v*.70)).sheet([[a0,y0],[a1,y0],[a1,y1],[a0,y1]],T.map(trou),0); };
  const joue=(f,[a,w,yb,ys,arc],o,d,c=PS)=>{ f.m(LAY.plaster,c); if(arc){ const p=[[a-w,yb],[a-w,ys]];for(let i=1;i<=18;i++){const t=Math.PI*(1-i/18);p.push([a+Math.cos(t)*w,ys+Math.sin(t)*w]);}p.push([a+w,yb]); for(let i=0;i<p.length-1;i++){const u=p[i],v=p[i+1],mx=a-(u[0]+v[0])/2,my=Math.min(0,ys-(u[1]+v[1])/2);f.p([[u[0],u[1],o],[v[0],v[1],o],[v[0],v[1],-d],[u[0],u[1],-d]],[mx,my,0]);} } else { f.p([[a-w,yb,o],[a-w,ys,o],[a-w,ys,-d],[a-w,yb,-d]],[1,0,0]);f.p([[a+w,yb,o],[a+w,ys,o],[a+w,ys,-d],[a+w,yb,-d]],[-1,0,0]);f.p([[a-w,ys,o],[a+w,ys,o],[a+w,ys,-d],[a-w,ys,-d]],[0,-1,0]);f.p([[a-w,yb,o],[a+w,yb,o],[a+w,yb,-d],[a-w,yb,-d]],[0,1,0]); } };
  const grille=(f,a,w,y0,y1,o,e=.17)=>{ f.m(LAY.marble,FER); const n=Math.round(w*2/e);for(let i=1;i<n;i++)f.box(a-w+i*w*2/n-.013,a-w+i*w*2/n+.013,y0,y1,o,o+.026,{top:false,bottom:false}); for(let y=y0+.35;y<y1-.1;y+=.42)f.box(a-w,a+w,y,y+.03,o-.01,o+.03); };
  const bal=(f,a0,a1,y,o,h=1.1)=>{ const l=a1-a0,m=Math.max(1,Math.round(l/P)),s=l/m; f.m(LAY.marble,PS); f.box(a0,a1,y,y+.13,o-.16,o+.16); f.run(a0,a1,y+h-.17,[[0,.13],[.05,.19],[.14,.19],[.17,.13]],o);f.box(a0,a1,y+h-.17,y+h,o-.17,o+.13);
    for(let i=0;i<=m;i++)f.box(a0+i*s-.21,a0+i*s+.21,y+.13,y+h-.17,o-.17,o+.17); for(let i=0;i<m;i++){const n=Math.round((s-.42)/.40);for(let k=0;k<n;k++){const q=f.F(a0+i*s+.21+(k+.5)*(s-.42)/n,0,o);g.lathe(q[0],q[2],[[.085,y+.13],[.05,y+.24],[.072,y+.40],[.05,y+h-.32],[.095,y+h-.17]],6);}} };
  return {mk,ton,bloc,assises,rayons,trou,paroi,joue,grille,bal};
}
export function pitti({g,W,statues,b,win}){
  const R=rng(1458),A=[-355.6,554.7],B=[-502.8,645],L=Math.hypot(B[0]-A[0],B[1]-A[1]),ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,nx=-uz,nz=ux,mx=(A[0]+B[0])/2,mz=(A[1]+B[1])/2;
  const P=L/23,HC=6.5*P,pt=(a,d)=>[mx+ux*a-nx*d,mz+uz*a-nz*d],prof=(x,z)=>-((x-mx)*nx+(z-mz)*nz);
  const {mk,assises,rayons,paroi,joue,grille,bal}=tailleur(g,statues,R,P);
  // croisee des etages : deux vantaux, traverse de pierre, petit jour dans la lunette
  const croisee=(f,t)=>{ const [a,w,yb,ys]=t,o=-.62,h=ys-yb; joue(f,t,.12,.62,PA); f.m(LAY.plaster,PA).fill(a,yb,w,h+w,o,false,10); f.m(LAY.marble,PS).box(a-w,a+w,ys-.12,ys+.16,o,o+.20);f.box(a-.11,a+.11,yb,ys-.12,o,o+.20);for(const s of[-1,1])f.box(a+s*w,a+s*(w-.20),yb,ys-.12,o,o+.18);
    const cl=R()<.34; for(const s of[-1,1]){ const c=a+s*(w/2-.045),v=w/2-.155; f.m(cl?LAY.wood:LAY.marble,cl?[.42,.36,.28]:R()<.3?[.52,.50,.45]:M.GLASS).box(c-v,c+v,yb+.05,ys-.14,o,o+.05); f.m(LAY.wood,[.40,.35,.28]); for(const e of[-1,1])f.box(c+e*v,c+e*(v-.07),yb+.05,ys-.14,o+.05,o+.10); f.box(c-.02,c+.02,yb+.05,ys-.14,o+.05,o+.085); for(let j=0;j<=4;j++){const y=yb+.05+j*(h-.26)/4;f.box(c-v,c+v,y,y+.055,o+.05,o+.09);} }
    f.m(LAY.marble,PS).arc(a,ys+.16,[.46,1.10,o+.07],[.34,.96,o+.07],false,6);f.m(LAY.marble,M.GLASS).fill(a,ys+.16,.34,.96,o+.03,false,6); };
  // baie aveugle du rez-de-chaussee : fenetre a fronton, tete de lion et vasque
  const edicule=(f,t)=>{ const [a,w,yb,ys]=t,o=-.34; joue(f,t,.2,.34); f.m(LAY.plaster,PF.map(v=>v*.80)).fill(a,yb,w,ys-yb+w,o,false,12);
    for(let y=.55;y<ys+w-.8;y+=.74){ f.m(LAY.marble,PF.map(v=>v*.45)).box(a-Math.min(w,Math.sqrt(Math.max(0,w*w-Math.max(0,y-ys)**2))),a+Math.min(w,Math.sqrt(Math.max(0,w*w-Math.max(0,y-ys)**2))),y,y+.03,o,o+.012); }
    f.m(LAY.marble,PA); for(const s of[-1,1]){ f.box(a+s*.88,a+s*1.22,2.95,5.85,o,o+.17);f.box(a+s*1.22,a+s*1.40,2.95,5.6,o,o+.09); f.run(a+s*1.08-.16,a+s*1.08+.16,2.35,[[0,.06],[.2,.10],[.42,.26],[.48,.28]],o); } f.box(a-.88,a+.88,5.55,5.85,o,o+.15);f.cor(a-1.45,a+1.45,5.85,.30,.30,o+.02);f.run(a-1.42,a+1.42,2.76,[[0,.18],[.05,.30],[.15,.30],[.19,.24]],o);f.box(a-1.42,a+1.42,2.80,2.95,o,o+.24);
    f.p([[a-1.5,6.15,o+.12],[a+1.5,6.15,o+.12],[a,7.0,o+.12]],[0,0,1]); for(const s of[-1,1]){const q=(k,d,e)=>[a+s*1.62*(1-k),6.15+k*.94+d,e];f.p([q(0,0,o+.38),q(1,0,o+.38),q(1,.17,o+.38),q(0,.17,o+.38)],[0,0,1]);f.p([q(0,.17,o),q(1,.17,o),q(1,.17,o+.38),q(0,.17,o+.38)],[s*.5,.85,0]);f.p([q(0,0,o),q(1,0,o),q(1,0,o+.38),q(0,0,o+.38)],[-s*.5,-.85,0]);}
    f.m(LAY.marble,M.GLASS).box(a-.88,a+.88,2.95,5.55,o,o+.02);grille(f,a,.88,2.95,5.55,o+.07,.19);
    // mufle de lion couronne, criniere, vasque sur dossier
    const T_=(da,y,r,oo,k=1)=>{ const n=8,q=(i,j)=>{const th=Math.PI*i/n,ph=Math.PI*j/n;return [a+da+Math.cos(ph)*Math.sin(th)*r,y+Math.cos(th)*r*k,oo+Math.sin(ph)*Math.sin(th)*r];}; for(let i=0;i<n;i++)for(let j=0;j<n;j++){const c=q(i+.5,j+.5);f.p([q(i,j),q(i,j+1),q(i+1,j+1),q(i+1,j)],[c[0]-a-da,c[1]-y,c[2]-oo]);} };
    f.m(LAY.marble,PA).box(a-.62,a+.62,1.25,2.76,o,o+.12); for(let i=0;i<11;i++){const t=-.6+i*.435;T_(Math.cos(t)*.27,2.12+Math.sin(t)*.29,.115,o+.16);} T_(0,2.13,.235,o+.20,1.12);T_(0,2.03,.125,o+.40);T_(0,2.19,.055,o+.45);for(const s of[-1,1]){T_(s*.10,2.22,.045,o+.40);T_(s*.21,2.40,.07,o+.26);} f.m(LAY.marble,M.D).box(a-.05,a+.05,1.93,1.975,o+.4,o+.53);
    f.m(LAY.marble,[.64,.60,.52]); const p=f.F(a,0,o+.42); g.lathe(p[0],p[2],[[.20,.5],[.22,.62],[.13,.72],[.12,1.02],[.30,1.12],[.66,1.32],[.72,1.44],[.70,1.47],[.60,1.44],[.2,1.24],[.01,1.22]],20); };
  const carre=(f,t)=>{ const [a,w,yb,ys]=t; joue(f,t,.18,.45,PA); f.m(LAY.marble,M.GLASS).box(a-w,a+w,yb,ys,-.47,-.45); f.m(LAY.marble,PA);for(const s of[-1,1])f.box(a+s*w,a+s*(w-.16),yb,ys,-.45,-.05);f.box(a-w,a+w,ys-.16,ys,-.45,-.05);f.box(a-w,a+w,yb,yb+.14,-.45,.02); grille(f,a,w-.16,yb+.14,ys-.16,-.18,.18); };
  const porte=(f,t,d=1.1,ouv=false)=>{ const [a,w,yb,ys]=t,h=ys; joue(f,t,.22,d); f.m(LAY.marble,[.02,.018,.016]).fill(a,yb,w,h+w,-d,false,12); f.m(LAY.marble,PS).box(a-w,a+w,h-.14,h+.14,-d,-d+.22); if(!ouv){f.door(a,0,w-.02,h-.14,-d+.03,BOIS,LAY.wood,5);grille(f,a,w*.9,h+.14,h+w*.62,-d+.08,.22);} else for(const s of[-1,1]){ f.m(LAY.wood,BOIS); f.box(a+s*w,a+s*(w-.12),0,h-.14,-d,-.15); for(let j=0;j<5;j++)f.m(LAY.wood,BOIS.map(v=>v*1.25)).box(a+s*(w-.12),a+s*(w-.17),.2+j*1.1,1.1+j*1.1,-d+.12,-.3); } f.m(LAY.marble,PS).box(a-w,a+w,0,.06,-d,.35); };
  const banc=(f,a0,a1,T)=>{ let I=[[a0,a1]];for(const t of T)I=I.flatMap(([p,q])=>t[0]-t[1]>p&&t[0]+t[1]<q?[[p,t[0]-t[1]-.1],[t[0]+t[1]+.1,q]]:[[p,q]]); f.m(LAY.plaster,PS); for(const [p,q] of I){f.box(p,q,0,.42,0,.52);f.box(p-.03,q+.03,.42,.55,0,.60);} };
  // ================= facade sur la place
  const f=mk(A,B),H=L/2,T0=[],T1=[],T2=[],po=[]; for(let i=-11;i<=11;i++){ const a=i*P,k=Math.abs(i); if(k===0)po.push([a,2.35,0,5.75,1,1.75]); else if(k===6)po.push([a,1.75,0,4.9,1,1.35]); else if(k%2===0)T0.push([a,2.15,.55,5.7,1,1.5]); else T0.push([a,.92,7.3,9.2,0,0]); T1.push([a,1.5,Y1+.1,Y1+4.5,1,1.35]); if(k<=6)T2.push([a,1.5,Y2+.1,Y2+4.2,1,1.30]); }
  const D=T0.filter(t=>t[4]),C=T0.filter(t=>!t[4]);
  paroi(f,-H,H,0,Y1-.8,[...T0,...po]);assises(f,-H,H,.55,Y1-.85,.74,[...T0,...po],.24); for(const t of D){rayons(f,t,.30,15);edicule(f,t);} for(const t of C)carre(f,t); for(const t of po){rayons(f,t,.34,t[1]>2?17:13);porte(f,t,t[1]>2?2.4:1.0,t[1]>2);} banc(f,-H,H,po);
  paroi(f,-H,H,Y1-.8,Y2-.75,T1);assises(f,-H,H,Y1+.06,Y2-.8,.70,T1,.15);for(const t of T1){rayons(f,t,.20);croisee(f,t);}
  paroi(f,-HC,HC,Y2-.75,Y3-1,T2);assises(f,-HC,HC,Y2+.06,Y3-1.05,.68,T2,.10);for(const t of T2){rayons(f,t,.15);croisee(f,t);}
  f.m(LAY.marble,PS).cor(-H,H,Y1-.8,.8,.62,0);bal(f,-H,H,Y1,.42); f.m(LAY.marble,PS).cor(-H,H,Y2-.75,.75,.58,0);bal(f,-H,H,Y2,.38); f.m(LAY.marble,PS).cor(-HC,HC,Y3-1,1.0,.95,0).dent(-HC,HC,Y3-.98,.22,.24,.55,0);bal(f,-HC,HC,Y3,.55,.95);
  // bannieres d'exposition et drapeaux
  for(const s of[-1,1])for(const e of[.64,1.38]){ const a=s*e*P; f.m(LAY.plaster,[.60,.035,.045]).box(a-1.05,a+1.05,Y1-4.9,Y1-.35,.50,.54); f.m(LAY.marble,[.80,.62,.25]); for(let i=0;i<5;i++)f.box(a-.72,a+.72-(i*7%4)*.22,Y1-1.35-i*.62,Y1-1.13-i*.62,.54,.545); }
  { const F3=[[[.02,.30,.09],[.8,.8,.78],[.62,.05,.05]],[[.02,.06,.36],[.02,.06,.36],[.02,.06,.36]],[[.8,.8,.78],[.70,.08,.08],[.8,.8,.78]]]; F3.forEach((c,i)=>{ const a=(i-1)*3.1,p=f.F(a,0,-.6); f.m(LAY.marble,[.5,.5,.5]);g.lathe(p[0],p[2],[[.05,Y3],[.045,Y3+6],[.09,Y3+6.05],[.01,Y3+6.2]],7); for(let k=0;k<9;k++){ const q=t=>[a+.05+t*2.1,-.6+Math.sin(t*5+i)*.16*t,-.35*t*t],u=q(k/9),v=q((k+1)/9); f.m(LAY.plaster,c[k/3|0]); for(const e of[1,-1])f.p([[u[0],Y3+4.5+u[2],u[1]+e*.004],[v[0],Y3+4.5+v[2],v[1]+e*.004],[v[0],Y3+5.9+v[2],v[1]+e*.004],[u[0],Y3+5.9+u[2],u[1]+e*.004]],[0,0,e]); } }); }
  // ================= ailes basses a arcades, terrasse a balustrade
  const est=[[-344.3,547.8],[-349,540],[-347.2,538.9],[-367.8,506],[-381.8,514.7],A],oue=[B,[-527.4,603.9],[-542.3,613.7],[-537.9,621],[-542.1,623.7],[-538.4,628.9],[-533.9,626.2],[-515.6,653.1]];
  const aile=(p,q)=>{ const h=mk(p,q),l=h.L/2; if(h.L<9){g.mat(LAY.oldstone,PF);g.wall(p[0],p[1],q[0],q[1],0,Y1);return;} const n=Math.max(2,Math.round(h.L/8.2)),T=[];for(let i=0;i<n;i++)T.push([-l+(i+.5)*h.L/n,2.25,0,5.9,1,1.45]); paroi(h,-l,l,0,Y1-.8,T);assises(h,-l,l,.02,Y1-.85,.74,T,.22); for(const t of T){ const [a,w,,ys]=t;rayons(h,t,.30,15);joue(h,t,.2,1.7);h.m(LAY.plaster,[.66,.50,.34]).fill(a,0,w,ys+w,-1.7,false,12);h.m(LAY.marble,PA).arc(a,0,[1.25,4.6,-1.58],[1.02,4.36,-1.58],false,8);h.m(LAY.marble,M.GLASS).fill(a,0,1.02,4.36,-1.66,false,8);h.door(a,0,1.0,3.2,-1.64,BOIS,LAY.wood,4);h.m(LAY.marble,PS).box(a-w,a+w,0,.08,-1.7,.3); }
    h.m(LAY.marble,PS).cor(-l,l,Y1-.8,.8,.62,0);bal(h,-l,l,Y1,.36); };
  const contour=r=>{for(let i=0;i<r.length-1;i++)aile(r[i],r[i+1]);g.mat(LAY.slabs,[.62,.52,.42]);g.cap(r,Y1);}; contour(est); contour(oue);
  // murs du corps principal au-dessus des ailes, puis autres faces et cours
  const fen=(p,q,y0,y1)=>{ const h=mk(p,q),l=h.L/2; g.mat(LAY.ashlar,PF.map(v=>v*.95));g.wall(p[0],p[1],q[0],q[1],y0,y1); if(h.L<7)return; const n=Math.round(h.L/6.6); for(let k=0;k<n;k++){const a=-l+(k+.5)*h.L/n; for(const [y,hh] of[[1.2,4.2],[Y1+.9,5.0],[Y2+1,4.6]])if(y>y0&&y+hh<y1)win(g,h.F,y,1.25,hh,{pointed:false,lights:2,frame:.34,fc:PA,lay:LAY.marble,out:.16,ga:a});} h.m(LAY.marble,PS);if(y0<Y1&&y1>Y1)h.cor(-l,l,Y1-.8,.7,.4,0);h.cor(-l,l,y1-.75,.75,.6,0); };
  fen(est[0],A,Y1,Y2);fen(B,oue[7],Y1,Y2);
  b.p.forEach((q,ri)=>{ const n=q.length/2; for(let i=0;i<n;i++){ const j=(i+1)%n,p=[q[i*2],-q[i*2+1]],r=[q[j*2],-q[j*2+1]],m=prof((p[0]+r[0])/2,(p[1]+r[1])/2); if(ri===0&&m<1.4)continue; fen(p,r,-.3,Y2); } });
  // corps central et bras de la cour, un etage plus haut
  const haut=(a0,a1,d0,d1,av)=>{ const q=[pt(a0,d0),pt(a1,d0),pt(a1,d1),pt(a0,d1)]; for(let i=av?1:0;i<4;i++)fen(q[i],q[(i+1)%4],Y2-1,Y3); g.mat(LAY.roof,W.ROOFC[2]); const w=(d1-d0),l=a1-a0; if(l>w)g.gable(pt(a0-.4,(d0+d1)/2),pt(a1+.4,(d0+d1)/2),w/2-(av?.35:0),Y3,w*.17);else g.gable(pt((a0+a1)/2,d0),pt((a0+a1)/2,d1+.4),l/2,Y3,l*.17); };
  haut(-HC,HC,0,25,true);haut(-39.9,-16.9,25,75.2);haut(18.6,39.7,25,75.2);
  // toits releves, coupes au droit des terrasses
  let bois=false; W.roofOf(b,{mat(l,c,o){bois=l===LAY.wood;g.mat(l,c,o);},poly(p,n){ if(bois){if(p.some(v=>prof(v[0],v[2])<1.2))return;return g.poly(p,n);} const o=[];for(let i=0;i<p.length;i++){const u=p[i],v=p[(i+1)%p.length],a=prof(u[0],u[2])-.2,c=prof(v[0],v[2])-.2;if(a>=0)o.push(u);if(a>=0!==c>=0){const t=a/(a-c);o.push(u.map((e,k)=>e+(v[k]-e)*t));}} if(o.length>2)g.poly(o,n); }},W.ROOFC[2]);
}
