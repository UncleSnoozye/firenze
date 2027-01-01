// Devantures relevees une a une : vraies ouvertures dans la facade, vitrine profonde et garnie, lunette, bandeau, store.
// Le nom est celui de la boutique, ecrit en lettres ordinaires ; aucun logo ni affiche reels ne sont repris. Les photos de rue n'ont servi qu'a regarder.
import * as THREE from 'three';
import { U, LAY, rng, lit, libereTex } from './materials.js';
import { Mod, matiere, M_ } from './modeles.js';
import { sac } from './modeles_rue.js';
import { PETIT } from './appareil.js';
import { col } from './geo.js';
import { ETALAGES, grp } from './etalages.js';
const TAU=Math.PI*2, S=Math.sin, C=Math.cos;
// ------------------------------------------------------------------ enseignes : un seul masque de lettres pour toutes, couleur par sommet
const FO=[s=>`600 ${s}px "Segoe UI",Arial,sans-serif`,s=>`600 ${s}px "Palatino Linotype",Georgia,serif`,s=>`800 ${s}px "Segoe UI",Arial,sans-serif`,s=>`italic 600 ${s}px Georgia,serif`,s=>`italic 700 ${s}px "Segoe Script","Brush Script MT",cursive`];
const ESP=[2,6,1,1,0];
export class Lettres{
  constructor(){ this.L=new Map();this.Q=[]; this.g=document.createElement('canvas').getContext('2d'); }
  // texte centre en (x,y,z) dans le repere de la facade ; tient dans l x h
  poser(pt,t,x,y,z,l,h,c,ft=0,ry=0){ const k=ft+t; let e=this.L.get(k); if(!e){ const g=this.g;g.font=FO[ft](64);if('letterSpacing' in g)g.letterSpacing=ESP[ft]+'px'; const w=g.measureText(t).width+14,s=Math.min(1,1012/w); e={t,ft,s,w:w*s,h:84*s};this.L.set(k,e); } const r=e.w/e.h,a=Math.min(l,h*r),b=a/r; this.Q.push([e,pt,x,y,z,a,b,col(c),ry]); }
  mesh(){ const n=this.L.size,rows=Math.ceil(n/2),E=PETIT?.5:1,W=2048*E,ch=84*E,H=Math.max(1,rows)*ch,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{willReadFrequently:true}); g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.textAlign='left';g.textBaseline='middle'; let i=0; for(const e of this.L.values()){ const x=(i%2)*W/2,y=((i/2)|0)*ch; g.font=FO[e.ft](64*e.s*E);if('letterSpacing' in g)g.letterSpacing=ESP[e.ft]*e.s*E+'px'; g.fillText(e.t,x+7*e.s*E,y+e.h*E*.53); e.u0=x/W;e.u1=(x+e.w*E)/W;e.v0=1-(y+e.h*E)/H;e.v1=1-y/H; i++; }
    const d=g.getImageData(0,0,W,H).data,o=new Uint8Array(W*H); for(let y=0;y<H;y++)for(let x=0;x<W;x++)o[(H-1-y)*W+x]=d[(y*W+x)*4]; const t=new THREE.DataTexture(o,W,H,THREE.RedFormat);t.unpackAlignment=1;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;libereTex(t);
    const P=[],N=[],T=[],K=[],I=[]; for(const [e,pt,x,y,z,a,b,c_,ry] of this.Q){ const s=P.length/3,cr=C(ry),sr=S(ry),p0=pt(0,0),p1=pt(S(ry),C(ry)); for(const [u,v] of[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5]]){ const p=pt(x+u*a*cr,z-u*a*sr); P.push(p[0],y+v*b,p[1]);N.push(p1[0]-p0[0],0,p1[1]-p0[1]);T.push(u<0?e.u0:e.u1,v<0?e.v0:e.v1);K.push(...c_); } I.push(s,s+1,s+2,s,s+2,s+3); }
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(P,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));q.setAttribute('aT',new THREE.Float32BufferAttribute(T,2));q.setAttribute('color',new THREE.Float32BufferAttribute(K,3));q.setIndex(I);
    const m=new THREE.Mesh(q,lit(new THREE.MeshStandardMaterial({vertexColors:true,transparent:true,depthWrite:false,roughness:.45,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'lettres',uni:{uTx:{value:t}},v:'attribute vec2 aT;varying vec2 vT;\n',vm:'vT=aT;',f:'varying vec2 vT;uniform sampler2D uTx;\n',map:'float la=smoothstep(.22,.78,texture2D(uTx,vT).r); if(la<.02)discard; diffuseColor.a=la;',emi:'totalEmissiveRadiance+=diffuseColor.rgb*(.10*uDay+.95*uNight);'})); m.receiveShadow=true;m.matrixAutoUpdate=false;m.layers.enable(1);m.renderOrder=3;m.name='lettres';return m; }
}
export const LET=new Lettres();
// ------------------------------------------------------------------ interieur eclaire : la lumiere de la boutique s'ajoute a celle de la rue
export const DEDANS={key:'boutique',e:'{ vec3 nl_=inverseTransformDirection(normal,viewMatrix); totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.91,.78)*(.27+.24*max(0.,nl_.y)+.12*(1.-abs(nl_.y)))*(uDay*1.25+uNight*.62); }'};
// plaque demi-elliptique (lunette) de demi-largeur a, fleche r
const lunette=(a,r,n=20)=>{ const s=new THREE.Shape();s.moveTo(-a,0);for(let i=0;i<=n;i++){const t=Math.PI*(1-i/n);s.lineTo(C(t)*a,S(t)*r);}return new THREE.ShapeGeometry(s,1); };
const arcPts=(a,r,n,y)=>Array.from({length:n+1},(_,i)=>{const t=Math.PI*(1-i/n);return [C(t)*a,y+S(t)*r,0];});
// ------------------------------------------------------------------ une travee ; repere : x a droite vu de la rue, z vers la rue, y=0 au sol
// o.f : 'a' arc, 'd' linteau droit ; sp naissance, ri fleche ; lu : p plaque, f eventail de fer, s lames, g verre ; si : l enseigne dans la lunette, b bandeau
function travee(X,I,o,L,F){ const a=o.w/2,arc=o.f==='a',H=o.sp,cad=o.cad||'#1d1c1b',K={ro:.35,me:cad==='#1d1c1b'||o.met?.35:0,...(o.bois?{k:'bois',me:0,ro:.5}:{})},zf=-.20,hb=o.hb||.52,bg=o.bg||'#141414',fg=o.fg||'#f4f2ec',ft=o.ft||0;
  if(o.t==='f'){ // affiche encadree, motif abstrait
    const h=o.h||1.9,y=o.y||.85,w=o.w,r=rng(o.seed),c=o.pal||['#e7c7a4','#c65a4a','#f3ead9']; X.box(w+.10,h+.10,.06,0,y-.05,.03,'#2b2824',{ro:.4}).box(w,h,.012,0,y,.066,c[0],{ro:.35}); const q=new THREE.CircleGeometry(w*.34,24);X.add(q,c[1],{x:(r()-.5)*w*.2,y:y+h*.62,z:.075,ro:.5}); X.prof([[-w*.40,y+.06],[w*.34,y+.06],[w*(.05+.2*r()),y+h*.52],[-w*.18,y+h*.40]],.004,c[2],{z:.077,ro:.5}); X.box(w*.6,.05,.004,0,y+.14,.082,cad).box(w*.4,.03,.004,0,y+.09,.082,cad); return; }
  if(o.t==='o'){ // porte d'immeuble : vantaux de bois a panneaux, imposte a grille
    const B=o.cad||'#5b331c',V={k:'chene',ro:.45},hv=o.hv||Math.min(H,3.1),l=a-.05; X.box(o.w,hv,.06,0,0,zf-.06,B,V).box(.05,hv,.05,0,0,zf-.01,B,V); for(const s of[-1,1]){ const xc=s*(l/2+.02); const ys=[[.14,.62],[.86,hv*.34],[1.0+hv*.34,hv-1.16-hv*.34]]; for(const [y,h] of ys){ X.box(l*.74,h,.05,xc,y,zf-.03,B,V).box(l*.56,h-.16,.05,xc,y+.08,zf-.012,B,V); } X.sph(.035,.035,.03,s*.11,1.08,zf+.01,'#b08a3a',{me:.9,ro:.25}); } X.box(o.w,.12,.14,0,hv,zf-.02,B,V); if(H>hv+.1)X.box(o.w,H-hv-.1,.04,0,hv+.12,zf-.10,'#171a1b',{ro:.15}); if(arc){ X.add(lunette(a,o.ri),'#171a1b',{y:H,z:zf-.09,ro:.15});eventail(X,a,o.ri,H,zf-.03); } if(o.n)L(o.n,0,H-.26,zf+.02,o.w*.8,.28,fg,ft); return; }
  const th=arc?H:H+o.ri, yb=arc?H-hb:H-hb, ys=o.sol??.03;
  // montants et traverse
  for(const s of[-1,1])X.box(.07,H,.10,s*(a-.035),0,zf,cad,K); X.box(o.w,.07,.12,0,yb-.06,zf,cad,K);
  // lunette
  if(arc){ const lu=o.lu||'p'; if(lu==='p')X.add(lunette(a,o.ri),bg,{y:H-.02,z:zf+.02,ro:.4}); else { X.add(lunette(a,o.ri),lu==='s'?'#101010':'#1a2124',{y:H-.02,z:zf-.03,ro:lu==='s'?.8:.10}); if(lu==='f')eventail(X,a-.02,o.ri-.02,H,zf+.01); if(lu==='s')for(let y=.07;y<o.ri-.06;y+=.085)X.box(2*a*Math.sqrt(1-(y/o.ri)**2)-.04,.05,.05,0,H+y,zf+.01,o.lame||'#2a2927',{rx:0,ro:.6}); } }
  // bandeau : plaque epaisse ou lettres decoupees sur verre
  const si=o.si||(arc&&(o.lu||'p')==='p'?'l':'b'); X.box(o.w-.02,hb,.10,0,yb,zf+.05,si==='l'?(o.bd||bg):bg,{ro:.35});
  if(o.n){ if(si==='l'){ const y=H+o.ri*.34; L(o.n,0,y,zf+.045,o.w*.84*Math.sqrt(1-.34**2),o.tl||.50,fg,ft);if(o.n2)L(o.n2,0,y-.34,zf+.045,o.w*.6,.17,o.fg2||fg,0); } else { L(o.n,0,yb+hb*(o.n2?.58:.5),zf+.115,o.w*.88,hb*(o.n2?.56:.78),fg,ft);if(o.n2)L(o.n2,0,yb+hb*.18,zf+.115,o.w*.7,hb*.26,o.fg2||fg,0); } }
  if(o.mot)o.mot.forEach((q,i)=>L(q,0,yb+hb*(.66-i*.36),zf+.115,o.w*.66,hb*.27,fg,4));
  if(o.neon)for(const s of[-1,1])X.box(.03,yb-.2,.03,s*(a-.10),.1,zf+.06,o.neon,{k:13});
  if(o.ava)X.box(o.w+.02,.06,.32,0,yb-.02,zf+.12,cad,K);
  if(o.t==='x'){ // rideau de fer baisse
    const c=o.ri2||'#8b8a86'; for(let y=.0;y<yb-.08;y+=.105)X.box(o.w-.14,.085,.035,0,y+.01,zf-.02,c,{ro:.55,me:.35}); X.box(o.w-.14,yb-.06,.02,0,0,zf-.045,'#3a3937',{ro:.8}); if(o.tag){const r=rng(o.seed);for(let i=0;i<3;i++)X.tube(Array.from({length:7},(_,k)=>[-.7+k*.22+r()*.1,.8+i*.45+(r()-.5)*.42,zf+.005]),.014,['#2f4f8a','#a83a4a','#2b2b2b'][i],{n:5,s:22,ro:.9});} return; }
  // vitre, soubassement, porte
  const so=o.so??.16,hv=yb-.07; const v=(w,h,x,y,z=zf)=>X.box(w,h,.012,x,y,z,'#cfdcdc',{k:'verre',ro:.03});
  if(o.p){ const pw=Math.min(1.5,o.w-.5),xp=(o.px||0)*(a-pw/2-.08),hp=Math.min(2.45,hv); X.box(o.w-.1,.05,.09,0,hp,zf,cad,K); v(o.w-.14,hv-hp-.05,0,hp+.05); for(const s of[-1,1]){ const e=xp+s*pw/2; X.box(.06,hp,.10,e,0,zf,cad,K); const x0=s<0?-a+.07:e+.03,x1=s<0?e-.03:a-.07; if(x1-x0>.08){X.box(x1-x0,so,.10,(x0+x1)/2,0,zf,cad,K);v(x1-x0,hp-so,(x0+x1)/2,so);} }
    // vantaux : ouverts vers l'interieur, poignees
    for(const s of[-1,1])grp(X,xp+s*(pw/2-.03),0,zf-.04,-s*(o.ouv??1.35),t=>{ const l=pw/2-.05;t.box(.05,hp-.03,.04,-s*.025,.015,0,cad,K).box(.05,hp-.03,.04,-s*(l-.025),.015,0,cad,K).box(l,.06,.04,-s*l/2,hp-.075,0,cad,K).box(l,.14,.04,-s*l/2,.015,0,cad,K).box(l-.09,hp-.24,.010,-s*l/2,.155,0,'#cfdcdc',{k:'verre',ro:.03}).tube([[-s*(l-.03),.92,.05],[-s*(l-.03),1.32,.05]],.012,'#c8c9c8',{me:.9,ro:.25,s:1}); });
    I.box(pw+.1,.012,.9,xp,ys,-.95,'#3b3733',{k:'toile',ro:.95}); }
  else { X.box(o.w-.1,so,.12,0,0,zf,o.socle||cad,K); v(o.w-.14,hv-so,0,so); if(o.mon)X.box(.04,hv-so,.05,o.mon===1?0:o.mon,so,zf,cad,K); }
  if(o.ent)return; // on y entre : la salle est dans boutiques.js
  // salle : sol, parois, plafond, spots
  const D=o.prof||2.3,zb=-.30-D,hp=yb+.12,lr=o.w+.5,mu=o.mur||'#cfc5b4'; F.box(lr,.03,D+.12,0,ys-.03,zb/2-.10,o.dalle||'#a89c88',{ro:.25,k:'pierre'}).box(lr,.04,D+.1,0,hp,zb/2-.12,'#d9d3c6').box(lr,hp,.04,0,0,zb,o.fond||mu,{ro:.8}); for(const s of[-1,1])F.box(.04,hp,D,s*lr/2,0,zb/2-.14,mu,{ro:.8});
  for(const z of[-.75,-1.55])for(const s of(o.w>1.5?[-.3,.3]:[0]))I.cyl(.05,.05,.012,s*o.w,hp-.014,z,'#fff1d6',{k:13,n:12});
  const e=ETALAGES[o.g]||ETALAGES.v; grp(I,0,ys,0,0,t=>e(t,rng(o.seed),{w:o.w-.16,p:o.p?1:0,px:(o.px||0)*(a-.8),zb,zf:-.34,h:hp-ys,so,o}));
  // store de toile
  if(o.st){ const y=o.sty??(arc?yb-.02:yb-.02),p=o.stp||.75,d=.42,w=o.w+.04,c=o.st; X.add((()=>{const g=new THREE.BufferGeometry();const q=[[-w/2,y,zf+.10],[w/2,y,zf+.10],[w/2,y-d,zf+.10+p],[-w/2,y-d,zf+.10+p]];g.setAttribute('position',new THREE.Float32BufferAttribute([0,3,2,0,2,1].flatMap(i=>q[i]),3));g.computeVertexNormals();g.setAttribute('uv',new THREE.Float32BufferAttribute(new Array(12).fill(0),2));return g;})(),c,{k:'toile',ro:.9}); const nf=Math.round(w/.17); for(let i=0;i<nf;i++){const x=-w/2+(i+.5)*w/nf,l=w/nf;X.prof([[x-l/2,y-d+.01],[x+l/2,y-d+.01],[x+l/2,y-d-.10],[x+l*.25,y-d-.145],[x-l*.25,y-d-.145],[x-l/2,y-d-.10]],.006,o.stb&&i%2?o.stb:c,{z:zf+.10+p,k:'toile',ro:.9});} for(const s of[-1,1])X.tube([[s*(w/2-.02),y-.55,zf+.06],[s*(w/2-.02),y-d-.01,zf+.09+p]],.010,'#8d8c88',{me:.7,ro:.35,s:1}); if(o.stn)L(o.stn,0,y-d*.5,zf+.10+p*.5+.02,w*.8,.26,o.stc||'#2a2420',ft); } }
