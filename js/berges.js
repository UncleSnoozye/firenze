// Berges herbeuses au pied des quais, entre le Ponte Vecchio et le ponte alle Grazie, d'apres les vues de rue.
import { LAY } from './materials.js';
const h1=v=>{const s=Math.sin(v*127.1)*43758.5453;return s-Math.floor(s);},bruit=(u,k)=>{const i=Math.floor(u/k),f=u/k-i,t=f*f*(3-2*f);return h1(i)*(1-t)+h1(i+1)*t;};
export function berges({W,S}){
  const BR=W.bridges,V=BR.find(b=>b.n==='vecchio');if(!V)return;
  const sens=-V.u[1]>0?1:-1,est=p=>((p[0]-V.A[0])*-V.u[1]+(p[1]-V.A[1])*V.u[0])*sens;
  const pont=p=>Math.min(...BR.map(b=>Math.abs(-(p[0]-b.A[0])*b.u[1]+(p[1]-b.A[1])*b.u[0])-b.hw));
  for(const l of W.map.banks){
    let vote=0;for(let i=0;i<l.length-1;i++){const a=l[i],b=l[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.5)continue;const mx=(a[0]+b[0])/2,mz=-(a[1]+b[1])/2,nx=(b[1]-a[1])/L,nz=(b[0]-a[0])/L;vote+=(W.sdf(mx+nx*2.2,mz+nz*2.2)-W.sdf(mx-nx*2.2,mz-nz*2.2))*L;}
    const q=(vote>0?l.slice().reverse():l).map(p=>[p[0],-p[1]]),P=[]; // normale vers le fleuve, comme les parapets
    for(let i=0;i<q.length-1;i++){const a=q[i],b=q[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/3));if(L<.05)continue;for(let k=0;k<n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}
    let s=0;const R=P.map((p,i)=>{const a=P[Math.max(0,i-2)],b=P[Math.min(P.length-1,i+2)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);
      const w=(est(p)>0&&p[0]<290?1:0)*Math.max(0,Math.min(1,(pont(p)-5)/22))*(1.6+5.2*bruit(s,26)+1.3*bruit(s+900,5));return{p,n:[-(b[1]-a[1])/L,(b[0]-a[0])/L],w,h:-4.55+.7*bruit(s+300,13)};});
    for(let i=0;i<R.length-1;i++){const a=R[i],b=R[i+1];if(a.w<.25&&b.w<.25)continue;const g=S(a.p[0],a.p[1]),c=(o,t,y)=>[o.p[0]+o.n[0]*o.w*t,y,o.p[1]+o.n[1]*o.w*t],ma=.55+.2*h1(i*3.3),mb=.55+.2*h1((i+1)*3.3),G=.75+.5*bruit(i*3,19);
      g.mat(LAY.grass,[.115*G,.165*G,.050*G]);g.poly([c(a,0,a.h),c(b,0,b.h),c(b,mb,b.h-.45),c(a,ma,a.h-.45)],[0,1,0]);
      g.mat(LAY.grass,[.130*G,.140*G,.062*G]);g.poly([c(a,ma,a.h-.45),c(b,mb,b.h-.45),c(b,1,-5.75),c(a,1,-5.75)],[0,1,0]);
      if(a.w>=1.5)for(let k=0;k<9;k++){const t=h1(i*7.7+k),u=h1(i*5.1+k*2.3)*.85,r=.14+.34*h1(i*1.9+k*4.1)**2,x=a.p[0]+(b.p[0]-a.p[0])*t+a.n[0]*a.w*u,z=a.p[1]+(b.p[1]-a.p[1])*t+a.n[1]*a.w*u,y=a.h-.55*u-.15;
        g.mat(LAY.grass,[.060+.05*h1(i+k),.105+.05*h1(i*2+k),.030]).lathe(x,z,[[r*.9,y-.3],[r*1.2,y+r*.25],[r*1.05,y+r*.7],[r*.6,y+r*(1.0+.5*h1(k+i*.7))],[.02,y+r*(1.2+.7*h1(k+i*.7))]],9);} } } }
