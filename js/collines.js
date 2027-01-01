// Paysage autour du centre : reliefs reels de la conque florentine (sommets et cretes places a leurs coordonnees), peripherie, villas, cypres.
// Les lointains sont rapproches (rayon affiche < 4,9 km) mais gardent leur angle vrai vu de la ville.
import * as THREE from 'three';
import { U } from './materials.js';
import { PETIT } from './appareil.js';
import { W } from './world.js';
const ss=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x);};
const hs=(i,j)=>{let h=Math.imul(i,374761393)+Math.imul(j,668265263);h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g),a=hs(i,j),b=hs(i+1,j),c=hs(i,j+1),d=hs(i+1,j+1);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v;};
const fbm=(x,y,n)=>{let s=0,a=.5;for(let i=0;i<n;i++){s+=a*vn(x,y);const t=x*1.62-y*1.18+7.3;y=x*1.18+y*1.62+3.1;x=t;a*=.5;}return s;};
const cretes=(x,y,n)=>{let s=0,a=.5,p=1;for(let i=0;i<n;i++){let v=1-Math.abs(2*vn(x,y)-1);v*=v*p;p=Math.min(1,v*1.6);s+=a*v;const t=x*1.6-y*1.2+1.7;y=x*1.2+y*1.6+9.2;x=t;a*=.5;}return s;};
// cretes : suite de points [est km, nord km, altitude m], largeur km
const RELIEF=[
  [[[1.6,3.1,130],[2.6,3.9,250],[3.2,4.1,300],[4.0,3.9,320],[4.8,3.7,414],[5.8,3.2,300],[6.6,2.4,240],[7.0,1.5,190]],1.15],   // Fiesole, Monte Ceceri, Settignano
  [[[-1.2,3.6,120],[-.6,4.9,220],[.6,5.6,280],[1.6,6.6,330],[2.8,8.4,430]],1.3],                                              // Careggi, Montughi, Trespiano
  [[[-6.2,8.6,420],[-4.2,9.2,690],[-2.4,9.6,900],[-1.3,9.4,934],[.2,10.2,860],[2.0,11.6,640],[4.0,13,700],[6.4,14.2,815]],2.5], // Monte Morello, Monte Senario
  [[[7.2,7.4,430],[9.2,9,640],[12.4,12,992],[15,13.5,820]],2.8],                                                              // Monte Giovi
  [[[-9.4,12.4,560],[-9,15,780],[-8,18.5,916],[-7.6,22,900]],2.4],                                                            // Calvana
  [[[-30,17,1050],[-22,22,1200],[-14,27,1240],[-4,29,1180],[8,28,1240],[18,25,1350]],5],                                      // Apennin
  [[[.25,-.95,102],[.9,-1.0,112],[1.0,-1.5,150],[.5,-2.0,165],[-.1,-2.3,190],[-.4,-3.1,200],[-.2,-4.6,230]],.62],            // San Miniato, Arcetri, Pian dei Giullari
  [[[-1.7,-.75,112],[-2.1,-1.2,128],[-2.6,-2.0,165],[-3.4,-3.0,220]],.62],                                                    // Bellosguardo, Marignolle
  [[[2.6,-2.0,120],[3.6,-3.0,190],[4.6,-4.6,290]],.95],                                                                       // Ripoli
  [[[6.4,-3.6,320],[7.6,-3.0,460],[8.6,-2.6,557],[9.6,-3.4,480],[10.4,-5,420]],1.6],                                          // l'Incontro
  [[[-6,-7,250],[-3,-8.4,300],[0,-9,330],[3.5,-9,350],[7,-10,400]],2.6],                                                      // Impruneta
  [[[-8,-20,480],[0,-22,620],[8,-24,790],[14,-26,890]],4.5],                                                                  // Chianti
  [[[19,14,1100],[23,6,1350],[26,0,1500],[28,-6,1592],[30,-13,1450]],4.6],                                                    // Pratomagno
  [[[-21,12,320],[-22,4,560],[-21,-3,600],[-19,-10,420]],3.4]];                                                               // Montalbano
