// Jeu a deux en reseau local. Chaque page dirige son personnage et envoie sa pose 20 fois par seconde ; l'autre la rejoue avec un dixieme de seconde
// de retard, ce qui lisse les irregularites. Le serveur (tools/serveur.py) ne fait que transmettre. L'heure, les caleches, les taxis et le manege sont communs ;
// passants, gens des lieux, pigeons et chats aussi (js/partage.js).
import { mesVoitures, voituresDeLautre } from './circulation.js';
import * as THREE from 'three';
import { W } from './world.js';
import { CL, advance } from './people.js';
import { GAIT } from './pose.js';
import { Lot, G as MOD, drone as mDrone, helice, manetteDrone } from './modeles.js';
import { tourManege } from './places.js';
import { boit } from './vie.js';
import { Partage } from './partage.js';
import { crowd } from './people.js';
const S=Math.sin,C=Math.cos,TAU=Math.PI*2,ang=d=>((d+Math.PI*3)%TAU+TAU)%TAU-Math.PI,r3=v=>Math.round(v*1000)/1000,RETARD=110,NOM={jules:'Jules',marie:'Marie'};
export class Reseau{
  // o : duo, jeu, scene, heure:{get,set,touche}, place(o), dire(t), ecoute() prevenu a chaque changement
  constructor(o){ Object.assign(this,o);this.ws=null;this.qui=null;this.maitre=false;this.deux=false;this.voulu=false;this.B=[];this.te=0;this.n=0;this.erreur='';this.infos=null;
    const s=this.scene;this.lV=new Lot(s,MOD.vespa(),1);this.lS=new Lot(s,MOD.scooter(),1);this.lD=new Lot(s,mDrone(),1);this.lH=new Lot(s,helice(),4,false);this.lM=new Lot(s,manetteDrone(),1,false);this.lG=new Lot(s,MOD.verre(),1,false);this.O=new THREE.Object3D();this.O.rotation.order='YXZ';this.h=0; W.reseau=this;this.P=new Partage(this); }
  // ---------------------------------------------------------------- salon
  async lan(action){ try{ const r=await fetch('/lan'+(action?'/'+action:''),action?{method:'POST',headers:{'X-Firenze':'1'}}:{cache:'no-store'});if(!r.ok)throw 0;this.infos=await r.json(); }catch(e){this.infos=null;} this.ecoute?.();return this.infos; }
  async depart(){ const i=await this.lan();if(i&&(!i.hote||i.ouvert))this.rejoindre(); }
  async inviter(){ const i=await this.lan('ouvrir');if(i?.ouvert)this.rejoindre();else{this.erreur=i?'Aucun réseau local trouvé. Vérifie que ce PC est connecté à la box.':'Le serveur du jeu ne répond pas. Relance Lancer.bat.';this.ecoute?.();} }
  async fermer(){ this.quitter();await this.lan('fermer'); }
  rejoindre(){ if(this.ws)return;this.voulu=true;this.erreur='';const w=this.ws=new WebSocket(`ws://${location.host}/duo?qui=${this.qui||(this.infos?.hote===false?'':this.duo.actif)}`);
    w.binaryType='arraybuffer';w.onmessage=e=>{if(typeof e.data!=='string'){this.P.binaire(e.data);return;}let m;try{m=JSON.parse(e.data);}catch(_){return;}this.recoit(m);}; w.onclose=()=>{ if(this.ws!==w)return;this.ws=null;this.parti();this.ecoute?.();if(this.voulu)this.re=setTimeout(()=>this.rejoindre(),2000); }; }
  quitter(){ this.voulu=false;clearTimeout(this.re);const w=this.ws;this.ws=null;w?.close();this.parti(1);this.ecoute?.(); }
  echanger(){ if(this.deux&&(this.jeu.mode||this.dernier?.m))return this.dire('Pour échanger, il faut être à pied tous les deux.');if(this.ws?.readyState===1)this.ws.send('echange'); }
  dis(m){ if(this.deux&&this.ws?.readyState===1)this.ws.send(JSON.stringify(m)); }
  octets(b){ if(this.deux&&this.ws?.readyState===1)this.ws.send(b); }
  get autreNom(){ return NOM[this.qui==='jules'?'marie':'jules']; }
  parti(moi){ const etait=this.deux;this.deux=false;this.maitre=false;if(etait){this.P.fin();this.libere();this.dire(moi?'Tu joues de nouveau en solo.':'Connexion perdue avec l’autre PC.');} }
  // ---------------------------------------------------------------- messages
  recoit(m){
    if(m.s==='plein'){this.erreur='Deux joueurs sont déjà dans la partie.';this.ecoute?.();return;} if(m.s==='ferme'){this.voulu=false;this.erreur='La partie à deux a été fermée.';this.ecoute?.();return;}
    if(m.s==='role'){ const avant=this.deux,change=this.qui!==m.qui;this.erreur='';this.qui=m.qui;this.maitre=m.maitre;this.deux=m.deux;W.maison2=m.qui==='marie'; if(change){this.B.length=0;this.dernier=null;} this.attend=m.qui===this.duo.actif?null:m.qui;
      if(this.deux&&!avant){ this.P.debut();this.B.length=0;this.dernier=null;this.off=null;this.dire(`${this.autreNom} vient d’arriver dans la ville.`);if(this.maitre){const p=W.proxy(this.duo.moi),y=this.duo.moi.yaw;this.dis({e:'ou',x:r3(p.x+C(y)*1.3),z:r3(p.z-S(y)*1.3),yaw:r3(y),h:this.heure.get()});} } if(!this.deux&&avant){this.P.fin();this.libere();this.dire(`${this.autreNom} a quitté la partie.`);} this.ecoute?.();return; }
    if(m.e&&this.P.recoit(m))return; if(m.e==='ou'){ this.heure.set(m.h);if(!this.place_){this.place_=1;this.venir=m;} }
    else if(m.e==='prend'){ let b=1.2,o=null;for(const q of W.deuxroues)if(!q.off){const d=Math.hypot(q.x-m.x,q.z-m.z);if(d<b){b=d;o=q;}}if(o){o.off=1;W.deuxroues.splice(W.deuxroues.indexOf(o),1);W.parc.lx=1e9;} }
    else if(m.e==='pose')this.gare(m); else if(m.e==='depart'){const c=W.caleches?.[m.i];if(c?.fixe)W.departCaleche(c);} else if(m.e==='cab')this.jeu.cab?.deLautre(m); else if(m.e==='klaxon'){const a=this.duo.autre,p=this.duo.moi;if(Math.hypot(a.x-p.x,a.z-p.z)<70)this.jeu.klaxon();}
    else if(m.p&&m.q!==this.duo.actif){ const t=performance.now(),d=t-m.t;this.off=this.off==null||d<this.off||d>this.off+3000?d:this.off+.02;m.a_=t;this.B.push(m);if(this.B.length>40)this.B.shift();this.dernier=m;this.duo.autre.distant=1;if(m.i)this.P.voit(m.i);if(m.K)W.betes?.chats(m.K); if(this.maitre?m.H:!m.H&&!this.heure.touche()){const e=((m.h-this.heure.get()+36)%24+24)%24-12;this.heure.set(Math.abs(e)>.02?m.h:this.heure.get()+e*.1);} if(m.C)this.vehicules(m.C);if(m.A)voituresDeLautre(m.A);{const q=W.proxy(this.duo.autre);W.autreVue={x:q.x,z:q.z};} } }
  gare(m){ const o=W.parc.poser(m.t,m.x,W.height(m.x,m.z),m.z,m.yaw,1,m.c);o.libre=1;W.deuxroues.push(o);W.parc.lx=1e9; }
  // l'autre est parti : son personnage reprend sa vie tranquille, au sol, dans la rue
  libere(){ const a=this.duo.autre,V=this.vesp;if(!a.distant)return;W.autreVue=null;if(V)this.gare({t:V[5],x:V[0],z:V[2],yaw:V[3],c:V[6]});this.vesp=W.engin2=null;const q=W.proxy(a);a.x=q.x;a.z=q.z;for(let i=0;i<300&&W.sdf(a.x,a.z)<.4;i++){const k=i*.7;a.x=q.x+C(k)*(.2+i*.1);a.z=q.z+S(k)*(.2+i*.1);}a.etage=0;a.y=W.height(a.x,a.z);a.distant=0;a.rue=a.logis=a.sur=null;a.lx=a.ly=a.lt=a.v=a.va=0;a.visible=true;a.vue=[a.yaw,-.06];a.setClip(CL.idle);this.duo.ancre=null;if(W.manege)W.manege.pris=-1;this.B.length=0;this.dernier=null;for(const l of[this.lV,this.lS,this.lD,this.lH,this.lM,this.lG]){l.debut();l.fin();} }
  // ---------------------------------------------------------------- a chaque image : changer de role si demande, envoyer
  maj(dt){ const D=this.duo,J=this.jeu; if(this.attend&&!J.mode&&!D.enCours&&!W.passage){ const q=this.attend;this.attend=null;if(D.actif!==q){const a=D.moi;D.autre.distant=0;D.autre.rue=D.autre.logis=D.autre.sur=null;D.prend(q);a.distant=this.deux?1:0;} } if(this.venir&&!this.attend&&!W.passage){const m=this.venir;this.venir=null;if(!J.mode)this.place({x:m.x,z:m.z,yaw:m.yaw});}
    if(!this.deux||this.attend)return; this.P.maj(dt); this.te+=dt;if(this.te<.048)return;this.te=Math.min(.02,this.te-.048);this.n++; const p=D.moi,I=W.interieur(p),m={q:D.actif,t:Math.round(performance.now()),p:[r3(p.x),r3(p.y),r3(p.z),r3(p.yaw)],v:r3(p.v||0),c:p.clip,f:r3(p.ph%1),l:[r3(p.lx||0),r3(p.ly||0),r3(p.lt||0),r3(p.lg||0)],w:p.choix??null,m:J.mode||null,h:Math.round(this.heure.get()*1e4)/1e4};
    { const c=crowd.centre||p,G=window.__g,F=G?.free,y=F?Math.atan2(F.t[0]-F.p[0],F.t[2]-F.p[2]):J.vue?.get()[0]??p.yaw;m.i=[r3(c.x),r3(c.z),r3(y)]; } if(this.n%3===0){const K=W.betes?.mesChats(this.P);if(K)m.K=K;}
    if(this.heure.touche())m.H=1; if(I){const q=W.proxy(p);m.r=[r3(q.x),r3(q.z)];if(I.logis)m.g=[I.porte.x,I.porte.z];} const v=J.v;if(J.mode==='vespa'&&v)m.V=[r3(v.x),r3(v.y??0),r3(v.z),r3(v.yaw),r3(v.roul),v.t,v.c,r3(v.v),v.tr?1:0,r3(v.d)]; const d=J.d;if(J.mode==='drone'&&d)m.D=[r3(d.x),r3(d.y),r3(d.z),r3(d.rx),r3(d.yaw),r3(d.rz)]; if(J.mode==='assis'&&J.sit?.ancre)m.a=J.sit.ancre;
    if(this.n%4===0)m.A=mesVoitures();
    if(this.n%6===0){ const a=D.autre,A=W.proxy(a),P=W.proxy(p),pres=c=>{const x=c.x??0,z=c.z??0,d1=(x-P.x)**2+(z-P.z)**2,d2=(x-A.x)**2+(z-A.z)**2;return d1<d2||d1===d2&&this.maitre;}; m.C={k:(W.caleches||[]).map(c=>pres(c)?[c.fixe?1:0,r3(c.s||0),c.voie?1:0,r3(c.v),r3(c.x||0),r3(c.z||0),r3(c.a||0)]:0),t:(W.voitures||[]).map(c=>c.x!==undefined&&pres(c)?[r3(c.s),r3(c.v)]:0)};if(this.maitre)m.C.m=r3(tourManege()%TAU); }
    this.ws.send(JSON.stringify(m)); }
  // chacun fait foi pour les voitures dont il est le plus proche
  vehicules(K){ K.k?.forEach((r,i)=>{ const c=W.caleches?.[i];if(!r||!c)return; if(c.fixe&&!r[0])W.departCaleche(c);else if(!c.fixe&&r[0]&&!this.maitre){Object.assign(c,{fixe:1,x:r[4],z:r[5],a:r[6],v:0,voie:null});const co=c.g?.[0];if(co)co.clip=CL.sit;} if(c.fixe)return; if(c.voie&&!r[2])c.voie=null;if(!!c.voie!==!!r[2])return; const e=r[1]-c.s;c.s+=Math.abs(e)>4?e:e*.3;c.v+=(r[3]-c.v)*.3; });
    const L=W.voieTaxi?.getLength();K.t?.forEach((r,i)=>{const c=W.voitures?.[i];if(!r||!c)return;const e=((r[0]-c.s+L*1.5)%L+L)%L-L/2;c.s=(c.s+(Math.abs(e)>5?e:e*.3)+L)%L;c.v+=(r[1]-c.v)*.3;}); if(K.m!==undefined&&!this.maitre)tourManege(K.m); }
  // ---------------------------------------------------------------- rejouer l'autre
  anime(a,dt){ const B=this.B,T=performance.now()-(this.off??0)-RETARD;while(B.length>2&&B[1].t<=T)B.shift(); const s=B[0];if(!s){advance(a,dt);return;} const n=B[1]&&T>s.t?B[1]:s,k=n===s?0:Math.min(1,(T-s.t)/Math.max(1,n.t-s.t)),L=(u,v)=>u+(v-u)*k,saut=Math.hypot(n.p[0]-s.p[0],n.p[2]-s.p[2])>5,m=saut||k>.5?n:s,muet=performance.now()-this.dernier.a_>700;
    if(saut)[a.x,a.y,a.z,a.yaw]=n.p;else{a.x=L(s.p[0],n.p[0]);a.y=L(s.p[1],n.p[1]);a.z=L(s.p[2],n.p[2]);a.yaw=s.p[3]+ang(n.p[3]-s.p[3])*k;}
    a.v=a.va=muet?0:L(s.v,n.v);a.choix=m.w??undefined;a.rue=m.r||null;a.logis=m.g||null; const clip=muet&&GAIT.has(m.c)?CL.idle:m.c; if(a.clip!==clip){a.setClip(clip);if(a.clip===clip&&!GAIT.has(clip))a.ph=m.f;}else if(a.clip===CL.enfourche)a.ph=m.f;
    advance(a,dt,4.2);for(const[i,q]of['lx','ly','lt','lg'].entries())a[q]=Math.abs(n.l[i]-s.l[i])>1?m.l[i]:L(s.l[i],n.l[i]);
    // assis sur quelque chose qui bouge aussi chez nous : on suit notre exemplaire
    a.sur=m.a||null;if(W.manege)W.manege.pris=m.a?.[0]==='man'?m.a[1]:-1; const q=m.a&&this.siege(m.a);if(q){a.x=q.x;a.z=q.z;a.yaw=q.yaw;a.y=q.y-(m.a[0]==='man'?.80:.505)*a.sc;if(m.a[0]==='man')a.lx=10+(q.pen||0);else a.ly=-(q.roul||0);}
    // dans un logement, on ne le voit que si l'on est entre par la meme porte
    const I=W.interieur(this.duo.moi);a.visible=!a.logis||!!(I?.logis&&Math.abs(I.porte.x-a.logis[0])+Math.abs(I.porte.z-a.logis[1])<.1);
    const O=this.O,V=s.V&&n.V?s.V.map((u,i)=>i===3?u+ang(n.V[3]-u)*k:typeof u==='number'&&i!==8?L(u,n.V[i]):n.V[i]):m.V||null;this.vesp=V;this.lV.debut();this.lS.debut();if(V){O.position.set(V[0],V[1],V[2]);O.rotation.set(0,V[3],-V[4]);O.scale.setScalar(1);O.updateMatrix();(V[5]==='vespa'?this.lV:this.lS).mettre(O.matrix,V[6]||[1,1,1]);W.engin2={x:V[0],z:V[2],yaw:V[3],v:V[7]};}else W.engin2=null; const moi=this.duo.moi,as=this.jeu.sit;if(as?.ancre?.[0]==='vsp'&&V){const q=as.suit();if(q){moi.x=q.x;moi.z=q.z;moi.yaw=q.yaw;moi.y=q.y-.505*moi.sc;}} this.lV.fin();this.lS.fin();
    const D=s.D&&n.D?s.D.map((u,i)=>i===4?u+ang(n.D[4]-u)*k:L(u,n.D[i])):m.D||null;this.lD.debut();this.lH.debut();if(D){this.h+=dt*50;O.position.set(D[0],D[1],D[2]);O.rotation.set(D[3],D[4],D[5]);O.scale.setScalar(1.25);O.updateMatrix();this.lD.mettre(O.matrix);const M=O.matrix.clone(),N=new THREE.Matrix4();let i=0;for(const x of[-1,1])for(const z of[-1,1]){N.makeRotationY(this.h*(i++%2?1:-1)).setPosition(x*.115,.030,z*.12);this.lH.mettre(N.premultiply(M));}}this.lD.fin();this.lH.fin(); this.jeu.tient(a,this.lM);
    this.lG.debut();if(a.visible&&boit(a))this.lG.mettre(this.jeu.enMain(a));this.lG.fin(); }
  siege([q,i,e]){ if(q==='cal'){const c=W.caleches?.[i];return c?.x===undefined?null:{x:c.x+C(c.a)*e-S(c.a)*.62,z:c.z-S(c.a)*e-C(c.a)*.62,yaw:c.a,y:W.height(c.x,c.z)+.99};} if(q==='man')return W.manege?.siege(i)(); if(q==='vsp'){const v=this.jeu.v;return v&&{x:v.x-S(v.yaw)*.58,z:v.z-C(v.yaw)*.58,yaw:v.yaw,y:(v.y??0)+.80,roul:v.roul};} return null; }
  // monter derriere l'autre
  placeArriere(){ const V=this.vesp;if(!this.deux||!V||V[8]||Math.abs(V[7])>.6)return null;return{x:V[0],z:V[2],suit:()=>{const v=this.vesp;return v&&!v[8]?{x:v[0]-S(v[3])*.58,z:v[2]-C(v[3])*.58,yaw:v[3],y:v[1]+.80,roul:v[4]}:null;}}; }
}
