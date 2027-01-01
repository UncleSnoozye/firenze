// Les orfevres du Ponte Vecchio, boutique par boutique (noms et ordre : OpenStreetMap ; formes et couleurs : vues de rue).
// Deux familles : la « madiella », coffre de bois en saillie dont l'abattant se releve le jour, et la vitrine encadree de pietra serena.
// Repere d'une travee : x a droite quand on regarde la boutique, y depuis le trottoir, z vers la rue (0 : nu du mur). Lettres ordinaires, aucun logo.
import * as THREE from 'three';
import { W } from './world.js';
import { lit, rng, libereTex } from './materials.js';
import { M_, Mod, GENRE } from './modeles.js';
import { det, assemble, OR } from './details.js';
import { PETIT } from './appareil.js';
const PI=Math.PI,S=Math.sin,C=Math.cos;
const PS='#867d6c',PSC='#9a917f',FER=['#1d1b18',{ro:.55,me:.45}],F_={ro:.55,me:.45},LU={k:13},BO={k:'bois',ro:.55},PI_={k:'pierre',ro:.85},VE={k:'verre',ro:.05};
const brun=h=>{const c=new THREE.Color(h),g=c.r*.35+c.g*.5+c.b*.15;return '#'+c.lerp(new THREE.Color(g*1.18,g*1.0,g*.80),.50).getHexString();};
const TOILE='#e4d8ba';
// nom, type (M madiella, P pilastres, L planches), largeur, options : b bois, v plan (V vitrine, P porte), s enseigne [fond, encre, police], t store [texte, encre, police], l lunette (v verre, e enseigne, m enduit), f bois de la base, a abattant
const OUEST_N=[
  ['J. VAGGI','M',5.2,{v:'VPVV',b:'#6d3f22',f:1,t:['','#333',0],l:'m',a:'#5a3420',pl:1}],
  ['GGOLD','M',2.9,{v:'PV',b:'#8a4f2c',s:['#8a4f2c','#e9cf8d',1]}],
  ['R. FALLACI','P',3.0,{s:['#6e1a1c','#f0e2bf',2],r:'#7a3a22',po:'g',t:['','#444',0]}],
  ['THE GOLDEN RIVER','P',2.9,{s:['#234a78','#f0cf74',3,'#e0b94e'],r:'#6e2c1c',po:'d'}],
  ['PONTE VECCHIO','P',2.9,{s:['#5f3a24','#e7c983',1],r:'#6b2f1d',po:'d',t:['PONTE VECCHIO  14','#4d443a',1]}],
  ['UGO PICCINI','P',3.2,{s:['#b5a888','#8a6420',3],r:'#b8742e',po:'d',cl:1,l:'v'}],
  ['COI','M',3.9,{v:'VPV',b:'#8a4427',t:['C O I','#2f2b26',1],l:'m',g:4}],
  ['F. VAGGI','P',3.0,{s:['#14161a','#dcb668',3],r:'#3a3632',po:'d',t:['F. Vaggi','#6b2f33',3],l:'v'}],
  ['ELISABETTA FALLACI','M',3.7,{v:'VPV',b:'#5b2b20',t:['ELISABETTA FALLACI','#5c4a34',0],l:'m'}],
  ['THE GOLDSMITH','L',3.2,{b:'#a2603a',a:'#7c2220',t:['THE GOLDSMITH','#4a4238',1],l:'m',po:'g'}],
  ['OLD BRIDGE GALLERY','M',4.1,{v:'VPV',b:'#7d4a2c',l:'e',s:['#26302c','#e3c680',1],g:2}]];
const OUEST_S=[
  ['E. FANTONI','M',4.0,{v:'VPV',b:'#6f4026',t:['E. FANTONI','#8a4a32',1],l:'m',pl:1}],
  ['DANTE CARDINI','M',3.0,{v:'VPV',b:'#1d2622',f:1,a:'#1f3a30',t:['DANTE CARDINI','#24517a',1],lu:1}],
  ['U. GHERARDI','M',3.2,{v:'VP',b:'#5c3021',t:['U. GHERARDI','#2f8a57',2],l:'m'}],
  ['G. BISCIONI','M',3.2,{v:'VPV',b:'#6b3422',t:['G. BISCIONI','#3c4a6a',1],l:'m',g:4}],
  ['GOLD & SILVER','M',3.3,{v:'VP',b:'#a65e34',t:['GOLD & SILVER','#54483a',0],l:'m',g:4}],
  ['SOLID GOLD 18 KT','L',2.9,{b:'#6a2a1d',a:'#7f2a22',l:'e',s:['#4a1518','#d9c08e',1],po:'d'}],
  ['BERNARDO','P',2.7,{l:'e',s:['#15161a','#ded6c2',3],r:'#8a4f2c',po:'d'}],
  ['TAG HEUER','P',2.6,{l:'v',s:['#17181b','#e8e6e0',2],r:'#8b4f2f',po:'d'}],
  ['TOMMASINI','P',2.9,{s:['#1b1a16','#d7b45c',3,'#a78a46'],r:'#a0602f',po:'g',t:['Tommasini','#8a6a2c',3]}],
  ['SOLDI','M',3.2,{v:'VPV',b:'#a5673a',l:'m',t:['SOLDI','#4b4335',1]}],
  ['VACHERON CONSTANTIN','P',2.7,{s:['#17150f','#dcc68c',1],r:'#221d17',po:'c',mo:1}],
  ['CASSETTI','M',4.0,{v:'VPVV',b:'#43241a',f:1,t:['CASSETTI','#3b342c',3],l:'m'}]];
