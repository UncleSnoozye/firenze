// Chevaux d'attelage : releve 3D d'un vrai modele de cheval (tools/cheval_manege.py, sortie « trait »), articule dans le shader.
import * as THREE from 'three';
import { Mod, Lot, charge, matiere, peindre } from './modeles.js';
const EC=2.3,D=await charge('cheval_trait.bin');
// un cheval : aP = phase du pas, allure 0..1, encolure, balancement de queue. Genres 10 = queue, 11 = guides et traits (suivent la tete seulement)
const POSE=`attribute vec4 aP;
void rt(inout vec3 p,inout vec3 n,float a,float y,float z){ float c=cos(a),s=sin(a);vec2 d=p.yz-vec2(y,z);p.y=y+d.x*c+d.y*s;p.z=z+d.y*c-d.x*s;n.yz=vec2(n.y*c+n.z*s,n.z*c-n.y*s); }
void cheval(inout vec3 p,inout vec3 n,float genre){ vec3 o=p/${EC}+vec3(0.,.047,.52),r=o; float v=aP.y;
  if(genre>9.5&&genre<10.5){ float k=max(0.,.80-r.y),a=aP.w*smoothstep(0.,.45,k)+.05*v*sin(aP.x*12.566+k*4.)*k; o.x+=k*a;o.z-=k*(.06+.10*v)*smoothstep(0.,.3,k); }
  else { if(genre<10.5) for(int i=0;i<4;i++){ bool av=i<2;float sd=(i==1||i==3)?1.:-1.,w=.012+.06*smoothstep(.46,.62,r.y),z=av?(sd>0.?.79:.73):(sd>0.?.13:.22); float zone=smoothstep(-w,w,r.x*sd)*(av?step(.60,r.z):step(r.z,.46)); if(zone<=0.) continue;
      float q=fract(aP.x+(i==0?0.:i==1?.5:i==2?.75:.25)),A=av?.44:.40,a,g=0.; if(q<.62) a=mix(A,-A,q/.62); else { float k=(q-.62)/.38;a=mix(-A,A,k*k*(3.-2.*k));g=sin(k*3.14159);g*=g*.4+.6; }
      float base=av?(sd>0.?-.06:.06):(sd>0.?.08:-.08); a*=v;g*=v; float h=a+base*v,b,c; if(av){ h+=.22*g;b=-1.15*g;c=-.75*g; } else { h-=.24*g;b=.72*g;c=-1.05*g; } c-=a*(1.-g)*.75;
      if(av){ float hz=zone*(1.-smoothstep(.42,.60,r.y))*smoothstep(.62,.70,r.z); rt(o,n,c*zone*(1.-smoothstep(.075,.135,r.y)),.105,z-.045);rt(o,n,b*zone*(1.-smoothstep(.245,.345,r.y)),.295,z);rt(o,n,h*hz,.53,z+.02);o.y-=hz*.48*(1.-cos(a))*(1.-g); }
      else { float hz=zone*(1.-smoothstep(.43,.70,r.y-.18*clamp(r.z-.22,0.,1.)))*(1.-smoothstep(.30,.46,r.z)); rt(o,n,c*zone*(1.-smoothstep(.075,.135,r.y)),.105,z-.045);rt(o,n,b*zone*(1.-smoothstep(.255,.365,r.y)),.31,z-.055);rt(o,n,h*hz,.60,z+.06);o.y-=hz*.55*(1.-cos(a))*(1.-g); } }
    float t=((r.z-.86)*.27+(r.y-.62)*.31)/.169,e=smoothstep(.05,.85,t)*smoothstep(.50,.60,r.y); rt(o,n,e*aP.z,.64,.90); float y=e*(1.-v)*.16*sin(uTime*.37+aP.w*2.)*smoothstep(.95,1.25,r.z);o.x+=y*(r.z-.9);
    if(genre<9.5) o.x*=1.+.014*sin(uTime*1.7+v*uTime*2.)*smoothstep(.30,.42,r.z)*(1.-smoothstep(.62,.74,r.z))*smoothstep(.45,.55,r.y); }
  p=(o-vec3(0.,.047,.52))*${EC}; }
`;
const doux=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t);},CUIR=['#1c1310',{ro:.34}];
const MAT={robe:[[1,1,1],{k:'teinte',ro:.50}],sabot:['#2a211b',{ro:.45}],crin:['#17110d',{ro:.55}],queue:['#17110d',{ro:.55,k:10}],cuir:CUIR,or:['#b9924a',{me:.85,ro:.28}],oeil:['#0a0605',{ro:.05}]};
function corps(){ const m=new Mod(),ao=[]; for(const {k,p,n,f} of D){ const P=new Float32Array(f.length*3),N=new Float32Array(f.length*3);f.forEach((v,i)=>{for(let c=0;c<3;c++){P[i*3+c]=p[v*3+c]/10000;N[i*3+c]=n[v*4+c]/127;}ao.push(n[v*4+3]/127);}); const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));m.add(g,...MAT[k]);
    if(k==='robe') peindre(m,(x,y,z)=>{ const b=1-doux(.42,.86,y+.05*Math.sin(z*9+x*7)),nez=doux(1.58,1.84,z)*doux(1.9,1.7,y),t=(1-.80*b)*(1-.62*nez),v=1+.10*Math.sin(x*11+y*7)*Math.sin(z*8-y*5)+.10*doux(1.2,1.0,y); return [t*v,t*v*.98,t*v*.96]; }); }
  // traits jusqu'au palonnier, guides jusqu'aux mains du cocher
  const R={ro:.38,k:11,n:6}; for(const s of[-1,1]){ m.tube([[s*.345,1.27,.42],[s*.375,1.20,-.10],[s*.375,1.10,-.90],[s*.33,.98,-1.62]],.014,'#1c1310',{...R,s:6}).tube([[s*.105,1.63,1.68],[s*.19,1.70,1.20],[s*.235,1.74,.70],[s*.12,1.885,.13],[s*.08,1.80,-.85],[s*.06,1.80,-1.85]],.0075,'#1c1310',{...R,s:8}).tor(.032,.006,s*.105,1.62,1.68,'#b9924a',{me:.85,ro:.28,k:0,ry:Math.PI/2,m:5,n:14}).tor(.026,.006,s*.12,1.885,.13,'#b9924a',{me:.85,ro:.28,k:0,m:5,n:14}); }
  const g=m.geo(),c=g.attributes.aC; ao.forEach((a,i)=>{const e=.26+.74*Math.min(1,a*1.12);c.setXYZ(i,c.getX(i)*e,c.getY(i)*e,c.getZ(i)*e);}); return g; }
