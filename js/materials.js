import { src, file, PETIT } from './appareil.js';
import * as THREE from 'three';
// ---- uniformes partages par tous les materiaux
export const U = { uTime:{value:0}, uTrou:{value:new THREE.Vector4()}, uHo:{value:new THREE.Vector4()}, uNight:{value:0}, uLamp:{value:null}, uLB:{value:new THREE.Vector4(0,0,1,1)}, uWind:{value:1}, uSky:{value:null}, uDist:{value:null}, uN:{value:null}, uDay:{value:1}, uLg:{value:Array.from({length:12},()=>new THREE.Vector4())}, uLr:{value:Array.from({length:12},()=>new THREE.Vector4())} };
// 0-16 : couches de texture ; 7,8,17,18 : matieres calculees (voir TL)
export const LAY = { plaster:0, ashlar:1, rustic:2, oldstone:3, marble:4, duomo:5, frieze:6, bands:7, paving:8, asphalt:9, grass:10, roof:11, bark:12, wood:13, carved:14, brick:15, stain:16, bronze:17, slabs:18 };
const SCALE = [2.6,1.25,2.3,2.3,2.6,6.6,.9,2.6,1.25,4,3,2.4,1.6,2,1,2.1,3.1];
const FILES = ['rough_plaster_broken','rock_surface','quarry_wall','medieval_blocks_05','fi_marble','fi_panels','fi_frieze',null,null,null,'leafy_grass','clay_roof_tiles_02','bark_platanus',null,'fi_carved','red_brick_plaster_patch_02','worn_mossy_plasterwall'];
// rend la memoire d'une texture calculee des qu'elle est sur la carte graphique (fonction a part : aucune fermeture ne garde les donnees)
export const libereTex=t=>{ t.onUpdate=()=>{t.image.data=null;};return t; };
export const rouge=d=>{ const o=new Uint8Array(d.length/4);for(let i=0;i<o.length;i++)o[i]=d[i*4];return o; };
export const loadImg = u => new Promise((ok,ko)=>{ const i=new Image(); i.onload=()=>ok(i); i.onerror=()=>ko(new Error('image '+u)); i.src=src(u); });
const canvas=(s,h=s)=>{ const c=document.createElement('canvas'); c.width=s;c.height=h; return [c,c.getContext('2d',{willReadFrequently:true})]; };
export function rng(seed){ let a=(seed*2654435761)>>>0; return ()=>{ a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296; }; }
function speckle(g,s,n,a,seed=1){ const r=rng(seed); for(let i=0;i<n;i++){ const v=r()<.5?0:255; g.fillStyle=`rgba(${v},${v},${v},${a*r()})`; const w=1+r()*r()*s/28; g.fillRect(r()*s,r()*s,w,w*(.4+r())); } }
function pattern(kind,s){
  const [c,g]=canvas(s),[d,h]=canvas(s); const f=(x,y,w,hh,col,lv)=>{ g.fillStyle=col;g.fillRect(x*s,y*s,w*s,hh*s); h.fillStyle=`rgb(${lv},${lv},${lv})`;h.fillRect(x*s,y*s,w*s,hh*s); };
  if(kind==='asphalt'){ f(0,0,1,1,'#6d6b68',128); speckle(g,s,26000,.35,5); speckle(h,s,26000,.5,5); return [c,d]; }
  else if(kind==='wood'){ f(0,0,1,1,'#8a6a4c',128); const r=rng(9); for(let i=0;i<8;i++){ const v=90+r()*60|0; f(i/8,0,1/8,1,`rgb(${v+30},${v},${v-28})`,140); f(i/8,0,.008,1,'#2c2018',20); for(let k=0;k<40;k++){ g.fillStyle=`rgba(30,18,8,${r()*.22})`; g.fillRect((i/8+r()/8)*s,0,1+r()*2,s); } } return [c,d]; }
}
function heightToNormal(ctx,s,k){ const a=ctx.getImageData(0,0,s,s).data,o=new Uint8Array(s*s*2); for(let y=0;y<s;y++)for(let x=0;x<s;x++){ const p=(X,Y)=>a[(((Y+s)%s)*s+(X+s)%s)*4]; const dx=(p(x-1,y)-p(x+1,y))/255*k,dy=(p(x,y+1)-p(x,y-1))/255*k,l=1/Math.hypot(dx,dy,1); o[(y*s+x)*2]=(dx*l*.5+.5)*255;o[(y*s+x)*2+1]=(dy*l*.5+.5)*255; } return o; }
export async function buildArrays(S,progress){
  const n=SCALE.length; let D=new Uint8Array(S*S*4*n), M=new Uint8Array(S*S*4*n); const mean=new Float32Array(n*3).fill(1), L=v=>Math.pow(v/255,2.2);
  const [c,g]=canvas(S); g.setTransform(1,0,0,-1,0,S); // v vers le haut
  const read=i=>{ g.clearRect(0,0,S,S); g.drawImage(i,0,0,S,S); return g.getImageData(0,0,S,S).data; };
  const avg=(d,l)=>{ const m=[0,0,0]; for(let i=0;i<d.length;i+=64) for(let k=0;k<3;k++) m[k]+=L(d[i+k]); for(let k=0;k<3;k++) mean[l*3+k]=m[k]/(d.length/64); };
  await file(FILES,PETIT?3:16,async(f,l)=>{ if(!f) return; const im=await Promise.all(['diff','nor','arm'].map(k=>loadImg(`assets/textures/${f}_${k}.jpg`)));
    const o=S*S*4*l; let d=read(im[0]); D.set(d,o); avg(d,l);
    d=read(im[1]).slice(); const a=read(im[2]); for(let i=0;i<d.length;i+=4){ M[o+i]=d[i];M[o+i+1]=d[i+1];M[o+i+2]=a[i+1];M[o+i+3]=a[i]; } progress&&progress(); });
  for(const [k,l] of [['asphalt',9],['wood',13]]){ const [a,b]=pattern(k,S); const o=S*S*4*l; const d=a.getContext('2d').getImageData(0,0,S,S).data; D.set(d,o); avg(d,l); const nn=heightToNormal(b.getContext('2d'),S,k==='asphalt'?1.6:2.2),ro=k==='asphalt'?225:150; for(let i=0;i<S*S;i++){ M[o+i*4]=nn[i*2];M[o+i*4+1]=nn[i*2+1];M[o+i*4+2]=ro;M[o+i*4+3]=255; } }
  mean.set([1,1,1],15); mean.set([1,1,1],18); // panneaux et mosaiques : couleurs propres
  const mk=(d,srgb)=>{ const t=new THREE.DataArrayTexture(d,S,S,n); t.format=THREE.RGBAFormat;t.type=THREE.UnsignedByteType;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.needsUpdate=true;libereTex(t); return t; };
  const nt=new THREE.Texture(await loadImg('assets/textures/fi_noise.png')); nt.wrapS=nt.wrapT=THREE.RepeatWrapping;nt.anisotropy=4;nt.premultiplyAlpha=false;nt.needsUpdate=true; U.uN.value=nt;
  const tD=mk(D,true),tM=mk(M,false);D=M=null;
  return { uD:{value:tD}, uM:{value:tM}, uMean:{value:mean}, uScale:{value:new Float32Array(SCALE)} };
}
// ---- patch commun : position monde, lanternes, lumiere du ciel par rue, poussiere
export const SKYF=`
  float skyV(vec3 w,vec3 n){ if(w.x>uLB.x+1./uLB.z+60.) return .36+.03*clamp(w.y,0.,8.); vec4 k=texture2D(uSky,(vec2(w.x,-w.z)+vec2(n.x,-n.z)*1.4-uLB.xy)*uLB.zw); float v=mix(k.r,k.g,clamp(w.y/8.,0.,1.)); return mix(v,1.,smoothstep(8.,max(10.,k.b*64.+2.),w.y)); }`;