const EST_N=[
  ['T. RISTORI','M',6.0,{v:'VPVVPV',b:'#5d4a44',t:['T. RISTORI','#6a5146',0],l:'m',a:'#665650'}],
  ['DAL PONTE & CO.','P',2.8,{s:['#b9cbb0','#4d5c48',3],r:'#7c7a78',po:'g'}],
  ['FINE JEWELLERY','P',2.8,{s:['#b9cbb0','#4d5c48',3],r:'#7c7a78',po:'d'}],
  ['DAMIANO PARATI','P',2.9,{s:['#b9cbb0','#3f5142',1],r:'#3a3733',po:'g',t:['DAMIANO PARATI','#5f5648',1]}],
  ['GOLDEN DREAMS','M',4.0,{v:'VPV',b:'#9b5a36',t:['GOLDEN DREAMS','#6b5a3a',0]}],
  ['DIAMANTE','M',3.6,{v:'VPV',b:'#7c4a2b',t:['DIAMANTE','#5c5140',0],g:4,l:'m'}],
  ['OREFICERIA DEL PONTE VECCHIO','L',3.0,{b:'#6d3b23',t:['OREFICERIA DEL PONTE VECCHIO','#5a4a36',1],l:'v',po:'d'}],
  ['FIRENZE FOREVER','M',3.8,{v:'VPV',b:'#4b291c',a:'#23242a',l:'m',t:['FIRENZE FOREVER','#4a463e',0]}],
  ['CALLAI','M',3.6,{v:'VPV',b:'#8a5230',f:1,t:['CALLAI  19','#77706a',1],l:'m'}],
  ['F.LLI PICCINI','M',6.0,{v:'VPVVPV',b:'#a04e30',t:['F.LLI PICCINI','#55595e',1],l:'m',pl:1}]];
const EST_S=[
  ['ROLEX','P',3.0,{l:'e',s:['#12161a','#d8b964',1],r:'#7a4526',po:'g',mo:1}],
  ['CARLO PICCINI','M',3.2,{v:'VPV',b:'#47291d',t:['CARLO PICCINI','#2b3e63',1]}],
  ['BRACCIALINI','M',3.0,{v:'VPV',b:'#5a351f',f:1,l:'m',t:['BRACCIALINI','#4a3b30',0]}],
  ['PONTE VECCHIO DIAMONDS','M',3.0,{v:'PV',b:'#7a3824',t:['PONTE VECCHIO DIAMONDS','#5c4c38',1]}],
  ['L. VETTORI','M',2.9,{v:'VPV',b:'#8f5028',t:['L. VETTORI','#57534a',1],l:'v',g:4}],
  ['L. VETTORI ','M',2.9,{v:'VPV',b:'#8f5028',t:['L. VETTORI','#57534a',1],l:'v',g:4}],
  ['FRILLI','M',3.3,{v:'VPV',b:'#5b3020',t:['FRILLI','#6a5b44',1],l:'v',g:4}],
  ['P. FALLACI','L',2.8,{b:'#9a6136',t:['P. FALLACI','#6e3a30',1],po:'d',fe:1}],
  ['TOMASINI FRANCIA','M',2.9,{v:'VPV',b:'#4a2219',t:['45  TOMASINI FRANCIA  45','#3b5a8e',1],l:'v'}],
  ['THE GOLDEN BRIDGE','L',2.6,{b:'#b07a45',s:['#a06a3a','#4c2e18',1],l:'v',po:'g',fe:1}],
  ['U-BOAT','M',3.0,{v:'VPV',b:'#1e1a17',f:1,l:'v',mo:1,t:['U-BOAT','#2f2d2a',2]}],
  ['F.LLI CALLAI','P',2.7,{s:['#3a2416','#e3c680',1],r:'#3a2a20',po:'d'}],
  ['HUMILS','M',2.6,{v:'VPV',b:'#5f3823',t:['HUMILS','#4f4a44',1]}]];
