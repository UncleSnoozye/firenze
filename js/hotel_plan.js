// Plan de l'Hotel Duomo : reperes, etages, baies, balcons, et la facade sur la place. Lu par world.js ; l'interieur est dans hotel.js.
import { W } from './world.js';
import { LAY } from './materials.js';
import { fac } from './monuments.js';
const S=Math.sin,C=Math.cos;
export const HOTEL=477749514,A_=[60.45,-311.4],B_=[88.8,-310.7];
export const Lg=Math.hypot(B_[0]-A_[0],B_[1]-A_[1]),OX=(A_[0]+B_[0])/2,OZ=(A_[1]+B_[1])/2,NX=-(B_[1]-A_[1])/Lg,NZ=(B_[0]-A_[0])/Lg,YAW=Math.atan2(NX,NZ),CY=C(YAW),SY=S(YAW);
export const Y=[.15,4.75,8.30,11.65],HF=[2.95,3.05,2.85,2.75],FOND=-8.25,AV=-.40,XD=13.8,BAIES=[...Array(8)].map((_,i)=>-12.25+3.5*i),HB=[0,2.45,2.32,2.28];
export const xG=z=>-13.75-.5303*z;               // mur de gauche, oblique comme la rue qui part vers le nord-est
export const BALCONS=[[],[[-7,7]],[[-13.1,-7.9],[-6.1,-.9],[.9,6.1],[7.9,13.1]],[[-13.1,-.9],[.9,13.1]]],OUV=[[],[-1.75,1.75],[-8.75,-1.75,1.75,8.75],[-8.75,-1.75,1.75,12.25]];
export const monde=(x,z)=>[OX+CY*x+SY*z,OZ-SY*x+CY*z],local=(X,Z)=>{const a=X-OX,b=Z-OZ;return[a*CY-b*SY,a*SY+b*CY];};
// ------------------------------------------------------------------ avant le chargement des facades : le passage dans le sol
export function ouvrirHotel(){ W.carve([[-1.3,-8.2],[1.3,-8.2],[1.3,.7],[-1.3,.7]].map(p=>monde(...p))); const c=monde(0,-4.1); W.steps.push({x:c[0],z:c[1],c:CY,s:-SY,w:1.3,d:4.2,h:.15}); const b0=W.boutique; W.boutique=(x,z)=>{const q=b0?.(x,z);if(q)return q;const[a,b]=local(x,z);return Math.abs(a)<1.35&&b<.1&&b>-8.4?{hotel:1}:undefined;}; }
// la place de l'entree, que les boutiques du rez-de-chaussee contournent
export const ENTREE={s0:Lg/2-1.5,s1:Lg/2+1.5,x:OX,z:OZ,non:0};
export const presHotel=q=>{const[a,b]=local(q.x??q[0],q.z??q[1]);return Math.abs(a)<2.9&&Math.abs(b)<1.5;};
export function facadeHotel(g,c,H){ const f=fac(g,[],OX,OZ,NX,NZ),l=Lg/2,P=[.62,.55,.43],PB=[.70,.64,.53],y0=4.55; f.m(LAY.plaster,[.72,.57,.37]);
  f.sheet([[-l,y0],[l,y0],[l,H],[-l,H]],[1,2,3].flatMap(k=>BAIES.map(x=>[[x-.64,Y[k]],[x+.64,Y[k]],[x+.64,Y[k]+HB[k]],[x-.64,Y[k]+HB[k]]])),0); f.sheet([[-l,-.3],[-1.3,-.3],[-1.3,y0],[-l,y0]],[],0);f.sheet([[1.3,-.3],[l,-.3],[l,y0],[1.3,y0]],[],0);f.sheet([[-1.3,3.10],[1.3,3.10],[1.3,y0],[-1.3,y0]],[],0);
  f.m(LAY.marble,P); f.run(-l,l,4.40,[[0,.02],[.04,.09],[.16,.10],[.20,.15],[.27,.15],[.30,0]]); for(const k of[2,3])f.run(-l,l,Y[k]-.26,[[0,.01],[.03,.05],[.15,.05],[.18,.08],[.22,0]]); f.cor(-l,l,H-.55,.42,.34);
  // chainages d'angle, encadrements, appuis, petites corniches au premier
  for(const s of[-1,1])for(let i=0;i<26;i++){const y=4.75+i*.40,w=i%2?.34:.52;if(y<H-.7)f.box(s*l,s*(l-w),y,y+.385,-.02,.045);} f.m(LAY.marble,PB);
  for(const k of[1,2,3])for(const x of BAIES){ const y=Y[k],h=HB[k],e=.15; for(const s of[-1,1])f.box(x+s*.64,x+s*(.64+e),y-.04,y+h+e,-.02,.055); f.box(x-.64,x+.64,y+h,y+h+e,-.02,.055); if(k===1){f.cor(x-.92,x+.92,y+h+e+.06,.20,.20);f.box(x-.74,x+.74,y+h+e,y+h+e+.07,-.02,.07);} if(!BALCONS[k].some(b=>x>b[0]&&x<b[1]))f.box(x-.88,x+.88,y-.14,y-.01,-.05,.17); }
  // balcons : dalle de pierre moulee, consoles
  for(const k of[1,2,3])for(const[a,b]of BALCONS[k]){ const y=Y[k]-.02; f.m(LAY.marble,PB).box(a,b,y-.13,y,-.05,1.20).box(a+.05,b-.05,y-.19,y-.13,-.05,1.13); const n=Math.max(2,Math.round((b-a)/1.35)); for(let i=0;i<=n;i++){ const x=a+.30+i*(b-a-.60)/n; f.box(x-.10,x+.10,y-.36,y-.19,-.05,.92);f.box(x-.09,x+.09,y-.52,y-.36,-.05,.58);f.box(x-.08,x+.08,y-.66,y-.52,-.05,.26); } }
  // portail de l'hotel
  f.m(LAY.marble,[.46,.42,.35]); for(const s of[-1,1]){f.box(s*1.30,s*1.62,0,3.10,-.02,.12);f.box(s*1.26,s*1.66,0,.42,-.02,.17);} f.box(-1.62,1.62,3.10,3.44,-.02,.12); f.cor(-1.74,1.74,3.44,.24,.28,.02); }
export const BOIS_F='#4a1f16',LAITON=['#c9a25a',{me:.85,ro:.28}];
