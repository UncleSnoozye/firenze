// Jules et Marie : on passe de l'un a l'autre, la camera s'eleve au-dessus des toits puis redescend sur l'autre.
import * as THREE from 'three';
import { W } from './world.js';
import { makePlayer, advance, souple, crowd, CL } from './people.js';
export const QUI={jules:{nom:'Jules',haut:1.79,depart:[-8,-243,1.25],oisif:[CL.idle,CL.phone,CL.admire,CL.hips]},marie:{nom:'Marie',haut:1.49,depart:[30,150,2.6],oisif:[CL.photo,CL.idle,CL.admire,CL.phone]}};
const ET=[42,130,340], e3=t=>t*t*(3-2*t);
export class Duo{
  // m : { cam, get(), set(perso, vue), pose() -> place la camera normale }
  constructor(m){ this.m=m;this.t=-1;this.p={}; for(const q in QUI){const a=this.p[q]=makePlayer(q),d=QUI[q].depart;a.x=d[0];a.z=d[1];a.y=W.height(a.x,a.z);a.yaw=d[2];a.vue=[d[2],-.06];a.haut=QUI[q].haut;a.vx=a.vz=0;a.lz=0;} this.actif='jules';crowd.ami=this.p.marie;
    const c=this.carte=document.createElement('div');c.id='duo';c.setAttribute('role','status');document.body.append(c);this.q0=new THREE.Quaternion();this.p0=new THREE.Vector3(); }
  get moi(){return this.p[this.actif];} get autre(){return this.p[this.actif==='jules'?'marie':'jules'];}
  get enCours(){return this.t>=0||!!this.vo;}
  annonce(){ const c=this.carte;c.innerHTML='';for(const q in QUI){const s=document.createElement('span');s.textContent=QUI[q].nom;s.className=q===this.cible?'sel':'';c.append(s);}c.classList.add('on');clearTimeout(this.ct);this.ct=setTimeout(()=>c.classList.remove('on'),4200); }
  // jeu a deux en reseau : changer de personnage sans voyage de camera
  prend(qui){ if(this.actif===qui)return;const a=this.moi;this.m.set(this.p[qui],true);this.actif=qui;crowd.ami=a;a.visible=true;this.p[qui].visible=true;this.ancre=null; }
  passer(){ if(this.autre.distant){this.refus?.();return false;} if(this.enCours||W.passage)return false; const a=this.moi,b=this.autre;this.a=a;this.b=b;this.cible=b.qui;this.t=0;this.fait=false;this.p0.copy(this.m.cam.position);this.q0.copy(this.m.cam.quaternion);
    const A=W.proxy(a),B=W.proxy(b);this.A=A;this.B=B;const d=Math.hypot(A.x-B.x,A.z-B.z),salle=!!(W.interieur(a)||W.interieur(b));this.mode=salle?'fondu':d<45?'proche':'ciel';this.vol=Math.min(1.7,.7+d/900);this.T=this.mode==='ciel'?1.35+this.vol+1.55:this.mode==='proche'?.9:1.1; a.vx=a.vz=0;a.va=0;a.v=0;this.annonce();return true; }
  bascule(){ if(this.fait)return;this.fait=true;this.a.t2=6;this.m.set(this.b,this.mode!=='proche');this.actif=this.b.qui;crowd.ami=this.a;this.a.visible=true;this.ancre=null;if(this.a.clip!==CL.sit)this.a.setClip(CL.idle); }
  // retourne true quand elle tient la camera
  // voyage par la carte : la camera decolle, survole la ville jusqu'au lieu choisi et se repose derriere le personnage
  voler(b,yaw,fin){ if(this.enCours)return; const a=this.moi,A=W.proxy(a),B=W.proxy(b),d=Math.hypot(A.x-B.x,A.z-B.z);a.vx=a.vz=a.v=a.va=0; this.vo={t:0,T:2.5+Math.min(2.4,d/420),A,B,d,H:Math.min(230,52+d*.20),yaw,sa:!!W.interieur(a),sb:!!W.interieur(b),fin,fait:false,cap:d>25?Math.atan2(B.x-A.x,B.z-A.z):yaw};this.p0.copy(this.m.cam.position);this.q0.copy(this.m.cam.quaternion); }
  survol(dt){ const v=this.vo,{cam}=this.m,u=Math.min(1,(v.t+=dt)/v.T),s=x=>{x=Math.max(0,Math.min(1,x));return x*x*x*(x*(x*6-15)+10);}; const k=e3(Math.max(0,Math.min(1,(u-.12)/.80))),h=v.H*(u<.5?s(u/.46):s((1-u)/.46))+3.2,X=v.A.x+(v.B.x-v.A.x)*k,Z=v.A.z+(v.B.z-v.A.z)*k,S=Math.sin(v.cap),C=Math.cos(v.cap);
    const re=h*.35*Math.min(1,h/45);cam.position.set(X-S*re,h,Z-C*re);cam.up.set(0,1,0);cam.lookAt(X+S*(8+h*.55),1.5,Z+C*(8+h*.55)); if(u>.5&&!v.fait){v.fait=true;v.fin();}
    const e0=s(u/.30),e1=s((u-.66)/.34); if(e0<1&&!v.sa){cam.position.lerpVectors(this.p0,_p.copy(cam.position),e0);cam.quaternion.slerpQuaternions(this.q0,_q.copy(cam.quaternion),e0);} if(e1>0&&!v.sb){const p=_p.copy(cam.position),q=_q.copy(cam.quaternion);this.m.pose(0);const p2=_p2.copy(cam.position),q2=_q2.copy(cam.quaternion);cam.position.lerpVectors(p,p2,e1);cam.quaternion.slerpQuaternions(q,q2,e1);}
    this.voile(v.sa&&u<.16?1-u/.16:v.sb&&u>.84?(u-.84)/.16:0); if(u>=1){this.vo=null;if(v.sb)this.fondre=1;else this.voile(0);} return true; }
  camera(dt){ if(this.vo)return this.survol(dt); if(this.fondre>0){this.fondre=Math.max(0,this.fondre-dt*1.8);this.voile(this.fondre);} if(this.t<0)return false; const {cam}=this.m,t=this.t+=dt,A=this.A,B=this.B;
    if(this.mode==='fondu'){ this.voile(1-Math.abs(t/this.T*2-1));if(t>this.T/2)this.bascule();if(t>=this.T){this.t=-1;this.voile(0);}return false; }
    if(this.mode==='proche'){ this.bascule();this.m.pose(0);const k=e3(Math.min(1,t/this.T));cam.position.lerpVectors(this.p0,_p.copy(cam.position),k);cam.quaternion.slerpQuaternions(this.q0,_q.copy(cam.quaternion),k);if(k>=1)this.t=-1;return true; }
    const haut=(P,h,yaw,dr)=>{ cam.position.set(P.x-Math.sin(yaw)*h*.02,P.y0+h*(1+dr*.05),P.z-Math.cos(yaw)*h*.02);cam.up.set(Math.sin(yaw),0,Math.cos(yaw));cam.lookAt(P.x,P.y0,P.z);cam.up.set(0,1,0); }; const ya=this.a.vue[0],yb=this.b.vue[0],t1=1.35,t2=t1+this.vol; const PA={x:A.x,z:A.z,y0:0},PB={x:B.x,z:B.z,y0:0};
    if(t<.45){ const k=e3(t/.45);haut(PA,ET[0],ya,0);cam.position.lerpVectors(this.p0,_p.copy(cam.position),k);cam.quaternion.slerpQuaternions(this.q0,_q.copy(cam.quaternion),Math.min(1,k*1.35)); }
    else if(t<t1){ const u=(t-.45)/(t1-.45)*3,i=Math.min(2,u|0);haut(PA,ET[i],ya,u-i); }
    else if(t<t2){ this.bascule();const k=e3((t-t1)/this.vol);haut({x:A.x+(B.x-A.x)*k,z:A.z+(B.z-A.z)*k,y0:0},ET[2],ya+(((yb-ya+Math.PI*3)%(Math.PI*2))-Math.PI)*k,1); }
    else { this.bascule();const u=(t-t2)/.9*3,i=u|0;if(i<3)haut(PB,ET[2-i],yb,1-(u-i));else{ const k=e3(Math.min(1,(t-t2-.9)/.65));haut(PB,ET[0],yb,0);const p=_p.copy(cam.position),q=_q.copy(cam.quaternion);this.m.pose(0);const p2=_p2.copy(cam.position),q2=_q2.copy(cam.quaternion);cam.position.lerpVectors(p,p2,k);cam.quaternion.slerpQuaternions(q,q2,Math.max(0,k*1.35-.35)); } }
    const i=t<.45?-1:t<t1?((t-.45)/.3)|0:t<t2?3:4+Math.min(3,((t-t2)/.3)|0); if(i!==this.cran){this.cran=i;if(i>=0)this.eclat();} cam.far<7000&&0; if(t>=this.T)this.t=-1; return true; }
  eclat(){ this.v??=this.creeVoile();this.v.animate([{opacity:.22,background:'#fff'},{opacity:0,background:'#fff'}],{duration:220,easing:'ease-out'}); }
  creeVoile(){ const v=document.createElement('div');v.style.cssText='position:fixed;inset:0;pointer-events:none;background:#0d0b09;opacity:0;z-index:2';document.body.append(v);return v; }
  voile(o){ this.v??=this.creeVoile();this.v.style.background='#0d0b09';this.v.style.opacity=e3(Math.min(1,o*1.6)); }
  // celui qu'on ne joue pas continue sa vie
  vivre(dt,h){ const a=this.autre; if(a.distant){a.tenue(h);W.reseau.anime(a,dt);return;} if(!a.passager){ if(this.ancre&&this.ancre[2]===a){a.x=this.ancre[0];a.z=this.ancre[1];}else this.ancre=[a.x,a.z,a]; }else this.ancre=null; a.tenue(h);a.visible=true; if(a.passager){a.t2=5;a.va=0;advance(a,dt);return;} a.v*=Math.exp(-dt*6);a.va=0;a.t2=(a.t2??3)-dt;if(a.t2<0){const L=QUI[a.qui].oisif;a.t2=6+Math.random()*10;a.setClip(L[(Math.random()*L.length)|0]);} advance(a,dt,3);souple(a,dt);a.y+=(W.auNiveau(a,()=>W.height(a.x,a.z))-a.y)*Math.min(1,dt*10); const m=this.moi,d=Math.hypot(m.x-a.x,m.z-a.z);if(d<7){const w=((Math.atan2(m.x-a.x,m.z-a.z)-a.yaw+Math.PI*3)%(Math.PI*2))-Math.PI;a.rg=Math.abs(w)<1.7?w:0;}else a.rg=0; }
}
const _p=new THREE.Vector3(),_p2=new THREE.Vector3(),_q=new THREE.Quaternion(),_q2=new THREE.Quaternion();