// ---------------------------------------------------------------- lettres : une seule image pour tout le pont
const NC=4,BJ=[]; let CEL=[],OUV=null;
const FNT=[s=>`500 ${s}px "Segoe UI",Arial,sans-serif`,s=>`600 ${s}px "Palatino Linotype",Georgia,serif`,s=>`800 ${s}px Georgia,"Times New Roman",serif`,s=>`italic 600 ${s}px "Palatino Linotype",Georgia,serif`];
const cellule=(t,bg,fg,ft,cad)=>{CEL.push([t,bg,fg,ft,cad]);return CEL.length-1;};
function atlasLettres(){ const e=PETIT?.5:1,w=512*e,h=64*e,nl=Math.ceil(CEL.length/NC),c=document.createElement('canvas');c.width=NC*w;c.height=nl*h;const g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle';
  CEL.forEach(([t,bg,fg,ft,cad],i)=>{ const x=(i%NC)*w,y=((i/NC)|0)*h;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.fillStyle=bg;g.fillRect(x,y,w,h); if(cad){g.strokeStyle=cad;g.lineWidth=2.5*e;g.strokeRect(x+6*e,y+6*e,w-12*e,h-12*e);} let s=(ft===3?42:37)*e;if('letterSpacing' in g)g.letterSpacing=(ft===1?4:ft===0?5:1)*e+'px';g.font=FNT[ft](s);const q=g.measureText(t).width;if(q>w-44*e)g.font=FNT[ft](s*(w-44*e)/q);g.fillStyle=fg;g.fillText(t,x+w/2,y+h/2+2*e);g.restore(); });
  const T=new THREE.CanvasTexture(c);T.colorSpace=THREE.SRGBColorSpace;T.anisotropy=8;T.generateMipmaps=true;libereTex?.(T);T.userData={nl};return T; }
// ---------------------------------------------------------------- pieces communes
const planches=(m,w,h,x,y,z,c,r,{n=Math.max(2,Math.round(w/.13)),ep=.03,rx=0,pas=.004}={})=>{ for(let i=0;i<n;i++){const k=.88+.24*r(),q=new THREE.Color(c).multiplyScalar(k);m.box(w/n-pas,h,ep,x-w/2+w/n*(i+.5),y,z,[q.r,q.g,q.b],{...BO,rx});} };
const giglio=(m,x,y,z,s=1,rz=0,rx=0)=>det(m,'giglio',x,y,z,s,0,{f:FER},rx,rz);
function pilastre(m,x){ m.box(.30,3.06,.48,x,-.02,-.10,PS,PI_).box(.38,.34,.56,x,-.02,-.09,PS,PI_).box(.35,.07,.54,x,.32,-.09,PSC,PI_).box(.20,2.1,.02,x,.55,.145,PSC,PI_).box(.36,.06,.54,x,2.80,-.09,PSC,PI_).box(.42,.10,.60,x,2.95,-.08,PSC,PI_).box(.38,.06,.56,x,2.89,-.09,PS,PI_); }
function lunette(m,lt,hw,l,encre){ const r=Math.min(.98,hw-.12),y0=2.98,N=14; if(!l)return; // arc de pierre et remplissage
  const P_=(a,k)=>[C(a)*k,S(a)*k]; for(let i=0;i<N;i++){ const a=PI*i/N,b=PI*(i+1)/N,g=.92+.14*((i*7)%5)/5,q=new THREE.Color(PS).multiplyScalar(g); m.prof([P_(a+.012,r),P_(b-.012,r),P_(b-.012,r+.17),P_(a+.012,r+.17)],.12,[q.r,q.g,q.b],{...PI_,y:y0,z:.02}); }
  const d=[];for(let i=0;i<=N;i++)d.push(P_(PI*i/N,r)); if(l==='m'){ m.prof(d,.05,'#c9ae78',{k:'enduit',ro:.9,y:y0,z:-.005}); m.box(.62,.40,.05,0,y0+.16,.0,'#14130f',{ro:.5}); for(let i=0;i<5;i++)m.cyl(.007,.007,.42,-.24+i*.12,y0+.15,.035,FER[0],{...F_,n:5});for(const y of[.24,.38,.52])m.box(.64,.012,.012,0,y0+y,.036,...FER); return; }
  if(l==='e'){ m.prof(d,.05,lt.fond,{ro:.25,y:y0,z:0}); lt.pose(lt.i,0,y0+r*.36,.032,r*1.62,r*1.62/7.4); m.tor(r-.02,.018,0,y0,.03,'#b28b45',{me:.7,ro:.35,arc:PI,n:22,m:5}); return; }
  m.prof(d,.05,'#1b2220',{ro:.08,me:.3,y:y0,z:-.01}); for(let i=1;i<6;i++){const a=PI*i/6;m.tube([[C(a)*r*.30,y0+S(a)*r*.30,.022],[C(a)*r,y0+S(a)*r,.022]],.008,FER[0],{...F_,s:1});} m.tor(r*.30,.009,0,y0,.022,FER[0],{...F_,arc:PI,n:14,m:4}).tor(r*.66,.007,0,y0,.022,FER[0],{...F_,arc:PI,n:18,m:4}).box(r*2,.03,.03,0,y0-.01,.02,...FER); }
