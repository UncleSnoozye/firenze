// Details de rue modeles dans Blender : portails sculptes, heurtoirs, interphones, numeros, ferronnerie, tables dressees, fontaine, tabernacles.
import * as THREE from 'three';
import { W } from './world.js';
import { Mod, Lot, G, M_ } from './modeles.js';
import { A } from './modeles_rue.js';
import { det, OR, INOX } from './details.js';
const S=Math.sin,C=Math.cos,FER=['#26282a',{me:.55,ro:.55}],BRZ=['#6e5430',{me:.75,ro:.42}],LAIT=['#b8934a',{me:.85,ro:.30}],VR={k:'verre',ro:.05},BLANC=['#f3f0ea',{ro:.14}],PS=['#8a8271',{k:'pierre',ro:.85}];
const hz=(x,z,k=0)=>{const a=S(x*12.9898+z*78.233+k*37.719)*43758.5453;return a-Math.floor(a);};
// ------------------------------------------------------------------ objets a remplacer dans le mobilier
Object.assign(G,{
  fontanella(){ const m=new Mod(),V=['#2f4438',{ro:.42,me:.45}]; det(m,'fontana',0,0,0,1,0,{f:V,o:LAIT,g:['#1c201e',{me:.5,ro:.5}],e:['#7f9296',{ro:.05,me:.2}]}); m.cyl(.0065,.0085,.52,0,.27,.247,'#cfe3ea',{k:'verre',ro:.05,n:7}); return m.geo(); },
  poste(){ const m=new Mod(); det(m,'postale',0,0,-.03,1,0,{r:['#c0161d',{ro:.28}],n:['#161719',{ro:.5}],b:['#f1ede2',{ro:.5}],m:['#d9d6cc',{me:.5,ro:.35}]}); for(let i=0;i<5;i++)m.box(.21-.035*(i%3),.0075,.001,0,1.105-i*.024,.1305,'#2b2b30'); return m.geo(); },
  tel(){ const m=new Mod(); m.box(.85,.08,.75,0,0,0,'#5d6163').box(.85,2.1,.05,0,.08,-.345,'#83888b',{ro:.4,me:.4}).box(.90,.12,.80,0,2.16,0,'#c2352b',{ro:.4}).box(.90,.014,.80,0,2.145,0,'#e9e6de'); for(const s of[-.41,.41]){ m.box(.018,1.75,.64,s,.35,0,'#93a7ad',{k:'verre',ro:.05}); for(const z of[-.33,.33])m.box(.032,2.08,.032,s,.08,z,'#54585a',{me:.5,ro:.35}); m.box(.030,.030,.66,s,.34,0,'#54585a',{me:.5,ro:.35}); } det(m,'cornetta',0,1.02,-.285,1,0,{m:['#a9adaf',{me:.65,ro:.34}],r:['#b5201f',{ro:.25}],n:['#17181a',{ro:.4}],e:['#7fa08a',{ro:.15}]}); m.box(.56,.035,.26,0,.90,-.20,'#4b4f51',{me:.4,ro:.4}).box(.34,.115,.012,0,1.66,-.312,'#c2352b').im(.33,.11,0,1.7175,-.299,A.telefono,{l:3,ro:.4}); return m.geo(); },
  menu(){ const m=new Mod(),B={k:'bois'},c='#4c3018',d='#3e2815'; for(const x of[-.27,.27])m.box(.06,.98,.035,x,.02,.021,c,{...B,rx:-.16}); m.box(.56,.07,.040,0,.94,-.054,c,{...B,rx:-.16}).box(.50,.05,.040,0,.22,.064,c,{...B,rx:-.16}); m.box(.49,.70,.020,0,.25,.0065,'#26302a',{rx:-.16}).im(.478,.685,0,.602,.0195,A.menu+1,{rx:-.16,ro:.85}); for(const x of[-.24,.24])m.box(.045,.95,.03,x,0,-.155,d,{...B,rx:.20}); m.box(.48,.035,.02,0,.30,-.187,d,B); m.tube([[.27,.36,.045],[.27,.32,-.06],[.25,.36,-.17]],.004,'#8d8f90',{me:.8}); return m.geo(); },
  // tabernacle : Vierge a l'Enfant vernissee sur fond d'azur, guirlande de fruits, lanterne votive. Origine : milieu, contre le mur
  tabernacolo(){ const m=new Mod(),k=1.12; m.box(1.02,1.24,.09,0,-.52,-.048,PS[0],{k:'pierre',ro:.9}); det(m,'edicola',0,0,0,k,0,{p:PS,b:['#24499a',{ro:.10}]}); det(m,'vierge',0,-.06*k,.016,1.10*k,0,{w:['#f1eee4',{ro:.10}],o:['#c99b3e',{me:.7,ro:.3}]}); det(m,'ghirlanda',0,.145*k,.004,[.94*k,.90*k,k],0,{v:['#3f6b34',{ro:.22}],c:['#e3b81f',{ro:.16}],a:['#cf6a22',{ro:.16}],g:['#6d2a55',{ro:.14}]});
    m.box(.62,.012,.16,0,-.475*k,.12,'#d9d2c0',{ro:.9}); for(const s of[-1,1]){ m.lat([[.030,0],[.040,.02],[.047,.08],[.036,.10],[.001,.095]],s*.25,-.465*k,.15,'#8f4a2c',{ro:.6,n:14}); m.feuil(34,r=>{const t=r()*6.283,d=.065*Math.sqrt(r());return[s*.25+C(t)*d,-.36*k+r()*.09,.15+S(t)*d];},.030,['#3d5a22','#4f6f2b','#e8e2d4','#c8323f','#d6586a'],31+s); } det(m,'lumino',0,-.465*k,.165,1,0,{v:['#b0302a',{k:'verre',ro:.04}],c:['#efe4cc',{ro:.5}],f:['#ffb45a',{k:'lampe'}]}); for(const g of m.g)g.translate(0,0,.055); return m.geo(); }
});
// ------------------------------------------------------------------ tables dressees : origine au centre du plateau, convives en +z et -z
const c0=(m,x,z)=>det(m,'cenere',x,0,z,.9,.3,{v:['#cfd9dc',{ro:.06,me:.25}]}), zu=(m,x,z,r=.4)=>det(m,'zucchero',x,0,z,.95,r,{c:BLANC,b:['#efe9db',{ro:.7}],s:['#a8743c',{ro:.7}]}), to=(m,x,z,r=.2)=>det(m,'tovaglioli',x,0,z,.92,r,{m:INOX,b:['#fbfaf5',{ro:.95}]}), va=(m,x,z,r=0)=>det(m,'vasetto',x,0,z,1,r,{v:['#9fc0c4',{ro:.05,me:.15}],t:['#4f7432',{ro:.6}],p:['#ffffff',{k:3,ro:.6}],o:['#6a3a12',{ro:.9}]}), ol=(m,x,z,r=0)=>det(m,'oliera',x,0,z,1,r,{v:['#c9d2c6',VR],h:['#b59a24',{ro:.10}],n:['#2a120e',{ro:.10}],m:INOX}), sp=(m,x,z,r=.5)=>det(m,'salepepe',x,0,z,1,r,{v:['#d5dde0',VR],s:['#f7f6f2',{ro:.9}],n:['#3a322b',{ro:.9}],m:INOX}), pa=(m,x,z,r=1.5)=>det(m,'pane',x,0,z,.86,r,{o:['#a9783e',{ro:.8}],m:['#ecd9ae',{ro:.95}],k:['#8a4f22',{ro:.8}]}), lu=(m,x,z)=>det(m,'lumino',x,0,z,1,0,{v:['#dfe6e6',VR],c:['#f3ead6',{ro:.5}],f:['#ffcf7a',{k:'lampe'}]}), carte=(m,x,z,r=.5)=>m.box(.085,.010,.040,x,0,z,'#5a3b22',{k:'bois',ry:r}).im(.10,.145,x,.080,z,A.menu,{ry:r,ro:.6}).im(.10,.145,x-S(r)*.001,.080,z-C(r)*.001,A.menu+2,{ry:r+Math.PI,ro:.6});
const DRESSER={
  garnA(){const m=new Mod();zu(m,.255,-.05);to(m,-.255,.05,1.2);c0(m,.02,0);return m.geo();},
  garnB(){const m=new Mod();carte(m,-.25,.06,1.1);c0(m,.255,-.05);return m.geo();},
  garnC(){const m=new Mod();va(m,.01,0);zu(m,-.25,.06,1.3);return m.geo();},
  garnD(){const m=new Mod();to(m,.255,-.04,1.9);va(m,-.25,.05,2);carte(m,.0,0,.1);return m.geo();},
  garnE(){const m=new Mod();ol(m,.0,0,.25);sp(m,-.27,.06);pa(m,.275,-.10);return m.geo();},
  garnF(){const m=new Mod();lu(m,.0,0);pa(m,-.275,.10,1.7);sp(m,.27,-.05,1);return m.geo();},
  garnG(){const m=new Mod();va(m,.0,0);ol(m,-.27,.05,1.4);lu(m,.265,-.06);return m.geo();}
};
const FLEURS=['#d8402f','#f0b21e','#f3ece0','#d4568f','#e8792a','#8a4fa8'].map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];});
Object.assign(G,DRESSER);
export const dressage=(T,Q)=>{ for(const k in DRESSER)T(k,k<'garnE'?34:30,[20,26,34][Q]); };
export const dresser=(met,t,nappe,y)=>{ const r=hz(t.x,t.z),L=nappe?'EFG':'ABCD'; met('garn'+L[(r*L.length)|0],t.x,t.z,t.yaw,{y,c:FLEURS[(hz(t.x,t.z,3)*6)|0]}); };
// ------------------------------------------------------------------ plats
const PI_=Math.PI, serviette=(m,x,z)=>m.box(.085,.005,.15,x,0,z,'#b8322c',{ro:.95}), fourch=(m,x,z)=>m.box(.006,.003,.11,x,.006,z-.02,'#c9ccce',{me:.9,ro:.2}).box(.020,.003,.045,x,.006,z+.055,'#c9ccce',{me:.9,ro:.2});
Object.assign(G,{
  couvert(){ const m=new Mod(); det(m,'spaghetti',0,.002,.13,1,0,{c:BLANC,p:['#e0b25a',{ro:.45}],s:['#9c2a17',{ro:.35}],b:['#3f7a2c',{ro:.45}]}); serviette(m,.18,.05);fourch(m,-.155,.05); return m.geo(); },
  pizza(){ const m=new Mod(); det(m,'margherita',0,0,.15,1,0,{c:BLANC,p:['#c9904a',{ro:.85}],s:['#b5341a',{ro:.35}],m:['#f4ead2',{ro:.35}],b:['#3c7628',{ro:.45}]}); return m.geo(); },
  bruschette(){ const m=new Mod(); det(m,'bruschette',0,0,.13,1,0,{t:['#8a5c34',{k:'bois',ro:.6}],p:['#c08a4c',{ro:.9}],s:['#c2321c',{ro:.22}],b:['#3f7a2c',{ro:.45}]}); return m.geo(); },
  tagliere(){ const m=new Mod(); det(m,'tagliere',0,0,.13,1,0,{t:['#9a6b3e',{k:'bois',ro:.6}],s:['#8e2a2a',{ro:.4}],p:['#d98078',{ro:.4}],f:['#ecd48a',{ro:.5}]}); return m.geo(); },
  aperitivo(){ const m=new Mod(); det(m,'olive',-.055,0,.15,1,0,{c:BLANC,o:['#7d8a34',{ro:.15}]}); det(m,'patatine',.065,0,.12,1,0,{c:BLANC,p:['#e6b944',{ro:.6}]}); return m.geo(); }
});
// ------------------------------------------------------------------ les portes des immeubles
const BOISH=['#6d4526','#4f2f1b','#7d5530','#3b2416','#2f4636','#5a3a24','#37473f','#6a2e22'],BOISP=BOISH.map(h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b];});
let P=null,L={},num=null,sc=null,lx=1e9,lz=1e9,RY=40; const M=new THREE.Matrix4(),O=new THREE.Object3D();
const dansMur=(x,z,u,nx,nz,r,y1,d0)=>{ const X=x+nz*u,Z=z-nx*u; if(W.boutique(X+nx*.4,Z+nz*.4))return false; if(Math.abs(W.sdf(X+nx*.5,Z+nz*.5)-.5)>.22||Math.abs(W.sdf(X+nz*.25+nx*.5,Z-nx*.25+nz*.5)-.5)>.22||Math.abs(W.sdf(X-nz*.25+nx*.5,Z+nx*.25+nz*.5)-.5)>.22)return false; const k0=Math.floor(X/6),k1=Math.floor(Z/6); for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const d of IX.get((k0+i)+','+(k1+j))||[]){ if(d===d0||d.y-3.2>y1)continue; const w=d.t===10?1.15*d.sx:d.t===11||d.t===19||d.t===23||d.t===24?2.35:d.t===14?.16:.95*(d.sx||1); if(Math.abs((d.x-X)*nz-(d.z-Z)*nx)<w+r&&Math.abs((d.x-X)*nx+(d.z-Z)*nz)<.7)return false; } return true; };
let IX=null; const indexer=()=>{ if(IX)return; IX=new Map(); for(const d of W.details){ if(d.x<-9e4||d.y>4.6)continue; const k=Math.floor(d.x/6)+','+Math.floor(d.z/6);(IX.get(k)||IX.set(k,[]).get(k)).push(d); } };
// point et normale exacts du mur le plus proche, d'apres le contour des immeubles
const calage=(x,z,yaw)=>{ let D=.9,R=null; const a=S(yaw),c=C(yaw); for(const b of W.map.buildings){ const q=b.p[0]; if(Math.abs(q[0]-x)>130||Math.abs(-q[1]-z)>130)continue; for(let i=0,n=q.length;i<n;i+=2){ const ax=q[i],az=-q[i+1],bx=q[(i+2)%n],bz=-q[(i+3)%n],dx=bx-ax,dz=bz-az,l=Math.hypot(dx,dz); if(l<1.3)continue; const t=((x-ax)*dx+(z-az)*dz)/l; if(t<.62||t>l-.62)continue; let nx=-dz/l,nz=dx/l; const k=nx*a+nz*c; if(Math.abs(k)<.75)continue; if(k<0){nx=-nx;nz=-nz;} const px=ax+dx*t/l,pz=az+dz*t/l,d=Math.hypot(px-x,pz-z); if(d<D){D=d;R=[px+nx*.01,pz+nz*.01,Math.atan2(nx,nz)];} } } return R; };
// place libre le long du mur pour un tabernacle, a partir de son point reel
export function murLibre(x,z,yaw){ indexer(); const nx=S(yaw),nz=C(yaw); for(const u of[0,.7,-.7,1.4,-1.4,2.1,-2.1,2.8,-2.8,3.6,-3.6,4.4,-4.4])if(dansMur(x,z,u,nx,nz,.66,4.1)){const q=calage(x+nz*u,z-nx*u,yaw);if(q)return q;} return null; }
export function buildSoglie(scene,Q){ sc=scene; indexer(); RY=[24,34,44][Q]; const bois=o=>['#ffffff',{k:'chene',ro:.5,...o}],lot=(n,f,cap,o=false)=>{const m=new Mod();f(m);L[n]=new Lot(scene,m.geo(),cap,o);};
  ['a','b','c'].forEach(v=>lot('p'+v,m=>det(m,'portone'+v,0,0,0,1,0,{b:bois(),v:['#14181a',{ro:.08,me:.3}],f:FER}),[14,22,30][Q]));
  lot('lion',m=>det(m,'batacchio',0,0,0,1,0,{m:BRZ,a:BRZ}),40);lot('anneau',m=>det(m,'anello',0,0,0,1,0,{m:FER}),40);lot('bouton',m=>det(m,'pomolo',0,0,0,1,0,{m:LAIT}),40);lot('lettres',m=>det(m,'bucalettere',0,0,0,1,0,{m:LAIT,n:['#0d0c0b',{ro:.9}]}),30);
  lot('sonnettes',m=>det(m,'citofono',0,0,0,1,0,{m:LAIT,n:['#121212',{ro:.6}],b:['#f4f1e8',{ro:.5}],o:['#e9e4d4',{ro:.25}]}),40);
  lot('fers',m=>{m.box(.17,.30,.11,0,1.42,-.055,PS[0],{k:'pierre',ro:.9}).box(.17,.44,.11,0,2.34,-.055,PS[0],{k:'pierre',ro:.9});det(m,'campanella',0,1.60,0,1,0,{f:FER});det(m,'portatorcia',0,2.55,0,1,0,{f:FER});},24,true);
  P=[]; for(const d of W.details){ if(d.t!==10||d.x<-9e4)continue; const r=hz(d.x,d.z),egl=d.sx===1.5&&d.sy===1.45,pal=!egl&&d.sx>=1.3,nx=S(d.yaw),nz=C(d.yaw),v=egl?'b':pal?(r<.5?'c':'b'):r<.62?'a':r<.82?'c':'b',q={d,x:d.x,z:d.z,v,c:BOISP[egl?3:(hz(d.x,d.z,1)*8)|0],h:BOISH[egl?3:(hz(d.x,d.z,1)*8)|0],egl,pal,r,n:(hz(d.x,d.z,2)*40)|0,fers:[]}; if(pal)for(const s of[-1,1]){const u=s*(1.08*d.sx+.62);if(dansMur(d.x,d.z,u,nx,nz,.14,3.1,d))q.fers.push(u);} d.soglia=q;P.push(q); }
  W.soglie=P; }
