// Fenetre a vin : le volet s'ouvre, une main tend un verre de rouge, on le prend, la main se retire et le volet se referme.
// La personne qui sert est un vrai personnage debout derriere le mur : seul son avant-bras passe par l'ouverture.
import * as THREE from 'three';
import { W } from './world.js';
import { lit, rng } from './materials.js';
import { newAgent, vendeur, advance, setClip, CL } from './people.js';
import { main as tenir, TENU, ajouterVie } from './vie.js';
const PI=Math.PI,S=Math.sin,C=Math.cos,L_=.17,H=.42,AV=.42,ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
export const TEMPS={volet:.8,bras:1.45,prise:2.35,passe:3.35,retrait:3.75,ferme:4.55,fin:9.9};
const toile=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t;};
const cave=()=>toile(512,640,(g,w,h)=>{ const R=rng(41);let q=g.createRadialGradient(w*.62,h*.24,10,w*.5,h*.4,w*.95);q.addColorStop(0,'#7c5227');q.addColorStop(.35,'#3b2412');q.addColorStop(1,'#0c0705');g.fillStyle=q;g.fillRect(0,0,w,h);
  for(const y of[150,290,430]){ g.fillStyle='#1b0f08';g.fillRect(40,y,w-80,12);for(let i=0;i<11;i++){const x=52+i*38+R()*6,b=92+R()*14,c=['#1d2a17','#26170f','#2a0c12','#1a2420'][(R()*4)|0];g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x,y-b*.62);g.quadraticCurveTo(x+2,y-b*.74,x+9,y-b*.78);g.lineTo(x+9,y-b);g.lineTo(x+17,y-b);g.lineTo(x+17,y-b*.78);g.quadraticCurveTo(x+25,y-b*.74,x+26,y-b*.62);g.lineTo(x+26,y);g.fill();g.fillStyle='rgba(226,206,166,.75)';g.fillRect(x+2,y-b*.46,22,b*.25);g.fillStyle='rgba(255,210,140,.20)';g.fillRect(x+4,y-b*.62,3,b*.6);} }
  g.fillStyle='#2a1a0d';g.fillRect(0,520,w,h-520);for(let i=0;i<60;i++){g.fillStyle=`rgba(255,190,110,${R()*.06})`;g.fillRect(R()*w,520+R()*120,60+R()*160,1.5);}
  for(const [x,y,r,d] of[[0,0,90,'r'],[w,0,90,'l']]){} q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(.22,'rgba(0,0,0,0)');q.addColorStop(.78,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(0,0,0,.85)');g.fillStyle=q;g.fillRect(0,0,w,h); });
const bois=()=>toile(256,320,(g,w,h)=>{ const R=rng(7);g.fillStyle='#5a3a20';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${R()<.5?'20,10,4':'150,105,62'},${R()*.16})`;g.fillRect(R()*w,R()*h,1.2,20+R()*120);}for(const x of[85,171]){g.fillStyle='rgba(8,4,2,.85)';g.fillRect(x-1.5,0,3,h);}for(const y of[78,226]){g.fillStyle='#16130f';g.fillRect(0,y,w*.9,15);g.fillStyle='#39332b';for(const x of[20,90,160,215]){g.beginPath();g.arc(x,y+7.5,4.5,0,7);g.fill();}} });
const forme=(w,h)=>{const s=new THREE.Shape();s.moveTo(-w,0);s.lineTo(-w,h-w);s.absarc(0,h-w,w,PI,0,true);s.lineTo(w,0);s.closePath();return s;};
const uv=(q,w,h)=>{const p=q.attributes.position,u=q.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(p.getX(i)+w)/(2*w),p.getY(i)/h);return q;};
export class Service{
  constructor(scene){ this.scene=scene;this.on=false;this.M=new THREE.Matrix4();ajouterVie((dt,pl,h,out)=>{if(this.on&&this.a&&this.f>-.30)out.push(this.a);}); }
  batir(){ const g=this.g=new THREE.Group();const fond=new THREE.Mesh(uv(new THREE.ShapeGeometry(forme(L_,H),16),L_,H),lit(new THREE.MeshStandardMaterial({map:cave(),roughness:1,envMapIntensity:.5}),{key:'cave'}));fond.material.emissive.set('#ffb066');fond.material.emissiveMap=fond.material.map;fond.material.emissiveIntensity=.13;fond.position.z=.042;fond.receiveShadow=true;g.add(fond);
    const v=this.v=new THREE.Group(),l=uv(new THREE.ExtrudeGeometry(forme(L_-.006,H-.008),{depth:.020,bevelEnabled:false,curveSegments:16}),L_,H);l.translate(L_-.004,.002,0);const e=new THREE.Mesh(l,lit(new THREE.MeshStandardMaterial({map:bois(),roughness:.72,envMapIntensity:.7}),{key:'volet'}));e.castShadow=e.receiveShadow=true;v.add(e);v.position.set(-L_+.004,0,.046);g.add(v);g.visible=false;this.scene.add(g); }
  // place le verre d'une personne (bras tendu) a l'endroit voulu : renvoie [lateral, avant, hauteur] du verre dans son repere
  prise(a){ const o=[a.clip,a.c2,a.bl,a.ph,a.x,a.z,a.y,a.yaw,a.lx,a.ly,a.lt,a.lg];a.clip=a.c2=CL.tendre;a.bl=0;a.ph=.25;a.x=a.z=a.y=a.yaw=0;a.lx=a.ly=a.lt=a.lg=0;const e=tenir(a,'R',...TENU.verre).elements,r=[e[12],e[14],e[13]];[a.clip,a.c2,a.bl,a.ph,a.x,a.z,a.y,a.yaw,a.lx,a.ly,a.lt,a.lg]=o;return r; }
  ouvre(b,p){ if(!this.g)this.batir(); this.b=b;this.on=true;const y0=1.0; this.g.position.set(b.x+b.nx*.04,y0,b.z+b.nz*.04);this.g.rotation.y=b.yaw;this.g.visible=true;this.v.rotation.y=0;
    const a=this.a=newAgent(b.x,b.z,{st:'sit',p:vendeur()});a.bag=null;a.yaw=b.yaw;a.v=0;a.clip=a.c2=CL.tendre;a.ph=.2;this.k=this.prise(a);
    const q=this.prise(p),sol=W.height(b.x+b.nx,b.z+b.nz),yp=sol+q[2];this.hy=Math.max(y0+.045,Math.min(y0+.165,yp)); // le verre de l'un arrive dans la main de l'autre
    const Y=b.yaw+PI,d=AV+q[1];p.yaw=Y;p.x=b.x+b.nx*d-C(Y)*q[0];p.z=b.z+b.nz*d+S(Y)*q[0];p.y=W.height(p.x,p.z); this.f=-.4;this.dt_=0;this.maj(0,0); }
  // f : avancee du verre devant le mur
  maj(t,dt){ const b=this.b,a=this.a,T=TEMPS; const f=this.f=-.40+(AV+.40)*(ss(T.bras,T.bras+.95,t)-ss(T.retrait,T.retrait+.80,t)); this.v.rotation.y=-1.95*(ss(T.volet,T.volet+.60,t)-ss(T.ferme,T.ferme+.55,t)); a.ph=(.2+t*.10)%1;
    const [l,k,h]=this.k,av=f-k;a.x=b.x+b.nx*av-C(b.yaw)*l;a.z=b.z+b.nz*av+S(b.yaw)*l;a.y=this.hy-h+.012*S(t*2.1)*ss(T.bras,T.bras+1,t); if(t>T.ferme+.6)this.fin(); }
  // matrice du verre, null tant qu'il n'est pas sorti
  verre(t,p){ const T=TEMPS; if(t<T.bras)return null; const k=ss(T.passe,T.passe+.25,t); if(k>=1||!this.on)return this.M.copy(tenir(p,'R',...TENU.verre)); this.M.copy(tenir(this.a,'R',...TENU.verre)); if(k>0){const A=this.M.elements.slice(),B=tenir(p,'R',...TENU.verre).elements;this.M.fromArray(A.map((v,i)=>v+(B[i]-v)*k));} return this.M; }
  fin(){ this.on=false;if(this.g)this.g.visible=false;this.a=null; }
}