function store(m,lt,w,i,r,uni){ // toile tendue sous la gouttiere, lambrequin a festons
  const y0=3.66,z0=1.14,y1=3.24+r()*.07,z1=1.60,l=Math.hypot(y1-y0,z1-z0),a=Math.atan2(z1-z0,y0-y1),f=new THREE.Color(TOILE).multiplyScalar(.9+.12*r()),c=[f.r,f.g,f.b]; m.box(w,l,.012,0,-l/2,0,c,{k:'tissu',ro:.9}); { const g=m.g[m.g.length-1];g.rotateX(-a);g.translate(0,(y0+y1)/2,(z0+z1)/2); } m.cyl(.045,.045,w,0,-w/2,0,'#c9c6bd',{ro:.5,me:.3,n:10});{const g=m.g[m.g.length-1];g.rotateZ(PI/2);g.translate(0,y0+.01,z0-.02);} m.box(w,.02,.03,0,y1-.015,z1,'#cfcabd',{ro:.5});
  const n=Math.round(w/.15),p=[[w/2,0],[-w/2,0]];for(let k=0;k<n;k++)for(let j=0;j<4;j++){const t=(k+(j+.5)/4)/n;p.push([-w/2+w*t,-.10-.045*S(PI*((j+.5)/4))]);} m.prof(p,.008,c,{k:'tissu',ro:.9,y:y1-.01,z:z1+.012}); for(const s of[-1,1])m.tube([[s*(w/2-.03),y1,z1],[s*(w/2-.03),3.30,.05]],.011,'#3a3833',{ro:.5,me:.5,s:1}); if(i!==null&&i!==undefined)lt.pose(i,0,(y0+y1)/2+.008,(z0+z1)/2+.008,w*.94,w*.94/7.6,-a); }
// etageres garnies : bijoux detailles de pres (instances), semis d'eclats d'or de loin
const GAMME=['ora0','ora1','ora2','ora3']; const MONTRE='ora4';
function etagere(o,J,x,y,z,w,g,r,nue){ o.box(w,.012,.20,x,y,z,'#8c7d5c',LU); if(nue)return; const n=Math.max(1,Math.round(w/.86)),l=w/n; for(let i=0;i<n;i++)J.push([g,x-w/2+l*(i+.5),y+.013,z,l/.90]); for(let i=0;i<Math.round(w/.07);i++)o.box(.02+.02*r(),.02+.05*r(),.012,x-w/2+.04+i*.07,y+.012,z-.03,r()<.8?'#dda534':'#dcd9d2',{me:.4,ro:.3}); }
function dedans(o,J,x,w,y0,y1,z0,z1,r,mo,nb=4){ // fond creme, reglette lumineuse, tablettes
  const zc=(z0+z1)/2; o.box(w,y1-y0,.03,x,y0,z0,'#7d6a45',LU); o.box(w-.06,.018,.03,x,y1-.05,z1-.06,'#fff1cf',LU); for(let i=0;i<nb;i++){ const y=y0+.02+(y1-y0-.10)*i/nb,zz=z0+.14+(nb-1-i)*(z1-z0-.30)/Math.max(1,nb-1)*.75; etagere(o,J,x,y,Math.min(zz,z1-.13),w-.05,mo?MONTRE:i===nb-1&&(y1-y0)/nb>.27?GAMME[3]:GAMME[(i+(r()*3|0))%3],r); } }