// grille rayonnante d'une lunette
function eventail(m,a,r,y,z,c='#15161a'){ const V={me:.5,ro:.5},n=9; for(let i=1;i<n;i++){const t=Math.PI*i/n;m.tube([[C(t)*a*.24,y+S(t)*r*.24,z],[C(t)*a,y+S(t)*r,z]],.011,c,{...V,s:1,n:5});} for(const k of[.24,.62,.985])m.tube(arcPts(a*k,r*k,14,y).map(p=>[p[0],p[1],z]),.012,c,{...V,s:22,n:5}); for(let i=0;i<n;i++){const t=Math.PI*(i+.5)/n;m.tube([[C(t-.13)*a*.95,y+S(t-.13)*r*.95,z],[C(t)*a*.72,y+S(t)*r*.72,z],[C(t+.13)*a*.95,y+S(t+.13)*r*.95,z]],.008,c,{...V,s:8,n:4});} m.box(2*a,.03,.03,0,y-.015,z,c,V); }
// lanterne d'applique
export function lanterne(m,x,y){ const N='#191a1a',V={me:.5,ro:.5}; m.tube([[x,y-.10,0],[x,y+.10,.12],[x,y+.16,.30],[x,y+.10,.36]],.014,N,{...V,s:10,n:6}).cyl(.03,.16,.10,x,y+.02,.36,N,{...V,n:6}).cyl(.095,.135,.30,x,y-.28,.36,'#ffe2ac',{k:2,n:6}).cyl(.10,.07,.03,x,y-.31,.36,N,{...V,n:6}); for(let i=0;i<6;i++){const t=i*TAU/6;m.tube([[x+S(t)*.10,y-.28,.36+C(t)*.10],[x+S(t)*.14,y+.02,.36+C(t)*.14]],.008,N,{...V,s:1,n:4});} }
// ------------------------------------------------------------------ pose d'un cote d'immeuble
const LOTS=[];
// run : {A,B,L,nx,nz,yaw,g,lay,c,H0,u} fourni par world.js ; d : releve de la travee
export function poser(W,r,d){ const {g,A,B,L,nx,nz,yaw}=r,dx=-(-nz),dz=-nx; const ux=(B[0]-A[0])/L,uz=(B[1]-A[1])/L,pt=(x,z)=>[A[0]+ux*x+nx*z,A[1]+uz*x+nz*z]; const X=new Mod(),I=new Mod(),F=new Mod(),lay=d.lay??r.lay,c=d.c?col(d.c):r.c,pc=d.pc?col(d.pc):c.map(v=>v*.93);
  const T=d.s.map((q,i)=>{ const o={f:d.f||'a',w:d.w||2.3,sp:d.sp??3.55,g:'v',...d.o,...q}; o.ri=q.ri??(o.f==='a'?(d.ri??o.w/2):.02); o.seed=Math.abs(d.b)%9973+i*37+(d.e||0); const p=pt(o.c,.5);o.y0=W.height(p[0],p[1]);return o; });
  // mur perce
  const arcs=T.filter(o=>o.t!=='f').map(o=>({s0:o.c-o.w/2,s1:o.c+o.w/2,spring:o.sp,rise:o.ri})).sort((a,b)=>a.s0-b.s0); const M=()=>g.mat(lay,c,{ground:lay,band:-9,top:r.H0+.001});
  M();g.archWall(A,B,-.3,r.H0,arcs,.30);
  // soubassement entre les ouvertures
  let s=0;for(const q of[...arcs,{s0:L,s1:L}]){ const w=q.s0-s; if(w>.12&&d.soc!==0){ const p=pt((s+q.s0)/2,.035);g.mat(LAY.ashlar,pc);g.box(p[0],-.05,p[1],w,.60,.07,yaw); } s=q.s1; }
  // claveaux et archivoltes, pieces de pierre en legere saillie
  for(const o of T){ if(o.t==='f')continue; const a=o.w/2,vo=o.vo??d.vo??'e'; if(vo&&o.f==='a'){ const n=vo==='e'?13:19; for(let i=0;i<n;i++){ const t0=Math.PI*i/n+.006,t1=Math.PI*(i+1)/n-.006,clef=i===n>>1,e=vo==='e'?(clef?.66:i%2?.56:.44):.20,f=clef&&vo==='e'?.085:.035+(vo==='r'?.02:0),P=(t,k,z)=>{const q=pt(o.c+C(t)*(a+k),z);return [q[0],o.sp+S(t)*(o.ri+k),q[1]];}; g.mat(vo==='r'?LAY.marble:LAY.ashlar,pc.map(v=>v*(.93+.13*((i*7%5)/4)))); const F=[P(t0,0,f),P(t0,e,f),P(t1,e,f),P(t1,0,f)],R=[P(t0,0,0),P(t0,e,0),P(t1,e,0),P(t1,0,0)]; g.poly(F,[nx,0,nz]); for(let k=0;k<4;k++){const j=(k+1)%4;g.poly([F[k],F[j],R[j],R[k]],null);} } }
      if(vo==='r')for(const sg of[-1,1]){ const p=pt(o.c+sg*(a+.10),.03);g.mat(LAY.marble,pc);g.box(p[0],-.05,p[1],.20,o.sp+.05,.06,yaw); const q=pt(o.c+sg*(a+.10),.05);g.box(q[0],o.sp-.12,q[1],.27,.14,.10,yaw); } }
  // contenu
  for(const o of T)grp(X,o.c,o.y0,0,0,x=>grp(I,o.c,o.y0,0,0,i=>grp(F,o.c,o.y0,0,0,f=>travee(x,i,o,(t,x_,y,z,l,h,c_,ft)=>LET.poser(pt,t,o.c+x_,o.y0+y,z,l,h,c_,ft),f))));
  for(const e of d.x||[])e({X,I,g,pt,L,yaw,LET,lay,c,pc,W,lanterne,lunette,eventail});
  for(const l of d.la||[])lanterne(X,l[0],l[1]);
  // mise au monde
  const mo=q=>{ q.rotateY(yaw);q.translate(A[0],0,A[1]);return q; }; LOTS.push({X:X.g.length?mo(X.geo()):null,I:I.g.length?mo(I.geo()):null,F:F.g.length?mo(F.geo()):null,x:(A[0]+B[0])/2,z:(A[1]+B[1])/2,L}); const out=[]; for(const o of T)if(!o.t&&o.n!==undefined||o.n){ const p=pt(o.c,0);out.push({x:p[0],z:p[1],nx,nz,k:o.k||'v',n:o.nom||o.n||''}); } return out; }
// ------------------------------------------------------------------ mise en scene
const V=[];
export function buildDevantures(sc){ for(const l of LOTS){ if(l.X){ const m=M_(sc,l.X);m.layers.enable(1);m.matrixAutoUpdate=false; l.mx=m; } if(l.I){ const m=new THREE.Mesh(l.I,matiere(DEDANS));m.receiveShadow=true;m.matrixAutoUpdate=false;sc.add(m);l.mi=m; } if(l.F){ const m=new THREE.Mesh(l.F,matiere(DEDANS));m.receiveShadow=true;m.matrixAutoUpdate=false;m.layers.enable(1);sc.add(m); } l.X=l.I=l.F=null;V.push(l); } LOTS.length=0; if(LET.Q.length)sc.add(LET.mesh()); }
// les etalages ne se dessinent que de pres ; la boite et l'enseigne se voient de loin
let T0=0;export function devantures(x,z,t){ if(t-T0<.3&&t>T0)return;T0=t; for(const l of V)if(l.mi){ const d=Math.hypot(l.x-x,l.z-z)-l.L/2; l.mi.visible=d<(PETIT?45:80); } }
