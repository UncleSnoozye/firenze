// Atelier de sculpteur : piece interieure hors de la carte, ou l'on entre par une porte de la via dello Studio.
import * as THREE from 'three';
import { W } from './world.js';
import { Geo } from './geo.js';
import { LAY, rng } from './materials.js';
import { OEUVRES } from './oeuvres.js';
import { ajouter } from './interieurs.js';
const OX=1000+5.73*873,HX=26,HZ=9,DZ=4.3; // centre, demi-dimensions, axe de la porte
export const ENTREE=[OX-HX+3.4,DZ,Math.PI/2];
const WOOD=[.20,.115,.06],WOOD2=[.30,.19,.105],SER=[.27,.265,.25],PLA=[.66,.60,.49],MAR=[.80,.775,.72];
const Y0=1.2; // au-dessus du pied des collines
function porte(g,p,n,A=1.05){ // encadrement de pietra serena, vantail ouvert sur l'ombre
  const t=[n[1],-n[0]],P=(a,y,o)=>[p[0]+t[0]*a+n[0]*o,y,p[1]+t[1]*a+n[1]*o],yaw=Math.atan2(n[0],n[1]),bx=(a,y,o,w,h,d)=>{const q=P(a,y,o);g.box(q[0],y,q[2],w,h,d,yaw);};
  g.mat(LAY.marble,SER);for(const s of[-1,1]){bx(s*1.02,0,.13,.34,2.95,.30);bx(s*1.02,0,.16,.42,.35,.36);}bx(0,2.95,.14,2.46,.36,.32);bx(0,3.31,.20,2.75,.14,.46);bx(0,0,.22,1.75,.10,.44);
  g.mat(LAY.marble,[.012,.011,.010]);bx(0,.1,.03,1.72,2.86,.06);
  const c=Math.cos(A),s=Math.sin(A);for(const k of[-1,1]){const h=P(k*(A>2?1.22:.84),.12,A>2?.08:.10),e=[h[0]-t[0]*k*.80*c+n[0]*.80*s,h[2]-t[1]*k*.80*c+n[1]*.80*s],m=[(h[0]+e[0])/2,(h[2]+e[1])/2],Y=Math.atan2(-(e[1]-h[2]),e[0]-h[0]);g.mat(LAY.wood,WOOD);g.box(m[0],.12,m[1],.80,2.78,.055,Y);g.mat(LAY.wood,[.15,.085,.045]);for(const y of[.35,1.4,2.55])g.box(m[0],y,m[1],.80,.13,.085,Y);} }
function bar(g,a,b,w,h=w){ const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A).normalize(),u=new THREE.Vector3(0,1,0);if(Math.abs(d.y)>.95)u.set(1,0,0);const s=new THREE.Vector3().crossVectors(d,u).normalize(),v=new THREE.Vector3().crossVectors(s,d);const q=(o,i,j)=>[o.x+s.x*i*w/2+v.x*j*h/2,o.y+s.y*i*w/2+v.y*j*h/2,o.z+s.z*i*w/2+v.z*j*h/2],C=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const k=C[i],l=C[(i+1)%4],n=[(k[0]+l[0])/2,(k[1]+l[1])/2];g.poly([q(A,...k),q(B,...k),q(B,...l),q(A,...l)],[s.x*n[0]+v.x*n[1],s.y*n[0]+v.y*n[1],s.z*n[0]+v.z*n[1]]);}g.poly(C.map(c=>q(A,...c)),[-d.x,-d.y,-d.z]);g.poly(C.map(c=>q(B,...c)),[d.x,d.y,d.z]); }
function bloc(g,x,z,w,h,d,yaw,R){ // bloc de carriere a peine degrossi
  const N=3,c=Math.cos(yaw),s=Math.sin(yaw),J={},p=(i,j,k)=>J[i+'_'+j+'_'+k]??=(()=>{const f=.07*Math.min(w,d),X=(i/N-.5)*w+(R()-.5)*f*2,Z=(k/N-.5)*d+(R()-.5)*f*2;return[x+X*c+Z*s,Math.max(0,j/N*h+(j?(R()-.5)*f*2:0)),z-X*s+Z*c];})();g.mat(LAY.marble,[.80,.775,.72]);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){for(const k of[0,N]){const n=k?[s,0,c]:[-s,0,-c];g.poly([p(i,j,k),p(i+1,j,k),p(i+1,j+1,k)],n);g.poly([p(i,j,k),p(i+1,j+1,k),p(i,j+1,k)],n);const m=k?[c,0,-s]:[-c,0,s];g.poly([p(k,j,i),p(k,j,i+1),p(k,j+1,i+1)],m);g.poly([p(k,j,i),p(k,j+1,i+1),p(k,j+1,i)],m);}g.poly([p(i,N,j),p(i+1,N,j),p(i+1,N,j+1)],[0,1,0]);g.poly([p(i,N,j),p(i+1,N,j+1),p(i,N,j+1)],[0,1,0]);} }