// ---------------------------------------------------------------- la madiella
function madiella(m,o,f,J,lt,hw,c,r){ const PR=.56,H0=.80,H1=2.02,H2=2.62,iw=2*hw,b=brun(c.b),ab=brun(c.a||c.b),nP=[...c.v].filter(q=>q==='P').length,nV=c.v.length-nP,pw=.70,vw=(iw-nP*pw)/nV; let x=-hw; const Z=PR-.02;
  m.box(iw,2.64,.05,0,0,-.335,'#4a3826',{ro:.8}).box(iw,.05,.42,0,2.60,-.13,'#3a2718',BO).box(iw,.05,.40,0,-.03,-.13,'#6f675a',PI_);
  m.box(iw,.07,.07,0,H1-.02,PR-.035,b,BO); m.box(iw,.06,.05,0,H2,.03,b,BO);
  for(const q of c.v){ const w=q==='P'?pw:vw,cx=x+w/2; if(q==='V'){
      if(c.f){ planches(m,w-.02,H0-.10,cx,.06,Z-.02,b,r,{n:Math.max(3,Math.round(w/.2)),ep:.04}); m.box(w,.07,PR+.30,cx,-.01,PR/2-.15,PS,PI_); for(const s of[-1,1]){m.box(.03,H0-.1,PR+.28,cx+s*(w/2-.02),.06,PR/2-.16,b,BO);giglio(m,cx+s*(w/2-.10),.42,Z+.004,.72,s*PI/2);} m.box(.30,.035,.012,cx,.12,Z+.006,...FER).box(.30,.035,.012,cx,.66,Z+.006,...FER); }
      else { m.box(w-.01,H0-.04,PR+.28,cx,-.02,PR/2-.16,'#a39c8b',{k:'enduit',ro:.85}).box(w+.02,.05,PR+.32,cx,H0-.06,PR/2-.15,PSC,PI_).box(w+.01,.10,PR+.30,cx,-.02,PR/2-.15,PS,PI_); }
      m.box(w,.03,PR+.28,cx,H0-.01,PR/2-.16,b,BO); for(const s of[-1,1])m.box(.045,H1-H0,.045,cx+s*(w/2-.022),H0,PR-.03,b,BO);
      // ouvert : vitrage, reglette, tablettes
      dedans(o,J,cx,w-.06,H0+.02,H1+.10,-.10,PR-.04,r,c.mo); o.box(w-.08,H1-H0-.03,.008,cx,H0+.02,PR-.015,'#dfe8e6',VE); for(const s of[-1,1])o.box(.008,H1-H0-.03,PR,cx+s*(w/2-.03),H0+.02,PR/2-.05,'#dfe8e6',VE); { o.box(w-.08,Math.hypot(H2-H1,PR),.008,0,0,0,'#cfd9d2',VE);const g=o.g[o.g.length-1],l=Math.hypot(H2-H1,PR),a=Math.atan2(PR,H2-H1);g.translate(0,-l/2,0);g.rotateX(-a);g.translate(cx,(H1+H2)/2+.03,PR/2); }
      if(c.pl)for(let i=0;i<5;i++)o.box(.012,.26,.01,cx-w/2+w*(i+.5)/5,H1-.27,PR-.012,...FER);
      // ferme : panneaux bardes de fer
      planches(f,w-.01,H1-H0-.02,cx,H0+.02,PR,b,r,{ep:.035,n:Math.max(3,Math.round(w/(c.pl?.10:.28)))}); for(const y of[H0+.05,H0+.52,H1-.06])f.box(w-.02,.032,.012,cx,y,PR+.022,...FER); const ng=c.g?Math.max(2,Math.round(w/.42)):2; if(!c.pl)for(let i=0;i<ng;i++)giglio(f,cx-w/2+w*(i+.5)/ng,H0+.27,PR+.022,.92);
    } else { m.box(w,.06,PR+.10,cx,-.02,PR/2-.05,PS,PI_);
      o.box(w-.06,2.2,.02,cx,.02,-.30,'#5e4b2c',LU).box(w-.20,.02,.03,cx,1.97,-.24,'#ffeec8',LU).box(w-.16,.86,.18,cx,.03,-.20,'#5a3a24',BO); etagere(o,J,cx,.92,-.19,w-.18,GAMME[1],r); etagere(o,J,cx,1.34,-.19,w-.18,GAMME[0],r); etagere(o,J,cx,1.72,-.19,w-.18,GAMME[3],r,w<.6);
      f.box(w-.01,2.0,.045,cx,.03,PR-.01,b,BO); planches(f,w-.06,1.16,cx,H0+.02,PR+.018,b,r,{ep:.012}); for(const y of[.30,.98,1.62])f.box(w-.04,.034,.014,cx,y,PR+.024,...FER); f.box(.10,.14,.02,cx+w*.28,1.06,PR+.03,...FER).tor(.032,.007,cx+w*.28,1.05,PR+.05,FER[0],{...F_,n:12,m:5}); f.box(.09,.10,.012,cx,1.72,PR+.028,'#0c0b0a'); }
    x+=w; }
  // abattant : incline quand c'est ferme, releve et tenu par des tiges quand c'est ouvert
  for(const s of[-1,1])f.prof([[0,0],[PR+.28,0],[PR+.28,H1-H0],[.28,H2-H0],[0,H2-H0]].map(([z,y])=>[-z,y]),.03,b,{...BO}),f.g[f.g.length-1].rotateY(PI/2),f.g[f.g.length-1].translate(s*(hw-.02),H0,-.30);
  const l=Math.hypot(H2-H1,PR)+.10,volet=(M,a,y,z,lg,inv)=>{ const q=new Mod(),n2=Math.max(2,Math.round(iw/1.5)); for(let i=0;i<n2;i++){const w=iw/n2-.012,xx=-hw+iw/n2*(i+.5);planches(q,w,lg,xx,0,0,ab,r,{n:Math.max(3,Math.round(w/.22)),ep:.028});q.box(w,.045,.045,xx,.0,0,ab,BO).box(w,.045,.045,xx,lg-.045,0,ab,BO);for(const s of[-1,1]){q.box(.035,lg-.08,.010,xx+s*w*.36,.04,.020,...FER);giglio(q,xx+s*w*.36,lg*.36,.021,.8);}} for(const g of q.g){if(inv)g.rotateY(PI);g.rotateX(a);g.translate(0,y,z);M.g.push(g);} };
  volet(f,-Math.atan2(PR,H2-H1),H1+.01,PR+.05,l-.06); volet(o,PI/2-.26,H2+.045,.06,l,1); for(let i=0;i<Math.max(2,Math.round(iw/1.4));i++){ const n=Math.max(2,Math.round(iw/1.4)),xx=-hw+iw*(i+.5)/n; det(o,'anellone',xx,H2+.26,l*.93,[1,.92,1],0,{f:FER},-.99); } }
