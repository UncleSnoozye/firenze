// La rue au bord de la piazza della Repubblica, d'apres les vues de rue : via degli Strozzi asphaltee sous l'arcone,
// chaussee de dalles posees a 45 degres le long de la place, trottoirs a bordure, files de taxis, lampadaires a globes.
import * as THREE from 'three';
import { LAY, lit } from './materials.js';
import { PIEDS } from './geo.js';
import { texte } from './repubblica.js';
const H=.07, DAL=[.186,.182,.173], TRO=[.205,.200,.190], BOR=[.33,.32,.30], RIG=[.15,.147,.14], ASP=[.088,.087,.085], JAU=[.46,.31,.055], BLA=[.50,.49,.46];
const uA=(x,z)=>[x*3.7+z*1.1,z*3.7-x*1.1], u45=(x,z)=>[(x+z)*.53,(z-x)*.53], lisse=t=>t*t*(3-2*t);
export function chaussee({S,W,scene}){
  const A=W.arcone; if(!A)return; const {F,c,L}=A, P=(u,o)=>F.at(c+u,o);
  // ---- hauteur des trottoirs, lue par les passants et le joueur
  const GX=-206,GZ=-226,GP=.2,GW=390,GH=1410,gr=new Uint8Array(GW*GH);
  const marque=q=>{ let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const p of q){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);z0=Math.min(z0,p[1]);z1=Math.max(z1,p[1]);}
    for(let j=Math.max(0,(z0-GZ)/GP|0);j<=Math.min(GH-1,(z1-GZ)/GP|0);j++)for(let i=Math.max(0,(x0-GX)/GP|0);i<=Math.min(GW-1,(x1-GX)/GP|0);i++){ const x=GX+(i+.5)*GP,z=GZ+(j+.5)*GP;let a=0,b=0;for(let k=0;k<q.length;k++){const p=q[k],r=q[(k+1)%q.length],d=(r[0]-p[0])*(z-p[1])-(r[1]-p[1])*(x-p[0]);if(d>1e-6)a=1;else if(d<-1e-6)b=1;}if(!(a&&b))gr[j*GW+i]=1; } };
  const h0=W.height; W.height=(x,z)=>{ if(x>GX&&x<GX+GW*GP&&z>GZ&&z<GZ+GH*GP&&gr[((z-GZ)/GP|0)*GW+((x-GX)/GP|0)])return H; return h0(x,z); };
  const plat=(g,q,y,uv)=>g.poly(q.map(p=>[p[0],y,p[1]]),[0,1,0],uv?q.map(p=>uv(p[0],p[1])):undefined);
  const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t], dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  // ---- une portion de trottoir : suite de couples [cote mur, bordure]
  const trottoir=(T,bouts=3)=>{ let u=0; for(let i=0;i<T.length-1;i++){ const [a,k]=T[i],[b,q]=T[i+1],l=dist(k,q); if(l<.02)continue; const g=S(k[0],k[1]),ia=mix(k,a,Math.min(.9,.17/dist(a,k))),ib=mix(q,b,Math.min(.9,.17/dist(b,q)));
      g.mat(LAY.paving,TRO); g.poly([[a[0],H,a[1]],[b[0],H,b[1]],[ib[0],H,ib[1]],[ia[0],H,ia[1]]],[0,1,0],[[dist(a,k)*.62,u*.6],[dist(b,q)*.62,(u+l)*.6],[0,(u+l)*.6],[0,u*.6]]);
      g.mat(LAY.ashlar,BOR); g.poly([[ia[0],H+.003,ia[1]],[ib[0],H+.003,ib[1]],[q[0],H+.003,q[1]],[k[0],H+.003,k[1]]],[0,1,0],[[u,.1],[u+l,.1],[u+l,.27],[u,.27]]);
      let n=[-(q[1]-k[1])/l,(q[0]-k[0])/l]; if(n[0]*(k[0]-a[0])+n[1]*(k[1]-a[1])<0)n=[-n[0],-n[1]]; g.poly([[k[0],-.02,k[1]],[q[0],-.02,q[1]],[q[0],H+.003,q[1]],[k[0],H+.003,k[1]]],[n[0],0,n[1]],[[u,0],[u+l,0],[u+l,.1],[u,.1]]);
      // rigole : une file de pierres au pied de la bordure
      const e=.30,k2=[k[0]+n[0]*e,k[1]+n[1]*e],q2=[q[0]+n[0]*e,q[1]+n[1]*e]; g.mat(LAY.ashlar,RIG); g.poly([[k[0],.014,k[1]],[q[0],.014,q[1]],[q2[0],.014,q2[1]],[k2[0],.014,k2[1]]],[0,1,0],[[u,.05],[u+l,.05],[u+l,.35],[u,.35]]);
      marque([a,b,q,k]); u+=l; }
    for(const [i,j,f] of[[0,1,1],[T.length-1,T.length-2,2]])if(bouts&f){ const [a,k]=T[i],o=T[j][1],n=[k[0]-o[0],k[1]-o[1]],l=Math.hypot(...n)||1,g=S(k[0],k[1]); g.mat(LAY.ashlar,BOR); g.poly([[a[0],-.02,a[1]],[k[0],-.02,k[1]],[k[0],H+.003,k[1]],[a[0],H,a[1]]],[n[0]/l,0,n[1]/l]); } };
  const jusqua=(x,z,dx,dz,m=9)=>{ for(let t=0;t<m;t+=.05)if(W.sdf(x+dx*t,z+dz*t)<.03)return t; return 99; };
  // ---- une rue ordinaire entre deux rangs de facades : largeur mesuree sur le plan
  const rue=(a,b,tr,asphalte)=>{ const l=dist(a,b),n=Math.ceil(l/1.5),d=[(b[0]-a[0])/l,(b[1]-a[1])/l],N=[-d[1],d[0]],M=[[],[]]; for(let i=0;i<=n;i++){ const p=mix(a,b,i/n); M[0].push(jusqua(p[0],p[1],-N[0],-N[1]));M[1].push(jusqua(p[0],p[1],N[0],N[1])); }
    const med=(A_,i)=>A_.slice(Math.max(0,i-3),i+4).sort((x,y)=>x-y)[Math.min(3,A_.slice(Math.max(0,i-3),i+4).length>>1)], V=[0,1].map(s=>M[s].map((_,i)=>med(M[s],i))), B=[]; for(let i=0;i<=n;i++){ const p=mix(a,b,i/n); B.push([0,1].map(s=>{ const e=V[s][i],ok=e>2.6&&e<7.2&&Math.abs(M[s][i]-e)<1.2,k=s?1:-1,w=Math.min(tr,e-2.4); return ok?[[p[0]+N[0]*k*(e+.05),p[1]+N[1]*k*(e+.05)],[p[0]+N[0]*k*(e-w),p[1]+N[1]*k*(e-w)]]:null; })); }
    for(const s of[0,1]){ let T=[]; for(let i=0;i<=n+1;i++){ const q=i<=n?B[i][s]:null; if(q&&(!T.length||dist(q[1],T[T.length-1][1])<2.2))T.push(q); else { if(T.length>1)trottoir(T);T=q?[q]:[]; } } }
    for(let i=0;i<n;i++){ const q=B[i],r=B[i+1]; if(!(q[0]&&q[1]&&r[0]&&r[1]))continue; const m=mix(q[0][1],q[1][1],.5),g=S(m[0],m[1]); g.mat(asphalte?LAY.asphalt:LAY.paving,asphalte?ASP:DAL); plat(g,[q[0][1],r[0][1],r[1][1],q[1][1]],.010,asphalte?uA:u45); } };
  // ================= devant l'arcone : la bordure contourne les colonnes geantes et tourne sous l'arche
  const oW=-12.3,AS=3.05,K=u=>{ const a=Math.abs(u);return a<12.9?2.75:a<15.4?2.75-1.2*lisse((a-12.9)/2.5):1.55; };
  for(const s of[1,-1]){ const T=[],fin=s>0?L-c:c; for(let i=0;i<=7;i++)T.push([P(s*4.97,oW+(.25-oW)*i/7),P(s*AS,oW+(.25-oW)*i/7)]); for(let i=1;i<=8;i++){const t=i/8*Math.PI/2;T.push([P(s*(4.97+.6*i/8),.4*i/8),P(s*(AS+2.5*(1-Math.cos(t))),.25+2.5*Math.sin(t))]);}
    for(let u=7;u<fin;u+=(u>12&&u<16?.5:2))T.push([P(s*u,-.25),P(s*u,K(u))]); T.push([P(s*(fin-.05),-.25),P(s*(fin-.05),K(fin))]); trottoir(T); marque([P(s*5,-5.6),P(s*fin,-5.6),P(s*fin,0),P(s*5,0)]); }
  // chaussee de dalles en diagonale, jusqu'au bord de la place
  const BO=10.5,bord=s=>{ const p=F.at(s,5),t=jusqua(p[0],p[1],F.n[0],F.n[1],6.5);return Math.min(BO,t>90?BO:5+t); }; const nS=Math.round(L/1.6); let be=[];for(let i=0;i<=nS;i++)be.push(bord(i*L/nS));
  for(let i=0;i<nS;i++){ const a=i*L/nS,b=(i+1)*L/nS,ka=Math.abs(a-c)<5.6?.9:K(a-c),kb=Math.abs(b-c)<5.6?.9:K(b-c),p=F.at((a+b)/2,6),g=S(p[0],p[1]); g.mat(LAY.paving,DAL); plat(g,[F.at(a,ka),F.at(b,kb),F.at(b,be[i+1]),F.at(a,be[i])],.010,u45);
    if(be[i]>=BO&&be[i+1]>=BO){ g.mat(LAY.ashlar,RIG.map(v=>v*1.25)); g.poly([[...F.at(a,BO-.2)],[...F.at(b,BO-.2)],[...F.at(b,BO+.22)],[...F.at(a,BO+.22)]].map(q=>[q[0],.014,q[1]]),[0,1,0],[[a,.02],[b,.02],[b,.40],[a,.40]]); } }
  // ---- l'asphalte de la via degli Strozzi, le passage pieton, le STOP
  { const p=P(0,-5),g=S(p[0],p[1]); g.mat(LAY.asphalt,ASP); for(let i=0;i<8;i++){const a=oW+(.95-oW)*i/8,b=oW+(.95-oW)*(i+1)/8;plat(g,[P(-AS,a),P(-AS,b),P(AS,b),P(AS,a)],.016,uA);} for(const s of[-1,1])plat(g,[P(s*AS,.25),P(s*(AS+.35),.95),P(s*AS,.95)],.016,uA);
    let r=7;const R=()=>(r=(r*16807)%2147483647)/2147483647; const peint=(u0,u1,o0,o1)=>{ for(let o=o0;o<o1-.01;o+=.55)for(let u=u0;u<u1-.01;u+=.25){ const e=R()<.11?1:0;if(e)continue;const t=.80+.28*R();g.mat(LAY.asphalt,BLA.map(v=>v*t));plat(g,[P(u,o),P(u,Math.min(o1,o+.55)),P(Math.min(u1,u+.25),Math.min(o1,o+.55)),P(Math.min(u1,u+.25),o)],.019,uA); } };
    for(let i=0;i<6;i++)peint(-2.75+i,-2.25+i,-8.2,-5.2); peint(-AS+.3,AS-.3,.35,.70);
    const q=P(.1,-2.3),m=texte(scene,['STOP'],4.2,2.5,[q[0],.021,q[1]],0,{encre:'#b9b7b0',police:'700 %px "Arial Narrow",Arial,sans-serif',esp:'14px'}); m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,-Math.PI/2+Math.atan2(F.n[1],F.n[0])*-1,0); }
  // ---- marquage jaune des places de taxis, tirets uses
  for(const [a,b] of[[c+15.8,L-3],[3,c-15.8]])for(let s=a;s<b;s+=2.1){ const p=F.at(s,4.0),g=S(p[0],p[1]),f=.75+.35*Math.abs(Math.sin(s*7.7)); g.mat(LAY.paving,JAU.map(v=>v*f)); plat(g,[F.at(s,3.93),F.at(s+1.25,3.93),F.at(s+1.25,4.06),F.at(s,4.06)],.017,u45); }
  // ================= rues dans le prolongement
  rue([-197,-89.1],[-155.6,-89.1],1.9,true); { const a=F.at(L+.6,4.6),b=F.at(-.6,4.0); rue(a,[-136.3,-218],1.35,false); rue(b,[-140,26],1.35,false); }
  // ================= panneaux
  const disque=(p,y,yaw,dessin)=>{ const k=document.createElement('canvas');k.width=k.height=256;const g=k.getContext('2d');g.beginPath();g.arc(128,128,126,0,7);g.clip();dessin(g);const t=new THREE.CanvasTexture(k);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;const m=new THREE.Mesh(new THREE.CircleGeometry(.30,28),lit(new THREE.MeshStandardMaterial({map:t,roughness:.45}),{key:'panneau'}));m.position.set(p[0]+Math.sin(yaw)*.045,y,p[1]+Math.cos(yaw)*.045);m.rotation.y=yaw;m.receiveShadow=true;m.castShadow=true;scene.add(m);const d=new THREE.Mesh(new THREE.CircleGeometry(.30,28),DOS);d.position.set(p[0]+Math.sin(yaw)*.04,y,p[1]+Math.cos(yaw)*.04);d.rotation.y=yaw+Math.PI;scene.add(d); }, DOS=lit(new THREE.MeshStandardMaterial({color:0x8a8d8f,roughness:.5,metalness:.5}),{key:'iron',dirt:.8});
  const mat_=(p,h)=>{ const g=S(p[0],p[1]),y=W.height(p[0],p[1]);g.mat(LAY.stain,[.33,.34,.35]);g.lathe(p[0],p[1],[[.032,y],[.030,y+.02],[.030,y+h],[.001,y+h+.02]],10);W.stamp(p[0],p[1],.12); };
  const E=F.yaw+0,nE=Math.atan2(F.n[0],F.n[1]),nO=nE+Math.PI; void E;
  { const a=P(-4.15,1.5),b=P(-5.6,2.35),d=P(4.3,1.6); mat_(a,2.95);mat_(b,2.9);mat_(d,2.9); const fleche=g=>{g.fillStyle='#1c4f9c';g.fillRect(0,0,256,256);g.strokeStyle='#fff';g.lineWidth=7;g.beginPath();g.arc(128,128,119,0,7);g.stroke();g.fillStyle='#fff';g.beginPath();[[38,128],[112,58],[112,102],[216,102],[216,154],[112,154],[112,198]].forEach((q,i)=>g[i?'lineTo':'moveTo'](...q));g.fill();},sens=g=>{g.fillStyle='#b3161c';g.fillRect(0,0,256,256);g.strokeStyle='#fff';g.lineWidth=8;g.beginPath();g.arc(128,128,121,0,7);g.stroke();g.fillStyle='#fff';g.fillRect(42,104,172,48);}; disque(a,2.6,nO,fleche);disque(b,2.55,nE,sens);disque(d,2.55,nE,sens); }
  { const p=P(13.6,2.2);mat_(p,2.55); const q=P(13.6,2.24),r=P(13.6,2.16);for(const [e,y] of[[q,nE],[r,nO]])texte(scene,['TAXI'],.86,.36,[e[0],2.72,e[1]],y,{fond:'#e8641c',encre:'#15120f',police:'700 %px Arial,sans-serif',esp:'10px'}); }
  // ================= ce que le mobilier et les taxis roulants doivent savoir
  const tx=(s,o)=>[...F.at(s,o),Math.PI+Math.atan2(F.d[0],-F.d[1])*-1], T=[]; for(let i=0;i<6;i++)T.push(tx(c+18.5+i*5.9,2.82)); for(let i=0;i<5;i++)T.push(tx(c+11.5+i*5.9,9.15)); T.push(tx(7,2.82),tx(13.4,2.82));
  const LP=[-36,-18.5,8.6,25,39].map(u=>P(u,10.95)),BL=[];for(let u=-39;u<=39;u+=3.3)if(Math.abs(u)>4.4){const p=P(u,10.95);if(LP.every(q=>dist(p,q)>1.1))BL.push(p);}
  W.chaussee={F,c,L,taxis:T,lampes:LP,boules:BL,velos:[[...P(-24,2.35),7],[...P(-34,2.35),8]],poubelles:[P(17,1.0),P(33,1.0),P(-17.5,1.0)],bus:P(-13,11.3),edicola:[...P(-8.5,-3.9),nE],
    boucle:[P(0,-9),P(.6,-1),P(3.4,4.4),P(12,6.1),P(24,6.1),P(36,6),P(50,5.2),[-137.4,-150],[-137,-163],[-144,-166],[-170,-165.6],[-194,-165.2],[-202.8,-158],[-202.7,-130],[-202.6,-100],[-196,-89.3],[-180,-89.1],[-166,-89.1]],
    zone:(x,z)=>{const q=F.loc(x,z);return q[0]>-2&&q[0]<L+2&&q[1]>-.2&&q[1]<12.4;}};
  for(const p of PIEDS)if(p[1]<.03){const y=W.height(p[0],p[2]);if(y===H)p[1]=H;}
}
