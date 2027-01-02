// Batiments ou l'on peut entrer. Pour en ajouter un : construire la piece hors carte (x > 910), puis appeler ajouter({...}).
//  nom, x0,x1,z0,z1 (piece), y (sol), porte:{x,z,n,yaw} (rue, n = normale vers la rue, yaw = regard en sortant), seuil:[x,z] (porte cote interieur), arrivee:[x,z,yaw],
//  obstacles:[[x,z,rayon]], objets:[{x,z,nom}] (noms affiches et points du plan), fenetres:[[xa,za,xb,zb]], visibles:[meshes a cacher dehors]
import { W } from './world.js';
export const INTERIEURS=W.interieurs=[];
const dans=(I,x,z)=>x>I.x0-1&&x<I.x1+1&&z>I.z0-1&&z<I.z1+1,trouve=(x,z)=>x<900?null:INTERIEURS.find(I=>dans(I,x,z))||null;
W.interieur=p=>trouve(p.x,p.z);W.inRoom=(x,z)=>!!trouve(x,z);
W.proxy=p=>{if(p.rue)return{x:p.rue[0],z:p.rue[1],yaw:p.yaw};const I=trouve(p.x,p.z);return I?{x:I.porte.x+I.porte.n[0]*1.2,z:I.porte.z+I.porte.n[1]*1.2,yaw:p.yaw}:p;};
W.proche=(I,p,r=2.1)=>{let m=null;for(const o of I.objets){if((o.e||0)!==(p.etage||0))continue;const d=Math.hypot(o.x-p.x,o.z-p.z);if(d<r){r=d;m=o;}}return m;};
W.placeName=p=>{const I=trouve(p.x,p.z);return I?(W.proche(I,p)?.nom||I.nom):'';};
// une salle a deux niveaux (I.niveau) : repondre pour le niveau de la personne p pendant f
W.auNiveau=(p,f)=>{const o=W.niveau_;W.niveau_=p.etage||0;try{return f();}finally{W.niveau_=o;}};
W.changeNiveau=p=>{const I=p.x<900?null:trouve(p.x,p.z);p.etage=I?.niveau?I.niveau(p.x,p.z,p.etage||0):0;};
const bord=(I,x,z)=>I.sdf?I.sdf(x,z):Math.min(x-I.x0,I.x1-x,z-I.z0,I.z1-z);let pose=false;
function installer(){ pose=true;const s0=W.sdf,h0=W.height,o0=W.solid;W.sdf=(x,z)=>{const I=trouve(x,z);if(!I)return s0(x,z);let d=bord(I,x,z);for(const c of I.obstacles){const e=Math.hypot(x-c[0],z-c[1])-c[2];if(e<d)d=e;}return d;};W.height=(x,z)=>{const I=trouve(x,z);return I?I.hauteur?I.hauteur(x,z):I.y:h0(x,z);};W.solid=(x,z)=>{const I=trouve(x,z);return I?(I.murs?I.murs(x,z):bord(I,x,z))<.12:o0(x,z);}; }
// plan dessine une fois, 12 px par metre
function plan(I){ const k=I.sdf?6:12,m=1.5,c=document.createElement('canvas');c.width=(I.x1-I.x0+2*m)*k;c.height=(I.z1-I.z0+2*m)*k;const g=c.getContext('2d');g.scale(k,k);g.translate(m-I.x0,m-I.z0);const w=I.x1-I.x0,h=I.z1-I.z0;g.fillStyle='#e8e0cf';g.fillRect(I.x0,I.z0,w,h);g.strokeStyle='rgba(120,105,80,.22)';g.lineWidth=.05;for(let x=I.x0+1.5;x<I.x1;x+=1.5){g.beginPath();g.moveTo(x,I.z0);g.lineTo(x,I.z1);g.stroke();}for(let z=I.z0+1.5;z<I.z1;z+=1.5){g.beginPath();g.moveTo(I.x0,z);g.lineTo(I.x1,z);g.stroke();}
  if(I.sdf){g.fillStyle='#5b4a38';for(let x=I.x0-m;x<I.x1+m;x+=.25)for(let z=I.z0-m;z<I.z1+m;z+=.25)if(I.sdf(x+.12,z+.12)<0)g.fillRect(x,z,.27,.27);}else{g.strokeStyle='#5b4a38';g.lineWidth=.8;g.strokeRect(I.x0-.4,I.z0-.4,w+.8,h+.8);}g.strokeStyle='#9cc3cf';g.lineWidth=.42;for(const f of I.fenetres||[]){g.beginPath();g.moveTo(f[0],f[1]);g.lineTo(f[2],f[3]);g.stroke();}g.fillStyle='#a8977a';for(const o of I.obstacles){g.beginPath();g.arc(o[0],o[1],Math.min(.55,o[2]),0,7);g.fill();}g.fillStyle='#d9a441';g.beginPath();g.arc(I.seuil[0],I.seuil[1],.75,0,7);g.fill();I.plan={c,k,m}; }