// ---------------------------------------------------------------- vitrine entre pilastres, ou devanture de planches
function vetrina(m,o,f,J,lt,hw,c,r,pl){ const iw=2*hw,H=2.34,bo=brun(c.r||c.b),enc=c.cl?'#b8aa88':PS; m.box(iw,2.64,.05,0,0,-.335,'#4a3826',{ro:.8}).box(iw,.05,.44,0,-.03,-.12,'#6f675a',PI_);
  m.box(iw,.10,.30,0,H,-.02,enc,PI_); if(c.s&&c.l!=='e'){ m.box(iw-.02,.34,.10,0,H+.10,.04,c.s[0],{ro:.35}); lt.pose(lt.i,0,H+.27,.095,iw-.10,Math.min(.30,(iw-.10)/7.4)); } else m.box(iw-.02,.34,.10,0,H+.10,.02,enc,PI_); m.box(iw+.04,.07,.26,0,H+.44,.02,PSC,PI_).box(iw,.16,.20,0,H+.50,-.03,enc,PI_);
  for(const s of[-1,1])m.box(.07,H,.10,s*(hw-.035),0,-.02,bo,BO); m.box(iw,.08,.10,0,H-.08,-.02,bo,BO);
  const pw=.74,P_=c.po==='c'?[[-hw+.07,(iw-.14-pw)/2],[pw/2,(iw-.14-pw)/2]]:c.po==='g'?[[-hw+.07+pw,iw-.14-pw]]:[[-hw+.07,iw-.14-pw]],px=c.po==='c'?0:c.po==='g'?-hw+.07+pw/2:hw-.07-pw/2;
  for(const [x0,w] of P_){ const cx=x0+w/2; m.box(w,.46,.30,cx,0,-.16,c.cl?'#cbbf9f':bo,c.cl?PI_:BO).box(w+.02,.035,.33,cx,.46,-.15,PSC,PI_); if(!c.cl)m.box(w-.16,.28,.02,cx,.09,.0,bo,BO); dedans(o,J,cx,w-.04,.50,H-.10,-.30,-.02,r,c.mo,5); o.box(w-.02,H-.60,.008,cx,.50,.005,'#dfe8e6',VE); m.box(.045,H-.1,.07,cx<px?x0+w-.02:x0+.02,0,.0,bo,BO); }
  // porte : vitree et entrouverte sur un interieur eclaire
  o.box(pw-.02,H-.1,.02,px,.02,-.30,'#5e4b2c',LU).box(pw-.16,.02,.03,px,H-.16,-.25,'#ffeec8',LU).box(pw-.14,.9,.14,px,.02,-.22,'#5a3a24',BO); etagere(o,J,px,.95,-.20,pw-.16,GAMME[0],r);etagere(o,J,px,1.36,-.20,pw-.16,GAMME[2],r); o.box(pw-.06,H-.16,.010,px,.04,.0,'#dfe8e6',VE); for(const s of[-1,1])o.box(.05,H-.12,.04,px+s*(pw/2-.045),.02,.0,bo,BO); o.box(pw-.04,.14,.04,px,.02,.0,bo,BO).box(.02,.34,.035,px+pw*.34,.92,.035,'#c9a24a',{me:.8,ro:.25});
  // ferme : rideau de tole ou panneaux de bois
  if(pl||BOISP.test(c.r)){ const n=pl?Math.round(iw/.15):4; planches(f,iw-.14,H-.10,0,.02,.045,bo,r,{n,ep:.04}); if(c.fe)for(let i=0;i<5;i++)f.box(.07,.42,.02,-hw+iw*(i+.7)/5.6,1.10,.07,'#14110e',{ro:.3}); for(const y of[.18,1.02,1.92])f.box(iw-.16,pl?.03:.07,.02,0,y,.072,...(pl?FER:[bo,BO])); f.box(.07,.16,.025,px-pw*.3,1.05,.078,...FER); }
  else { const n=30; f.box(iw-.14,H-.10,.02,0,.02,.03,'#8b8d8f',{me:.6,ro:.5}); for(let i=0;i<n;i++)f.cyl(.018,.018,iw-.15,0,-(iw-.15)/2,0,i%2?'#9a9c9e':'#8a8c8e',{n:6,me:.6,ro:.45}); for(let i=0;i<n;i++){const g=f.g[f.g.length-n+i];g.rotateZ(PI/2);g.translate(0,.06+(H-.16)*i/n,.045);} f.box(iw-.14,.07,.05,0,.01,.045,'#77797b',{me:.6,ro:.45}); } }