const mis=(n,d,u,y,z,c)=>{ const s=S(d.yaw),k=C(d.yaw); O.position.set(d.x+k*u+s*z,d.y+y,d.z-s*u+k*z);O.rotation.set(0,d.yaw,0);O.scale.set(1,1,1);O.updateMatrix();L[n].mettre(O.matrix,c||[1,1,1]); };
export function majSoglie(x,z){ if(!P||Math.hypot(x-lx,z-lz)<3)return; lx=x;lz=z; const q=[]; for(const p of P){const e=(p.x-x)**2+(p.z-z)**2;if(e<RY*RY)q.push([e,p]);} q.sort((a,b)=>a[0]-b[0]); for(const k in L)L[k].debut(); const N=new Mod();
  for(const[e,p]of q){ const d=p.d,sx=d.sx,sy=d.sy; if(!d.mat){O.position.set(d.x,d.y,d.z);O.rotation.set(0,d.yaw,0);O.scale.set(sx,sy,1);O.updateMatrix();d.mat=new Float32Array(O.matrix.elements);} M.fromArray(d.mat);if(p.egl){M.elements[12]+=.045*S(d.yaw);M.elements[14]+=.045*C(d.yaw);} L['p'+p.v].mettre(M,p.c); /* la plinthe des eglises avance de 4,5 cm */ if(e>900)continue;
    const yh=(p.v==='a'?1.340:1.40)*sy,zh=p.v==='a'?.074:p.v==='b'?.088+(p.egl?.045:0):.062; if(p.egl||p.pal||p.r>.45)for(const s of[-1,1])mis(p.pal||p.egl?'lion':'anneau',d,s*.395*sx,yh,zh); else { mis('bouton',d,.395*sx,yh,zh);if(p.v==='a')mis('lettres',d,-.395*sx,yh,zh); }
    if(!p.egl){ mis('sonnettes',d,.93*sx,1.42,.172); const s=S(d.yaw),k=C(d.yaw),u=-.93*sx; N.box(.185,.130,.012,d.x+k*u+s*.176,d.y+1.93,d.z-s*u+k*.176,'#e9e6dc',{ro:.2,ry:d.yaw}).im(.170,.115,d.x+k*u+s*.1835,d.y+1.995,d.z-s*u+k*.1835,A.civico+p.n,{ry:d.yaw,ro:.15}); }
    for(const u of p.fers)mis('fers',d,u,0,0); }
  for(const k in L)L[k].fin(); if(num){sc.remove(num);num.geometry.dispose();num=null;} if(N.g.length){num=M_(sc,N.geo(),{ombre:false});} }
