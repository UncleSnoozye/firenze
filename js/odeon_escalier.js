// Les deux escaliers de l'Odeon : ils partent au fond de la librairie, tournent dans l'angle et debouchent sur la galerie.
// Une volee de 8 marches le long du mur du fond, un palier d'angle, une volee de 18 marches le long du mur lateral, puis une porte a rideaux.
// Les deux niveaux se superposent : W.etage (0 ou 1, voir W.auNiveau) dit pour lequel on repond.
import { LAY } from './materials.js';
import { W } from './world.js';
const AM=12.9,AI=10.85,A0=8.8,ZR=20.5,ZL=18.7,ZT=13.6,ZB=11.2,YG=4.5,YP=4.05,YH=7.6,G_=.30,H_=YG/26,ZO=16.2; // ZO : la ou la cloison monte jusqu'au plafond
const P0=11.05,P1=12.55,HP=2.35; // porte de la galerie
export const marche=(A,z)=>{ // hauteur de l'escalier, null en dehors
  if(A>A0&&A<=10.9&&z>ZL)return H_*Math.min(7,Math.floor((A-A0)/G_)+1);
  if(A>10.9&&A<AM&&z>ZL)return H_*8;
  if(A>AI&&A<AM&&z>ZT&&z<=ZL)return H_*(8+Math.min(17,Math.floor((ZL-z)/G_)+1));
  if(A>AI&&A<AM&&z>ZB-.2&&z<=ZT)return YG;
  return null; };
// ---- amphitheatre : rangs elliptiques de .98 m ; q = profondeur depuis le premier rang
const QR=(A,z)=>{ if(z<3.05)return -1; let a=-7,b=14; for(let i=0;i<18;i++){const m=(a+b)/2,u=A/(9.55+m),v=(z-3)/(7.4+m);if(u*u+v*v>1)a=m;else b=m;} return (a+b)/2; };
export const ALLEE=4.45; const fin=q=>q<2.94?8.6:7.3;
export const galerie=(A,z)=>{ const q=QR(A,z); if(q<0||A>fin(q))return YG; const r=Math.min(7,Math.floor(q/.98)),y=YG+.02+r*.34; return r<7&&Math.abs(A-ALLEE)<.56&&q-r*.98>.64?y+.17:y; };
// ---- circulation
const coude=(A,z)=>Math.max(Math.min(z-ZL-.06,ZR-.10-z,AM-.10-A,A-7.9),Math.min(A-AI-.12,AM-.10-A,ZR-.10-z,z-ZB-.05));
export const bloc=(A,z)=>Math.max(-z+ZB-.10,A0-A,Math.min(AI-.06-A,ZL-.06-z)); // distance au massif de l'escalier, vu de la salle
export const bas=(d,A,z)=>Math.max(Math.min(d,bloc(A,z)),coude(A,z));
const murs=(A,z)=>Math.max(Math.min(AM-.10-A,ZB-.06-z,z+8.45),Math.min(((10.2-A)*3.8-(z-ZB)*2.6)/4.604-.05,Math.max(7.17-A,15-z),ZR-.2-z),
  Math.min(P1-.04-A,A-P0-.04,z-ZB+1.2,ZB+1.2-z),coude(A,z));