export function buildAtelier(scene){
  // ---- porte dans la rue
  let x=122.6+3.2,z=-126; for(let i=0;i<60&&W.sdf(x,z)>.06;i++)x-=.1; const n=W.grad(x+.3,z),D={x,z,n,yaw:Math.PI}; W.atelierDoor=D; for(const d of W.details)if(d.y<4&&d.t!==14&&Math.hypot(d.x-D.x,d.z-D.z)<2.1)d.x=-1e5;
  const o=new Geo(3000);porte(o,[D.x,D.z],n,2.98); // battants rabattus contre le mur : la ruelle reste libre. Enseigne en fer
  const q=(a,y,b)=>[D.x+n[1]*a+n[0]*b,y,D.z-n[0]*a+n[1]*b];o.mat(LAY.marble,[.03,.03,.03]);bar(o,q(1.5,3.75,0),q(1.5,3.75,1.0),.035);bar(o,q(1.5,3.3,0),q(1.5,3.75,.7),.025);o.mat(LAY.wood,WOOD2);{const c=q(1.5,3.05,.62);o.box(c[0],3.05,c[2],.05,.55,.62,Math.atan2(n[0],n[1]));}
  // ---- la piece
  const g=new Geo(60000),R=rng(17),X=a=>OX+a; g.mat(LAY.slabs,[.42,.38,.32]);g.poly([[X(-HX),0,-HZ],[X(HX),0,-HZ],[X(HX),0,HZ],[X(-HX),0,HZ]],[0,1,0]);
  const wall=(a,b,arcs)=>{g.mat(LAY.oldstone,[.42,.34,.24]);g.archWall(a,b,0,1.5,[],.7);g.mat(LAY.plaster,PLA,{top:8.2});g.archWall(a,b,1.5,3.1,[],.7);g.archWall(a,b,3.1,8.2,arcs,.7,12);};const ar=[];for(let i=0;i<9;i++){const c=(i+.5)*2*HX/9;ar.push({s0:c-1.3,s1:c+1.3,spring:5.7,rise:1.3});}
  wall([X(HX),HZ],[X(-HX),HZ],ar);wall([X(-HX),-HZ],[X(HX),-HZ],ar);g.mat(LAY.plaster,PLA,{top:12});for(const s of[-1,1]){g.box(X(s*(HX+.35)),0,0,.7,8.2,2*HZ+1.4);const a=X(s*HX),b=X(s*(HX+.7));for(const[k,d]of[[a,-s],[b,s]])g.poly([[k,8.2,-HZ-.7],[k,8.2,HZ+.7],[k,12.2,0]],[d,0,0]);}
  g.mat(LAY.marble,SER);for(const s of[-1,1]){g.box(OX,3.02,s*(HZ+.28),2*HX,.12,.78);for(let i=0;i<9;i++){const c=-HX+(i+.5)*2*HX/9;g.mat(LAY.wood,[.13,.08,.045]);for(const k of[-.43,.43])g.box(X(c+k),3.14,s*(HZ+.3),.05,3.7,.05);for(const y of[4.0,4.9,5.75])g.box(X(c),y,s*(HZ+.3),2.6,.05,.05);g.mat(LAY.marble,SER);}}
  // toit : planches, pannes et fermes
  for(const s of[-1,1]){const a=[X(-HX-.9),7.95,s*(HZ+1.1)],b=[X(HX+.9),7.95,s*(HZ+1.1)],c=[X(HX+.9),12.35,0],d=[X(-HX-.9),12.35,0],up=p=>[p[0],p[1]+.22,p[2]];g.mat(LAY.wood,[.25,.155,.085]);g.poly([a,b,c,d],[0,-1,s*-.4]);g.mat(LAY.roof,[.335,.15,.09]);g.poly([up(a),up(b),up(c),up(d)],[0,1,s*.4]);g.poly([a,b,up(b),up(a)],[0,0,s]);g.mat(LAY.wood,WOOD);for(const t of[.2,.42,.64,.86]){const y=8.0+4.35*t-.13,Z=s*(HZ+1)*(1-t);bar(g,[X(-HX),y,Z],[X(HX),y,Z],.16,.2);}}
  const fermes=[];for(let i=0;i<=9;i++){const a=X(-HX+.2+i*(2*HX-.4)/9);fermes.push(a);bar(g,[a,7.75,-HZ-.3],[a,7.75,HZ+.3],.30,.36);for(const s of[-1,1]){bar(g,[a,7.9,s*(HZ-.1)],[a,11.75,0],.24,.28);bar(g,[a,8.25,s*.15],[a,9.75,s*3.9],.17,.18);g.mat(LAY.marble,SER);g.box(a,7.15,s*(HZ-.18),.36,.42,.40);g.mat(LAY.wood,WOOD);}bar(g,[a,7.9,0],[a,11.8,0],.22,.22);}
  porte(g,[X(-HX),DZ],[1,0],2.98);
  // ---- oeuvres sur sellettes, en quatre rangs autour de deux allees
  const cols=[],put=[],dims={};
  const rows=[[-HZ+1.35,0,-1],[-1.15,Math.PI,1],[1.15,0,-1],[HZ-1.35,Math.PI,1]],names=Object.keys(OEUVRES).filter(k=>W.hasStatue(k)).map(k=>{const[w,d]=W.dimStatue(k);if(w>.86||d>.9)dims[k]=[Math.max(.8,w+.06),Math.max(.8,d+.08)];return k;}),X0=-HX+6.2,X1=HX-.7;const tot=names.reduce((a,k)=>a+(dims[k]||[.8])[0],0),gap=(4*(X1-X0)-tot)/names.length;let r=0,cx=X0;
  for(const k of names){const[w,d]=dims[k]||[.8,.8];if(cx+w>X1+.35&&r<3){r++;cx=X0;}const[rz,yaw]=rows[r],px=X(cx+w/2),big=!!dims[k],h=big?.34:.62;cx+=w+gap;const pz=rz+(Math.abs(rz)<2?Math.sign(rz)*Math.max(0,d/2-.55):-Math.sign(rz)*Math.max(0,d/2-.75));
    if(big){g.mat(LAY.wood,WOOD2);for(let i=0;i<4;i++)g.box(px,h-.09,pz-d/2+(i+.5)*d/4,w+.08,.09,d/4-.012);g.mat(LAY.wood,WOOD);for(const s of[-1,1])g.box(px+s*(w/2-.10),0,pz,.16,h-.09,d);}else{g.mat(LAY.wood,WOOD2);g.lathe(px,pz,[[.40,h-.08],[.42,h-.07],[.42,h],[.0,h]],20);g.mat(LAY.wood,WOOD);g.lathe(px,pz,[[.11,.1],[.11,h-.08]],10);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,c=Math.cos(a),s=Math.sin(a);bar(g,[px+c*.40,.03,pz+s*.40],[px+c*.10,h*.62,pz+s*.10],.07);bar(g,[px-c*.40,.05,pz-s*.40],[px+c*.40,.05,pz+s*.40],.07,.08);}}
    const st={k,x:px,y:h+Y0,z:pz,yaw,s:1,bronze:OEUVRES[k][2]};W.addStatue(st);put.push(st);cols.push([px,pz,Math.max(w,d)/2*(big?.92:1)]);}
  W.atelierStatues=put;
  // ---- coin de travail
  const table=(a,b,w,d,Y)=>{g.mat(LAY.wood,WOOD2);const c=Math.cos(Y),s=Math.sin(Y),q=(u,v)=>[a+u*c+v*s,b-u*s+v*c];for(let i=0;i<3;i++){const p=q(0,(i-1)*d/3);g.box(p[0],.80,p[1],w,.07,d/3-.01,Y);}g.mat(LAY.wood,WOOD);for(const u of[-1,1])for(const v of[-1,1]){const p=q(u*(w/2-.09),v*(d/2-.09));g.box(p[0],0,p[1],.10,.80,.10,Y);}{const p=q(0,0);g.box(p[0],.18,p[1],w-.1,.05,d-.12,Y);}
    for(let i=0;i<9;i++){const p=q((R()-.5)*(w-.3),(R()-.5)*(d-.2)),e=R()*6,l=.20+R()*.08;if(i%4===0){g.mat(LAY.wood,[.33,.22,.12]);bar(g,[p[0],.895,p[1]],[p[0]+Math.cos(e)*.24,.885,p[1]+Math.sin(e)*.24],.026);g.mat(LAY.marble,[.10,.10,.10]);bar(g,[p[0]-Math.sin(e)*.05,.90,p[1]+Math.cos(e)*.05],[p[0]+Math.sin(e)*.05,.90,p[1]-Math.cos(e)*.05],.055);}else{g.mat(LAY.marble,[.16,.16,.165]);bar(g,[p[0],.880,p[1]],[p[0]+Math.cos(e)*l,.880,p[1]+Math.sin(e)*l],.016);}}cols.push([a,b,Math.min(w,d)/2+.25]);};
  table(X(-HX+3.4),HZ-1.1,2.6,.95,0);table(X(-HX+1.2),-1.0,.95,2.4,0);cols.push([X(-HX+2.5),HZ-1.1,.6],[X(-HX+4.3),HZ-1.1,.6],[X(-HX+1.2),-1.7,.6],[X(-HX+1.2),-.3,.6]);
  for(const[a,b,w,h,d,Y]of[[-HX+3.6,-5.9,1.25,2.05,1.05,.2],[-HX+1.7,-7.4,1.3,.75,1.0,-.3],[-HX+4.6,-7.7,.8,1.15,.75,.6],[-HX+4.4,-.5,.75,.62,.6,.4]]){bloc(g,X(a),b,w,h,d,Y,R);cols.push([X(a),b,Math.max(w,d)/2+.08]);for(let i=0;i<70;i++){const e=R()*6.28,l=Math.max(w,d)/2+R()*R()*1.5,s=.02+R()*R()*.09;g.mat(LAY.marble,MAR);g.box(X(a)+Math.cos(e)*l,0,b+Math.sin(e)*l,s,s*.55,s*.8,R()*3);}}
  g.mat(LAY.wood,WOOD2);{const a=X(-HX+7.6);for(const s of[-1,1])bar(g,[a+s*.24,0,-HZ+1.0],[a+s*.2,4.3,-HZ+.08],.055,.07);for(let i=1;i<13;i++){const t=i/13;bar(g,[a-.23,4.3*t,-HZ+1.0-.92*t],[a+.23,4.3*t,-HZ+1.0-.92*t],.032);}} // echelle
  { const a=X(-HX+3.6),b=-5.9;g.mat(LAY.wood,WOOD);const T=[a,4.6,b];for(let i=0;i<3;i++){const e=i*2.094+.5;bar(g,[a+Math.cos(e)*1.5,0,b+Math.sin(e)*1.5],T,.13);cols.push([a+Math.cos(e)*1.5,b+Math.sin(e)*1.5,.12]);}g.mat(LAY.wood,[.42,.33,.20]);bar(g,T,[a,2.15,b],.035);g.lathe(a,b,[[.02,4.15],[.11,4.2],[.11,4.32],[.02,4.37]],10); } // chevre de levage
  const m=g.mesh(W.mCity),mo=o.mesh(W.mCity);for(const e of[m,mo]){e.castShadow=e.receiveShadow=true;scene.add(e);} m.position.y=Y0;m.updateMatrix();m.updateMatrixWorld(true);
  if(W.lampGlass){const p=[];const lg=new THREE.CylinderGeometry(.09,.07,.22,8);const M=new THREE.InstancedMesh(lg,W.lampGlass,(fermes.length-2)*2),T=new THREE.Matrix4();let i=0;for(const a of fermes.slice(1,-1))for(const s of[-1,1])M.setMatrixAt(i++,T.makeTranslation(a,5.6+Y0,s*DZ));M.frustumCulled=false;scene.add(M);W.atelierLamps=M;}
  const fen=[];for(const z of[-HZ-.4,HZ+.4])for(let i=0;i<9;i++){const c=X(-HX+(i+.5)*2*HX/9);fen.push([c-1.3,z,c+1.3,z]);}
  ajouter({nom:'Atelier du sculpteur',x0:X(-HX),x1:X(HX),z0:-HZ,z1:HZ,y:Y0,porte:D,seuil:[X(-HX)+.5,DZ],arrivee:ENTREE,obstacles:cols,fenetres:fen,objets:put.map(s=>({x:s.x,z:s.z,nom:OEUVRES[s.k][0]+' · '+OEUVRES[s.k][1]})),visibles:[m,W.atelierLamps].filter(Boolean)});
}
