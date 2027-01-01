import * as THREE from 'three';
import { LAY, rng } from './materials.js';
export const col=(h)=>{ const c=new THREE.Color(h); return [c.r,c.g,c.b]; };
// Accumulateur de geometrie (tampons extensibles). Repere : x est, y haut, z sud.
// pieds : tout volume pose sur un sol connu laisse une ombre de contact [x,y,z,demi-largeur,demi-profondeur,yaw,force,rayon]
export const PIEDS=[]; export const SOLS=[0]; const sol=y=>SOLS.some(s=>Math.abs(s-y)<.06);
export const pied=(x,y,z,a,b,yaw,f=.62,r=0)=>PIEDS.push([x,y,z,a,b,yaw,f,r]);
export const piedLigne=(p,q,y,f=.5)=>pied((p[0]+q[0])/2,y,(p[1]+q[1])/2,Math.hypot(q[0]-p[0],q[1]-p[1])/2,.01,Math.atan2(-(q[1]-p[1]),q[0]-p[0]),f);
const demi=v=>THREE.DataUtils.toHalfFloat(+v||0);
// L contient deja des demi-flottants encodes : on les relit tels quels, sans nouvelle conversion
const demis=(u,s)=>{ return new THREE.BufferAttribute(typeof Float16Array!=='undefined'?new Float16Array(u.buffer,u.byteOffset,u.length):Float32Array.from(u,THREE.DataUtils.fromHalfFloat),s); };
export class Geo{
  constructor(n=4096){ this.n=0;this.m=0;this.P=new Float32Array(n*3);this.N=new Int8Array(n*4);this.T=new Float32Array(n*2);this.C=new Uint8Array(n*4);this.L=new Uint16Array(n*4); /* demi-flottants */ this.l=[NaN,0,0,0];this.h=[0,0,0,0];this.I=new Uint32Array(n*2);
    this.color=[.8,.8,.8];this.layer=0;this.ground=0;this.band=-99;this.top=0; }
  mat(layer,color,{ground=layer,band=-99,top=0}={}){ this.layer=layer;this.color=typeof color==='string'?col(color):color;this.ground=ground;this.band=band;this.top=top;return this; }
  _g(k){ const g=(a,s)=>{ const b=new a.constructor(a.length*2);b.set(a);return b; }; while((this.n+k)*3>this.P.length){ for(const q of['P','N','T','C','L'])this[q]=g(this[q]); } while(this.m+k*3>this.I.length)this.I=g(this.I); }
  v(x,y,z,nx,ny,nz,u,w){ const i=this.n++; this.P[i*3]=x;this.P[i*3+1]=y;this.P[i*3+2]=z;this.N[i*4]=nx*127;this.N[i*4+1]=ny*127;this.N[i*4+2]=nz*127;this.T[i*2]=u;this.T[i*2+1]=w; const c=this.color;this.C[i*4]=Math.min(255,c[0]*255);this.C[i*4+1]=Math.min(255,c[1]*255);this.C[i*4+2]=Math.min(255,c[2]*255);this.C[i*4+3]=255; const l=this.l,h=this.h; if(l[0]!==this.layer||l[1]!==this.ground||l[2]!==this.band||l[3]!==this.top){ l[0]=this.layer;l[1]=this.ground;l[2]=this.band;l[3]=this.top;for(let k=0;k<4;k++)h[k]=demi(l[k]); } this.L[i*4]=h[0];this.L[i*4+1]=h[1];this.L[i*4+2]=h[2];this.L[i*4+3]=h[3]; return i; }
  // polygone convexe plan ; n = normale voulue ; uv en metres dans le plan
  poly(pts,n,uv){ this._g(pts.length+2); let [nx,ny,nz]=n||[0,0,0]; const a=pts[0]; let cx=0,cy=0,cz=0; for(let i=1;i<pts.length-1;i++){ const b=pts[i],c=pts[i+1]; const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=c[0]-a[0],vy=c[1]-a[1],vz=c[2]-a[2]; cx+=uy*vz-uz*vy;cy+=uz*vx-ux*vz;cz+=ux*vy-uy*vx; }
    const l=Math.hypot(cx,cy,cz)||1; let flip=false; if(n) flip=cx*nx+cy*ny+cz*nz<0; else {nx=cx/l;ny=cy/l;nz=cz/l;}
    let tx=1,tz=0; if(Math.abs(ny)<.98){ const q=Math.hypot(nx,nz); tx=nz/q;tz=-nx/q; } const bx=ny*tz-0*nz,by=nz*tx-nx*tz,bz=0-ny*tx; const s=this.n;
    pts.forEach((p,i)=>this.v(p[0],p[1],p[2],nx,ny,nz,uv?uv[i][0]:p[0]*tx+p[2]*tz,uv?uv[i][1]:p[0]*bx+p[1]*by+p[2]*bz));
    for(let i=1;i<pts.length-1;i++){ this.I[this.m++]=s;this.I[this.m++]=s+(flip?i+1:i);this.I[this.m++]=s+(flip?i:i+1); } }
  polyN(pts,ns,uvs){ this._g(pts.length+2); const s=this.n; pts.forEach((p,i)=>this.v(p[0],p[1],p[2],ns[i][0],ns[i][1],ns[i][2],uvs[i][0],uvs[i][1])); const a=pts[0],b=pts[1],c=pts[2]; const cx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1]),cy=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]),cz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]); const f=cx*ns[0][0]+cy*ns[0][1]+cz*ns[0][2]<0; for(let i=1;i<pts.length-1;i++){ this.I[this.m++]=s;this.I[this.m++]=s+(f?i+1:i);this.I[this.m++]=s+(f?i:i+1);} }
  // mur perce d'arcs entre a et b (monde) ; arcs {s0,s1,spring,rise} en metres le long du mur
  archWall(a,b,y0,y1,arcs,th=0,seg=14){ const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux; const Y1=typeof y1==='function'?y1:()=>y1; const at=(s,o)=>[a[0]+ux*s+nx*o,a[1]+uz*s+nz*o];
    const quad=(s0,s1,b0,b1)=>{ for(const [o,k] of th?[[0,1],[-th,-1]]:[[0,1]]){ const p=at(s0,o),q=at(s1,o); this.poly([[p[0],b0,p[1]],[q[0],b1,q[1]],[q[0],Y1(s1),q[1]],[p[0],Y1(s0),p[1]]],[nx*k,0,nz*k],[[s0,b0],[s1,b1],[s1,Y1(s1)],[s0,Y1(s0)]]); } };
    const side=(s,b0,b1,k)=>{ if(!th)return; const p=at(s,0),q=at(s,-th); this.poly([[p[0],b0,p[1]],[q[0],b0,q[1]],[q[0],b1,q[1]],[p[0],b1,p[1]]],[ux*k,0,uz*k]); };
    let c=0; for(const r of arcs){ if(r.s0>c){ const n=typeof y1==='function'?6:1; for(let i=0;i<n;i++) quad(c+(r.s0-c)*i/n,c+(r.s0-c)*(i+1)/n,y0,y0); } side(r.s0,y0,r.spring,1); side(r.s1,y0,r.spring,-1); const w_=r.s1-r.s0,k_=.25+(r.rise/w_)**2,f=r.og?t=>r.spring+w_*Math.sqrt(Math.max(0,k_*k_-(Math.abs(t-.5)+k_-.5)**2)):t=>r.spring+r.rise*Math.sqrt(Math.max(0,1-(2*t-1)**2)); const T=i=>.5-.5*Math.cos(Math.PI*i/seg); for(let i=0;i<seg;i++){ const t0=T(i),t1=T(i+1),s0=r.s0+(r.s1-r.s0)*t0,s1=r.s0+(r.s1-r.s0)*t1; quad(s0,s1,f(t0),f(t1)); if(th){ const p=at(s0,0),q=at(s1,0),u=at(s1,-th),v=at(s0,-th),N=norm([ux*(f(t1)-f(t0))*1,-(s1-s0),uz*(f(t1)-f(t0))]); this.poly([[p[0],f(t0),p[1]],[q[0],f(t1),q[1]],[u[0],f(t1),u[1]],[v[0],f(t0),v[1]]],N); } } c=r.s1; } if(L>c+.01) quad(c,L,y0,y0); side(0,y0,Y1(0),-1); side(L,y0,Y1(L),1); }
  // mur vertical a->b (coords monde x,z), normale a droite du sens de marche en carte
  wall(ax,az,bx,bz,y0,y1,u0=0){ const dx=bx-ax,dz=bz-az,L=Math.hypot(dx,dz); if(L<.01)return u0; const n=[-dz/L,0,dx/L]; this.poly([[ax,y0,az],[bx,y0,bz],[bx,y1,bz],[ax,y1,az]],n,[[u0,y0],[u0+L,y0],[u0+L,y1],[u0,y1]]); return u0+L; }
  // anneau [x,z...] ferme
  ring(r,y0,y1){ let u=0; const n=r.length; for(let i=0;i<n;i++){ const a=r[i],b=r[(i+1)%n]; u=this.wall(a[0],a[1],b[0],b[1],y0,y1,u); } }
  cap(r,y,up=1){ const s=THREE.ShapeUtils.triangulateShape(r.map(p=>new THREE.Vector2(p[0],p[1])),[]); for(const t of s) this.poly(t.map(i=>[r[i][0],y,r[i][1]]),[0,up,0]); }
  prism(r,y0,y1,cap=true){ this.ring(r,y0,y1); if(cap)this.cap(r,y1); }
  // corniche : profil en saillie autour d'un anneau
  cornice(r,y,h,out,steps=3){ for(let s=0;s<steps;s++){ const a=offset(r,out*(s+1)/steps),y0=y+h*s/steps,y1=y+h*(s+1)/steps; this.ring(a,y0,y1); const b=s?offset(r,out*s/steps):r; strip(this,b,a,y0,-1); if(s===steps-1) strip(this,r,a,y1,1); } }
  box(x,y,z,w,h,d,yaw=0){ if(h>.12&&sol(y)) pied(x,y,z,w/2,d/2,yaw); const c=Math.cos(yaw),s=Math.sin(yaw),q=(X,Z)=>[x+X*c+Z*s,z-X*s+Z*c]; const r=[q(-w/2,-d/2),q(w/2,-d/2),q(w/2,d/2),q(-w/2,d/2)]; const R=cw(r); this.prism(R,y,y+h); this.cap(R,y,-1); }
  ngon(x,z,R,n,y0,y1,rot=0,R1=R,cap=true){ if(R<9&&y1-y0>.12&&sol(y0)) pied(x,y0,z,R*.92,R*.92,0,.62,R*.92); const a=ngon(x,z,R,n,rot),b=ngon(x,z,R1,n,rot); if(R===R1){ this.prism(a,y0,y1,cap); return; } for(let i=0;i<n;i++){ const j=(i+1)%n; this.poly([[a[i][0],y0,a[i][1]],[a[j][0],y0,a[j][1]],[b[j][0],y1,b[j][1]],[b[i][0],y1,b[i][1]]].slice(0,R1<.01?3:4),null); } if(cap&&R1>.01)this.cap(b,y1); }
  // surface lisse de revolution (normales douces) ; prof=[[r,y],...]
  lathe(x,z,prof,n=24){ if(prof[0][0]<4&&sol(prof[0][1])) pied(x,prof[0][1],z,prof[0][0],prof[0][0],0,.7,prof[0][0]); this._g((n+1)*prof.length); const s=this.n; prof.forEach((p,k)=>{ const q=prof[Math.min(k+1,prof.length-1)],o=prof[Math.max(k-1,0)]; let dr=q[0]-o[0],dy=q[1]-o[1]; const l=Math.hypot(dr,dy)||1; for(let i=0;i<=n;i++){ const a=i/n*Math.PI*2; this.v(x+Math.cos(a)*p[0],p[1],z+Math.sin(a)*p[0],Math.cos(a)*dy/l,-dr/l,Math.sin(a)*dy/l,a*Math.max(p[0],.2),p[1]); } });
    this._g((n+1)*prof.length*2); for(let k=0;k<prof.length-1;k++)for(let i=0;i<n;i++){ const a=s+k*(n+1)+i,b=a+1,c=a+n+1,d=c+1; this.I.set([a,c,b,b,c,d],this.m); this.m+=6; } }
  gable(a,b,hw,y,h,ov=.5){ // toit a deux pentes, faitage de a vers b ([x,z])
    const dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),ux=dx/L,uz=dz/L,nx=-uz,nz=ux,s=h/hw,W=hw+ov; const A=[a[0]-ux*ov*.6,a[1]-uz*ov*.6],B=[b[0]+ux*ov*.6,b[1]+uz*ov*.6];
    for(const k of[-1,1]) this.poly([[A[0]+nx*W*k,y-ov*s,A[1]+nz*W*k],[B[0]+nx*W*k,y-ov*s,B[1]+nz*W*k],[B[0],y+h,B[1]],[A[0],y+h,A[1]]],norm([nx*k*s,1,nz*k*s])); }
  gableEnd(a,dir,hw,y,h){ const nx=-dir[1],nz=dir[0]; this.poly([[a[0]-nx*hw,y,a[1]-nz*hw],[a[0]+nx*hw,y,a[1]+nz*hw],[a[0],y+h,a[1]]],[dir[0],0,dir[1]]); }
  mesh(material){ const g=new THREE.BufferGeometry(),n=this.n; g.setAttribute('position',new THREE.BufferAttribute(this.P.slice(0,n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(this.N.slice(0,n*4),4,true));g.setAttribute('aUv',new THREE.BufferAttribute(this.T.slice(0,n*2),2));g.setAttribute('color',new THREE.BufferAttribute(this.C.slice(0,n*4),4,true));g.setAttribute('aL',demis(this.L.slice(0,n*4),4));g.setIndex(new THREE.BufferAttribute(this.I.slice(0,this.m),1)); g.computeBoundingSphere(); const m=new THREE.Mesh(g,material); m.castShadow=m.receiveShadow=true; m.matrixAutoUpdate=false; return m; }
}
export const norm=v=>{ const l=Math.hypot(...v)||1; return v.map(a=>a/l); };
export function area(r){ let a=0; for(let i=0;i<r.length;i++){ const p=r[i],q=r[(i+1)%r.length]; a+=p[0]*q[1]-q[0]*p[1]; } return a/2; }
export const cw=r=>area(r)<0?r:r.slice().reverse(); // sens tel que wall() pointe vers l'exterieur
export function ngon(x,z,R,n,rot=0){ const r=[]; for(let i=0;i<n;i++){ const a=rot+i/n*Math.PI*2; r.push([x+Math.cos(a)*R,z+Math.sin(a)*R]); } return cw(r); }
export function offset(r,d){ const n=r.length,o=[]; for(let i=0;i<n;i++){ const p=r[(i+n-1)%n],q=r[i],s=r[(i+1)%n]; const n1=norm([-(q[1]-p[1]),q[0]-p[0]]),n2=norm([-(s[1]-q[1]),s[0]-q[0]]); let mx=n1[0]+n2[0],mz=n1[1]+n2[1]; const k=Math.max(.35,(mx*mx+mz*mz)/2); o.push([q[0]+mx*d/k,q[1]+mz*d/k]); } return o; }
export function strip(g,a,b,y,up){ const n=a.length; for(let i=0;i<n;i++){ const j=(i+1)%n; g.poly([[a[i][0],y,a[i][1]],[a[j][0],y,a[j][1]],[b[j][0],y,b[j][1]],[b[i][0],y,b[i][1]]],[0,up,0]); } }