function altitude(e,n){ let h=0,m=0; for(const [L,w] of RELIEF){ let b=0; for(let i=0;i<L.length-1;i++){ const [ax,ay,ah]=L[i],[bx,by,bh]=L[i+1],dx=bx-ax,dy=by-ay,t=Math.max(0,Math.min(1,((e-ax)*dx+(n-ay)*dy)/(dx*dx+dy*dy))),d=Math.hypot(e-ax-dx*t,n-ay-dy*t)/w; if(d<2.6)b=Math.max(b,(ah+(bh-ah)*t-48)*Math.exp(-d*d*1.25)); } h=Math.max(h,b)+Math.min(h,b)*.28; m=Math.max(m,b); }
  if(h<1)return 48; const k=Math.min(1,h/70),R=cretes(e*.55+3,n*.55-8,5),r=cretes(e*2.1+31,n*2.1+17,4); return 48+h*(.60+.62*R)*(1-.10*k)+k*(26*(r-.35)+7*(fbm(e*9,n*9,3)-.45))*Math.min(1.7,.5+h/330); }
const VRAI=r=>r<1800?r:1800*Math.exp((r-1800)/1100);
export function hills(scene){ const [X0,X1,Y0,Y1]=[-860,850,-900,1020],[x0,x1,y0,y1]=W.bounds,bord=(x,y)=>Math.hypot(Math.max(x0-x,0,x-x1),Math.max(y0-y,0,y-y1)), /* le sol dessine va jusqu'a X0..Y1, la zone ou l'on marche s'arrete a W.bounds */ NA=PETIT?720:1440,NR=PETIT?72:112,R0=870,R1=4880;
  // l'Arno prolonge hors du plan : sorties est et ouest
  const bp=W.map.banks.flat(),moy=(f)=>{const q=bp.filter(f);return q.length?[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length]:null;}; const ex=Math.max(...bp.map(p=>p[0])),wx=Math.min(...bp.map(p=>p[0]));const E=moy(p=>p[0]>ex-30),O=moy(p=>p[0]<wx+30); const arno=[E&&[E,[E[0]+500,E[1]-130],[E[0]+1500,E[1]-60],[E[0]+3200,E[1]-500],[E[0]+7000,E[1]+300]],O&&[O,[O[0]-420,O[1]+260],[O[0]-1500,O[1]+900],[O[0]-3300,O[1]+1250],[O[0]-8000,O[1]+700]]].filter(Boolean);
  // entre le bord de la ville et la sortie du plan d'eau : axe et demi-largeur releves sur le plan d'eau lui-meme
  const lit_=[]; { const p=W.waterGeo.attributes.position.array,coupe=x=>{let a=1e9,b=-1e9;for(let i=0;i<p.length;i+=9)for(let k=0;k<3;k++){const u=i+k*3,v=i+(k+1)%3*3;if((p[u]-x)*(p[v]-x)<0){const y=-(p[u+2]+(p[v+2]-p[u+2])*(x-p[u])/(p[v]-p[u]));a=Math.min(a,y);b=Math.max(b,y);}}return b>a?[x,(a+b)/2,(b-a)/2]:null;}; for(const s of[-1,1]){const L=[];for(let x=560;x<=1460;x+=45){const c=coupe(s*x);if(c)L.push(c);}for(let i=0;i<L.length;i++){const a=L[Math.max(0,i-1)],b=L[Math.min(L.length-1,i+1)];L[i][3]=L[i][2]*Math.abs(b[0]-a[0])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1);}lit_.push(L);} }
  const dArno=(x,y)=>{let m=1e9;if(Math.abs(x)>520&&Math.abs(x)<1560)for(const L of lit_)for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t)-(a[3]+(b[3]-a[3])*t)+50);}for(const L of arno)for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy)));m=Math.min(m,Math.hypot(x-a[0]-dx*t,y-a[1]-dy*t));}return m;};
  const dehors=(x,y)=>Math.hypot(Math.max(X0-x,0,x-X1),Math.max(Y0-y,0,y-Y1));
  const sol=(x,y)=>{ const r=Math.hypot(x,y),R=VRAI(r),k=R/r,e=x*k,n=y*k,d=dehors(x,y); let h=altitude(e/1000,n/1000)-48;h*=ss(0,420,d); const f=dArno(e,n),q=1-ss(52,72,f); return {h:(h*(1-ss(160,60,f))+(d>0?-.6:-3)-q*6.2)/k,e,n,a:h,q}; };
  const nv=(NA+1)*(NR+1),P=new Float32Array(nv*3),T=new Float32Array(nv*4),I=new Uint32Array(NA*NR*6); let o=0; for(let j=0;j<=NR;j++){ const r=R0+(R1-R0)*Math.pow(j/NR,1.15); for(let i=0;i<=NA;i++,o++){ const a=i/NA*Math.PI*2,x=Math.cos(a)*r,y=Math.sin(a)*r,s=sol(x,y);P[o*3]=x;P[o*3+1]=s.h;P[o*3+2]=-y;T[o*4]=s.e;T[o*4+1]=s.n;T[o*4+2]=s.a;T[o*4+3]=s.q; } }
  o=0;for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){const a=j*(NA+1)+i,b=a+1,c=a+NA+1,d=c+1;I[o++]=a;I[o++]=c;I[o++]=b;I[o++]=b;I[o++]=c;I[o++]=d;}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('aT',new THREE.BufferAttribute(T,4));g.setIndex(new THREE.BufferAttribute(I,1));
  // normales calculees sur le relief vrai (non aplati)
  { const N=new Float32Array(nv*3),q=i=>[T[i*4],T[i*4+2],-T[i*4+1]]; for(let j=0;j<=NR;j++)for(let i=0;i<=NA;i++){ const c=j*(NA+1)+i,l=q(j*(NA+1)+(i+NA-1)%NA),r=q(j*(NA+1)+(i+1)%NA),b=q(Math.max(0,j-1)*(NA+1)+i),t=q(Math.min(NR,j+1)*(NA+1)+i),ax=r[0]-l[0],ay=r[1]-l[1],az=r[2]-l[2],bx=t[0]-b[0],by=t[1]-b[1],bz=t[2]-b[2]; let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,m=Math.hypot(x,y,z)||1;if(y<0)m=-m;N[c*3]=x/m;N[c*3+1]=y/m;N[c*3+2]=z/m; } g.setAttribute('normal',new THREE.BufferAttribute(N,3)); }
  const voile={uBr:{value:scene.fog?scene.fog.color:new THREE.Color(.4,.5,.6)}}; scene.userData.voile=voile;
  const brume=`{ float dv=length(vT.xy-cameraPosition.xz*vec2(1.,-1.)); vec3 ex=exp(-dv*vec3(.000030,.000044,.000066)); gl_FragColor.rgb=gl_FragColor.rgb*ex+uBr*vec3(.80,.90,1.06)*(1.-ex); }`;
  const mat=new THREE.MeshStandardMaterial({roughness:1,metalness:0,side:THREE.DoubleSide,fog:false,envMapIntensity:.55}); mat.onBeforeCompile=s=>{ Object.assign(s.uniforms,voile,{uNight:U.uNight}); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aT;varying vec4 vT;').replace('#include <begin_vertex>','#include <begin_vertex>\nvT=aT;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec4 vT;uniform vec3 uBr;uniform float uNight;
float hh(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vv(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
float fb(vec2 p){return vv(p)*.5+vv(p*2.13+7.)*.27+vv(p*4.31+3.)*.15+vv(p*8.7+1.)*.08;}
// couronnes d'arbres : x = relief, y = graine
vec2 arbre(vec2 p){vec2 i=floor(p),f=fract(p);float b=0.,s=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y),o=vec2(hh(i+c),hh(i+c+51.));float d=1.-length(c+.5+(o-.5)*.7-f)*1.35;if(d>b){b=d;s=o.x;}}return vec2(b,s);}`)
    .replace('#include <color_fragment>',`vec2 P=vT.xy;float alt=vT.z,D=length(P),pente=1.-abs(vNg.y),px=length(fwidth(P));
 float gr=fb(P*.0016),gm=fb(P*.0062+4.),gf=fb(P*.021);
 float foret=clamp(smoothstep(.36,.50,gr*.50+gm*.38+pente*.62+alt*.00062),0.,1.);
 vec2 pc=floor(P/vec2(120.,85.)+gr*3.);float cu=hh(pc);
 vec3 champ=mix(vec3(.30,.25,.135),vec3(.165,.165,.080),step(.35,cu)); champ=mix(champ,vec3(.235,.225,.125),step(.75,cu));
 vec2 rg=mat2(.8,.6,-.6,.8)*P;float ol=smoothstep(.45,.12,length(fract(P/8.)-.5))*step(.30,cu)*step(cu,.78)*smoothstep(5.,1.5,px); champ=mix(champ,vec3(.115,.135,.085),ol*.8);
 champ*=1.-.28*smoothstep(.3,.7,abs(fract(rg.x/3.)-.5)*2.)*step(.78,cu)*smoothstep(2.4,.8,px);
 champ=mix(champ,vec3(.13,.15,.09),.45*smoothstep(3.,14.,px)*step(.30,cu)*step(cu,.78));
 vec2 t1=arbre(P/9.),t2=arbre(P/31.);float lp=smoothstep(7.,2.,px),lg=smoothstep(26.,8.,px);
 vec3 bois=mix(vec3(.050,.068,.026),vec3(.092,.108,.040),mix(gf,t1.y,.5*lp))*mix(1.,.45+.95*t1.x,lp)*mix(1.,.72+.5*t2.x,lg); bois=mix(bois,vec3(.125,.125,.052),smoothstep(.52,.75,gm)*.45);
 vec3 co=mix(champ*(.8+.4*gf),bois,foret);
 co=mix(co,vec3(.036,.050,.020),smoothstep(.80,.92,vv(P*vec2(.012,.05)))*(1.-foret)*.8);
 co=mix(co,vec3(.27,.255,.185)*(.8+.4*gf),smoothstep(760.,1250.,alt+240.*(gm-.5))*.55);
 // peripherie : toits, cours, arbres
 float ville=(1.-smoothstep(10.,46.,alt+30.*(gm-.5)))*(1.-smoothstep(4200.,9500.,D+2600.*(gr-.5)));
 vec2 ur=mat2(.94,.34,-.34,.94)*P,ub=floor(ur/vec2(27.,19.)),uf=fract(ur/vec2(27.,19.));float uh=hh(ub);
 vec3 toits=mix(vec3(.36,.20,.13),vec3(.47,.31,.21),uh);toits*=.78+.34*step(.5,uf.y);toits=mix(toits,vec3(.42,.38,.31),step(.84,uh));float rue=max(step(.86,uf.x),step(.84,uf.y));vec3 urb=mix(toits,mix(vec3(.15,.145,.13),bois,step(.55,hh(ub+9.))),max(rue,step(uh,.20)));
 urb=mix(urb,vec3(.285,.215,.150),smoothstep(5.,18.,px));co=mix(co,urb,ville);
 co=mix(co,vec3(.060,.072,.052),vT.w);
 diffuseColor.rgb=co;`)
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 { vec2 c=floor(P/34.);float a=hh(c+3.),vl=max(ville,.13*(1.-smoothstep(260.,420.,alt)));float pt=smoothstep(.16,.03,length(fract(P/34.)-.5-.3*(vec2(hh(c),hh(c+7.))-.5)))*smoothstep(24.,9.,px)+.022*smoothstep(9.,24.,px); totalEmissiveRadiance+=vec3(1.,.62,.28)*step(1.-vl*.75,a)*pt*uNight*1.5; }`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(1.,.16,vT.w);').replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+brume)
    .replace('varying vec4 vT;','varying vec4 vT;varying vec3 vNg;'); s.vertexShader=s.vertexShader.replace('varying vec4 vT;','varying vec4 vT;varying vec3 vNg;').replace('vT=aT;','vT=aT;vNg=normal;'); };
  const M=new THREE.Mesh(g,mat);M.layers.enable(1);M.frustumCulled=false;scene.add(M);
  // ---- maisons de la peripherie et villas des collines ; cypres et pins
  const bloc=(()=>{ const p=[],c=[],q=(a,b,d,e,k)=>{for(const v of[a,b,d,a,d,e]){p.push(...v);c.push(k);}},t=(a,b,d,k)=>{for(const v of[a,b,d]){p.push(...v);c.push(k);}}; const x=.5,z=.5; for(const [a,b] of[[[-x,z],[x,z]],[[x,z],[x,-z]],[[x,-z],[-x,-z]],[[-x,-z],[-x,z]]])q([a[0],-.6,a[1]],[b[0],-.6,b[1]],[b[0],1,b[1]],[a[0],1,a[1]],0); const u=.54,h=1.22,r=.24; q([-u,.98,u],[u,.98,u],[r,h,0],[-r,h,0],1);q([u,.98,-u],[-u,.98,-u],[-r,h,0],[r,h,0],1);t([u,.98,u],[u,.98,-u],[r,h,0],1);t([-u,.98,-u],[-u,.98,u],[-r,h,0],1); const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aK',new THREE.Float32BufferAttribute(c,1));g.computeVertexNormals();return g; })();
  const mm=new THREE.MeshStandardMaterial({roughness:.95,fog:false,envMapIntensity:.7}); mm.onBeforeCompile=s=>{ Object.assign(s.uniforms,voile,{uNight:U.uNight}); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float aK;varying float vK;varying vec3 vL,vE;varying vec2 vT;varying float vG;').replace('#include <begin_vertex>','#include <begin_vertex>\nvK=aK;vL=position;vE=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vT=vec2(instanceMatrix[3].x,-instanceMatrix[3].z);vG=fract(instanceMatrix[3].x*.137+instanceMatrix[3].z*.071);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vK;varying vec3 vL,vE;varying vec2 vT;varying float vG;uniform vec3 uBr;uniform float uNight;float fen;').replace('#include <color_fragment>',`#include <color_fragment>
vec3 toit=mix(vec3(.34,.185,.115),vec3(.46,.29,.19),vG); vec2 q=vec2(abs(vL.x)>.499?vL.z*vE.z:vL.x*vE.x,vL.y*vE.y);vec2 f=fract(q/vec2(3.1,3.3)),i=floor(q/vec2(3.1,3.3));float w=length(fwidth(q)),net=smoothstep(2.6,.7,w); fen=step(.33,f.x)*step(f.x,.67)*step(.28,f.y)*step(f.y,.78)*step(0.,q.y)*step(vL.y,.96)*(1.-step(.5,vK)); diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.075,.070,.062),mix(.20,fen,net)),toit*(.90+.06*sin(vL.x*vE.x*2.1)*net),step(.5,vK)); fen*=net*step(.72,fract(sin(dot(i+floor(vG*91.),vec2(12.9,78.2)))*4375.5));`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.66,.33)*fen*uNight*.9;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+brume.replace('vT.xy','vT')); };
  const D=new THREE.Object3D(),col=new THREE.Color(),MUR=['#cdb48a','#d8c49d','#c9a878','#ded3b8','#c79f78','#d6cdb9','#b99a72'];let gr=11;const A=()=>{gr=(gr*16807)%2147483647;return gr/2147483647;};
  const mais=new THREE.InstancedMesh(bloc,mm,9000);let n=0; for(let t=0;t<60000&&n<9000;t++){ const a=A()*6.2832,r=880+Math.pow(A(),1.5)*2020,x=Math.cos(a)*r,y=Math.sin(a)*r,d=bord(x,y);if(d<150||dehors(x,y)<14&&W.treeList.some(t=>Math.abs(t[0]-x)<9&&Math.abs(t[1]+y)<9))continue;const s=sol(x,y);if(s.q>0||dArno(s.e,s.n)<95)continue; const plat=s.a<26;if(!plat&&(A()>.075||s.a>330))continue; if(plat&&r>2300&&A()<.5)continue; const k=r/VRAI(r),b=Math.round(fbm(x*.004,y*.004,2)*7)*.42+(A()<.5?0:Math.PI/2),L=plat?14+A()*24:12+A()*12,l=plat?11+A()*9:10+A()*5,h=plat?(r<1500?11+A()*9:9+A()*13):6.5+A()*4; let X=x,Y=y; if(plat){const c=Math.cos(b),q=Math.sin(b),u=Math.round((x*c+y*q)/27)*27,v=Math.round((y*c-x*q)/20)*20;X=u*c-v*q;Y=u*q+v*c;if(bord(X,Y)<150)continue;} D.position.set(X,sol(X,Y).h,-Y);D.rotation.set(0,b,0);D.scale.set(L*k,h*k,l*k);D.updateMatrix();mais.setMatrixAt(n,D.matrix);mais.setColorAt(n,col.set(MUR[(A()*7)|0]).multiplyScalar(.40));n++; } mais.count=n;(W.lointains=W.lointains||[]).push([mais,n]);
  // San Miniato al Monte : facade blanche et campanile, au-dessus de la ville
  { const pose=(e,no,L,h,l,b,c)=>{const s=sol(e,no);D.position.set(e,s.h,-no);D.rotation.set(0,b,0);D.scale.set(L,h,l);D.updateMatrix();mais.setMatrixAt(mais.count,D.matrix);mais.setColorAt(mais.count++,col.set(c));}; mais.count=Math.min(mais.count,8990); pose(960,-1270,22,19,46,.5,'#e8e4d8');pose(978,-1286,9,33,9,.5,'#b49b72');pose(925,-1300,48,13,22,.5,'#cbb58e'); }
  const arb=(prof,seg=6)=>{ const g=new THREE.LatheGeometry(prof.map(q=>new THREE.Vector2(q[0],q[1])),seg).toNonIndexed();g.computeVertexNormals();return g; }, vert=new THREE.MeshStandardMaterial({roughness:1,fog:false,flatShading:false,envMapIntensity:.6}); vert.onBeforeCompile=s=>{ Object.assign(s.uniforms,voile); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vT;varying float vH;').replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;vT=vec2(instanceMatrix[3].x,-instanceMatrix[3].z);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vT;varying float vH;uniform vec3 uBr;').replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=.55+.6*vH;').replace('#include <opaque_fragment>','#include <opaque_fragment>\n'+brume.replace('vT.xy','vT')); };
  const lots=[[arb([[0,0],[.10,.05],[.135,.25],[.12,.55],[.06,.85],[0,1]]),4200,'#2b3a1c',9,8,(s)=>s.a>14&&s.a<330],[arb([[.02,0],[.025,.58],[.36,.64],[.44,.76],[.28,.92],[0,1]],8),900,'#3f5426',11,7,(s)=>s.a<260],[arb([[.03,0],[.05,.2],[.36,.34],[.46,.58],[.32,.86],[0,1]],7),9000,'#46522b',6,7,()=>true]];
  for(const [g,cap,c,h0,dh,ok] of lots){ const m=new THREE.InstancedMesh(g,vert,cap);let k=0; for(let t=0;t<cap*8&&k<cap;t++){ const a=A()*6.2832,r=900+Math.pow(A(),1.4)*1560,x=Math.cos(a)*r,y=Math.sin(a)*r;if(bord(x,y)<135||dehors(x,y)<6)continue;const s=sol(x,y);if(s.q>0||!ok(s))continue; const rang=cap===4200?2+(A()*7|0):1,b=A()*6.28,e=r/VRAI(r); for(let i=0;i<rang&&k<cap;i++){const X=x+Math.cos(b)*i*6*e,Y=y+Math.sin(b)*i*6*e;if(bord(X,Y)<135||dehors(X,Y)<6)continue;const h=(h0+A()*dh)*e;D.position.set(X,sol(X,Y).h-.2,-Y);D.rotation.set(0,A()*6,0);D.scale.set(h,h,h);D.updateMatrix();m.setMatrixAt(k,D.matrix);m.setColorAt(k,col.set(c).multiplyScalar(.7+A()*.6));k++;} } m.count=k;(W.lointains=W.lointains||[]).push([m,k]);m.frustumCulled=false;m.layers.enable(1);scene.add(m); }
  mais.frustumCulled=false;mais.layers.enable(1);scene.add(mais); W.collines={M,mais}; }