export function lit(mat,{v='',vm='',f='',map='',nor='',rough='',metal='',emi='',ao='1.',dirt=0,uni={},key='',after}={}){
  mat.customProgramCacheKey=()=>'lit'+key+dirt;
  mat.onBeforeCompile=s=>{ Object.assign(s.uniforms,U,uni);
    s.vertexShader='varying vec3 vW;uniform float uTime;\n'+v+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
      vec4 w_=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;
      #endif
      vW=(modelMatrix*w_).xyz;`).replace('#include <begin_vertex>','#include <begin_vertex>\n'+vm);
    let F='varying vec3 vW;uniform float uNight,uTime,uDay;uniform sampler2D uLamp,uSky,uDist,uN;uniform vec4 uLB,uHo,uLg[12],uLr[12];\nfloat ho_=0.,hb_=0.;float etg(float y){ return step(4.6,y)+step(8.17,y)+step(11.52,y); }\n'+SKYF+'\n'+f+'\n'+s.fragmentShader;
    if(map) F=F.replace('#include <map_fragment>',map); if(nor) F=F.replace('#include <normal_fragment_maps>',nor);
    if(rough) F=F.replace('#include <roughnessmap_fragment>',rough); if(metal) F=F.replace('#include <metalnessmap_fragment>',metal);
    const D=dirt?`{ vec2 dq=vec2(vW.x+vW.z*.83,vW.y); vec4 dn=texture2D(uN,dq*.7); diffuseColor.rgb*=mix(1.,.55+.85*dn.r,${dirt.toFixed(2)})*(1.-${(dirt*.55).toFixed(2)}*exp(-2.6*max(vW.y,0.)/(.3+dn.g)));${dirt>.5?' roughnessFactor=clamp(roughnessFactor+(dn.r-.5)*.35,.05,1.);':''} }`:'';
    F=F.replace('#include <emissivemap_fragment>',`${emi}${D}
      { vec2 hq=vW.xz-uHo.xy; float ha=hq.x*uHo.z-hq.y*uHo.w; hb_=hq.x*uHo.w+hq.y*uHo.z; if(hb_<-.27&&hb_>-10.25&&ha<13.95&&ha>-13.93-.5303*hb_&&vW.y<14.62&&(vW.y>4.62||abs(ha)<1.40&&vW.y<3.3)&&vW.x<900.) ho_=1.; }
      { vec4 lq=texture2D(uLamp,(vec2(vW.x,-vW.z)-uLB.xy)*uLB.zw); if(vW.x>uLB.x+1./uLB.z+60.){ vec2 e=vec2(mod(vW.x-1000.+2.87,5.73)-2.87,abs(vW.z)-4.3); lq=vec4(.13+.27*exp(-dot(e,e)*.13),0.,0.,1.); } if(vW.x>8550.){ lq=vec4(0.); vec3 nl=inverseTransformDirection(normal,viewMatrix),so=vec3(0.); for(int i=0;i<12;i++){ vec4 g_=uLg[i]; if(g_.w==0.)continue; vec4 b_=uLr[i]; vec2 m_=min(vW.xz-b_.xy,b_.zw-vW.xz); float in_=.10+.90*smoothstep(-.9,.25,min(m_.x,m_.y)); vec3 d_=g_.xyz-vW; float l2=dot(d_,d_),nd=dot(nl,d_)*inversesqrt(l2+.01); if(g_.w>0.) so+=vec3(1.,.70,.40)*g_.w*(.30+.70*max(0.,nd))/(1.+.85*l2)*in_*(uNight*1.15+.10); else so+=vec3(.86,.94,1.)*-g_.w*max(0.,.22+.78*nd)/(1.6+.55*l2)*in_*uDay*.40; } totalEmissiveRadiance+=diffuseColor.rgb*(so+vec3(1.,.88,.74)*(.03+.03*uDay)); }
        if(ho_>.5){ lq=vec4(0.); vec3 nl=inverseTransformDirection(normal,viewMatrix),so=vec3(0.); float et=etg(vW.y); for(int i=0;i<12;i++){ vec4 g_=uLg[i]; if(g_.w<=0.||etg(g_.y)!=et)continue; vec4 b_=uLr[i]; vec2 m_=min(vW.xz-b_.xy,b_.zw-vW.xz); float in_=.06+.94*smoothstep(-.5,.1,min(m_.x,m_.y)); vec3 d_=g_.xyz-vW; float l2=dot(d_,d_); so+=vec3(1.,.72,.43)*g_.w*(.34+.66*max(0.,dot(nl,d_)*inversesqrt(l2+.01)))/(1.+.80*l2)*in_; }
          float jr=vW.y>4.6?exp(hb_*.27):exp(hb_*.45); totalEmissiveRadiance+=diffuseColor.rgb*(so*(uNight*.86+uDay*.80)+vec3(1.,.76,.50)*(.07+.13*uNight+.06*uDay)+vec3(1.,.95,.88)*uDay*jr*(.62+.50*max(0.,nl.y)+.34*(1.-abs(nl.y)))); }
        float hy=max(0.,vW.y-4.2)/5.; vec3 nL=inverseTransformDirection(normal,viewMatrix); float my=vW.y/19.; vec3 lE=vec3(1.,.60,.28)*lq.r*lq.r*1.7*exp(-hy*hy)+vec3(1.,.70,.42)*lq.g*lq.g*.62*exp(-my*my)*(.72+.28*abs(nL.y))+vec3(1.,.74,.46)*lq.b*lq.b*smoothstep(.3,5.,vW.y)*(.10+.34*exp(-vW.y/30.))*(1.-.6*max(0.,nL.y)); totalEmissiveRadiance+=diffuseColor.rgb*uNight*lE/(1.+.85*lE.r); float mg=vW.y<3.7&&ho_<.5?texture2D(uSky,(vec2(vW.x,-vW.z)+vec2(nL.x,-nL.z)*.9-uLB.xy)*uLB.zw).a:0.; if(mg>.01) totalEmissiveRadiance+=diffuseColor.rgb*smoothstep(.0,1.,mg)*vec3(1.,.88,.72)*(.30+.22*max(0.,nL.y)+.10*(1.-abs(nL.y))*smoothstep(.2,2.6,vW.y))*(uDay*1.15+uNight*.42); }`);
    F=F.replace('#include <aomap_fragment>',`{ float ao_=${ao}, sv=ho_>.5?.02+.30*exp(hb_*.40):skyV(vW,inverseTransformDirection(normal,viewMatrix)); float k=mix(ho_>.5?.30:.46,1.16,sv)*ao_; reflectedLight.indirectDiffuse*=k; reflectedLight.indirectSpecular*=mix(.12,1.,sv)*ao_*ao_; reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.74,.50)*uDay*(1.-sv)*.42*ao_; }`);
    s.fragmentShader=F; after&&after(s); };
  return mat; }
const N_=SCALE.length;
// bibliotheque : pierres tracees une a une, textures sans repetition visible
export const ARR=`uniform highp sampler2DArray uD,uM;uniform vec3 uMean[${N_}];uniform float uScale[${N_}];
float h2(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
#define TGD(t,p) textureGrad(uD,vec3(p,float(t)),gx,gy)
#define TGM(t,p) textureGrad(uM,vec3(p,float(t)),gx,gy)
struct Bk{ float id,d; vec2 n; };
float by(float r){ return r+.34*(h2(vec2(r,3.7))-.5); }
float bx(float c,float r){ return c+.46*(h2(vec2(c,r+.5))-.5); }
Bk blk(vec2 p,vec2 s,float irr){ p+=(texture2D(uN,p*.37).rg-.5)*irr; float q=p.y/s.y,r=floor(q); if(q<by(r))r-=1.; else if(q>=by(r+1.))r+=1.;
  float sx=s.x*(.72+.62*h2(vec2(r,9.1))),x=p.x/sx+h2(vec2(r,1.3))*9.,c=floor(x); if(x<bx(c,r))c-=1.; else if(x>=bx(c+1.,r))c+=1.;
  float dl=(x-bx(c,r))*sx,dr=(bx(c+1.,r)-x)*sx,db=(q-by(r))*s.y,dt=(by(r+1.)-q)*s.y; Bk b; b.id=h2(vec2(c+.5,r+.25)); b.d=min(min(dl,dr),min(db,dt)); b.n=b.d==dl?vec2(-1,0):b.d==dr?vec2(1,0):b.d==db?vec2(0,-1):vec2(0,1); return b; }
void nt2(int t,vec2 p,vec2 gx,vec2 gy,out vec4 c,out vec4 m){ float k=texture2D(uN,p*.13).r*7.,i=floor(k),f=fract(k); vec2 a=p+sin(vec2(3.,7.)*i)*.5,b=p+sin(vec2(3.,7.)*(i+1.))*.5; vec4 ca=TGD(t,a),cb=TGD(t,b); float w=smoothstep(.25,.75,f-.35*dot(ca.rgb-cb.rgb,vec3(.33))); c=mix(ca,cb,w); m=mix(TGM(t,a),TGM(t,b),w); }
// matiere ly au point uv (metres) -> couleur, normale tangente, rugosite, occlusion, metal
void surf(int ly,vec2 uv,vec3 tint,float seed,float hY,float wall,float top,out vec3 al,out vec2 nn,out float rg,out float ao,out float mt){
  vec2 dx=dFdx(uv),dy=dFdy(uv); float fw=max(length(dx),length(dy)); float near=1.-smoothstep(.006,.05,fw); vec4 n0=texture2D(uN,uv*.071+seed),n1=texture2D(uN,uv*.43+seed*3.); vec4 tc,tm; vec2 gx,gy; mt=0.; nn=vec2(0.); float jt=0.,dirt=.08+.44*pow(fract(seed*7.31+.13),1.7); if(ly!=0&&ly!=3&&ly!=1&&ly!=2) dirt=.55;
  int tl=ly==7||ly==18?4:ly==8?1:ly==17?14:ly; float sc=1./uScale[tl]; gx=dx*sc;gy=dy*sc; vec3 mean=uMean[tl];
  if(ly==1||ly==2||ly==8||ly==18||ly==7){
    vec2 s=ly==1?vec2(.86,.40):ly==2?vec2(1.05,.52):ly==8?vec2(.84,.50):ly==18?vec2(1.5,.80):vec2(1.35,.42); float jw=ly==1?.012:ly==2?.035:ly==8?.011:.006, irr=ly==1?.006:ly==2?.03:ly==8?.0085:.0; Bk b=blk(uv,s,irr); if(ly==7){ float q=uv.y/s.y,r=floor(q); b.d=min(b.d,min(fract(q),1.-fract(q))*s.y); }
    vec2 p=uv*sc+vec2(37.3,19.7)*b.id*3.; if(ly!=8&&b.id>.5){ p.x=-p.x;gx.x=-gx.x;gy.x=-gy.x; } tc=TGD(tl,p);tm=TGM(tl,p); vec2 q=tm.xy*2.-1.; if(ly!=8&&b.id>.5)q.x=-q.x;
    jt=(1.-smoothstep(jw*.5,jw*.5+max(fw,jw*(ly==8?.18:.45)),b.d))*min(1.,jw*1.3/max(fw,1e-4)); al=tint*(ly==1||ly==2?mix(vec3(1.),tc.rgb/mean,mix(.34,.80,near)):tc.rgb/mean); float bw=ly==2?.055:ly==8?.012*(.5+1.6*n1.g):ly==1?.010:.006;
    nn=q*(ly==2?1.5:ly==8?.42:ly==1?1.15:.6)+b.n*(ly==2?1.5:ly==8?.55:.8)*exp(-b.d/bw)*min(1.,bw/max(fw*.6,1e-4))+(vec2(h2(vec2(b.id,1.)),h2(vec2(b.id,2.)))-.5)*(ly==8?.022:ly==2?.12:.05);
    float grv=0.; if(ly==8){ vec4 q2=TGM(2,p*.53+.2); float id2=fract(b.id*13.7),wr=smoothstep(.30,.72,n1.r*.6+n0.g*.5); nn+=(q2.xy*2.-1.)*(.12+.34*wr); tm.b=mix(tm.b,.60+.30*n1.r-.12*wr,.7);
      float am=(1.-.85*wr)*step(id2,.80)*smoothstep(.012,.05,b.d); float sp=.034+.018*fract(b.id*5.3); vec2 dr=id2<.30?vec2(.707,.707):id2<.52?vec2(.707,-.707):id2<.66?vec2(fract(uv.x/.36)<.5?.707:-.707,.707):vec2(.08,.997); float ph=(dot(uv,dr)+(n1.r-.5)*.02)/sp*6.2832, ff=1.-smoothstep(sp*.22,sp*.55,fw); nn+=dr*cos(ph)*.42*am*ff; grv=(.5-.5*sin(ph))*am*ff;
      float pk=texture2D(uN,uv*1.35+b.id).a; if(id2>.80){ float k2=smoothstep(.62,.80,pk)*(1.-smoothstep(.004,.016,fw)); grv=k2*.8; } }
    float v=b.id*2.-1.; al*=1.+v*(ly==8?.11:ly==18?.09:.27); al*=mix(vec3(1.),fract(b.id*7.7)>.5?vec3(1.07,1.,.90):vec3(.95,1.,1.05),ly==18||ly==7?.5:ly==8?.45:1.); if(ly==8){ float q3=fract(b.id*31.3); al*=vec3(.87,.87,.885)*(q3>.95?vec3(1.15,1.11,1.03):q3>.86?vec3(1.07,1.05,1.01):q3<.07?vec3(.80,.80,.82):vec3(1.)); al*=1.-.30*grv; al*=1.+.20*exp(-b.d/.02)*(1.-jt)*n1.r; }
    if(ly==7){ float od=step(.5,fract(floor(uv.y/s.y)*.5+.01)); al=mix(al,vec3(.105,.145,.122)*(.65+.7*n1.r)*(tc.rgb/mean),od); }
    if(ly==2) ao=1.; al=mix(al,al*(ly==8?vec3(.30,.29,.27):ly>6?vec3(.45,.42,.37):vec3(.30,.27,.23)),jt); tm.a*=1.-.5*jt; tm.b=mix(tm.b,1.,jt);
    if(ly==8){ float ms=smoothstep(.50,.80,n0.g)*(1.-smoothstep(.004,.009,b.d)); al=mix(al,vec3(.060,.075,.026),ms*.5); }
  } else if(ly==0||ly==3||ly==11||ly==10||ly==16){ nt2(tl,uv*sc,gx,gy,tc,tm); al=tint*mix(vec3(dot(tc.rgb,vec3(.33))/dot(mean,vec3(.33))),tc.rgb/mean,.8); if(ly==0) al=mix(tint,al,.30+.30*dirt); if(ly==3){ al=mix(tint,al,mix(.42,.66,near)); tm.a=mix(1.,tm.a,.75); } nn=(tm.xy*2.-1.)*(ly==0?.80:1.5); }
  else { vec2 p=uv*sc; tc=TGD(tl,p);tm=TGM(tl,p); al=tint*(ly==4?mix(vec3(1.),mix(vec3(dot(tc.rgb,vec3(.33))/dot(mean,vec3(.33))),tc.rgb/mean,.45),.55):ly==9?mix(vec3(1.),tc.rgb/mean,.22+.16*near):tc.rgb/mean); nn=(tm.xy*2.-1.)*(ly==4?.8:ly==9?.45:1.35); if(ly==4){ vec4 t2=TGD(4,p.yx*.61+.37); al*=mix(1.,dot(t2.rgb,vec3(.33))/dot(mean,vec3(.33)),.30); }
    if(ly==5){ float cl=h2(floor(vec2(uv.x/1.1,uv.y/3.3))); al*=.86+.26*cl; { float gl=dot(al,vec3(.33)),gg=smoothstep(.01,.06,al.g-al.r*.92)*(1.-smoothstep(.10,.30,gl)); al=mix(al,al*1.55+vec3(.030,.040,.034),gg); al=mix(al,min(al*1.16,vec3(.86)),1.-gg); } al*=mix(vec3(1.),vec3(1.05,1.,.92),fract(cl*9.)); } if(ly==17){ mt=.88; al=tint*mix(.35,1.25,tm.a*tm.a); tm.b=.26+.35*n1.r; } }
  ao=tm.a; rg=tm.b;
  // enduit tombe : briques apparentes
  if(ly==0&&seed>.74){ float pt=texture2D(uN,uv*.029+seed*5.).g; float m=smoothstep(.93,.945,pt*.80+n1.r*.13+.16*exp(-hY*.45)*wall); if(m>.003){ float s2=1./uScale[15]; gx=dx*s2;gy=dy*s2; vec4 b=TGD(15,uv*s2),bm=TGM(15,uv*s2); al=mix(al*(1.-.45*smoothstep(0.,.5,m)),b.rgb*vec3(.72,.68,.62),m); nn=mix(nn,(bm.xy*2.-1.)*1.6,m); rg=mix(rg,.95,m); ao*=mix(1.,bm.a*.85,m); } }
  // toits : chaque tuile a sa teinte, puis usure, coulures dans la pente, lichens et reprises ; aucun motif ne se repete
  if(ly==11){ vec2 r2=mat2(.8,-.6,.6,.8)*uv+seed*31.; float b0=vn(r2*.045),b1=vn(uv*.17+seed*17.),b2=vn(r2*.62),b3=vn(uv*2.3+seed*7.); float cx=floor(uv.x/.215),rw=floor(uv.y/.37+h2(vec2(cx,seed))*.35),id=h2(vec2(cx,rw)+floor(seed*97.)),i2=h2(vec2(rw,cx)*1.7+3.1); float kf=1.-smoothstep(.07,.26,fw),km=1.-smoothstep(.35,1.2,fw);
    al*=vec3(1.05,.92,.76); al*=(.66+.46*b0+.24*b1)*mix(1.,.80+.40*b2,km)*mix(1.,.80+.42*b3,kf); vec3 tq=id>.93?vec3(1.42,1.22,1.00):id>.80?vec3(1.16,1.04,.92):id<.10?vec3(.52,.50,.50):id<.24?vec3(.74,.72,.72):vec3(.92+.22*i2,.94+.12*i2,.95); al*=mix(vec3(1.),tq,kf*.9);
    float st=vn(vec2(uv.x*2.6+seed*11.,uv.y*.16))*.65+vn(vec2(uv.x*7.1,uv.y*.42+seed*3.))*.35; bool cup=top>6.5&&top<7.5; al*=1.-(cup?.06:.24)*smoothstep(.52,.86,st)*mix(.35,1.,km); float li=smoothstep(.58,.84,b1*.45+b2*.38+b3*.25*kf+.06); al=mix(al,mix(vec3(.105,.105,.080),vec3(.215,.205,.150),b3),li*(cup?.16:.62)); al=mix(al,vec3(dot(al,vec3(.36)))*vec3(1.08,1.,.88),.12+.30*smoothstep(.55,.9,b0)); rg=mix(rg,.95,.5); ao*=mix(.92,.72+.28*smoothstep(0.,.18,abs(fract(uv.x/.215)-.5)),kf);
    // coupoles : carreaux plats de terre cuite, poses par assises, teintes melees
    if(cup){ vec2 cg=uv/vec2(.42,.34); cg.x+=.5*mod(floor(cg.y),2.); vec2 ci=floor(cg),cf=abs(fract(cg)-.5); float k0=h2(ci+floor(seed*97.)),k1=h2(floor(cg/vec2(9.,5.))+5.); float kc=1.-smoothstep(.12,.55,fw); vec3 tc=k0>.88?vec3(1.36,1.24,1.02):k0<.16?vec3(.62,.60,.62):vec3(.90+.24*h2(ci+9.),.90+.20*h2(ci+9.),.90); vec3 fd=vec3(.500,.262,.150)*(.86+.22*b0+.12*b1); al=mix(fd*(.90+.18*k1),fd*tc*(.92+.16*k1),kc); al*=mix(1.,.55+.45*smoothstep(.0,.07,.5-max(cf.x,cf.y)),kc); nn*=.25; ao=mix(1.,.86+.14*ao,kc); rg=.86; } }
  // macro-variations, grain et normale de detail
  if(ly!=17&&ly!=10){ float k=ly==5||ly==6||ly==14||ly==4||ly==18||ly==7?.55:1.; if(ly==0) k=.13+.24*dirt; if(ly==1||ly==2||ly==3) k=.48; if(ly==4||ly==14||ly==18) k=.20; if(ly==5||ly==6) k=.28; if(ly==11) k=.12; al*=1.+((n0.r-.5)*.58+(n1.r-.5)*.40)*k; float gr=texture2D(uN,uv*1.9).a; al*=1.+(gr-.5)*(ly==0?.20:.30)*near; vec2 dg=dx*1.9,dh=dy*1.9; vec2 dt=textureGrad(uM,vec3(uv*1.9,1.),dg,dh).xy*2.-1.; nn+=dt*near*(ly==8?.22:k<1.?.45:.75); rg=clamp(rg+(n1.r-.5)*.34+(gr-.5)*.16*near,.16,1.); }
  // salissures des murs : crasse au pied, coulures, eclaboussures
  if(wall>.5&&ly!=17){ float amt=ly==4||ly==14||ly==5||ly==6?.42:ly==7||ly==18?.55:.30+.75*dirt; float g=exp(-2.4*max(hY,0.)/(.22+1.5*n0.r))*amt; float s3=1./uScale[16]; vec3 st=textureGrad(uD,vec3(uv*s3*.8+seed,16.),dx*s3*.8,dy*s3*.8).rgb; float sl=dot(st,vec3(.33))/dot(uMean[16],vec3(.33)); al*=mix(1.,clamp(sl,.35,1.5),(.10+.5*g)*amt);
    al*=mix(vec3(1.),vec3(.46,.42,.36),g*.85); al=mix(al,vec3(.055,.062,.030),smoothstep(.55,.95,g*(.55+n1.g))*(ly==4||ly==14||ly==5||ly==6?.22:.55)); float ck=texture2D(uN,vec2(uv.x*.61+seed,uv.y*.047+seed)).b; float tp=top>1.&&ly!=11?smoothstep(4.5,0.,top-hY):0.; al*=1.-smoothstep(.52-.2*tp,.98,ck)*(.24+.30*tp)*amt; if(top>1.&&ly!=11) al*=1.-.30*smoothstep(1.2,0.,top-hY); rg=min(1.,rg+.2*g); ao*=1.-.35*exp(-hY*7.)*step(0.,hY); }
}
`;
export function cityMaterial(arr){
  return lit(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0}),{key:'city',uni:arr,
    v:'attribute vec2 aUv;attribute vec4 aL;varying vec2 vU;varying vec4 vL;varying vec3 vNw;\n', vm:'vU=aUv;vL=aL;vNw=normal;',
    f:ARR+'uniform vec4 uTrou;varying vec2 vU;varying vec4 vL;varying vec3 vNw;\n',
    map:`if(uTrou.w>0.&&vW.y>.16&&vW.y<2.2){ vec2 q_=vW.xz-uTrou.xy; float c_=cos(uTrou.z),s_=sin(uTrou.z),b_=q_.x*s_+q_.y*c_; if(abs(q_.x*c_-q_.y*s_)<.865&&b_<.6&&b_>-1.1) discard; } int ly=int((vW.y<vL.z?vL.y:vL.x)+.5); float wall=step(abs(vNw.y),.35); vec3 al; vec2 nn; float rg,sao,mt; surf(ly,vU,diffuseColor.rgb,fract(vL.w*.37+vL.y*.13),vW.y,wall,vL.w,al,nn,rg,sao,mt);
      if(ly!=11&&vNw.y>.6){ vec4 q=texture2D(uN,vW.xz*.31); al*=.62+.55*q.r; if(vW.y<2.6&&vW.x<900.){ float ds=texture2D(uDist,(vec2(vW.x,-vW.z)-uLB.xy)*uLB.zw).r*4.; float e=exp(-ds*3.2); al*=mix(vec3(1.),vec3(.52,.48,.42),e*.8); sao*=1.-.45*e; } } diffuseColor.rgb=al;`,
    rough:`float roughnessFactor=rg;`, metal:'float metalnessFactor=mt;', ao:'sao',
    nor:`{ vec3 N=normalize(vNw); vec3 T=abs(N.y)>.98?vec3(1.,0.,0.):normalize(cross(vec3(0.,1.,0.),N)); vec3 Bt=cross(N,T); normal=normalize(mat3(viewMatrix)*(T*nn.x+Bt*nn.y+N)); }` });
}
export function groundMaterial(arr,layer,tint,rot=0){
  const m=new THREE.MeshStandardMaterial({color:tint,roughness:1});
  // sur les grandes places, le dallage suit la facade principale ; [cx,cz,angle,demi-longueur,demi-largeur]
  const ZP=[[-452,532,.55,95,46],[32,116,-.202,52,46],[508,199,-.515,88,40],[-480,-318,-.035,66,80],[55,-266,-.023,150,78],[-98,-62,-.02,52,44]]; const zone=rot&&layer===8,R=(k,v)=>rot?`{float c=cos(${k}rz),s=sin(${k}rz);${v}=mat2(c,-s,s,c)*${v};}`:''; const RZ=rot?`float rz=${rot.toFixed(3)};${zone?ZP.map(z=>`{vec2 e=vW.xz-vec2(${z[0].toFixed(1)},${z[1].toFixed(1)});float c=${Math.cos(z[2]).toFixed(4)},s=${Math.sin(z[2]).toFixed(4)};e=vec2(c*e.x-s*e.y,s*e.x+c*e.y);if(abs(e.x)<${z[3].toFixed(1)}&&abs(e.y)<${z[4].toFixed(1)})rz=${z[2].toFixed(3)};}`).join(''):''}`:'';
  return lit(m,{key:'ground'+layer+rot,uni:arr,f:ARR,ao:'sao',
    map:`const int ly=${layer}; vec2 g0=vec2(vW.x,-vW.z),q=g0; ${RZ} ${R('','q')} vec3 al; vec2 nn; float rg,sao,mt; surf(ly,q,diffuseColor.rgb,.21,9.,0.,0.,al,nn,rg,sao,mt);
      vec4 m0=texture2D(uN,g0*.0093),m1=texture2D(uN,g0*.057+.3),m2=texture2D(uN,g0*.61); float ds=texture2D(uDist,(g0-uLB.xy)*uLB.zw).r*4.;
      ${layer===8||layer===9?`al*=(.80+.42*m0.r)*(.86+.28*m1.r); float edge=exp(-1.9*ds/(.25+1.3*m1.g)); al*=mix(vec3(1.),vec3(.47,.44,.38),edge*.85); al=mix(al,vec3(.058,.068,.030),smoothstep(.55,.95,edge*(.5+m2.g))*.5); rg=min(1.,rg+.25*edge);
        float sp=smoothstep(.80,.86,m2.g*.55+m1.g*.45); al*=1.-.42*sp; float dr=smoothstep(.70,.95,m1.b*.5+m2.r*.5); al*=1.-.22*dr; float wr=smoothstep(.4,.75,m1.r)*smoothstep(.6,2.2,ds); rg=clamp(rg-.24*wr,.2,1.); sao*=1.-.38*exp(-ds*3.5);`:''}
      ${layer===10?`al=mix(al*mix(.6,1.35,m1.r),vec3(.17,.13,.075)*(.6+.8*m2.r),smoothstep(.62,.85,m1.g*.7+m2.r*.3)*.7);`:''}
      diffuseColor.rgb=al;`,
    rough:`float roughnessFactor=rg;`,
    nor:`{ ${R('-','nn')} float fd=1./(1.+length(vViewPosition)*.014); normal=normalize(mat3(viewMatrix)*vec3(nn.x*fd,1.,-nn.y*fd)); }` });
}
// ombres de contact au sol : lampadaires, arbres, meubles, pieds
export function contactMaterial(vertex,uni={},key='c'){
  return new THREE.ShaderMaterial({ transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,uniforms:{uN:U.uN,...uni},vertexShader:'varying vec2 vQ;varying vec3 vP;varying float vA;\n'+vertex,
    fragmentShader:`varying vec2 vQ;varying vec3 vP;varying float vA;uniform sampler2D uN;void main(){ float r=length(vQ); if(r>1.)discard; float n=texture2D(uN,vP.xz*.8).r; float a=pow(1.-smoothstep(.12,1.,r+(n-.5)*.22),1.6)*vA; gl_FragColor=vec4(vec3(.012,.010,.008),a); }` }); }
// fenetres lointaines : un seul quad, tout est dessine dans le shader
export const winGLSL=`
float h1(float x){return fract(sin(x*91.17)*43758.5453);}
vec3 glassGlow(float r,vec2 p){ float on=step(r,.34*smoothstep(.15,.7,uNight)); vec3 c=mix(vec3(1.,.55,.22),vec3(1.,.78,.5),h1(r+3.)); return c*on*(.5+.5*h1(r+7.))*.72*(.75+.25*sin(p.x*9.)); }
`;
// teintes des encadrements, memes valeurs que PIERRE dans releves.js
const PIERRES='vec3 pierre(float k){ return k<.5?vec3(.41,.36,.29):k<1.5?vec3(.235,.232,.205):k<2.5?vec3(.60,.56,.47):k<3.5?vec3(.47,.36,.23):k<4.5?vec3(.165,.162,.15):k<5.5?vec3(.30,.235,.165):vec3(.72,.70,.65); }\n';
export function windowMaterial(){
  const m=new THREE.MeshStandardMaterial({roughness:.8,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  return lit(m,{key:'win',dirt:.6,v:'attribute vec4 aW;attribute vec3 aC;flat varying vec4 vI;flat varying float vK;varying vec3 vC;varying vec2 vP;\n',vm:'vI=vec4(aW.xyz,fract(aW.w));vK=floor(aW.w*.1+.01);vC=aC;vP=position.xy;',
    f:'flat varying vec4 vI;flat varying float vK;varying vec3 vC;varying vec2 vP;float glz;\n'+PIERRES+winGLSL, // vI: demi-largeur, demi-hauteur, type, alea
    map:`float ty=vI.z; vec2 hs=vI.xy; float full=ty<.5?2.05:1.; vec2 p=vec2(vP.x*2.*(hs.x*full+.17),vP.y*2.*(hs.y+.2)); float ax=abs(p.x);
      float top=hs.y; if(ty>2.5) top=hs.y-hs.x+sqrt(max(0.,hs.x*hs.x-min(ax*ax,hs.x*hs.x)));
      float inW=step(ax,hs.x)*step(p.y,top)*step(-hs.y,p.y);
      float ed=.13; float to2=ty>2.5?hs.y-hs.x+sqrt(max(0.,(hs.x+ed)*(hs.x+ed)-min(ax*ax,(hs.x+ed)*(hs.x+ed)))):hs.y+ed;
      float fr=step(ax,hs.x+ed)*step(p.y,to2)*step(-hs.y-.16,p.y)*(1.-inW);
      float shOpen=ty<.5?step(hs.x+.03,ax)*step(ax,hs.x*2.02)*step(abs(p.y),hs.y+.02):0.;
      if(fr+inW+shOpen<.5) discard;
      float lv=.5+.5*sin(p.y*62.); float fw=clamp(1.-fwidth(p.y)*22.,0.,1.); lv=mix(.6,lv,fw);
      vec3 col=pierre(vK); glz=0.; float rg=.85;
      if(ty>.5&&ty<1.5&&inW>.5) shOpen=1.;
      if(shOpen>.5){ col=vC*(.45+.75*lv); float cx=ty<.5?abs(ax-hs.x*1.5)-hs.x*.44:abs(ax-hs.x*.5)-hs.x*.42; col*=mix(1.,.72,smoothstep(-.03,.01,cx)); rg=.6; }
      else if(inW>.5){ float bar=step(ax,.035)+step(abs(p.y-hs.y*.38),.025)+step(hs.x-.07,ax); vec3 cur=mix(vec3(.02,.022,.025),vec3(.30,.28,.25),step(.52,h1(vI.w+1.))*smoothstep(.2,.9,ax/hs.x)*.7); col=bar>.5?vec3(.42,.39,.34):cur; glz=bar>.5?0.:1.; rg=glz>.5?.08:.6; }
      diffuseColor.rgb=col;`,
    rough:'float roughnessFactor=rg;', emi:'totalEmissiveRadiance+=glz*glassGlow(vI.w,vP)*uNight;' });
}
// details proches (relief) : attribut aP = piece (0 pierre,1 volet,2 vitre,3 metal,4 bois,5 interieur boutique,6 store,7 enseigne)
export function detailMaterial(sign){
  return lit(new THREE.MeshStandardMaterial({roughness:.8}),{key:'det2',dirt:.75,uni:{uSign:{value:sign},uSg:{value:new THREE.Vector2(sign.userData.nc,sign.userData.rows)}},v:'attribute float aP;attribute vec2 aV;attribute vec3 aC;attribute float aR;attribute vec4 aS;flat varying float vPt,vR,vK;flat varying vec4 vS;varying vec2 vV;varying vec3 vC;flat varying vec3 vN0;\n',vm:'vPt=aP;vV=aV;vC=aC;vR=fract(aR);vK=floor(aR*.1+.01);vS=aS;\n#ifdef USE_INSTANCING\n vN0=normalize(instanceMatrix[2].xyz);\n#else\n vN0=vec3(0.,0.,1.);\n#endif',
    f:`flat varying float vPt,vR,vK;flat varying vec4 vS;varying vec2 vV;varying vec3 vC;flat varying vec3 vN0;float glz;uniform sampler2D uSign;uniform vec2 uSg;\n`+PIERRES+winGLSL+VITRINE,
    map:`int P=int(vPt+.5); vec3 col=pierre(vK)*(.92+.16*h1(floor(vV.y*3.)+vR)); float rg=.85; glz=0.; vec3 glow=vec3(0.);
      if(P==1){ float s=sin(vV.y*62.); float fw=clamp(1.-fwidth(vV.y)*20.,0.,1.); col=vC*(1.-.45*fw*smoothstep(.2,-.9,s)); rg=.6; }
      else if(P==2){ col=mix(vec3(.018,.02,.022),vec3(.30,.28,.25),step(.52,h1(vR+1.))*.55*smoothstep(.1,.45,abs(vV.x))); rg=.07; glz=1.; glow=glassGlow(vR,vV)*uNight; }
      else if(P==3){ col=vec3(.03); rg=.5; }
      else if(P==9){ col=vec3(.17,.100,.065)*(.8+.4*h1(floor(vV.y*1.3))); rg=.55; }
      else if(P==4){ float g=h1(floor(vV.x*7.)); col=mix(vec3(.10,.055,.03),vec3(.17,.10,.055),g)*(.85+.15*sin(vV.x*160.+sin(vV.y*7.)*2.)); vec2 q=abs(fract(vV*vec2(1.6,1.2))-.5); col*=.75+.25*smoothstep(.40,.36,max(q.x,q.y)); rg=.5; }
      else if(P==5){ vec3 V=normalize(vW-cameraPosition),T=vec3(vN0.z,0.,-vN0.x); vec3 d=vec3(dot(V,T),V.y,max(.02,-dot(V,vN0))); col=vitrine(vec3(vV,0.),d,vR,int(vS.y+.5)); rg=.06; float hb=smoothstep(7.,8.5,mod(uTime*0.+12.,24.)); glow=min(col,vec3(1.5))*(.34-.04*uNight)*hb; col*=.35; }
      else if(P==6){ float s=step(.5,fract(vV.x*1.9)); col=mix(vC,vec3(.72,.68,.6),s*step(.5,h1(vR*5.))); rg=.9; }
      else if(P==7){ vec3 bg=hx(vS.w),fg=hx(vS.z); float c0=mod(vS.x,uSg.x),r0=floor(vS.x/uSg.x+.001); float a=texture2D(uSign,(vec2(c0,r0)+vec2(clamp(vV.x,.004,.996),1.-clamp(vV.y,.02,.98)))/uSg).r; a=smoothstep(.25,.7,a); col=mix(bg,fg,a); glow=(fg*a*.55+bg*.07)*uNight; rg=.55; }
      else if(P==10){ float g=h1(floor(vV.x*3.)); col=vC*(.88+.20*sin(vV.y*3.+vR*9.)*.3+.10*g)+.006; rg=.42; }
      diffuseColor.rgb=col;`,
    rough:'float roughnessFactor=rg;', emi:'totalEmissiveRadiance+=glow;' });
}
// interieur de boutique calcule par lancer de rayon derriere la vitre : une piece, des rayonnages, un etalage au premier plan
const VITRINE=`
vec3 hx(float v){ vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.; return pow(c,vec3(2.2)); }
float bx2(vec2 p,vec2 c,vec2 s){ vec2 q=abs(p-c)-s; return step(max(q.x,q.y),0.); }
float el(vec2 p,vec2 c,vec2 r){ vec2 q=(p-c)/r; return step(dot(q,q),1.); }
vec3 teinte(float h,int k){ vec3 a=vec3(h1(h*3.1),h1(h*5.7+1.),h1(h*7.3+2.)); if(k==0||k==1){ float s=h1(h*2.3); return s<.3?vec3(.05,.05,.06):s<.5?vec3(.62,.58,.50):s<.65?vec3(.16,.20,.30):s<.78?vec3(.38,.08,.09):s<.9?vec3(.34,.27,.18):vec3(.55,.55,.56); } if(k==2) return mix(vec3(.10,.045,.02),vec3(.46,.24,.09),a.x)*(a.y<.15?vec3(1.6,.25,.2):vec3(1.)); if(k==8) return mix(vec3(.75,.62,.42),.35+.6*a,.65); if(k==11) return mix(vec3(.75,.70,.66),a,.35); if(k==4) return .10+.55*a; if(k==9||k==13) return mix(vec3(.75,.78,.78),a,.25); return mix(vec3(dot(a,vec3(.33))),.12+.6*a,.62)*vec3(1.1,1.,.82); }
// objets poses devant une paroi : p en metres, renvoie couleur + opacite
vec4 rayon(vec2 p,float sd,int k){ float hs=k==4?.36:k==3?.34:k==7||k==17?.42:k==0?1.05:.46, r=floor(p.y/hs),y=p.y-r*hs; if(p.y<.12||p.y>2.35) return vec4(0.); if(y<.035) return vec4(.22,.15,.09,1.); float wd=k==4?.045:k==17||k==7?.095:k==0?.085:k==1?.32:k==2?.38:k==3?.16:.17,c=floor(p.x/wd),h=h1(c*1.7+r*13.1+sd*77.),x=(fract(p.x/wd)-.5)*wd; vec3 t=teinte(h,k); float a=0.; 
  if(k==3){ vec3 vel=h1(sd*9.+r)<.5?vec3(.03,.035,.07):vec3(.42,.37,.29),au=h>.78?vec3(.72,.74,.78):vec3(.86,.56,.17); float ty=floor(h*3.),b=max(el(vec2(x,y),vec2(0.,.10),vec2(.052,.085)),step(abs(x),.022)*step(y,.22)*step(.03,y)); if(ty<1.5){ float q=length((vec2(x,y)-vec2(0.,.155))/vec2(.036,.075)),co=smoothstep(.16,.05,abs(q-1.))*step(y,.16); float pe=el(vec2(x,y),vec2(0.,.072),vec2(.009,.012)); vec3 pi=h1(h*31.)<.4?vec3(.55,.04,.07):h1(h*31.)<.7?vec3(.05,.35,.22):au; return vec4(mix(mix(vel,au,co),pi,pe),max(b,max(co,pe))); } float pl=step(abs(x),.070)*step(y,.13)*step(.035,y); vec2 g=vec2(x,y-.035)/vec2(.0233,.0317),f=fract(g)-.5; float an=smoothstep(.16,.04,abs(length(f)-.28))*pl; return vec4(mix(vel*.9,au*(.7+.6*h1(floor(g.x)+floor(g.y)*7.+c)),an),pl); }
  if(k==0){ a=step(abs(x),wd*.40)*step(.18+.28*h,y)*step(y,.90); t*=.75+.5*(x/wd+.5); if(abs(y-.93)<.012) return vec4(.5,.5,.5,1.); }
  else if(k==4) a=step(abs(x),wd*.46)*step(y,.20+.12*h);
  else if(k==17||k==7){ a=max(step(abs(x),.034)*step(y,.22),step(abs(x),.012)*step(y,.31)); t=h>.6?vec3(.05,.10,.05):h>.3?vec3(.10,.025,.03):vec3(.30,.26,.10); if(y>.08&&y<.17&&abs(x)<.034) t=vec3(.62,.56,.42); }
  else if(k==1) a=el(vec2(x,y),vec2(0.,.085),vec2(.13,.055))+el(vec2(x,y),vec2(-.07,.12),vec2(.05,.09));
  else if(k==2){ a=bx2(vec2(x,y),vec2(0.,.15),vec2(.12+.03*h,.10)); float q=length((vec2(x,y)-vec2(0.,.24))/vec2(.07,.10)); a=max(a,step(.75,q)*step(q,1.)); }
  else if(k==6||k==5) a=el(vec2(x,y),vec2(0.,.09),vec2(.07,.06))+step(abs(x),.055)*step(y,.10+.12*h);
  else a=step(abs(x),wd*(.28+.14*h))*step(y,.12+.24*h1(h*9.));
  return vec4(t,min(a,1.)); }
vec4 etalage(vec2 p,float sd,int k){ if(k==0){ for(int i=0;i<3;i++){ float cx=-1.02+float(i)*.62+.1*h1(sd+float(i)),h=h1(sd*31.+float(i)*7.); if(float(i)>0.&&h<.2) continue; vec2 q=p-vec2(cx,.42); vec3 a=teinte(h*9.,0),b=teinte(h*17.+3.,0); if(el(q,vec2(0.,1.56),vec2(.075,.10))>.5) return vec4(.72,.70,.66,1.); if(bx2(q,vec2(0.,1.43),vec2(.035,.06))>.5) return vec4(.66,.64,.60,1.); float w=mix(.115,.19,smoothstep(.95,1.36,q.y)); if(q.y>.86&&q.y<1.40&&abs(q.x)<w) return vec4(a*(.75+.45*(q.x/w*.5+.5)),1.); if(q.y>.80&&q.y<1.36&&abs(abs(q.x)-.215+.03*q.y)<.032) return vec4(a*.8,1.); if(h>.5){ if(q.y>.45&&q.y<=.86&&abs(q.x)<.13+(.86-q.y)*.22) return vec4(b*(.7+.4*sin(q.x*42.)),1.); if(q.y>0.&&q.y<=.45&&abs(abs(q.x)-.06)<.035) return vec4(.68,.66,.62,1.); } else if(q.y>0.&&q.y<=.86&&abs(abs(q.x)-.075)<.055) return vec4(b,1.); } return vec4(0.); }
  vec2 q=p; if(q.y<.42) return vec4(0.); float y=q.y-.42; if(k==8){ if(y<.62){ float c=floor(q.x/.17),r=floor(y/.2); return y<.14?vec4(.72,.72,.70,1.):vec4(teinte(h1(c+r*5.+sd),8)*(.8+.3*sin(q.x*70.+y*40.)),1.); } return vec4(0.); } if(k==3){ if(y<.10) return vec4(.05,.02,.03,1.); float c=floor(q.x/.22),x=(fract(q.x/.22)-.5)*.22,h=h1(c*3.+sd*9.); if(y<.42&&el(vec2(x,y),vec2(0.,.24),vec2(.075,.12))>.5){ float n=length((vec2(x,y)-vec2(0.,.26))/vec2(.045,.07)); return n>.78&&n<1.?vec4(h>.5?vec3(1.3,1.0,.45):vec3(1.2),1.):vec4(.05,.045,.05,1.); } return vec4(0.); }
  if(k==7||k==6) { if(q.x<.2&&y<.40&&y>.34) return vec4(.75,.72,.66,1.); return vec4(0.); } if(y<.06) return vec4(.45,.36,.25,1.); vec4 o=rayon(vec2(q.x,y+.06+(k==4?.36:.46)),sd+3.,k==9||k==13||k==10?11:k); return y<.44?o:vec4(0.); }
vec3 vitrine(vec3 o,vec3 d,float sd,int k){ float D=2.6+1.4*h1(sd*3.),X=1.36,H=2.95; vec3 dv=vec3(abs(d.x)<1e-4?1e-4:d.x,abs(d.y)<1e-4?1e-4:d.y,d.z); float tx=((dv.x>0.?X:-X)-o.x)/dv.x,ty=((dv.y>0.?H:0.)-o.y)/dv.y,tz=D/dv.z,t=min(tx,min(ty,tz)); vec3 h=o+dv*t; bool luxe=k==3||k==10||k==0&&h1(sd*5.)>.5; vec3 mur=k==9||k==13||k==11?vec3(.70,.71,.70):luxe?vec3(.42,.38,.33):mix(vec3(.52,.40,.27),vec3(.62,.56,.46),h1(sd*8.)); vec3 c; float z=h.z/D;
  if(t==tz){ c=mur*.75; vec4 r=rayon(vec2(h.x,h.y),sd,k); c=mix(c,r.rgb,r.a); c*=1.-.45*smoothstep(.3,0.,h.y); }
  else if(t==tx){ c=mur*.62; vec4 r=rayon(vec2(h.z,h.y),sd+(dv.x>0.?1.:2.),k); c=mix(c,r.rgb*.9,r.a); }
  else if(dv.y<0.){ vec2 q=h.xz*vec2(4.,1.1); c=mix(vec3(.20,.12,.065),vec3(.30,.19,.10),h1(floor(q.x)+floor(q.y+h1(floor(q.x))*3.)*7.)); if(luxe||k==9||k==11) c=vec3(.42,.40,.37); c*=.55+.35*z; }
  else { c=vec3(.50,.47,.42); vec2 q=fract(h.xz*1.4)-.5; c+=vec3(3.2,2.7,2.0)*smoothstep(.11,.06,length(q)); }
  c*=vec3(1.08,.96,.80)*(1.05-.35*z); 
  if(k==7||k==6){ float te=1.25/dv.z; vec3 q=o+dv*te; if(te<t){ float m=mod(q.x+.45,.9)-.45; if(q.y<.76&&q.y>.71&&abs(m)<.34) c=vec3(.66,.62,.54); else if(q.y<.71&&abs(m)<.025) c=vec3(.06); else if(q.y>.76&&q.y<.93&&abs(abs(m)-.13)<.035-.02*step(q.y,.84)) c=mix(c,vec3(.75,.74,.70),.6); } }
  float t1=.42/dv.z; if(t1<t){ vec3 q=o+dv*t1; if(abs(q.x)<X&&q.x<.30){ vec4 e=etalage(q.xy,sd,k); c=mix(c,e.rgb*1.35,e.a); } } return k==3?c*1.9:c; }
`;
export function signTexture(){ const [c,g]=canvas(512,1024); const W=['TRATTORIA','GELATERIA','PELLETTERIA','CAFFÈ','OSTERIA','LIBRERIA','ENOTECA','FARMACIA','PASTICCERIA','OREFICERIA','ABBIGLIAMENTO','ANTIQUARIATO','PIZZERIA','CERAMICHE','CARTOLERIA','FORNO'],B=['#5b1f1a','#e9dcc0','#2f2a24','#efe6d2','#23402f','#1f2f46','#4a1a2a','#e8efe6','#ead3c2','#1d1b19','#2a2a2c','#4d3a26','#7a231b','#dfe7ec','#33302b','#e8d6b0'];
  W.forEach((w,i)=>{ const dark=parseInt(B[i].slice(1,3),16)<130; g.fillStyle=B[i];g.fillRect(0,i*64,512,64); g.fillStyle=dark?'#e6cf96':'#3a2417'; g.font=`600 34px ${i%2?'Georgia,serif':'"Palatino Linotype",Palatino,serif'}`; g.textAlign='center';g.textBaseline='middle'; if('letterSpacing' in g) g.letterSpacing='4px'; g.fillText(w,256,i*64+33,480); });
  const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }
