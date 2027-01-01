// Niveaux de l'Odeon : les escaliers partent des deux bouts du foyer (odeon_foyer.js), tournent sur un palier et rejoignent la galerie par un couloir lateral,
// ou l'on entre par une porte a rideaux. Les deux niveaux se superposent : W.etage (0 ou 1, voir W.auNiveau) dit pour lequel on repond.
import { LAY } from './materials.js';
import { ESC, ZI, ZS, ZM, AE } from './odeon_foyer.js';
const AM=12.9,AI=10.85,ZR=20.5,ZT=20.95,ZB=11.2,YG=4.5,YP=4.05,YH=7.6,{A0,G,H}=ESC;
const P0=11.05,P1=12.55,HP=2.35; // porte de la galerie
export const marche=(A,z,n)=>{ // hauteur de l'escalier, null en dehors ; n : niveau de la personne
  if(z>ZM&&A>A0&&A<AM)return A>A0+13*G?14*H:H*(Math.floor((A-A0)/G)+1);
  if(A>AE&&A<AM&&z>ZT&&z<=ZM)return H*(14+Math.min(11,Math.floor((ZM-z)/G)+1));
  if(n&&A>AI&&A<AM&&z>ZB-.2&&z<=ZT)return YG;
  return null; };
// ---- amphitheatre : rangs elliptiques de .98 m ; q = profondeur depuis le premier rang
const QR=(A,z)=>{ if(z<3.05)return -1; let a=-7,b=14; for(let i=0;i<18;i++){const m=(a+b)/2,u=A/(9.55+m),v=(z-3)/(7.4+m);if(u*u+v*v>1)a=m;else b=m;} return (a+b)/2; };
export const ALLEE=4.45; const fin=q=>q<2.94?8.6:7.3;
export const galerie=(A,z)=>{ const q=QR(A,z); if(q<0||A>fin(q))return YG; const r=Math.min(7,Math.floor(q/.98)),y=YG+.02+r*.34; return r<7&&Math.abs(A-ALLEE)<.56&&q-r*.98>.64?y+.17:y; };
// ---- circulation
const volee=(A,z,zb)=>Math.max(Math.min(z-ZM-.07,ZS-.12-z,AM-.12-A,A-6.3),Math.min(A-AE-.08,AM-.12-A,ZS-.12-z,z-zb));
const coude=(A,z)=>Math.max(volee(A,z,ZB-.9),Math.min(A-AI-.12,AM-.12-A,ZI+.6-z,z-ZB-.05));
export const bas=(d,A,z)=>Math.max(d,volee(A,z,22.4));
const murs=(A,z)=>Math.max(Math.min(AM-.10-A,ZB-.06-z,z+8.45),Math.min(((10.2-A)*3.8-(z-ZB)*2.6)/4.604-.05,Math.max(7.17-A,15-z),ZR-.2-z),
  Math.min(P1-.04-A,A-P0-.04,z-ZB+1.2,ZB+1.2-z),coude(A,z));