export function ajouter(I){ I.obstacles??=[];I.objets??=[];I.visibles??=[];if(!pose)installer();plan(I);INTERIEURS.push(I);return I; }
export function retirer(I){const i=INTERIEURS.indexOf(I);if(i>=0)INTERIEURS.splice(i,1);if(ici===I)ici=undefined;}
// ---- passage des portes : les battants s'ouvrent, on marche vers l'ombre, puis l'oeil s'habitue a la lumiere de l'autre cote
const f=document.createElement('div');f.style.cssText='position:fixed;inset:0;opacity:0;pointer-events:none;z-index:1';document.body.appendChild(f);let arm=true,ici,P=null;
const S=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);},voile=(o,clair)=>{f.style.background=clair?'radial-gradient(circle at 50% 46%,#fffaf0 0,#f6e7cd 45%,#d9c19a 100%)':'radial-gradient(circle at 50% 48%,#050403 0,#070504 55%,#020101 100%)';f.style.opacity=o;W.voile=f;};
W.passage=null;
W.updateDoor=(p,set,dt=0,oeil=()=>{},jour=1)=>{ if(P)return passe(p,set,dt,oeil,jour); const I=trouve(p.x,p.z);if(I!==ici){ici=I;for(const q of INTERIEURS)for(const m of q.visibles)m.visible=q===I;} if(I&&p.etage)return;
  let c=null,b=1e9;for(const q of I?[I]:INTERIEURS){if(q.logis&&!I||q.attente)continue;const a=I?q.seuil:[q.porte.x+q.porte.n[0]*.5,q.porte.z+q.porte.n[1]*.5],d=Math.hypot(p.x-a[0],p.z-a[1]);if(d<b){b=d;c=q;}} if(!I&&b>1.3){const e=W.porteProche?.(p.x,p.z,1.4);if(e){b=e.b;c=e;}} if(b>1.3)arm=true;if(!c||!arm||b>.75)return; { const A=I?[-Math.sin(c.arrivee[2]),-Math.cos(c.arrivee[2])]:[-c.porte.n[0],-c.porte.n[1]],v=Math.hypot(p.vx||0,p.vz||0);if(v<.35||(p.vx*A[0]+p.vz*A[1])/v<.55)return; } // il faut marcher vers la porte, pas la longer
  if(c.creer)c=c.creer();else if(I)W.preparerPorte?.(I); arm=false;P={t:0,c,sort:!!I,v:W.portes?.[c.porte.v]};if(P.v)P.v.but=1;passe(p,set,0,oeil,jour); };
const vers=(p,x,z,v,yaw)=>{const dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);W.passage=d>.06?{dx:dx/d,dz:dz/d,v:Math.min(v,d*5),yaw}:{dx:0,dz:0,v:0,yaw};return d;};
function passe(p,set,dt,oeil,jour){ const {c,sort}=P,n=c.porte.n,a=c.arrivee,A=[Math.sin(a[2]),Math.cos(a[2])],t=P.t+=dt,Y=c.porte.yaw??Math.atan2(n[0],n[1]);
  if(!P.fait){ const T=sort?.95:P.v?1.55:1.15,av=c.porte.pas??(P.v?1.5:.55);if(sort)vers(p,c.seuil[0]-A[0]*1.2,c.seuil[1]-A[1]*1.2,1.5,a[2]+Math.PI);else{vers(p,c.porte.x-n[0]*av,c.porte.z-n[1]*av,t<.35?.5:P.v?1.5:1.0,Math.atan2(-n[0],-n[1]));W.passage.fixe=t>(P.v?.7:.3);} /* la camera reste dans la rue et regarde entrer */ voile(S(sort?.25:P.v?.8:.5,T-.05,t),sort&&jour>.3);
    if(t>=T){P.fait=1;P.t=0;if(sort){set({x:c.porte.x-n[0]*.7,z:c.porte.z-n[1]*.7,yaw:Y,libre:1});if(P.v){W.calePorte(P.v,.999);P.v.but=1;}oeil(jour>.3?3.2:.6);}else{const r=Math.hypot(a[0]-c.seuil[0],a[1]-c.seuil[1])*.75;set({x:a[0]-A[0]*r,z:a[1]-A[1]*r,yaw:a[2],libre:1});if(P.v){P.v.but=0;W.calePorte(P.v,0);}oeil(.32);}const I=trouve(p.x,p.z);ici=I;for(const q of INTERIEURS)for(const m of q.visibles)m.visible=q===I;} return; }
  voile(1-S(.05,sort?1.0:.7,t),sort&&jour>.3); const d=sort?vers(p,c.porte.x+n[0]*1.75,c.porte.z+n[1]*1.75,1.5,Y):vers(p,a[0],a[1],1.5,a[2]); if(d<.12||t>2.6){W.passage=null;if(P.v)P.v.but=0;P=null;f.style.opacity=0;} }
W.passeEnCours=()=>!!P;