const BOISP=/#(8a4f2c|8b4f2f|a0602f|b8742e|7a3a22|6e2c1c|6b2f1d|7a4526)/;
// ---------------------------------------------------------------- montage
export function buildOrafi(sc){ const Q=W.orafi; if(!Q)return; const {P,D,u,n,m1,m2,L}=Q,nord=[1,m1],sud=[m2,L-1],SEG=[]; CEL=[];
  // etageres de bijoux : cinq compositions d'un module de .90 m
  { const V=['#efe6d2',{ro:.95}],N=['#1c1a1e',{ro:.95}],R_=['#7a1f2a',{ro:.95}],G_=['#f0b53c',{me:.55,ro:.22}],AR=['#e6e8ea',{me:.6,ro:.18}],pi=h=>[h,{ro:.05,me:.1}]; const A=(L_)=>{ const m=new Mod(); for(const [k,x,z,s,ry,c] of L_)det(m,k,x,0,z,s,ry,c); return m.geo(); };
    const B=(x,c,o,p)=>['bijbuste',x,-.01,.98,(x*.35),{v:c,o,p:pi(p)}]; const T={ ora0:A([B(-.36,V,G_,'#c8202c'),B(-.18,V,G_,'#1f5fa8'),B(0,N,AR,'#e9f2f6'),B(.18,V,G_,'#1c8a5a'),B(.36,V,G_,'#e0b04a')]),
      ora1:A([-.335,-.112,.112,.335].map((x,i)=>['bijbagues',x,0,1.05,0,{v:i===2?N:V,o:i%2?AR:G_,p:pi(['#e9f2f6','#1f5fa8','#c8202c','#1c8a5a'][i])}])),
      ora2:A([['bijbracelets',-.31,0,1,0,{v:V,o:G_}],['bijbracelets',-.03,0,1,0,{v:R_,o:AR}],['bijbracelets',.25,0,1,0,{v:V,o:G_}],['bijecrin',.41,.02,1,-.2,{c:R_,v:V,o:G_,p:pi('#e9f2f6')}]]),
      ora3:A([-.30,0,.30].map((x,i)=>['bijchaines',x,-.03,.95,0,{v:i===1?N:V,o:i===1?AR:G_}])),
      ora4:A([-.38,-.26,-.14,-.02,.10,.22,.34].map((x,i)=>['bijmontre',x,0,1.05,(i-3)*.06,{v:V,c:[['#2a1a12','#15161a','#5a3a22'][i%3],{ro:.6}],o:i%2?AR:G_,f:i%3?['#f4f2ea',{ro:.1}]:['#14233a',{ro:.1}]}]).concat([['bijecrin',.43,0,.9,-.3,{c:['#123a2a',{ro:.5}],v:V,o:G_,p:pi('#e9f2f6')}]])) };
    for(const k in T){W.parc.type(k,T[k],k==='ora4'?50:120,PETIT?10:17);W.parc.T[k].lot.m.castShadow=false;} }
  const M4=new THREE.Matrix4(),O=new THREE.Object3D(),QT=[]; let sg=0;
  for(const [liste,k,[t0,t1]] of[[OUEST_N,1,nord],[OUEST_S,1,sud],[EST_N,-1,nord],[EST_S,-1,sud]]){ const R=rng(401+sg*17),som=liste.reduce((a,q)=>a+q[2],0),e=(t1-t0)/som,F=new Mod(),OU=new Mod(),FE=new Mod(),yaw=Math.atan2(-n[0]*k,-n[1]*k); let t=t0; const porte=(mod,M)=>{for(const g of mod.g){g.applyMatrix4(M);} };
    liste.forEach(([nom,ty,l,c],i)=>{ const w=l*e,tm=t+w/2,p=P(tm,4.42*k),y=D(tm)+.14,hw=w/2-.16,m=new Mod(),o=new Mod(),f=new Mod(),J=[]; O.position.set(p[0],y,p[1]);O.rotation.set(0,yaw,0);O.scale.setScalar(1);O.updateMatrix();M4.copy(O.matrix);
      const lt={i:c.s?cellule(nom.trim(),c.s[0],c.s[1],c.s[2],c.s[3]):null,fond:c.s?.[0],pose:(id,x,yy,z,ww,hh,pen=0)=>{ if(id==null)return;const g=new THREE.PlaneGeometry(ww,hh);if(pen)g.rotateX(pen);g.translate(x,yy,z);g.applyMatrix4(M4);QT.push([id,g]); }};
      // mur au-dessus, lunette, pilastre de gauche
      const mu=new THREE.Color(['#c2a671','#b79a66','#a98f62','#c9b184','#bd9a5c'][(R()*5)|0]).multiplyScalar(.85+.2*R()); m.box(w,1.5,.10,0,2.62,-.05,[mu.r,mu.g,mu.b],{k:'enduit',ro:.95}); pilastre(m,-w/2);if(i===liste.length-1)pilastre(m,w/2); lunette(m,lt,hw,c.l==='e'?'e':c.l,0);
      if(ty==='M')madiella(m,o,f,J,lt,hw,c,R);else vetrina(m,o,f,J,lt,hw,c,R,ty==='L'); if(ty!=='P'&&c.s&&c.l!=='e'&&ty==='M')lt.pose(lt.i,0,2.80,.02,Math.min(2.0,2*hw-.3),.26);
      if(c.t||R()<.5){ const id=c.t?.[0]?cellule(c.t[0],TOILE,c.t[1],c.t[2]):null; store(m,lt,w-.22,id,R); }
      for(const [g,x,yy,z,sx] of J){ const v=new THREE.Vector3(x,yy,z).applyMatrix4(M4); BJ.push(W.parc.poser(g,v.x,v.y,v.z,yaw,Math.min(1.12,Math.max(.72,sx)))); }
      for(const [a,b] of[[m,F],[o,OU],[f,FE]]){porte(a,M4);b.g.push(...a.g);} t+=w; });
    { let a=t0; for(const [,ty,l] of liste){ const w=l*e; if(ty==='M')for(let t=a+.35;t<a+w-.2;t+=.3){const q=P(t,4.30*k);W.stamp(q[0],q[1],.43);} a+=w; } }
    const c=P((t0+t1)/2,4.2*k); SEG.push({x:c[0],z:c[1],fixe:M_(sc,F.geo()),ouvert:M_(sc,OU.geo()),ferme:M_(sc,FE.geo())}); sg++; }
  // lettres
  { const T=atlasLettres(),nl=T.userData.nl,ps=[],ns=[],us=[],ix=[]; for(const [id,g] of QT){ const b=ps.length/3,q=g.attributes,u0=(id%NC)/NC,v1=1-((id/NC)|0)/nl; for(let i=0;i<4;i++){ps.push(q.position.getX(i),q.position.getY(i),q.position.getZ(i));ns.push(q.normal.getX(i),q.normal.getY(i),q.normal.getZ(i));us.push(u0+q.uv.getX(i)/NC,v1-(1-q.uv.getY(i))/nl);} ix.push(b,b+2,b+1,b+2,b+3,b+1); } const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(ps,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(ns,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(us,2));g.setIndex(ix); const m=new THREE.Mesh(g,lit(new THREE.MeshStandardMaterial({map:T,roughness:.7,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{key:'orafi'}));m.receiveShadow=true;sc.add(m);SEG.lettres=m; }
  W.orafi.seg=SEG; }
// ouverture a 10 h, fermeture a 19 h 30 ; l'interieur des vitrines disparait de loin
export function orafi(dt,pl,h){ const L=W.orafi?.seg; if(!L)return; const ou=h>=10&&h<19.5; if(ou!==OUV){OUV=ou;for(const o of BJ)o.off=!ou;W.parc.lx=1e9;} for(const q of L){ const d=Math.hypot(pl.x-q.x,pl.z-q.z); q.fixe.visible=d<260;q.ouvert.visible=ou&&d<150;q.ferme.visible=!ou&&d<260; } L.lettres.visible=Math.hypot(pl.x-L[0].x,pl.z-L[0].z)<220; }