// la meme porte, decoupee en deux vantaux mobiles (origine sur les gonds) et une imposte fixe, pour l'ouverture
const coupe=(g,f)=>{ const a=g.attributes.position,n=a.count,T=[]; for(let i=0;i<n;i+=3)if(f((a.getX(i)+a.getX(i+1)+a.getX(i+2))/3,(a.getY(i)+a.getY(i+1)+a.getY(i+2))/3))T.push(i); if(!T.length)return null; const q=new THREE.BufferGeometry(); for(const k in g.attributes){const s=g.attributes[k],l=s.itemSize,o=new s.array.constructor(T.length*3*l);T.forEach((i,j)=>o.set(s.array.subarray(i*l,(i+3)*l),j*3*l));q.setAttribute(k,new THREE.BufferAttribute(o,l,s.normalized));} return q; };
const OUV=new Map();
export function vantaux(p){ const t=p.pal?0:p.r>.45?1:2,cle=p.v+p.h+t; let R=OUV.get(cle); if(R)return R; const H=2.072,C_={b:[p.h,{k:'chene',ro:.5}],v:['#14181a',{ro:.08,me:.3}],f:FER},tout=new Mod(); for(const k in C_)det(tout,'portone'+p.v,0,0,0,1,0,{[k]:C_[k]}); const yh=p.v==='a'?1.34:1.40,zh=p.v==='a'?.074:p.v==='b'?.088:.062;
  const un=f=>{const m=new Mod();for(const g of tout.g){const q=coupe(g,f);if(q)m.g.push(q);}return m;},fixe=un((x,y)=>y>=H).geo(); const L=[-1,1].map(s=>{ const m=un((x,y)=>y<H&&(s<0?x<.021:x>=.021)); if(t===0)det(m,'batacchio',s*.395,yh,zh,1,0,{m:BRZ,a:BRZ}); else if(t===1)det(m,'anello',s*.395,yh,zh,1,0,{m:FER}); else if(s>0)det(m,'pomolo',.395,yh,zh,1,0,{m:LAIT}); else if(p.v==='a')det(m,'bucalettere',-.395,yh,zh,1,0,{m:LAIT,n:['#0d0c0b',{ro:.9}]}); const g=m.geo(); g.translate(-s*.78,0,-.075); return g; }); R={fixe,L}; OUV.set(cle,R); return R; }