export const ROBES=[[.118,.054,.027],[.055,.030,.020],[.175,.078,.034],[.40,.385,.37]];
export class Chevaux extends Lot{ constructor(sc,cap){ super(sc,corps(),cap); this.p=new THREE.InstancedBufferAttribute(new Float32Array(cap*4),4);this.p.setUsage(THREE.DynamicDrawUsage);this.m.geometry.setAttribute('aP',this.p);
    this.m.material=matiere({key:'cheval',v:POSE,n:'vec3 pc_=position;cheval(pc_,objectNormal,aM.z);',p:'transformed=pc_;'}); const d=this.m.customDepthMaterial=new THREE.MeshDepthMaterial();d.side=THREE.DoubleSide;d.customProgramCacheKey=()=>'chevaldep';const h={value:0};this.h=h;
    d.onBeforeCompile=s=>{s.uniforms.uTime=h;s.vertexShader='uniform float uTime;attribute vec3 aM;\n'+POSE+s.vertexShader.replace('#include <begin_vertex>','vec3 pc_=position,nc_=vec3(0.,1.,0.);cheval(pc_,nc_,aM.z);vec3 transformed=pc_;');}; }
  poser(M,t,ph,v,tete,queue){ if(this.n>=this.cap)return; this.p.setXYZW(this.n,ph,v,tete,queue);this.mettre(M,t); } fin(){ super.fin();if(this.n)this.p.needsUpdate=true; } }