const pile=(A,z)=>{let d=9;for(const q of[-7.55,-1.72,4.32,10.25]){const a=Math.abs(A-10.38)-.41,b=Math.abs(z-q)-.41;d=Math.min(d,Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b)));}return d;};
const vide=(A,z)=>{ if(z<3)return A-8.77; const a=8.77,b=6.57,F=Math.hypot(A/a,(z-3)/b)||1e-3; return F*(F-1)/Math.hypot(A/a/a,(z-3)/b/b); };
export const hautMurs=(A,z)=>Math.min(murs(A,z),pile(A,z));
export const haut=(A,z)=>{ let d=Math.min(murs(A,z),pile(A,z),vide(A,z)); if(z<18.9&&d>-.5){const q=QR(A,z);if(q>-1.2)d=Math.min(d,Math.max(.12-q,q-7.58,.66-Math.abs(A-ALLEE),A-fin(q)-.10));} return d; };
export const niveau=(A,z,e)=>{const h=marche(A,z);return h===null?e:h>2.3?1:h<2.0?0:e;};
// ---- construction
export function escaliers({g,obj,im,pose,balaye,mur,quad,X,E,oeuf,flammes,LAMPES,CR,CR2,BL,MG,LT,RG,OR,BZ}){
  const MB=[.60,.57,.52],u_=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const tube=(P,r,q_=obj)=>{ const n=8,F=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=u_([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),s=u_(cr(d,[0,1,0])),h=cr(s,d);return [...Array(n)].map((_,k)=>{const t=k*Math.PI*2/n,c=Math.cos(t),e=Math.sin(t),m=[s[0]*c+h[0]*e,s[1]*c+h[1]*e,s[2]*c+h[2]*e];return[[p[0]+m[0]*r,p[1]+m[1]*r,p[2]+m[2]*r],m];});});
    for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const j=(k+1)%n,q=[F[i][k],F[i][j],F[i+1][j],F[i+1][k]];q_.polyN(q.map(t=>t[0]),q.map(t=>t[1]),[[0,0],[1,0],[1,1],[0,1]]);} };
  for(const s of[-1,1]){ const x=A=>X(s*A),V=(q,P,n)=>quad(q,P.map(p=>[x(p[0]),p[1],p[2]]),[n[0]*s,n[1],n[2]]);
    // ---- marches : marbre, nez arrondi, chemin de tapis rouge tenu par des barres de laiton
    const pas=(A,z,w,d,h,sens)=>{ const y0=Math.max(0,h-.60);obj.mat(LAY.marble,MB).box(x(A),y0,z,w,h-y0,d);
      if(sens==='a'){ obj.box(x(A-G_/2-.012),h-.035,z,.05,.035,d);obj.mat(LAY.plaster,RG);V(obj,[[A-G_/2-.04,h+.006,z-.62],[A+G_/2,h+.006,z-.62],[A+G_/2,h+.006,z+.62],[A-G_/2-.04,h+.006,z+.62]],[0,1,0]);V(obj,[[A-G_/2-.041,h-H_,z-.62],[A-G_/2-.041,h-H_,z+.62],[A-G_/2-.041,h+.006,z+.62],[A-G_/2-.041,h+.006,z-.62]],[-1,0,0]);obj.mat(LAY.plaster,LT).box(x(A-G_/2-.055),h-H_+.012,z,.016,.016,1.34); }
      else if(sens==='z'){ obj.box(x(A),h-.035,z+G_/2+.012,w,.035,.05);obj.mat(LAY.plaster,RG);V(obj,[[A-.62,h+.006,z+G_/2+.04],[A+.62,h+.006,z+G_/2+.04],[A+.62,h+.006,z-G_/2],[A-.62,h+.006,z-G_/2]],[0,1,0]);V(obj,[[A-.62,h-H_,z+G_/2+.041],[A+.62,h-H_,z+G_/2+.041],[A+.62,h+.006,z+G_/2+.041],[A-.62,h+.006,z+G_/2+.041]],[0,0,1]);obj.mat(LAY.plaster,LT).box(x(A),h-H_+.012,z+G_/2+.055,1.34,.016,.016); } };
    const zc=(ZL+ZR)/2,ac=(AI+AM)/2; for(let k=1;k<=7;k++)pas(A0+G_*(k-.5),zc,G_+.004,ZR-ZL,H_*k,'a');
    pas((10.9+AM)/2,zc,AM-10.9,ZR-ZL,H_*8);obj.mat(LAY.plaster,RG);{const h=H_*8+.006,z0=zc-.62,z1=zc+.62,a0=ac-.62,a1=ac+.62;V(obj,[[10.86,h,z0],[a1,h,z0],[a1,h,z1],[10.86,h,z1]],[0,1,0]);V(obj,[[a0,h,ZL-.0],[a1,h,ZL-.0],[a1,h,z0],[a0,h,z0]],[0,1,0]);V(obj,[[10.858,h-H_,z0],[10.858,h-H_,z1],[10.858,h,z1],[10.858,h,z0]],[-1,0,0]);}
    for(let k=1;k<=17;k++)pas(ac,ZL-G_*(k-.5),AM-AI,G_+.004,H_*(8+k),'z');
    { g.mat(LAY.plaster,CR2);V(g,[[AI,YG-H_,ZT],[AM,YG-H_,ZT],[AM,YG,ZT],[AI,YG,ZT]],[0,0,1]);const P=[[AI,YG+.004,ZB-.02],[AM,YG+.004,ZB-.02],[AM,YG+.004,ZT],[AI,YG+.004,ZT]].map(p=>[x(p[0]),p[1],p[2]]);im.sol.poly(P,[0,1,0],P.map(p=>[p[0]*.28,p[2]*.28]));obj.mat(LAY.plaster,LT).box(x(ac),YG-.02,ZT+.01,AM-AI,.03,.04); }
    // ---- limons et cloison, du cote de la salle
    const nez=A=>H_*(1+(A-A0)/G_),nz=z=>H_*(9+(ZL-z)/G_),e=.055;
    const lame=(P,n,ep)=>{ for(const k of[-1,1])V(g,P.map(p=>[p[0]+n[0]*ep*k,p[1],p[2]+n[2]*ep*k]),[n[0]*k,0,n[2]*k]); for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length];if(a[1]<.01&&b[1]<.01)continue;const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]];let m=cr(d,n),c=[0,0,0];for(const p of P)for(let j=0;j<3;j++)c[j]+=p[j]/P.length;const l=Math.hypot(...m);if(l<1e-4)continue;if(m[0]*(a[0]-c[0])+m[1]*(a[1]-c[1])+m[2]*(a[2]-c[2])<0)m=m.map(v=>-v);V(g,[[a[0]-n[0]*ep,a[1],a[2]-n[2]*ep],[b[0]-n[0]*ep,b[1],b[2]-n[2]*ep],[b[0]+n[0]*ep,b[1],b[2]+n[2]*ep],[a[0]+n[0]*ep,a[1],a[2]+n[2]*ep]],m);} };
    g.mat(LAY.marble,MG);lame([[A0-.02,0,ZL],[AI+e,0,ZL],[AI+e,nez(AI)+.10,ZL],[A0-.02,nez(A0)+.10,ZL]],[0,0,1],e);
    lame([[AI,0,ZL-e],[AI,0,ZO],[AI,nz(ZO)+.10,ZO],[AI,nz(ZL)+.10,ZL-e]],[1,0,0],e); g.mat(LAY.plaster,CR);lame([[AI,0,ZO],[AI,0,ZB],[AI,YP+.02,ZB],[AI,YP+.02,ZO]],[1,0,0],e+.004);
    g.mat(LAY.plaster,BL).box(x(AI),0,ZO,.26,YP,.26);g.box(x(AI),YP-.30,ZO,.34,.12,.34);
    if(s>0)mur(E(AM,ZB),E(AI,ZB),0,YP);else mur(E(-AI,ZB),E(-AM,ZB),0,YP);
    // tranche du plancher au-dessus de la salle, puis les murs de la cage
    g.mat(LAY.plaster,CR);V(g,[[AI,YP,ZB],[AI,YP,ZR],[AI,YH,ZR],[AI,YH,ZB]],[1,0,0]);V(g,[[AM,YP,ZB],[AM,YP,ZR],[AM,YH,ZR],[AM,YH,ZB]],[-1,0,0]);V(g,[[AI,YP,ZR],[AM,YP,ZR],[AM,YH,ZR],[AI,YH,ZR]],[0,0,-1]);V(g,[[AI,YH,ZB],[AM,YH,ZB],[AM,YH,ZR],[AI,YH,ZR]],[0,-1,0]);
    const c0=s>0?1:-1; g.mat(LAY.plaster,BL); for(const P of[[E(s*AM,ZR),E(s*AM,ZB)],[E(s*AI,ZB),E(s*AI,ZR)],[E(s*AI,ZR),E(s*AM,ZR)]])balaye(g,P,[[0,YH-.30],[.05,YH-.27],[.07,YH-.16],[.15,YH-.08],[.17,YH],[0,YH]],-c0);
    // soubassement de marbre qui suit la pente, le long du mur
    g.mat(LAY.marble,MG);V(g,[[AM-.02,H_*8,ZL],[AM-.02,YG,ZT],[AM-.02,YG+.95,ZT],[AM-.02,H_*8+1.05,ZL]],[-1,0,0]);V(g,[[AM-.02,H_*8,ZR],[AM-.02,H_*8,ZL],[AM-.02,H_*8+1.05,ZL],[AM-.02,H_*8+1.05,ZR]],[-1,0,0]);V(g,[[AM-.02,YG,ZT],[AM-.02,YG,ZB],[AM-.02,YG+.95,ZB],[AM-.02,YG+.95,ZT]],[-1,0,0]);V(g,[[10.9,H_*8,ZR-.02],[AM,H_*8,ZR-.02],[AM,H_*8+1.05,ZR-.02],[10.9,H_*8+1.05,ZR-.02]],[0,0,-1]);
    // ---- porte de la galerie, percee dans le mur
    { const Z2=ZB+.16; for(const [z,n,y1] of[[ZB,-1,YG+3.1],[Z2,1,YH]]){ const t=n<0?10.2:AI;g.mat(LAY.plaster,CR);for(const [a,b,y0] of[[t,P0,YG],[P1,AM,YG],[P0,P1,YG+HP]])V(g,[[a,y0,z],[b,y0,z],[b,n<0?9.6+3:y1,z],[a,n<0?9.6+3:y1,z]],[0,0,n]); }
      for(const [a,k] of[[P0,1],[P1,-1]])V(g,[[a,YG,ZB],[a,YG,Z2],[a,YG+HP,Z2],[a,YG+HP,ZB]],[k,0,0]);V(g,[[P0,YG+HP,ZB],[P1,YG+HP,ZB],[P1,YG+HP,Z2],[P0,YG+HP,Z2]],[0,-1,0]);
      g.mat(LAY.plaster,BL);for(const z of[ZB-.03,Z2+.03]){for(const a of[P0-.09,P1+.09])g.box(x(a),YG,z,.18,HP+.18,.09);g.box(x((P0+P1)/2),YG+HP,z,P1-P0,.18,.09);g.box(x((P0+P1)/2),YG+HP+.18,z,P1-P0+.50,.07,.16);}
      for(const [a,k] of[[P0,1],[P1,-1]]){const n=14;obj.mat(LAY.plaster,[.17,.018,.014]);for(let i=0;i<n;i++)for(let j=0;j<8;j++){const f=(u,v)=>{const t=v/8,lg=.30-.17*Math.exp(-(((t-.42)/.20)**2));return[a+k*(.02+lg*u/n),YG+.03+(HP-.09)*t,ZB+.08+.030*Math.sin(u*2.5)];},q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],c=Math.cos((i+.5)*2.5)*.8;V(obj,q,[-k*c,0,1]);V(obj,q.map(p=>[p[0],p[1],p[2]-.006]),[k*c,0,-1]);}obj.mat(LAY.plaster,LT).box(x(a+k*.09),YG+.03+(HP-.09)*.42,ZB+.08,.19,.05,.10);}
      obj.mat(LAY.plaster,LT);tube([[x(P0),YG+HP-.05,ZB+.08],[x(P1),YG+HP-.05,ZB+.08]],.018); }
    // ---- rampe de laiton : balustres, main courante, depart en marbre
    const bal=(a,z,y0,y1)=>obj.mat(LAY.plaster,LT).lathe(x(a),z,[[.022,y0],[.022,y0+.04],[.010,y0+.07],[.010,y0+.36],[.022,y0+.42],[.010,y0+.48],[.010,y1]],8);
    for(let i=0;i<=13;i++){const a=A0+.10+i*.15;bal(a,ZL,nez(a)+.09,nez(a)+.93);} for(let i=0;i<=14;i++){const z=ZL-.17-i*.15;if(z>ZO+.16)bal(AI,z,nz(z)+.09,Math.min(YP-.10,nz(z)+.93));}
    obj.mat(LAY.plaster,LT);tube([[x(A0-.05),nez(A0)+.90,ZL],[x(A0+.05),nez(A0+.05)+.94,ZL],[x(AI-.08),nez(AI-.08)+.94,ZL],[x(AI),nez(AI)+.97,ZL-.06],[x(AI),nz(ZL-.16)+.94,ZL-.16],[x(AI),nz(ZO+.12)+.94,ZO+.12]],.028);
    { const a=A0-.13;g.mat(LAY.marble,MG).box(x(a),0,ZL,.34,.14,.34);g.box(x(a),.14,ZL,.26,1.0,.26);g.mat(LAY.plaster,BL).box(x(a),1.14,ZL,.34,.07,.34);pose('comedie',x(a),.72,ZL-.14,Math.PI,1.1,OR);pose('tragedie',x(a)-s*.14,.72,ZL,-s*Math.PI/2,1.1,OR);
      obj.mat(LAY.plaster,LT).lathe(x(a),ZL,[[.09,1.21],[.05,1.24],[.022,1.32],[.022,1.52],[.05,1.56],[.03,1.58]],12);im.enseigne.mat(0,[1,.86,.62]).lathe(x(a),ZL,[[.03,1.57],[.095,1.62],[.125,1.70],[.11,1.79],[.05,1.85],[.002,1.865]],16); }
    // mains courantes le long des murs
    { const m=AM-.10,z9=ZR-.10;tube([[x(A0+.05),nez(A0+.05)+.90,z9],[x(10.9),H_*8+.92,z9],[x(m-.06),H_*8+.92,z9],[x(m),H_*8+.92,z9-.06],[x(m),H_*8+.92,ZL+.10],[x(m),YG+.92,ZT+.06],[x(m),YG+.92,ZB+.30]],.024,g.mat(LAY.plaster,LT));
      for(const z of[19.6,ZL-.4,17.2,16.0,14.8,13.0,11.9]){const h=z>ZL?H_*8+.92:z>ZT?H_*8+.92+(ZL+.1-z)/(ZL+.04-ZT)*(YG-H_*8):YG+.92;g.box(x(AM-.05),h-.05,z,.10,.02,.02);}
      for(const [u,v,w] of[[ZL-.30,ZO+.30,.30]])for(const e of[0,.07]){const k=AI-.058,P=[[k,w+e,u-e],[k,w+e,v+e],[k,nz(v+e)-.26-e,v+e],[k,nz(u-e)-.26-e*1.5,u-e],[k,w+e,u-e]].map(p=>[x(p[0]),p[1],p[2]]);tube(P,e?.008:.016,g.mat(LAY.plaster,LT));} }
    // ---- lumieres : appliques de bronze et globe au plafond
    for(const z of[12.5,16.4]){const y=z<ZT?YG+1.75:5.55;pose('applique',x(AM-.01),y,z,-s*Math.PI/2,.9,BZ);flammes(x(AM-.01),y,z,-s*Math.PI/2,.9);LAMPES.push([s*(AM-.75),y+.3,z,0,0,0,1,1.5]);}
    pose('applique',x(ac),3.55,ZR-.01,Math.PI,.9,BZ,g);flammes(x(ac),3.55,ZR-.01,Math.PI,.9);LAMPES.push([s*ac,3.8,ZR-.8,0,0,0,1,1.3]);
    oeuf(x(ac),YH-.55,ZL-1.2);LAMPES.push([s*ac,YH-.8,ZL-1.2,0,0,0,1,1.8]);
    // trois images de film encadrees, qui montent avec les marches
    for(const [k,z] of[[1,18.0],[3,15.2],[4,13.0]]){const y=Math.max(H_*8,Math.min(YG,nz(z)-H_))+1.62;if(k===3)continue;const c=k%3,l=1-(k/3|0),A=AM-.035,w=.46,h=.30,P=[[A,y-h,z-s*w*1],[A,y-h,z+s*w],[A,y+h,z+s*w],[A,y+h,z-s*w]].map(p=>[x(p[0]),p[1],p[2]]);im.photo.poly(P,[-s,0,0],[[c/3,(l)/2],[(c+1)/3,l/2],[(c+1)/3,(l+1)/2],[c/3,(l+1)/2]]);obj.mat(LAY.plaster,LT);for(const t of[-1,1]){obj.box(x(A),y+t*h-.02,z,.05,.04,2*w+.08);obj.box(x(A),y-h,z+t*w,.05,2*h,.04);}}
  } }
