// Loggia del Bigallo, face au Baptistere : la grande arcade de marbre du Trecento a l'angle, trois niches a saints, baies geminees et murs blancs. D'apres les vues de rue.
import { LAY, rng } from './materials.js';
import { tailleur } from './pitti.js';
import { M } from './ornament.js';
const mar=LAY.marble,MA=[.66,.60,.50],MO=[.50,.44,.35],BLANC=[.74,.71,.64],OCRE=[.62,.53,.39],SER=[.36,.33,.29],BOIS=[.17,.09,.05],P=Math.PI;
export function bigallo({S,W,statues}){
  const NE=[3.15,-234.95],NO=[-14.2,-234.05],SE=[2.75,-228.8],g=S(-5,-234),T=tailleur(g,statues,rng(1352)),H=13.2;
  // arcade : piedroits a colonnettes, archivolte en deux rangs, clef, ecoincons graves ; grille de fer et voute peinte derriere
  const arcade=(f,a,w,l)=>{ const yn=3.35,o=.30,n=18,q=(t,r,d)=>[a+Math.cos(t)*r,yn+Math.sin(t)*r,d],hy=yn+l+.55;
    f.m(mar,[.20,.155,.10]).fill(a,.35,w,yn-.35+w,.03,false,12); f.m(LAY.plaster,[.34,.24,.13]);f.box(a-w*.72,a+w*.72,.9,3.5,.03,.06);
    for(let i=0;i<5;i++){const t=P*(i+.5)/5;f.m(mar,[[.10,.16,.34],[.44,.30,.12]][i%2]).p([q(t-.28,w*.52,.05),q(t+.28,w*.52,.05),q(t+.28,w*.94,.05),q(t-.28,w*.94,.05)],[0,0,1]);}
    f.m(mar,[.035,.034,.033]);for(let x=-w+.16;x<w-.05;x+=.16)f.box(a+x-.011,a+x+.011,.35,yn-.1,.16,.185,{top:false,bottom:false});for(const y of[.5,1.9,yn-.14])f.box(a-w,a+w,y,y+.045,.15,.20);
    for(const s of[-1,1]){ f.m(mar,MA).box(a+s*w,a+s*l,0,hy,-.05,o); f.m(mar,MO).box(a+s*(w-.02),a+s*(l+.06),0,.42,0,o+.12);
      for(let j=0;j<4;j++){const y=.62+j*.92;f.m(mar,MO).box(a+s*(w+.16),a+s*(l-.14),y,y+.76,o,o+.018);f.m(LAY.carved,MA).box(a+s*(w+.23),a+s*(l-.21),y+.07,y+.69,o+.018,o+.045);}
      for(const k of[.07,l-w-.05]){const c=f.F(a+s*(w+k),0,o+.02);g.mat(mar,MA).lathe(c[0],c[2],[[.10,.42],[.10,.55],[.065,.62],[.06,yn-.30],[.085,yn-.26],[.12,yn]],10);} f.m(LAY.carved,MA).box(a+s*(w-.04),a+s*(l+.05),yn-.30,yn,o-.1,o+.14); }
    for(let i=0;i<n;i++){const t=P*i/n,u=P*(i+1)/n,m=(t+u)/2,c=Math.cos(m),z=Math.sin(m),K=(r0,r1,d,co,ly=mar)=>{f.m(ly,co).p([q(t,r0,d),q(u,r0,d),q(u,r1,d),q(t,r1,d)],[0,0,1]);};
      f.m(mar,MO).p([q(t,w,o),q(u,w,o),q(u,w,.03),q(t,w,.03)],[-c,-z,0]);K(w,w+.20,o+.02,MO);K(w+.20,w+.52,o+.10,MA,LAY.carved);f.m(mar,MA).p([q(t,w+.20,o),q(u,w+.20,o),q(u,w+.20,o+.10),q(t,w+.20,o+.10)],[-c,-z,0]);K(w+.52,w+.64,o+.16,MO);f.p([q(t,w+.64,o),q(u,w+.64,o),q(u,w+.64,o+.16),q(t,w+.64,o+.16)],[c,z,0]);
      // tympan plein entre l'arc et le bandeau
      const x0=Math.cos(t)*(w+.6),x1=Math.cos(u)*(w+.6),y0=yn+Math.sin(t)*(w+.6),y1=yn+Math.sin(u)*(w+.6);f.m(mar,MA).p([[a+x1,y1,o],[a+x0,y0,o],[a+x0,Math.max(y0,hy),o],[a+x1,Math.max(y1,hy),o]],[0,0,1]); }
    for(const s of[-1,1]){f.m(LAY.carved,MO);f.p([0,1,2,3].map(i=>[a+s*(l-.55)+Math.cos(i*P/2)*.36,hy-.52+Math.sin(i*P/2)*.36,o+.04]),[0,0,1]);}
    f.m(mar,MO);f.cor(a-l-.04,a+l+.04,hy,.34,.34,o-.1); return hy+.34; };
  // tabernacle gothique : niche a gable et sa statue
  const niche=(f,a,y,k)=>{ const w=.42,h=1.55; f.m(mar,SER).fill(a,y,w,h,.04,true,8);f.m(mar,MA);for(const s of[-1,1]){const c=f.F(a+s*(w+.07),0,.22);g.mat(mar,MA).lathe(c[0],c[2],[[.07,y],[.045,y+.08],[.042,y+h-.52],[.075,y+h-.42]],8);f.m(mar,MA).box(a+s*w,a+s*(w+.15),y+h-.42,y+h+.25,0,.30);}
    f.p([[a-w-.18,y+h-.1,.31],[a+w+.18,y+h-.1,.31],[a,y+h+.95,.31]],[0,0,1]);for(const s of[-1,1])f.p([[a+s*(w+.20),y+h-.12,0],[a,y+h+1.0,0],[a,y+h+1.0,.33],[a+s*(w+.20),y+h-.12,.33]],[s*.9,.45,0]);f.m(mar,[.12,.18,.34]).p([0,1,2,3].map(i=>[a+Math.cos(i*P/2)*.15,y+h+.27+Math.sin(i*P/2)*.15,.325]),[0,0,1]);
    f.m(mar,MO).box(a-w-.2,a+w+.2,y-.16,y,0,.38);f.statue(a,y,.20,.72,k,0,{petit:1}); };
  const geminee=(f,a,y)=>f.bif(a,y,.78,2.35,0,{n:2,pt:true,blind:false,out:.16,frame:mar});
  const corps=(f,l)=>{ f.m(mar,MO);f.run(-l,l,6.55,[[0,.05],[.12,.14],[.22,.14],[.26,.04]],0);f.cor(-l,l,H-.42,.34,.30,0); };
  { const f=T.mk(NE,NO),l=f.L/2; corps(f,l); const ha=arcade(f,-l+2.85,1.98,2.80); for(const [d,k] of[[-1.55,'battista'],[0,'marco'],[1.55,'jacopo']])niche(f,-l+2.85+d,ha+.20,k); geminee(f,-l+2.85,10.15);
    for(const [i,a] of[[0,-.15],[1,5.35]]){ const w=2.35; f.m(mar,BLANC).fill(a,.55,w,5.6,.035,false,14);f.m(mar,SER).arc(a,.55+5.6-w,[w+.22,w+.22,.09],[w,w,.09],false,12);for(const s of[-1,1])f.box(a+s*w,a+s*(w+.22),.55,.55+5.6-w,0,.09);
      if(!i){ f.door(a-.55,.15,.78,2.55,.07,BOIS,LAY.wood,4);f.m(mar,MA);for(const s of[-1,1])f.box(a-.55+s*.78,a-.55+s*1.10,.15,2.75,0,.24);f.box(a-1.72,a+.62,2.70,2.95,0,.28);f.m(mar,SER).fill(a-.55,2.95,.80,1.20,.06,true,8);f.m(mar,MA).arc(a-.55,2.95,[1.12,1.62,.24],[.80,1.20,.24],true,10);f.arc(a-.55,2.95,[1.12,1.62,.03],[1.12,1.62,.24],true,10); }
      else { const y=4.15,r=.68;f.m(mar,[.34,.24,.10]);const c=Array.from({length:20},(_,j)=>[a+Math.cos(j*P/10),Math.sin(j*P/10)]);for(let j=0;j<20;j++){const t=j*P/10,u=(j+1)*P/10,p=(v,R,d)=>[a+Math.cos(v)*R,y+Math.sin(v)*R,d];f.m(mar,[.36,.25,.09]).p([[a,y,.05],p(t,r,.05),p(u,r,.05)],[0,0,1]);f.m(mar,SER).p([p(t,r,.14),p(u,r,.14),p(u,r+.20,.14),p(t,r+.20,.14)],[0,0,1]);f.p([p(t,r+.2,.03),p(u,r+.2,.03),p(u,r+.2,.14),p(t,r+.2,.14)],[Math.cos(t),Math.sin(t),0]);}f.m(mar,[.10,.08,.05]);for(const e of[-.4,0,.4]){const v=Math.sqrt(r*r-e*e);f.box(a+e-.015,a+e+.015,y-v,y+v,.05,.08);f.box(a-v,a+v,y+e-.015,y+e+.015,.05,.08);} f.m(mar,MA).box(a+.9,a+1.5,1.7,2.1,.03,.07); }
      geminee(f,a,10.15); }
    f.m(mar,SER);for(const a of[2.6,8.25])f.box(a-.24,a+.24,0,6.55,0,.15); f.m(mar,MO).box(-l+5.75,l,0,.55,0,.16); }
  { const f=T.mk(SE,NE),l=f.L/2; corps(f,l); const ha=arcade(f,l-2.85,1.98,2.80); niche(f,l-2.85,ha+.20,'giovanniev'); geminee(f,l-2.85,10.15); }
}