const pile=(A,z)=>{let d=9;for(const q of[-7.55,-1.72,4.32,10.25]){const a=Math.abs(A-10.38)-.41,b=Math.abs(z-q)-.41;d=Math.min(d,Math.hypot(Math.max(a,0),Math.max(b,0))+Math.min(0,Math.max(a,b)));}return d;};
const vide=(A,z)=>{ if(z<3)return A-8.77; const a=8.77,b=6.57,F=Math.hypot(A/a,(z-3)/b)||1e-3; return F*(F-1)/Math.hypot(A/a/a,(z-3)/b/b); };
export const hautMurs=(A,z)=>Math.min(murs(A,z),pile(A,z));
export const haut=(A,z)=>{ let d=Math.min(murs(A,z),pile(A,z),vide(A,z)); if(z<18.9&&d>-.5){const q=QR(A,z);if(q>-1.2)d=Math.min(d,Math.max(.12-q,q-7.58,.66-Math.abs(A-ALLEE),A-fin(q)-.10));} return d; };
export const niveau=(A,z,e)=>{const h=marche(A,z,e);return h===null?e:h>2.3?1:h<2.0?0:e;};
// ---- construction
export function escaliers({g,obj,im,pose,balaye,mur,quad,X,E,oeuf,flammes,LAMPES,CR,CR2,BL,MG,LT,RG,OR,BZ}){
  const u_=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l);},cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const tube=(P,r,q_=obj)=>{ const n=8,F=P.map((p,i)=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],d=u_([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),s=u_(cr(d,[0,1,0])),h=cr(s,d);return [...Array(n)].map((_,k)=>{const t=k*Math.PI*2/n,c=Math.cos(t),e=Math.sin(t),m=[s[0]*c+h[0]*e,s[1]*c+h[1]*e,s[2]*c+h[2]*e];return[[p[0]+m[0]*r,p[1]+m[1]*r,p[2]+m[2]*r],m];});});
    for(let i=0;i<P.length-1;i++)for(let k=0;k<n;k++){const j=(k+1)%n,q=[F[i][k],F[i][j],F[i+1][j],F[i+1][k]];q_.polyN(q.map(t=>t[0]),q.map(t=>t[1]),[[0,0],[1,0],[1,1],[0,1]]);} };
  for(const s of[-1,1]){ const x=A=>X(s*A),V=(q,P,n)=>quad(q,P.map(p=>[x(p[0]),p[1],p[2]]),[n[0]*s,n[1],n[2]]);
    // ---- couloir de la galerie : moquette, murs, lambris de marbre, corniche, lumieres
    const ac=(AI+AM)/2;{const P=[[AI,YG+.004,ZB-.02],[AM,YG+.004,ZB-.02],[AM,YG+.004,ZI-.02],[AI,YG+.004,ZI-.02]].map(p=>[x(p[0]),p[1],p[2]]);im.sol.poly(P,[0,1,0],P.map(p=>[p[0]*.28,p[2]*.28]));}
    g.mat(LAY.plaster,CR);V(g,[[AI,YP,ZB],[AI,YP,ZI],[AI,YH,ZI],[AI,YH,ZB]],[1,0,0]);V(g,[[AM,YP,ZB],[AM,YP,ZI-.4],[AM,YH,ZI-.4],[AM,YH,ZB]],[-1,0,0]);V(g,[[AI,YH,ZB],[AM,YH,ZB],[AM,YH,ZI-.4],[AI,YH,ZI-.4]],[0,-1,0]);V(g,[[AI,YG,ZI-.001],[AE,YG,ZI-.001],[AE,YH,ZI-.001],[AI,YH,ZI-.001]],[0,0,1]);
    const c0=s>0?1:-1; g.mat(LAY.plaster,BL); for(const P of[[E(s*AM,ZS),E(s*AM,ZB)],[E(s*AI,ZB),E(s*AI,ZI)],[E(s*AE,ZI),E(s*AE,ZS)],[E(s*AE,ZS),E(s*AM,ZS)]])balaye(g,P,[[0,YH-.30],[.05,YH-.27],[.07,YH-.16],[.15,YH-.08],[.17,YH],[0,YH]],-c0);
    g.mat(LAY.marble,MG);V(g,[[AM-.02,YG,ZI],[AM-.02,YG,ZB],[AM-.02,YG+.95,ZB],[AM-.02,YG+.95,ZI]],[-1,0,0]);V(g,[[AI+.02,YG,ZI],[AI+.02,YG,ZB],[AI+.02,YG+.95,ZB],[AI+.02,YG+.95,ZI]],[1,0,0]);
    // ---- porte de la galerie, percee dans le mur
    { const Z2=ZB+.16; for(const [z,n,y1] of[[ZB,-1,YG+3.1],[Z2,1,YH]]){ const t=n<0?10.2:AI;g.mat(LAY.plaster,CR);for(const [a,b,y0] of[[t,P0,YG],[P1,AM,YG],[P0,P1,YG+HP]])V(g,[[a,y0,z],[b,y0,z],[b,n<0?9.6+3:y1,z],[a,n<0?9.6+3:y1,z]],[0,0,n]); }
      for(const [a,k] of[[P0,1],[P1,-1]])V(g,[[a,YG,ZB],[a,YG,Z2],[a,YG+HP,Z2],[a,YG+HP,ZB]],[k,0,0]);V(g,[[P0,YG+HP,ZB],[P1,YG+HP,ZB],[P1,YG+HP,Z2],[P0,YG+HP,Z2]],[0,-1,0]);
      g.mat(LAY.plaster,BL);for(const z of[ZB-.03,Z2+.03]){for(const a of[P0-.09,P1+.09])g.box(x(a),YG,z,.18,HP+.18,.09);g.box(x((P0+P1)/2),YG+HP,z,P1-P0,.18,.09);g.box(x((P0+P1)/2),YG+HP+.18,z,P1-P0+.50,.07,.16);}
      for(const [a,k] of[[P0,1],[P1,-1]]){const n=14;obj.mat(LAY.plaster,[.17,.018,.014]);for(let i=0;i<n;i++)for(let j=0;j<8;j++){const f=(u,v)=>{const t=v/8,lg=.30-.17*Math.exp(-(((t-.42)/.20)**2));return[a+k*(.02+lg*u/n),YG+.03+(HP-.09)*t,ZB+.08+.030*Math.sin(u*2.5)];},q=[f(i,j),f(i+1,j),f(i+1,j+1),f(i,j+1)],c=Math.cos((i+.5)*2.5)*.8;V(obj,q,[-k*c,0,1]);V(obj,q.map(p=>[p[0],p[1],p[2]-.006]),[k*c,0,-1]);}obj.mat(LAY.plaster,LT).box(x(a+k*.09),YG+.03+(HP-.09)*.42,ZB+.08,.19,.05,.10);}
      obj.mat(LAY.plaster,LT);tube([[x(P0),YG+HP-.05,ZB+.08],[x(P1),YG+HP-.05,ZB+.08]],.018); }
    for(const z of[12.9,15.6,18.3]){const y=YG+1.75;pose('applique',x(AM-.01),y,z,-s*Math.PI/2,.9,BZ);flammes(x(AM-.01),y,z,-s*Math.PI/2,.9);LAMPES.push([s*(AM-.75),y+.3,z,0,0,0,1,1.3]);}
    for(const [c,z] of[[0,14.2],[2,17]]){const y=YG+1.55,A=AI+.035,w=.46,h=.30,P=[[A,y-h,z+s*w],[A,y-h,z-s*w],[A,y+h,z-s*w],[A,y+h,z+s*w]].map(p=>[x(p[0]),p[1],p[2]]);im.photo.poly(P,[s,0,0],[[c/3,.5],[(c+1)/3,.5],[(c+1)/3,1],[c/3,1]]);obj.mat(LAY.plaster,LT);for(const t of[-1,1]){obj.box(x(A),y+t*h-.02,z,.05,.04,2*w+.08);obj.box(x(A),y-h,z+t*w,.05,2*h,.04);}}
  } }
