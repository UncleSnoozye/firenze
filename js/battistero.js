// Interieur du Baptistere San Giovanni. Repere local : a vers l'est, b vers le sud, y haut. Monde : x=OX+a, z=b.
// Ordonnance d'apres photos : colonnes de granit et pilastres canneles, matroneum a biforas, attique, coupole d'or, scarsella a l'ouest.
import * as THREE from 'three';
import { W } from './world.js';
import { Geo, ngon, cw, offset, strip } from './geo.js';
import { LAY, U, rng } from './materials.js';
import { ajouter } from './interieurs.js';
import { S, C, PI, voile, chapiteau, base, volume, pierreNef, peinteNef, mosaiqueNef, image } from './nef.js';
export const OX=8000,AP=12.6,Q8=Math.tan(PI/8),H=AP*Q8,REC=.75,Y0=9,Y1=10.4,Y2=11.4,Y3=14.6,Y4=15.35,Y5=17,Rc=14.9,CE=2.3,HM=14.4,OC=1.52;
export const AIR=`float oc(vec2 q){ q=abs(q);return max(max(q.x,q.y),(q.x+q.y)*.70711); }
bool air(vec3 p){ if(p.y<0.)return false; float o=oc(p.xz); if(p.y<9.&&o<13.35)return true; if(p.y<17.&&o<12.6)return true;
 if(p.y>11.4&&p.y<14.5&&o>12.4&&o<14.6&&!(p.x<-12.&&abs(p.z)<5.3)){ float k=floor(atan(p.z,p.x)/.785398+.5)*.785398,t=abs(-sin(k)*p.x+cos(k)*p.z); if(o>13.1)return true; return p.y<13.4&&((t>.08&&t<1.3)||(t>2.15&&t<4.25&&abs(t-3.2)>.1)); }
 if(p.y>=17.&&p.y<31.4){ float h=p.y-17.;return o<sqrt(max(0.,222.-h*h))-2.3; } if(p.y>=31.4&&p.y<34.5)return o<1.5;
 if(p.x<=-12.4&&p.x>-13.7&&p.y<10.4+4.2*sqrt(max(0.,1.-p.z*p.z/17.6))&&abs(p.z)<4.2)return true; if(p.x<=-13.6&&p.x>-17.7&&abs(p.z)<3.4&&p.y<10.2+3.4*sqrt(max(0.,1.-p.z*p.z/11.6)))return true;
 return false; }
float alb(vec3 p){ return p.y<.4?.32:p.y>17.?.46:p.y>11.4?.55:.40; }`;
export const GRILLE={o:[-18.9,-.9,-15.3],n:[38,40,34],pas:.9};
export const FEN=[],LAMPES=[];
const MB=[.60,.55,.455],MB2=[.52,.475,.39],VT=[.055,.078,.064],OR=[.56,.37,.115],GR=[.27,.235,.205],GR2=[.36,.33,.30],BR=[.30,.19,.085],WD=[.16,.085,.042],G0=[1,1,1],GM=[.74,.70,.60];
export async function buildBattistero(scene){
  const X=a=>OX+a,g=new Geo(200000),obj=new Geo(60000),R=rng(29),im={}; for(const k of['mur','bande','scar','sol','or','orb','voute','arc'])im[k]=new Geo(3000).mat(0,k==='mur'||k==='scar'||k==='bande'?GM:G0); const noir=new Geo(200).mat(0,G0);
  const m=(k,c)=>g.mat(LAY[k]??LAY.marble,c);
  const face=i=>{ const ca=C(i*PI/4),sa=S(i*PI/4),t=[-sa,ca],n=[-ca,-sa]; return{ca,sa,t,n,yaw:Math.atan2(n[0],n[1]),at:(s,o)=>[X(ca*(AP-o)+t[0]*s),sa*(AP-o)+t[1]*s]}; };
  const bo=(q,f,s,o,y,w,h,d)=>{const p=f.at(s,o);q.box(p[0],y,p[1],w,h,d,f.yaw);};
  const quad=(q,f,s0,s1,o,y0,y1,c)=>{const a=f.at(s0,o),b=f.at(s1,o);q.poly([[a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]]],[f.n[0],0,f.n[1]],[[c[0],c[1]],[c[2],c[1]],[c[2],c[3]],[c[0],c[3]]]);};
  const V=y=>1-y/2048; // atlas "bandes"
  // pilastre cannele : plan rectangulaire a cinq gorges
  const pil=(q,f,s,o,w,d,y0,y1,col)=>{ const P=[],n=5,p=(w-.10)/n; P.push([-w/2,-d/2],[-w/2,d/2]);for(let i=0;i<n;i++){const x=-w/2+.05+i*p;P.push([x+p*.14,d/2],[x+p*.28,d/2-.035],[x+p*.72,d/2-.035],[x+p*.86,d/2]);}P.push([w/2,d/2],[w/2,-d/2]); const r=cw(P.map(([a,b])=>f.at(s+a,o-0+b))),r0=cw([[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]].map(([a,b])=>f.at(s+a,o+b))); return{r,r0,go:(cap,hb=.5)=>{base(q,r0,y0,hb,.10,MB2);q.mat(LAY.marble,col).ring(r,y0+hb,y1-cap);chapiteau(q,r0,y1-cap,cap,.16,OR,OR);}}; };
  // ================= sol
  im.sol.poly(ngon(X(0),0,(AP+REC)/C(PI/8),8,PI/8).map(p=>[p[0],0,p[1]]),[0,1,0],ngon(.5,.5,(AP+REC)/C(PI/8)/27.2,8,PI/8).map(p=>[p[0],1-p[1]]));
  const cols=[];
  for(let i=0;i<8;i++){ const f=face(i),ouest=i===4,porte=i%2===0&&!ouest,L=2*H;
    // ---- ordre inferieur
    if(!ouest){ const q=(AP+REC)*Q8;quad(im.mur,f,-q,q,-REC,0,Y0,[.5-q/10.6,0,.5+q/10.6,1]); m('marble',MB2);bo(g,f,0,-REC+.16,0,2*q,.30,.36);bo(g,f,0,-REC+.10,.30,2*q,.12,.22);
      for(const s of[-1.78,1.78]){const p=f.at(s,-.20),fl=i%4===1;cols.push([p[0],p[1],.62]);const r=ngon(p[0],p[1],.42,fl?20:26,0);g.mat(LAY.marble,MB2).box(p[0],0,p[1],1.16,.20,1.16,f.yaw);g.lathe(p[0],p[1],[[.57,.20],[.60,.28],[.55,.36],[.47,.40],[.52,.47],[.50,.55],[.43,.58]],28);g.mat(LAY.plaster,fl?MB:s>0?GR:GR2).lathe(p[0],p[1],[[.43,.58],[.42,2.6],[.405,5],[.375,8.0]],28);chapiteau(g,ngon(p[0],p[1],.375,16,0),8.0,1.0,.26,OR,OR);}
    }
    for(const s of[-1,1])pil(g,f,s*(H-.55),-.30,.92,.62,0,Y0,MB).go(1.0,.55);
    // ---- entablement
    if(!ouest){ m('marble',MB2);bo(g,f,0,-.62,Y0-.04,2*(AP+.9)*Q8,.10,.56);m('marble',MB);bo(g,f,0,-.32,Y0,L+.7,.22,.78);bo(g,f,0,-.29,Y0+.22,L+.7,.24,.84);quad(im.bande,f,-H,H,.13,Y0+.46,Y0+.94,[0,V(456),1,V(360)]);m('marble',MB);bo(g,f,0,-.32,Y0+.46,L+.7,.48,.88);for(let k=0;k<4;k++)bo(g,f,0,-.30+k*.06,Y0+.94+k*.115,L+.7+k*.05,.115,.92+k*.12);
      // parapet a bustes, biforas, pilastres
      m('marble',MB);bo(g,f,0,-.26,Y1,L,Y2-Y1,.5);quad(im.orb,f,-H,H,-.004,Y1+.02,Y2-.03,[0,V(672),1,V(456)]);
      const at=(s,o)=>f.at(s,o),arcs=[];for(const [a,b] of[[-4.25,-3.28],[-3.12,-2.15],[-1.32,-.08],[.08,1.32],[2.15,3.12],[3.28,4.25]])arcs.push({s0:a+H,s1:b+H,spring:12.72,rise:(b-a)/2}); let A=at(-H,0),B=at(H,0); const inv=(-(B[1]-A[1]))*f.n[0]+(B[0]-A[0])*f.n[1]<0; if(inv)[A,B]=[B,A]; const ar=inv?arcs.map(r=>({...r,s0:L-r.s1,s1:L-r.s0})).reverse():arcs; m('marble',MB).archWall(A,B,Y2,Y3,ar,.5,14);
      quad(im.bande,f,-H,H,.012,13.72,14.44,[0,V(822),1,V(672)]);
      for(const s of[-4.27,-3.2,-2.13,-1.34,0,1.34,2.13,3.2,4.27]){const p=f.at(s,-.10);g.mat(LAY.marble,VT).lathe(p[0],p[1],[[.095,Y2],[.10,Y2+.06],[.07,Y2+.12],[.062,12.5],[.09,12.56],[.11,12.72]],10);g.mat(LAY.marble,MB2);bo(g,f,s,-.2,12.66,.24,.08,.44);}
      m('marble',VT);for(const r of arcs)for(let k=0;k<9;k++){const c=(r.s0+r.s1)/2-H,rr=(r.s1-r.s0)/2+.05,a=(k+.5)/9*PI,p=f.at(c+C(a)*rr,.012);g.box(p[0],12.72+S(a)*rr-.035,p[1],.17,.07,.03,f.yaw);}
      for(const s of[-1.74,1.74])pil(g,f,s,.04,.64,.20,Y2-.98,Y3,MB).go(.42,.25); for(const s of[-1,1])pil(g,f,s*(H-.42),.04,.62,.20,Y2-.98,Y3,MB).go(.42,.25);
      // galerie : mur du fond, fenetres, refends
      const q=(AP+2)*Q8;quad(im.bande,f,-q,q,-2.0,Y2,14.7,[.5-q/11.6,V(1536),.5+q/11.6,V(828)]);m('marble',MB2);{const a=f.at(-H,-.45),b=f.at(H,-.45),c=f.at(q,-2.02),d=f.at(-q,-2.02);g.poly([a,b,c,d].map(p=>[p[0],Y2+.01,p[1]]),[0,1,0]);g.poly([a,b,c,d].map(p=>[p[0],14.55,p[1]]),[0,-1,0]);}
      for(const s of[-1.74,1.74])for(let k=0;k<8;k++){m('marble',k%2?VT:MB);bo(g,f,s,-1.25,Y2+k*.4,.42,.4,1.55);}
      for(const s of[-3.2,0,3.2]){ const p=f.at(s,-1.93);quad(noir,f,s-.26,s+.26,-1.95,Y2+.75,Y2+1.95,[0,0,1,1]);m('marble',MB);bo(g,f,s,-1.96,Y2+1.95,.76,.14,.16);bo(g,f,s,-1.96,Y2+.62,.76,.13,.2);for(const e of[-1,1])bo(g,f,s+e*.32,-1.96,Y2+.75,.12,1.2,.14);const w=f.at(s,-1.75);FEN.push([w[0]-OX,Y2+1.3,w[1],f.n[0],0,f.n[1],.75,7]); } }
    // ---- corniche et attique
    m('marble',MB);for(let k=0;k<4;k++)bo(g,f,0,-.18+k*.055,Y3+k*.11,L+.4,.11,.52+k*.11);quad(im.bande,f,-H,H,.045,Y3+.46,Y4-.02,[0,V(456),1,V(360)]);bo(g,f,0,-.20,Y3+.44,L+.4,Y4-Y3-.44,.48);
    quad(im.orb,f,-H,H,0,Y4,Y5,[0,V(360),1,V(0)]);for(const k of[1,3,5]){const s=-H+(k+.5)*L/7,w=.42;quad(noir,f,s-w,s+w,.006,Y4+.42,Y5-.44,[0,0,1,1]);const p=f.at(s,.3);FEN.push([p[0]-OX,Y4+.8,p[1],f.n[0],0,f.n[1],.45,3.5]);}
    m('marble',MB2);bo(g,f,0,-.02,Y5-.06,L+.1,.12,.18);
    // ---- voile de la coupole
    { const th=Math.asin(HM/Rc),u0=(i%4)/4,v0=i<4?.5:0,pt=(u,v)=>{const a=v*th,h=Rc*S(a),r=Rc*C(a)-CE,w=(2*u-1)*r*Q8;return[X(f.ca*r+f.t[0]*w),Y5+h,f.sa*r+f.t[1]*w];}; voile(im.or,pt,4,26,{vers:[X(0),15,0],uv:(u,v)=>{const r=Rc*C(v*th)-CE,w=(2*u-1)*r*Q8;return[u0+(.5+Math.max(-.497,Math.min(.497,w*98/1024)))/4,v0+Math.min(.998,Math.max(.002,v*th*Rc/19.6))*.5];}}); }
    // ---- portes de bronze closes, la porte sud vitree par ou l'on entre
    if(porte){ const o=-REC+.03;m('marble',MB);for(const s of[-1,1])bo(g,f,s*1.42,o+.12,0,.26,5.2,.34);bo(g,f,0,o+.12,5.2,3.3,.34,.42);bo(g,f,0,o+.16,5.54,3.7,.14,.56);g.mat(LAY.wood,WD);bo(g,f,0,o+.06,0,2.6,5.2,.14); if(i===2){quad(noir,f,-1.05,-.06,o+.15,.45,2.7,[0,0,1,1]);quad(noir,f,.06,1.05,o+.15,.45,2.7,[0,0,1,1]);g.mat(LAY.wood,WD);for(const s of[-1.12,0,1.12])bo(g,f,s,o+.17,0,.14,2.9,.08);bo(g,f,0,o+.17,2.72,2.4,.16,.08);bo(g,f,0,o+.17,.0,2.4,.45,.08);const p=f.at(0,.2);FEN.push([p[0]-OX,1.7,p[1],f.n[0],0,f.n[1],2.4,3]);} else for(let r=0;r<5;r++)for(const s of[-1,1]){g.mat(LAY.bronze,BR);bo(g,f,s*.62,o+.15,.22+r*.98,1.08,.86,.05);g.mat(LAY.carved,BR);bo(g,f,s*.62,o+.19,.32+r*.98,.86,.66,.05);} } }
  // ================= oculus et lanterne
  { const r=ngon(X(0),0,OC/C(PI/8),8,PI/8),n=r.length;g.mat(LAY.marble,MB);for(let k=0;k<n;k++){const a=r[k],b=r[(k+1)%n];g.poly([[a[0],Y5+HM-.05,a[1]],[b[0],Y5+HM-.05,b[1]],[b[0],34.4,b[1]],[a[0],34.4,a[1]]],[X(0)-(a[0]+b[0])/2,0,-(a[1]+b[1])/2]);} noir.poly(r.map(p=>[p[0],34.3,p[1]]),[0,-1,0],r.map(()=>[.5,.5])); FEN.push([0,33.6,0,0,-1,0,6.5,7]); }
  // ================= scarsella
  { const f=face(4),aw=4.2,arcs=[{s0:H-aw,s1:H+aw,spring:Y1,rise:aw}]; let A=f.at(-H,0),B=f.at(H,0);if((-(B[1]-A[1]))*f.n[0]+(B[0]-A[0])*f.n[1]<0)[A,B]=[B,A]; m('marble',MB).archWall(A,B,0,Y3,arcs,1.05,30);
    m('marble',MB);for(const s of[-1,1]){bo(g,f,s*(H-.48),-.22,Y0,1.06,.46,1.0);bo(g,f,s*(H-.48),-.18,Y0+.46,1.12,.48,1.08);for(let k=0;k<4;k++)bo(g,f,s*(H-.48),-.16+k*.05,Y0+.94+k*.115,1.16+k*.08,.115,1.12+k*.1);for(let k=0;k<3;k++){m('marble',k%2?VT:MB2);const p=f.at(s*(H-.35),.012);g.box(p[0],12.3+k*.75,p[1],.5,.55,.03,f.yaw);}m('marble',MB);}
    m('marble',VT);for(const s of[-1,1])bo(g,f,s*(H+.10),-.62,0,.9,Y0+.2,.34); const N=44,arc=(q,r0,r1,o0,o1,cell,vers)=>{const [x0,y0,x1,y1]=cell;voile(q,(u,v)=>{const a=PI*(1-u),r=r0+(r1-r0)*v,p=f.at(C(a)*r,o0+(o1-o0)*v);return[p[0],Y1+S(a)*r,p[1]];},N,2,{vers,uv:(u,v)=>[x0+(x1-x0)*u,y0+(y1-y0)*v]});}; arc(im.arc,aw,aw+.62,.02,.02,[0,V(1792),1,V(1542)],p=>[p[0]+9,p[1],p[2]]); arc(im.arc,aw-.005,aw-.005,.02,-1.05,[0,V(2048),1,V(1792)],p=>[p[0],Y1,0]);
    const w=3.4,d0=-1.05,d1=-5.05,sp=10.2; im.sol.poly([f.at(-aw,0),f.at(aw,0),f.at(aw,d0),f.at(-aw,d0)].map(p=>[p[0],.002,p[1]]),[0,1,0],[[.1,.02],[.4,.02],[.4,.06],[.1,.06]]);
    m('marble',MB);{const a=f.at(0,(d0+d1)/2-.0);g.box(a[0],0,a[1],2*w,.17,4.0,f.yaw);const b=f.at(0,(d0+d1)/2-.35);g.box(b[0],.17,b[1],2*w,.17,3.3,f.yaw);}
    for(const s of[-1,1]){const a=f.at(s*w,d0),b=f.at(s*w,d1),c=f.at(s*aw,d0);im.scar.poly([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],sp+.2,b[1]],[a[0],sp+.2,a[1]]],[-f.t[0]*s,0,-f.t[1]*s],[[.5,0],[.79,0],[.79,.5],[.5,.5]]);m('marble',MB);g.poly([[a[0],0,a[1]],[c[0],0,c[1]],[c[0],Y1,c[1]],[a[0],Y1,a[1]]],[f.n[0],0,f.n[1]]);
      const p=f.at(s*3.82,-.62);cols.push([p[0],p[1],.42]);g.mat(LAY.marble,MB2).box(p[0],0,p[1],.8,.9,.8,f.yaw);g.mat(LAY.marble,VT).lathe(p[0],p[1],[[.33,.9],[.35,1.0],[.27,1.12],[.255,4.4],[.225,7.7]],20);chapiteau(g,ngon(p[0],p[1],.225,14,0),7.7,.72,.2,OR,OR);g.mat(LAY.marble,MB);g.box(p[0],8.42,p[1],.82,2.0,.86,f.yaw);
      const q=f.at(s*(w-.24),d1+.3);g.mat(LAY.marble,MB2).box(q[0],.34,q[1],.56,.5,.56,f.yaw);g.mat(LAY.plaster,GR2).lathe(q[0],q[1],[[.23,.84],[.19,.95],[.18,6.9]],16);chapiteau(g,ngon(q[0],q[1],.18,12,0),6.9,.55,.15,OR,OR);g.mat(LAY.marble,MB).box(q[0],7.45,q[1],.6,.25,.6,f.yaw); }
    { const a=f.at(-w,d1),b=f.at(w,d1),y=sp+w+.2;im.scar.poly([[a[0],0,a[1]],[b[0],0,b[1]],[b[0],y,b[1]],[a[0],y,a[1]]],[f.n[0],0,f.n[1]],[[0,0],[.4917,0],[.4917,1],[0,1]]);for(const s of[-1,1]){const c=f.at(s*1.95,d1+.03),t=f.t,r=.42;noir.poly([[c[0]-t[0]*r,8.9,c[1]-t[1]*r],[c[0],8.9-r,c[1]],[c[0]+t[0]*r,8.9,c[1]+t[1]*r],[c[0],8.9+r,c[1]]],[f.n[0],0,f.n[1]],[[0,0],[0,0],[0,0],[0,0]]);const e=f.at(s*1.95,d1+.4);FEN.push([e[0]-OX,8.9,e[1],f.n[0],0,f.n[1],.5,8]);} }
    voile(im.voute,(u,v)=>{const a=PI*(1-u),p=f.at(C(a)*w,d0+(d1-d0)*v);return[p[0],sp+S(a)*w,p[1]];},30,3,{vers:p=>[p[0],sp,0],uv:(u,v)=>[.502+.496*u,.5+.498*(.5+(v-.5)*(4/(PI*w))*1.0)]}); // la roue garde ses proportions
    voile(g.mat(LAY.marble,MB),(u,v)=>{const a=PI*(1-u),r=w+(aw+.1-w)*v,p=f.at(C(a)*r,d0);return[p[0],(sp+(Y1-sp)*v)+S(a)*r,p[1]];},30,1,{vers:p=>[p[0]+9,p[1],p[2]]});
    // autel, crucifix, chandeliers
    const T=im.scar,au=-2.35;m('marble',MB);bo(obj.mat(LAY.marble,MB),f,0,au,.34,3.0,.10,1.25);bo(obj,f,0,au,.44,2.7,.92,.95);bo(obj,f,0,au,1.36,3.0,.12,1.2);quad(T,f,-1.35,1.35,au+.482,.44,1.36,[.8008,.4004,1,.5]);obj.mat(LAY.plaster,[.90,.88,.82]);bo(obj,f,0,au,1.48,3.04,.015,1.0);
    obj.mat(LAY.wood,[.13,.075,.04]);bo(obj,f,0,au-.68,.34,.09,1.75,.09);
    for(const s of[-1,1]){const p=f.at(s*1.15,au);obj.mat(LAY.bronze,OR).lathe(p[0],p[1],[[.10,1.5],[.03,1.58],[.03,1.86],[.06,1.9]],10);obj.mat(LAY.marble,[.92,.88,.78]).lathe(p[0],p[1],[[.028,1.9],[.028,2.3],[0,2.32]],8); const q=f.at(s*2.9,1.0);cols.push([q[0],q[1],.38]);obj.mat(LAY.bronze,[.09,.075,.06]).lathe(q[0],q[1],[[.30,0],[.26,.08],[.07,.2],[.05,.6],[.10,.75],[.045,.9],[.04,1.5],[.09,1.62],[.16,1.68]],14);obj.mat(LAY.marble,[.92,.88,.78]).lathe(q[0],q[1],[[.05,1.68],[.05,2.5],[0,2.52]],10);}
    LAMPES.push([-14.6,9.2,2.6,0,0,0,1,7],[-14.6,9.2,-2.6,0,0,0,1,7]); }
  // ================= tombeau de Jean XXIII, entre deux colonnes, a droite de l'autel
  const tb=face(5); { const f=tb,o=-.38,b=(s,oo,y,w,h,d)=>bo(obj,f,s,oo,y,w,h,d); obj.mat(LAY.marble,MB);b(0,o,0,2.7,.30,1.0);b(0,o,.30,2.55,.75,.86);obj.mat(LAY.carved,MB);b(0,o+.05,.42,2.4,.5,.80);obj.mat(LAY.marble,MB);b(0,o,1.05,2.7,.14,1.0);b(0,o-.08,1.19,2.45,1.75,.6);quad(im.scar,f,-1.2,1.2,o+.235,1.22,2.92,[.8008,.2559,1,.3955]);for(const s of[-1.2,-.42,.42,1.2])b(s,o+.24,1.19,.13,1.75,.09);b(0,o+.02,2.94,2.7,.16,.86);for(const s of[-1.0,-.34,.34,1.0]){b(s,o+.2,2.62,.17,.34,.3);}
    b(0,o+.05,3.10,2.5,.82,.80);quad(im.scar,f,-.78,.78,o+.462,3.2,3.82,[.8008,.1777,1,.2363]);obj.mat(LAY.marble,MB);b(0,o+.05,3.92,2.62,.12,.9);for(const s of[-1,1]){obj.mat(LAY.marble,MB);b(s*.95,o+.1,4.04,.26,.44,.42);}obj.mat(LAY.bronze,OR);b(0,o+.08,4.48,2.35,.16,.62);
    obj.mat(LAY.marble,MB);b(0,o-.22,4.1,2.4,1.6,.2);{const q=[];for(let k=0;k<=16;k++){const a=PI*k/16,p=f.at(C(a)*1.05,o-.1);q.push([p[0],5.72+S(a)*.82,p[1]]);}obj.poly(q,[f.n[0],0,f.n[1]]);for(let k=0;k<11;k++){const a0=PI*k/11,a1=PI*(k+1)/11,am=(a0+a1)/2,P=(a,r,e)=>{const p=f.at(C(a)*r*1.05,o+e);return[p[0],5.72+S(a)*r*.82,p[1]];};obj.poly([P(am,.16,-.06),P(a0,.90,-.085),P(am,.96,-.02)],[f.n[0],0,f.n[1]]);obj.poly([P(am,.16,-.06),P(am,.96,-.02),P(a1,.90,-.085)],[f.n[0],0,f.n[1]]);}b(0,o-.08,5.62,2.3,.1,.16);}
    // dais de bronze dore drape a un anneau
    const dr=(s0,y0,s1,y1,oo,fr)=>voile(obj,(u,v)=>{const t=u,x=s0+(s1-s0)*t,y=y0+(y1-y0)*t-S(PI*t)*.42-v*(.50+.16*S(PI*t)),w=.05*S(u*26)*v,p=f.at(x,oo+w+.10*v);return[p[0],y,p[1]];},30,5,{vers:p=>[p[0]+f.n[0]*9,p[1],p[2]+f.n[1]*9]}); obj.mat(LAY.plaster,[.62,.50,.30]);for(const s of[-1,1]){dr(0,8.15,s*1.42,6.25,o+.42);voile(obj,(u,v)=>{const q=.34+.06*S(v*5),a=u*PI*1.4,p=f.at(s*(1.38-.0*v)+C(a)*q*.35,o+.40+S(u*17)*.05);return[p[0],6.3-v*2.55,p[1]];},22,8,{vers:p=>[p[0]+f.n[0]*9,p[1],p[2]+f.n[1]*9]});} obj.mat(LAY.bronze,OR);{const p=f.at(0,o+.42);obj.lathe(p[0],p[1],[[.20,8.05],[.24,8.12],[.20,8.20]],14);obj.lathe(p[0],p[1],[[.16,7.9],[.05,8.6],[0,8.62]],10);}
    { const p=f.at(0,.6);LAMPES.push([p[0]-OX,7.4,p[1],0,0,0,1,2.2]); } }
  // ================= fonts, bancs, sarcophage
  { const f=face(1),p=f.at(0,1.4),q=[p[0],p[1]];cols.push([q[0],q[1],1.35]);const r=n=>ngon(q[0],q[1],n,6,0);obj.mat(LAY.marble,MB);obj.prism(r(1.25),0,.18);obj.prism(r(1.05),.18,.32);obj.prism(r(.86),.32,1.05);obj.prism(r(1.0),1.05,1.2);obj.mat(LAY.carved,MB);for(let k=0;k<6;k++){const a=(k+.5)*PI/3,e=.86*C(PI/6)+.01;obj.box(q[0]+C(a)*e,.42,q[1]+S(a)*e,.68,.54,.05,Math.atan2(C(a),S(a)));}obj.mat(LAY.bronze,BR).lathe(q[0],q[1],[[.82,1.2],[.70,1.36],[.30,1.52],[.08,1.6],[.09,1.7],[0,1.76]],24); }
  { const f=face(3);for(const s of[-3.2,3.2]){obj.mat(LAY.marble,MB2);bo(obj,f,s,-.36,.02,1.7,.12,.62);bo(obj,f,s,-.36,.14,1.55,.72,.5);bo(obj,f,s,-.36,.86,1.7,.12,.62);} }
  const bancs=[],bl=[];for(let k=0;k<4;k++)for(const s of[-1,1]){const a=-9.4+k*1.15,z=s*2.75;bancs.push([X(a),z]);bl.push([a,z]);obj.mat(LAY.wood,[.20,.105,.05]);obj.box(X(a),.43,z,.42,.045,3.6);obj.box(X(a)+.25,.90,z,.05,.10,3.65);obj.box(X(a)+.22,.62,z,.03,.2,3.6);for(const q of[-1.7,1.7]){obj.box(X(a),0,z+q,.5,.43,.06);obj.box(X(a)+.24,0,z+q,.06,.98,.06);}}
  for(let i=0;i<8;i++){const a=(i+.5)*PI/4;LAMPES.push([C(a)*12.4,10.9,S(a)*12.4,0,0,0,1,9]);}
  // ================= maillages
  const vol=await volume('assets/battistero/lumiere.bin').catch(()=>null),M=[]; if(!vol)console.warn('baptistere : lumiere absente'); else { vol.uVo.value.x+=OX;
    const add=(q,mt,o)=>{const e=q.mesh(mt);e.receiveShadow=true;e.castShadow=!!o;e.updateMatrixWorld(true);e.visible=false;scene.add(e);M.push(e);return e;},A_='assets/battistero/',pn=pierreNef(vol),ib=image(A_+'bandes.jpg'),is=image(A_+'scarsella.jpg');
    add(g,pn);add(obj,pn,1);add(im.mur,peinteNef(vol,image(A_+'murs.jpg'),{rough:.34,refl:.8}));add(im.sol,peinteNef(vol,image(A_+'sol.jpg'),{rough:.38,refl:.7}));add(im.bande,peinteNef(vol,ib,{rough:.5,refl:.4}));add(im.scar,peinteNef(vol,is,{rough:.36,refl:.7}));add(im.or,mosaiqueNef(vol,image(A_+'coupole.jpg'),[41.8,39.2]));add(im.orb,mosaiqueNef(vol,ib,[10.44,10.44],{pas:.022}));add(im.arc,mosaiqueNef(vol,ib,[13.2,5.2],{pas:.024}));add(im.voute,mosaiqueNef(vol,is,[21.4,21.4],{pas:.026}));
    // gisant : le pontife de bronze, couche
    { const e=(W.statueList||[]).find(q=>q.s.k==='pape')||(W.statueList||[]).find(q=>q.s.k==='eveque'); if(e){ const G=(e.g[1]||e.g[0]).clone();G.computeBoundingBox();const b=G.boundingBox,k=2.0/(b.max.y-b.min.y),mt=new THREE.Matrix4().makeTranslation(-(b.min.x+b.max.x)/2,-(b.min.y+b.max.y)/2,-(b.min.z+b.max.z)/2).premultiply(new THREE.Matrix4().makeScale(k,k,k*.62)); const f=tb,p=f.at(0,-.28),up=new THREE.Vector3(-f.t[0],0,-f.t[1]),av=new THREE.Vector3(0,1,0),la=new THREE.Vector3().crossVectors(up,av);mt.premultiply(new THREE.Matrix4().makeBasis(la,up,av)).premultiply(new THREE.Matrix4().makeTranslation(p[0],4.64+.24,p[1]));G.applyMatrix4(mt); const n=G.attributes.position.count,q=new THREE.BufferGeometry();q.setAttribute('position',G.attributes.position);q.setAttribute('normal',G.attributes.normal);q.setIndex(G.index);const c=new Float32Array(n*3),l=new Float32Array(n*4);for(let i=0;i<n;i++){c.set([.80,.55,.20],i*3);l[i*4]=LAY.plaster;}q.setAttribute('color',new THREE.BufferAttribute(c,3));q.setAttribute('aUv',new THREE.BufferAttribute(new Float32Array(n*2),2));q.setAttribute('aL',new THREE.BufferAttribute(l,4));add({mesh:m=>new THREE.Mesh(q,m)},pn,1); } }
    // petit crucifix de l'autel : meme releve que celui du Duomo, tourne vers l'est
    if(W.christ){ const T=.40,p=face(4).at(0,-2.35-.62),mt=new THREE.Matrix4().makeTranslation(p[0],2.0,p[1]).multiply(new THREE.Matrix4().makeRotationY(PI)).multiply(new THREE.Matrix4().makeScale(T,T,T)).multiply(new THREE.Matrix4().makeTranslation(-W.christ.o[0],-W.christ.o[1],-W.christ.o[2])); for(const [G,t] of W.christ.L){const e=add({mesh:m=>new THREE.Mesh(G,m)},peinteNef(vol,t,{rough:.55,refl:.5}),1);e.matrixAutoUpdate=false;e.matrix.copy(mt);e.updateMatrixWorld(true);} }
    const mv=new THREE.MeshBasicMaterial({color:0xffffff}),ev=add(noir,mv),lum=new THREE.Color(1,.77,.47); ev.onBeforeRender=()=>{const d=U.uDay.value;vol.uJour.value.set(1,.97,.90).multiplyScalar(2.5*Math.max(d,.006));vol.uLum.value.copy(lum).multiplyScalar(1.55);mv.color.setRGB(1,.97,.9).multiplyScalar(.02+1.5*d);}; }
  // ================= circulation
  const oct=(x,z)=>{x=Math.abs(x);z=Math.abs(z);return Math.max(x,z,(x+z)*.70711);},bx=(x,z,cx,cz,w,d)=>{const a=Math.abs(x-cx)-w,b=Math.abs(z-cz)-d;return Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b));};
  const sdf=(x,z)=>{ const a=x-OX,b=Math.abs(z);let d=AP+REC-.42-oct(a,z); d=Math.max(d,Math.min(3.85-b,a+15,-11-a),Math.min(3.1-b,a+17.4,-13.2-a)); for(const [p,q,r] of cols)d=Math.min(d,Math.hypot(x-p,z-q)-r); for(let i=0;i<8;i++){const an=(i+.5)*PI/4,r=(AP-.05)/C(PI/8);d=Math.min(d,Math.hypot(a-C(an)*r,z-S(an)*r)-1.05);} for(const [p,q] of bl)d=Math.min(d,bx(a,z,p,q,.42,1.95)); d=Math.min(d,bx(a,z,-AP-2.35,0,.75,1.7)); { const f=tb,u=a*f.ca+z*f.sa,t=a*f.t[0]+z*f.t[1];d=Math.min(d,bx(u,t,AP+.5,0,.75,1.5)); } return d; };
  // porte sud sur la place, normale vers le sud
  const px=-21.8;let pz=-255.2;for(let i=0;i<90&&W.sdf(px,pz)<.12;i++)pz+=.1; const pt=()=>{for(let i=0;i<60;i++){const a=(R()-.5)*25,b=(R()-.5)*25;if(I.sdf(OX+a,b)>.6)return[OX+a,b];}return[OX,0];};
  const o3=(i,s,o)=>{const p=face(i).at(s,o);return{x:p[0],z:p[1]};};
  const I=ajouter({nom:'Baptistère Saint-Jean',x0:X(-17.7),x1:X(13.4),z0:-13.4,z1:13.4,y:0,sdf,nef:1,porte:{x:px,z:pz,n:[0,1],yaw:0,v:'battistero'},seuil:[X(0),12.05],arrivee:[X(0),10.4,PI],visibles:M,haut:33,foule:{n:[7,11,15],pt,bancs,yaw:-PI/2,long:3.0},
    objets:[{...o3(5,0,1.4),nom:'Tombeau de Jean XXIII · Donatello et Michelozzo'},{x:X(-9.9),z:0,nom:'La scarsella et l’autel'},{x:X(8.6),z:0,nom:'La roue du zodiaque, 1209'},{...o3(1,0,3.2),nom:'Les fonts baptismaux'},{x:X(-3.6),z:0,nom:'Le Jugement dernier · mosaïques du XIIIe siècle'},{...o3(0,0,1.2),nom:'Revers de la porte du Paradis'}],
    lumiere:atm=>{const d=U.uDay.value,L=atm.sun;L.position.set(.25,.94,.22).normalize();L.color.setRGB(1,.92,.78);L.intensity=.5+.8*d;L.shadow.radius=4;atm.fill.intensity=.10;atm.exposure=.90;atm.scene.fog.density=.0004;}}); W.battistero=I; return I; }
