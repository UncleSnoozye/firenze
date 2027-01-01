// Ponte Vecchio, releve sur les vues de rue : maisons une a une sur les deux flancs, corridor de Vasari en amont, arcades et buste de Cellini au centre.
import { LAY, rng } from './materials.js';
import { Fac } from './ornament.js';
import { face } from './monuments.js';
const VERT=[.040,.095,.060],BRUN=[.115,.055,.032],ROUGE=[.26,.065,.040],GRIS=[.17,.165,.15],BOIS=[.115,.062,.034],PIERRE=[.40,.325,.215],BRIQUE=[.44,.34,.22],IVOIRE=[.70,.64,.51],CREME=[.66,.53,.33],OCRE=[.66,.42,.13],ORANGE=[.64,.34,.115],SAUMON=[.62,.335,.20],ROSE=[.66,.47,.32],BEIGE=[.55,.44,.29],JAUNE=[.70,.49,.17],COR=[.63,.46,.245],TUILE=[.56,.33,.21];
export const DALLE=(b,t,o)=>{ const m=Math.abs(t-b.L/2)<8,s=Math.abs(o); return s>4.3&&m?.30:s>2.55?.14:0; }; // trottoirs, puis marche de la placette
export function pontVecchio({b,g,W,statues,addWin,details}){
  const u=b.u,n=[-u[1],u[0]],L=b.L,C=L/2,m1=C-8,m2=C+8,HW=b.hw,A=b.A,P=(t,o)=>[A[0]+u[0]*t+n[0]*o,A[1]+u[1]*t+n[1]*o],D=t=>W.deck(b,t),R=rng(71);
  // aval : a = t vers le sud, o vers l'ouest ; amont : a = -t, o vers l'est
  const Fv=new Fac(g,face(A[0],A[1],n[0],n[1]),statues,Math.atan2(n[0],n[1])),Fm=new Fac(g,face(A[0],A[1],-n[0],-n[1]),statues,Math.atan2(-n[0],-n[1]));
  const V={F:Fv,s:1},M={F:Fm,s:-1}; // a(t) = s*t
  const fen=(c,t,y,o,hw,hh,type,col,r=R())=>{ const p=c.F.F(c.s*t,y,o+.015); addWin(p[0],y,p[2],c.F.yaw,hw,hh,type,r,col); };
  const poutre=(c,t,w,y0,o0,y1,o1,h)=>{ const F=c.F,a0=c.s*t-w/2,a1=a0+w,dx=o1-o0,dy=y1-y0,l=Math.hypot(dx,dy),ny=dx/l*h/2,no=-dy/l*h/2; const q=(a,k,e)=>[a,(e?y1:y0)+ny*k,(e?o1:o0)+no*k]; F.p([q(a0,-1,0),q(a1,-1,0),q(a1,-1,1),q(a0,-1,1)],[0,-ny,-no]);F.p([q(a0,1,0),q(a1,1,0),q(a1,1,1),q(a0,1,1)],[0,ny,no]);for(const [a,k] of[[a0,-1],[a1,1]])F.p([q(a,-1,0),q(a,-1,1),q(a,1,1),q(a,1,0)],[k,0,0]);F.p([q(a0,-1,1),q(a1,-1,1),q(a1,1,1),q(a0,1,1)],[0,0,1]); };
  // toit a un pan (o0,y0) haut -> (o1,y1) bas, epaisseur et chevrons
  const pan=(c,t0,t1,o0,y0,o1,y1,{ov=.12,che=.55}={})=>{ const F=c.F,s=c.s,a0=Math.min(s*t0,s*t1)-ov,a1=Math.max(s*t0,s*t1)+ov,k=Math.sign(o1-o0),nh=[0,Math.abs(o1-o0),k*(y0-y1)],e=.10; F.m(LAY.roof,TUILE).p([[a0,y0,o0],[a1,y0,o0],[a1,y1,o1],[a0,y1,o1]],nh); F.m(LAY.wood,BOIS).p([[a0,y0-e,o0],[a1,y0-e,o0],[a1,y1-e,o1],[a0,y1-e,o1]],nh.map(v=>-v)); F.m(LAY.roof,TUILE.map(v=>v*.8)).p([[a0,y1-e,o1],[a1,y1-e,o1],[a1,y1,o1],[a0,y1,o1]],[0,0,k]); for(const [a,q] of[[a0,-1],[a1,1]])F.p([[a,y0-e,o0],[a,y0,o0],[a,y1,o1],[a,y1-e,o1]],[q,0,0]);
    if(che){ const nb=Math.max(1,Math.round((a1-a0)/che)),L0=Math.abs(o1-o0),f=Math.max(0,1-.75/L0); F.m(LAY.wood,BOIS); for(let i=0;i<=nb;i++)poutre({F,s:1},a0+.06+(a1-a0-.12)*i/nb,.07,y0+(y1-y0)*f-e-.05,o0+(o1-o0)*f,y1-e-.05,o1-k*.03,.09); } };
  const goutt=(c,t0,t1,y,o)=>{ const a=[c.s*t0,c.s*t1].sort((p,q)=>p-q); c.F.m(LAY.marble,[.13,.095,.075]).box(a[0],a[1],y-.06,y+.05,o-.02,o+.10); };
  const garde=(c,t0,t1,y,o0,o1)=>{ const F=c.F,[a0,a1]=[c.s*t0,c.s*t1].sort((p,q)=>p-q); F.m(LAY.bronze,[.10,.095,.085]); F.box(a0,a1,y+.92,y+.97,o1-.05,o1);F.box(a0,a1,y+.10,y+.13,o1-.04,o1-.01); const nb=Math.round((a1-a0)/.16);for(let i=0;i<=nb;i++)F.box(a0+(a1-a0)*i/nb-.009,a0+(a1-a0)*i/nb+.009,y,y+.92,o1-.035,o1-.015,{top:false,bottom:false}); for(const a of[a0,a1-.03]){F.box(a,a+.03,y+.92,y+.97,o0,o1);F.box(a,a+.03,y+.45,y+.48,o0,o1);} };
  const pots=(c,t0,t1,y,o,k)=>{ for(let i=0;i<k;i++){ const t=t0+(t1-t0)*(i+.5)/k,p=c.F.F(c.s*t,0,o),r=.13+R()*.05; g.mat(LAY.roof,[.50,.26,.15]).lathe(p[0],p[2],[[r*.7,y],[r,y+.26],[r*1.1,y+.30],[r*.85,y+.30]],9); for(let q=0;q<3;q++){ const w=r*(1.5-q*.35); g.mat(LAY.grass,[.09+R()*.05,.17+R()*.06,.05]).lathe(p[0]+(R()-.5)*.12,p[2]+(R()-.5)*.12,[[.03,y+.24+q*.16],[w,y+.38+q*.17],[w*.8,y+.56+q*.17],[.02,y+.68+q*.17]],7); } } };
  // une maison en encorbellement : h={t0,t1,out,y0,y1,c,toit,vo,rg,nf,te,...}
  const maison=(c,h)=>{ const F=c.F,s=c.s,oi=h.oi??(c===V?4.80:9.15),of=HW+h.out,[a0,a1]=[s*h.t0,s*h.t1].sort((p,q)=>p-q),y0=h.y0??-.95,y1=h.y1,col=h.c,ch=h.v||VERT; F.m(LAY.plaster,col,y1);
    F.p([[a0,y0,of],[a1,y0,of],[a1,y1,of],[a0,y1,of]],[0,0,1],[[a0,y0],[a1,y0],[a1,y1],[a0,y1]]);
    for(const [a,k] of[[a0,-1],[a1,1]]){ F.p([[a,0,oi],[a,0,HW-.1],[a,y1,HW-.1],[a,y1,oi]],[k,0,0],[[oi,0],[HW-.1,0],[HW-.1,y1],[oi,y1]]);F.p([[a,y0,HW-.1],[a,y0,of],[a,y1,of],[a,y1,HW-.1]],[k,0,0],[[HW-.1,y0],[of,y0],[of,y1],[HW-.1,y1]]); }
    if(c===V){ F.m(LAY.plaster,h.ci||col.map(v=>v*.93),y1); F.p([[a0,0,oi],[a1,0,oi],[a1,y1,oi],[a0,y1,oi]],[0,0,-1],[[a0,0],[a1,0],[a1,y1],[a0,y1]]); }
    // plancher, solives et jambes de force
    F.m(LAY.wood,BOIS).p([[a0,y0,HW-.1],[a1,y0,HW-.1],[a1,y0,of],[a0,y0,of]],[0,-1,0]); F.box(a0-.02,a1+.02,y0-.14,y0+.03,of-.16,of+.03); const nj=Math.max(2,Math.round((a1-a0)/1.15)); for(let i=0;i<=nj;i++){ const t=s*(a0+.12+(a1-a0-.24)*i/nj); poutre(c,t,.13,y0-.10,HW-.15,y0-.10,of,.16); if(h.out>.7&&!h.pile)poutre(c,t,.13,y0-.35-h.out*.85,HW-.02,y0-.16,of-.18,.15); }
    // bandeau d'etage
    if(h.bd)for(const y of h.bd){ F.m(LAY.plaster,col.map(v=>v*.82)).box(a0-.02,a1+.02,y,y+.12,of-.02,of+.05); }
    // fenetres : rangs [y, nombre, demi-largeur, demi-hauteur, type]
    for(const [y,nb,hw,hh,ty] of h.rg||[]){ for(let i=0;i<nb;i++){ const t=h.t0+(h.t1-h.t0)*(i+.5+((h.dx||0)*(i%2?-1:1)))/nb; fen(c,t,y,of,hw,hh,ty===undefined?(R()<.62?0:1):ty,R()<.18?BRUN:ch); } }
    const pr=of-oi;
    if(h.toit==='p'){ if(c===V){ const om=oi+pr*.45,yr=y1+pr*.17; pan(c,h.t0,h.t1,om,yr,of+.38,y1-.10);pan(c,h.t0,h.t1,om,yr,oi-.35,y1-.06); F.m(LAY.plaster,col,y1); for(const [a,k] of[[a0,-1],[a1,1]])F.p([[a,y1,oi],[a,y1,of],[a,yr-.08,om]],[k,0,0]); goutt(c,h.t0,h.t1,y1-.16,of+.36); } else pan(c,h.t0,h.t1,oi-.05,y1+pr*.30,of+.34,y1-.06),F.m(LAY.plaster,col).p([[a0,y1,oi],[a0,y1,of],[a0,y1+pr*.28,oi]],[-1,0,0]),F.p([[a1,y1,oi],[a1,y1,of],[a1,y1+pr*.28,oi]],[1,0,0]); }
    else if(h.toit==='g'){ const am=(a0+a1)/2,yr=y1+(a1-a0)*.20,e=.30; for(const k of[-1,1]){ const a=k<0?a0-e:a1+e,ya=y1-e*.4; F.m(LAY.roof,TUILE).p([[am,yr,oi-.2],[am,yr,of+e],[a,ya,of+e],[a,ya,oi-.2]],[k*.4,1,0]); F.m(LAY.wood,BOIS).p([[am,yr-.1,oi-.2],[am,yr-.1,of+e],[a,ya-.1,of+e],[a,ya-.1,oi-.2]],[-k*.4,-1,0]); F.m(LAY.roof,TUILE.map(v=>v*.8)).p([[am,yr-.1,of+e],[am,yr,of+e],[a,ya,of+e],[a,ya-.1,of+e]],[0,0,1]); } F.m(LAY.plaster,col,y1).p([[a0,y1,of],[a1,y1,of],[am,yr-.1,of]],[0,0,1]); F.p([[a0,y1,oi],[a1,y1,oi],[am,yr-.1,oi]],[0,0,-1]); }
    else { F.m(LAY.slabs,[.46,.35,.25]).p([[a0,y1,oi],[a1,y1,oi],[a1,y1,of],[a0,y1,of]],[0,1,0]); if(h.toit==='m'){ F.m(LAY.plaster,col,y1+.9); F.box(a0,a1,y1,y1+.85,of-.2,of);for(const a of[a0,a1-.2])F.box(a,a+.2,y1,y1+.85,oi,of-.2); F.m(LAY.ashlar,PIERRE).box(a0-.04,a1+.04,y1+.85,y1+.93,of-.24,of+.04); } else garde(c,h.t0,h.t1,y1,oi+.2,of-.05); pots(c,h.t0+.4,h.t1-.4,y1+(h.toit==='m'?.93:.02),of-(h.toit==='m'?.12:.45),h.nb??3); }
    // etage en retrait sur la terrasse
    if(h.re){ const [dy,ro]=h.re,oe=of-ro; F.m(LAY.plaster,h.cr||col,y1+dy).p([[a0,y1,oe],[a1,y1,oe],[a1,y1+dy,oe],[a0,y1+dy,oe]],[0,0,1],[[a0,y1],[a1,y1],[a1,y1+dy],[a0,y1+dy]]); for(const [a,k] of[[a0,-1],[a1,1]])F.p([[a,y1,oi],[a,y1,oe],[a,y1+dy,oe],[a,y1+dy,oi]],[k,0,0],[[oi,y1],[oe,y1],[oe,y1+dy],[oi,y1+dy]]); if(c===V)F.p([[a0,y1,oi],[a1,y1,oi],[a1,y1+dy,oi],[a0,y1+dy,oi]],[0,0,-1],[[a0,y1],[a1,y1],[a1,y1+dy],[a0,y1+dy]]); const nb=Math.max(1,Math.round((a1-a0)/2.4)); for(let i=0;i<nb;i++)fen(c,h.t0+(h.t1-h.t0)*(i+.5)/nb,y1+dy*.47,oe,.42,dy*.36,1,ch); if(c===V){const om=(oi+oe)/2,yr=y1+dy+(oe-oi)*.17;pan(c,h.t0,h.t1,om,yr,oe+.5,y1+dy-.05);pan(c,h.t0,h.t1,om,yr,oi-.3,y1+dy-.05);} else pan(c,h.t0,h.t1,oi,y1+dy+.25,oe+.45,y1+dy-.1); }
    if(h.ac){ const t=h.t0+(h.t1-h.t0)*.6,a=s*t; F.m(LAY.marble,[.62,.62,.60]).box(a-.38,a+.38,y1+.12,y1+.72,of-.9,of-.6);F.m(LAY.bronze,[.08,.08,.08]).disc?.(a,y1+.42,.2,of-.59,{face:LAY.bronze,fc:[.06,.06,.06],ring:LAY.marble}); }
    // descente d'eaux, jardiniere
    F.m(LAY.bronze,[.30,.19,.11]).box(a0+.04,a0+.12,y0,y1-.15,of,of+.08); if(h.fl){ const am=(a0+a1)/2; F.m(LAY.wood,BOIS).box(am-.8,am+.8,h.fl-.22,h.fl,of+.05,of+.30); for(let i=0;i<9;i++){ const p=F.F(am-.7+i*.175,0,of+.18); g.mat(LAY.grass,i%3?[.10,.19,.06]:[.55,.10,.12]).lathe(p[0],p[2],[[.02,h.fl-.05],[.12,h.fl+.10],[.10,h.fl+.22],[.02,h.fl+.30]],6); } }
    // cote rue : petites fenetres au-dessus de l'auvent
    if(c===V&&!h.mur)for(let t=h.t0+1.4;t<h.t1-.9;t+=2.7)if(y1>5.6)fen(M,t,Math.min(6.1,y1-1.1),-oi,.30,.48,2,BRUN); };
  // ---------- l'ouvrage : trois arches surbaissees, bandeau de claveaux, becs
  { const pr=6,w=(L-10-pr*2)/3,arcs=[0,1,2].map(i=>({s0:5+i*(w+pr),s1:5+i*(w+pr)+w,spring:-4.35,rise:3.45})); g.mat(LAY.oldstone,PIERRE); g.archWall(P(0,HW),P(L,HW),-9,s=>D(s)-.02,arcs,2*HW,30);
    for(const c of[V,M])for(const q of arcs){ const N=34,cx=(q.s0+q.s1)/2,hw=(q.s1-q.s0)/2,e=(k,d)=>{ const x=Math.cos(Math.PI*(1-k/N)),y=Math.sin(Math.PI*k/N); let nx=x/hw,ny=y/q.rise;const l=Math.hypot(nx,ny);return [c.s*(cx+x*hw+nx/l*d),q.spring+y*q.rise+ny/l*d]; }; for(let k=0;k<N;k++){ const f=.90+.2*R(),a=e(k+.03,0),b_=e(k+.97,0),d=e(k+.97,.62),h=e(k+.03,.62),o=HW+.10; c.F.m(LAY.ashlar,PIERRE.map(v=>v*1.12*f)); c.F.p([[a[0],a[1],o],[b_[0],b_[1],o],[d[0],d[1],o],[h[0],h[1],o]],[0,0,1]); c.F.p([[h[0],h[1],o],[d[0],d[1],o],[d[0],d[1],HW],[h[0],h[1],HW]],[d[0]*0+(h[0]+d[0])/2-c.s*cx,1.5,0]); c.F.p([[a[0],a[1],o],[b_[0],b_[1],o],[b_[0],b_[1],HW],[a[0],a[1],HW]],[-(a[0]-c.s*cx)*.2,-1,0]); }
      }
    for(let i=1;i<3;i++){ const s=5+i*(w+pr)-pr/2; for(const c of[V,M]){ const k=c===V?1:-1,tri=(e,f)=>{const a=P(s-pr/2-e,HW*k),d=P(s+pr/2+e,HW*k),z=P(s,(HW+3.3+f)*k);const r=[a,d,z];let ar=0;for(let j=0;j<3;j++){const p=r[j],q=r[(j+1)%3];ar+=p[0]*q[1]-q[0]*p[1];}return ar<0?r:r.reverse();}; g.mat(LAY.oldstone,PIERRE.map(v=>v*1.05)); g.prism(tri(0,0),-9,-1.15); g.mat(LAY.ashlar,PIERRE.map(v=>v*.9)); g.prism(tri(.25,.35),-9,-4.6); g.prism(tri(.14,.2),-4.6,-4.2); } }
    for(const c of[V,M]){ c.F.m(LAY.ashlar,PIERRE); const N=12;for(let i=0;i<N;i++){const t0=L*i/N,t1=L*(i+1)/N,a=[c.s*t0,c.s*t1].sort((p,q)=>p-q),y=D((t0+t1)/2);c.F.box(a[0],a[1],y-.42,y-.12,HW-.02,HW+.16);} } }
  // ---------- chaussee, trottoirs, placettes
  { const N=32,lay=(t0,t1,o0,o1,h0,m)=>{ for(let i=0;i<N;i++){ const a=Math.max(t0,L*i/N),e=Math.min(t1,L*(i+1)/N); if(e<=a)continue; g.mat(...m); const y0=D(a)+.02+h0,y1=D(e)+.02+h0,p=P(a,o0),q=P(e,o0),r=P(e,o1),s=P(a,o1); g.poly([[p[0],y0,p[1]],[q[0],y1,q[1]],[r[0],y1,r[1]],[s[0],y0,s[1]]],[0,1,0]); } };
    const bord=(t0,t1,o,h0,h1,k)=>{ for(let i=0;i<N;i++){ const a=Math.max(t0,L*i/N),e=Math.min(t1,L*(i+1)/N); if(e<=a)continue; g.mat(LAY.ashlar,[.33,.32,.29]); const y0=D(a)+.02,y1=D(e)+.02,p=P(a,o),q=P(e,o),r=P(e,o+k*.26),s=P(a,o+k*.26); g.poly([[p[0],y0+h0,p[1]],[q[0],y1+h0,q[1]],[q[0],y1+h1,q[1]],[p[0],y0+h1,p[1]]],[-n[0]*k,0,-n[1]*k]); g.mat(LAY.ashlar,[.40,.385,.35]);g.poly([[p[0],y0+h1+.004,p[1]],[q[0],y1+h1+.004,q[1]],[r[0],y1+h1+.004,r[1]],[s[0],y0+h1+.004,s[1]]],[0,1,0]); } };
    lay(0,L,-2.55,2.55,0,[LAY.paving,[.27,.26,.24]]); for(const k of[-1,1]){ lay(0,L,k*2.55,k*4.75,.14,[LAY.slabs,[.36,.345,.31]]); bord(0,L,k*2.55,0,.14,k); lay(m1,m2,k*4.3,k*HW,.30,[LAY.slabs,[.38,.365,.33]]); bord(m1,m2,k*4.3,.14,.30,k); } }
  // ---------- boutiques d'orfevres, rez-de-chaussee des deux rangs
W.orafi={P,D,u,n,m1,m2,L};
  for(const c of[V,M])for(const [t0,t1] of[[1,m1],[m2,L-1]]){ // c : rang ; la devanture regarde la rue
    const r=c===V?M:V,F=r.F,s=r.s,oi=-4.42; // les devantures elles-memes : js/orafi.js
      // auvent de tuiles continu, consoles, cheneau
      const np=Math.round((t1-t0)/6); for(let i=0;i<np;i++){ const a=t0+(t1-t0)*i/np,e=t0+(t1-t0)*(i+1)/np,y=D((a+e)/2)+.14; pan(r,a,e,-4.86,y+4.42,-3.02,y+3.72,{ov:.02,che:.62}); goutt(r,a,e,y+3.62,-2.98); F.m(LAY.wood,BOIS); for(let t=a+.8;t<e;t+=1.9)poutre(r,t,.10,y+3.50,oi,y+3.70,-3.45,.11); } }
  // ---------- maisons, flanc aval (nord vers sud)
  const O=0,F_=1; [
    {t0:.6,t1:7.6,out:1.0,y1:8.3,c:ROSE,v:ROUGE,toit:'p',rg:[[.95,2,.42,.70],[3.75,2,.42,.70],[6.55,2,.42,.66]]},
    {t0:7.6,t1:13.6,out:1.25,y1:5.75,c:CREME,toit:'t',re:[2.35,1.35],ac:1,rg:[[.75,3,.38,.66],[3.55,3,.40,.62]],bd:[2.15]},
    {t0:13.6,t1:19.6,out:1.25,y1:5.75,c:[.65,.50,.27],toit:'t',re:[2.45,1.35],rg:[[.75,3,.38,.68,1],[3.55,3,.40,.60]],bd:[2.15]},
    {t0:19.6,t1:24.6,out:1.45,y1:8.1,c:JAUNE,toit:'p',rg:[[.75,2,.62,.70,0],[3.6,3,.36,.48,1],[6.35,2,.55,.58,0]],bd:[5.0]},
    {t0:24.6,t1:31.0,out:1.15,y1:5.85,c:IVOIRE,toit:'t',re:[2.0,1.5],ac:1,rg:[[.85,2,.55,.70],[3.75,4,.38,.52,1]],bd:[2.3]},
    {t0:31.0,t1:33.6,out:1.5,y1:9.4,c:OCRE,toit:'m',rg:[[.9,1,.42,.7],[3.6,1,.3,.5],[6.5,1,.3,.5]],nb:2,pile:1},
    {t0:33.6,t1:37.0,out:3.0,y1:7.0,c:[.68,.42,.10],toit:'m',re:[2.5,2.3],rg:[[.85,2,.46,.62],[3.95,1,.60,.62,1]],bd:[2.3],nb:2,pile:1},
    {t0:37.0,t1:m1,out:1.6,y1:7.6,c:ORANGE,v:BRUN,toit:'p',rg:[[.85,2,.38,.62,0],[3.5,2,.38,.62,0],[6.0,2,.38,.52,0]]},
    {t0:m2,t1:58.0,out:.35,y1:7.7,c:[.52,.44,.33],toit:'m',rg:[],mur:1,nb:0},
    {t0:58.0,t1:62.4,out:1.5,y1:7.9,c:ORANGE,v:VERT,toit:'t',rg:[[.85,3,.34,.60,0],[3.6,3,.34,.60,0],[6.2,3,.34,.55,0]],nb:5},
    {t0:62.4,t1:65.6,out:2.9,y1:7.5,c:[.70,.52,.22],toit:'g',rg:[[.9,2,.44,.55,2],[4.2,1,.55,.50,2],[6.6,1,.55,.70,2]],pile:1},
    {t0:65.6,t1:67.4,out:1.7,y1:6.1,c:OCRE,toit:'p',rg:[[.9,1,.3,.5],[4.0,1,.3,.5]]},
    {t0:67.4,t1:71.4,out:1.3,y1:6.6,c:[.56,.51,.42],toit:'p',rg:[[.9,2,.36,.56],[3.9,2,.34,.55]]},
    {t0:71.4,t1:75.2,out:1.55,y1:5.3,c:IVOIRE,toit:'p',rg:[[.8,2,.44,.66,2],[3.6,3,.32,.50,1]]},
    {t0:75.2,t1:80.6,out:1.2,y1:5.6,c:[.60,.55,.45],toit:'t',re:[1.9,1.4],rg:[[.8,3,.36,.60],[3.6,3,.34,.56]]},
    {t0:80.6,t1:86.0,out:1.4,y1:5.4,c:[.68,.61,.47],toit:'p',rg:[[.8,3,.36,.60],[3.5,3,.36,.54]]},
    {t0:86.0,t1:L-.6,out:1.1,y1:6.9,c:BEIGE,toit:'p',rg:[[.8,3,.36,.66],[3.7,3,.36,.60]]}
  ].forEach(h=>maison(V,h));
  // ---------- flanc amont : saillies accrochees sous le corridor (nord vers sud)
  [ {t0:.8,t1:5.4,out:.9,y1:4.9,c:[.70,.58,.34],toit:'p',rg:[[.9,2,.42,.62],[3.4,2,.40,.55]]},
    {t0:5.4,t1:9.6,out:1.7,y1:4.6,c:JAUNE,toit:'t',rg:[[.7,2,.62,.62,0],[3.1,2,.62,.60,0]],bd:[1.9],nb:6},
    {t0:9.6,t1:13.8,out:1.9,y1:5.4,c:[.70,.46,.12],toit:'p',rg:[[.7,2,.60,.62,0],[3.2,2,.62,.60,0]],bd:[1.9]},
    {t0:13.8,t1:17.6,out:1.3,y1:3.4,c:[.52,.44,.31],toit:'t',rg:[[.8,2,.44,.62]],nb:5},
    {t0:17.6,t1:20.4,out:1.6,y1:4.3,c:[.58,.46,.30],toit:'p',rg:[[.7,1,.6,.58,0],[2.9,2,.34,.50,1]]},
    {t0:20.4,t1:24.6,out:1.8,y1:5.5,c:[.60,.27,.16],toit:'p',rg:[[.7,2,.42,.60,0],[2.7,2,.42,.5,0],[4.5,2,.40,.45,0]]},
    {t0:24.6,t1:27.6,out:1.35,y1:4.9,c:[.42,.17,.11],v:BRUN,toit:'p',rg:[[.7,2,.40,.62,0],[3.3,2,.40,.58,0]]},
    {t0:27.6,t1:31.4,out:2.5,y1:5.0,c:SAUMON,toit:'p',rg:[[.6,1,.66,.60,0],[3.3,2,.40,.60,0]],pile:1},
    {t0:31.4,t1:35.6,out:2.0,y1:5.7,c:[.56,.31,.20],toit:'p',rg:[[.7,2,.52,.56,1],[3.0,2,.46,.50,2],[4.6,2,.36,.40,1]],pile:1},
    {t0:35.6,t1:m1,out:1.5,y1:4.3,c:[.62,.49,.28],toit:'t',rg:[[.7,2,.52,.52,2],[2.9,2,.46,.50,2]],nb:3},
    {t0:m2,t1:58.6,out:1.7,y1:4.9,c:[.48,.38,.25],toit:'t',rg:[[.7,2,.36,.56,0],[3.2,2,.34,.52,0]],nb:3},
    {t0:58.6,t1:61.4,out:1.3,y1:5.5,c:[.60,.34,.20],v:BRUN,toit:'p',rg:[[.7,2,.38,.58,0],[3.4,2,.36,.55,0]]},
    {t0:61.4,t1:65.8,out:2.6,y1:4.7,c:[.60,.48,.27],toit:'g',rg:[[.75,2,.62,.62,0],[3.2,1,.42,.58,1]],fl:1.75,pile:1},
    {t0:65.8,t1:69.0,out:1.6,y1:5.6,c:ORANGE,toit:'p',rg:[[.7,1,.70,.62,0],[3.3,2,.42,.60,0]]},
    {t0:69.0,t1:73.0,out:1.4,y1:4.2,c:[.50,.43,.31],toit:'t',rg:[[.7,2,.46,.56,1],[2.7,2,.46,.50,1]],nb:4},
    {t0:73.0,t1:77.4,out:1.8,y1:5.2,c:[.64,.40,.16],toit:'p',rg:[[.7,2,.44,.60,0],[3.2,2,.44,.58,0]]},
    {t0:77.4,t1:82.4,out:1.2,y1:4.5,c:[.63,.55,.42],toit:'p',rg:[[.8,3,.36,.60],[3.0,3,.34,.50]]},
    {t0:82.4,t1:87.6,out:1.7,y1:5.3,c:[.58,.40,.22],toit:'t',rg:[[.8,2,.52,.60,0],[3.3,2,.50,.58,0]],nb:6},
    {t0:87.6,t1:L-.6,out:1.0,y1:5.0,c:BEIGE,toit:'p',rg:[[.8,3,.36,.60],[3.2,3,.36,.55]]}
  ].forEach(h=>maison(M,h));
  // ---------- corridor de Vasari
  const Y1=9.75,YR=10.75,oa=4.86,ob=HW,am=(oa+ob)/2; { const mur=(c,t0,t1,y0,o,col)=>{ const [a0,a1]=[c.s*t0,c.s*t1].sort((p,q)=>p-q); c.F.m(LAY.plaster,col,Y1).p([[a0,y0,o],[a1,y0,o],[a1,Y1,o],[a0,Y1,o]],[0,0,1],[[a0,y0],[a1,y0],[a1,Y1],[a0,Y1]]); };
    for(const [t0,t1] of[[-3,m1],[m2,L+3]]){ mur(V,t0,t1,3.4,-oa,COR); mur(M,t0,t1,-.4,ob,[.56,.43,.265]); }
    // passages voutes aux deux bouts, sous le corridor
    for(const k of[-1,1]){ const te=k<0?-3:L+3,ts=k<0?1:L-1,lo=Math.min(te,ts),F=new Fac(g,face(...P(te,-(oa+ob)/2),u[0]*k,u[1]*k),statues,Math.atan2(u[0]*k,u[1]*k)),h=(ob-oa)/2; g.mat(LAY.plaster,COR,{top:Y1}); const p=P(te,k<0?-ob:-oa),q=P(te,k<0?-oa:-ob); g.archWall(q,p,0,Y1,[{s0:.62,s1:2*h-.62,spring:2.5,rise:h-.62}],.5,16); g.mat(LAY.plaster,COR,{top:Y1}); g.archWall(P(lo,-oa),P(lo+4,-oa),0,3.5,[{s0:.6,s1:3.4,spring:1.9,rise:1.4}],.45,14); g.archWall(P(lo,-ob+.45),P(lo+4,-ob+.45),0,3.5,[{s0:.6,s1:3.4,spring:1.9,rise:1.4}],.45,14);
      const C4=(y,n,m)=>{const a=P(lo,-oa),b_=P(lo+4,-oa),c_=P(lo+4,-ob),d=P(lo,-ob);g.mat(...m).poly([[a[0],y,a[1]],[b_[0],y,b_[1]],[c_[0],y,c_[1]],[d[0],y,d[1]]],[0,n,0]);}; C4(.05,1,[LAY.slabs,[.36,.345,.31]]);C4(3.5,-1,[LAY.plaster,[.72,.64,.50]]); const w=P(ts,-oa),z=P(ts,-ob);g.mat(LAY.plaster,COR).poly([[w[0],0,w[1]],[z[0],0,z[1]],[z[0],3.5,z[1]],[w[0],3.5,w[1]]],[u[0]*k,0,u[1]*k]);
      F.m(LAY.ashlar,PIERRE); for(const s of[-1,1]){F.box(s*(h-.31)-.34,s*(h-.31)+.34,2.32,2.54,-.02,.10);F.box(s*(h-.31)-.36,s*(h-.31)+.36,0,.42,-.02,.08);} const f1=(x,y,hw,hh,ty)=>{const p=F.F(x,y,.02);addWin(p[0],y,p[2],F.yaw,hw,hh,ty,R(),BRUN);}; f1(0,7.3,.42,.62,2);
      // pignon du rang aval : boutique d'angle et fenetres
      const T=k<0?.6:L-.6,G2=new Fac(g,face(...P(T,7.1),u[0]*k,u[1]*k),statues,F.yaw),f2=(x,y,hh)=>{const p=G2.F(x,y,.02);addWin(p[0],y,p[2],F.yaw,.42,hh,R()<.6?0:1,R(),k<0?ROUGE:VERT);}; for(const x of[-1.15,1.15]){f2(x,4.75,.68);if(k<0)f2(x,7.0,.55);} const E=W.enseignes.add('j',k<0?'GIOIELLERIA SUL PONTE':'ARGENTI',k+91),p2=G2.F(0,0,.03); details.push({t:23,x:p2[0],y:.02,z:p2[2],yaw:F.yaw,sx:1,sy:1,r:R(),c:[.085,.04,.02],e:{...E,c:[.085,.04,.02]}}); G2.m(LAY.ashlar,PIERRE).box(-2.2,2.2,3.35,3.55,-.02,.14); }
    // flancs de la placette, en vieille pierre jusqu'a l'imposte
    for(const [t,k] of[[m1,1],[m2,-1]]){ const pg=(o0,o1,y0,y1,lay,col)=>{ const p=P(t,o0),q=P(t,o1);g.mat(lay,col,{top:y1}).poly([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[u[0]*k,0,u[1]*k],[[o0,y0],[o1,y0],[o1,y1],[o0,y1]]); }; pg(-4.42,-ob,.6,5.8,LAY.oldstone,BRIQUE); const e=k*.03,pp=(o0,o1,y0,y1)=>{const p=P(t+e,o0),q=P(t+e,o1);g.mat(LAY.oldstone,BRIQUE.map(v=>v*.95)).poly([[p[0],y0,p[1]],[q[0],y0,q[1]],[q[0],y1,q[1]],[p[0],y1,p[1]]],[u[0]*k,0,u[1]*k],[[o0,y0],[o1,y0],[o1,y1],[o0,y1]]);}; pp(4.42,ob,.6,t===m2?6.9:4.6); const F=new Fac(g,face(...P(t+e,6.4),u[0]*k,u[1]*k),statues,Math.atan2(u[0]*k,u[1]*k)); if(t===m2){ F.m(LAY.ashlar,PIERRE).arc(0,D(t)+.3,[.75,2.35,.10],[.50,2.08,.10],false,8).arc(0,D(t)+.3,[.75,2.35,.0],[.75,2.35,.10],false,8); F.m(LAY.wood,[.09,.085,.075]).fill(0,D(t)+.3,.50,2.08,.03,false,8); } }
    const F=Fv,G_=(c,o,k)=>pan(c,-3.2,L+3.2,-am*c.s*0+(c===V?-am:am),YR,k,Y1-.12,{ov:.1,che:.8}); pan(V,-3.2,L+3.2,-am,YR,-(oa-.75),Y1-.10,{ov:.1,che:.85}); pan(M,-3.2,L+3.2,am,YR,ob+.6,Y1-.10,{ov:.1,che:.85}); goutt(M,-3.2,L+3.2,Y1-.2,ob+.58);
    // corniche moulee sous l'avant-toit, cote rue
    F.m(LAY.plaster,COR.map(v=>v*1.08)).run(-3,L+3,Y1-.62,[[0,.0],[.05,.10],[.16,.12],[.22,.22],[.34,.30],[.42,.34],[.46,.34]],-oa,false);
    // jours grilles cote fleuve et cote rue, oculi
    for(let t=2.5;t<L;t+=6.1)fen(M,t,7.75,ob,.36,.44,2,BRUN,.3),details.push({t:13,x:M.F.F(-t,0,ob+.02)[0],y:7.75,z:M.F.F(-t,0,ob+.02)[2],yaw:M.F.yaw,sx:.72,sy:.60,r:.3,c:BRUN}); for(let t=3.5;t<L-2;t+=5.4)if(t<m1-1.2||t>m2+1.2){ if(Math.abs(Math.abs(t-C)-12)<2.6)F.m(LAY.ashlar,PIERRE).disc(t,7.5,.52,-oa,{face:LAY.marble,fc:[.03,.035,.04],ring:LAY.ashlar}); else fen(V,t,7.45,-oa,.33,.46,2,BRUN,.4),fen(V,t+1.6,5.25,-oa,.24,.26,2,BRUN,.4); }
    // arcades de la placette : deux files de piliers, voutes d'aretes, grandes baies de 1938 cote rue
    const nB=3,pi=1.12,wB=(16-pi*4)/3,sp=3.55,ri=wB/2,yC=sp+ri,arcs=[0,1,2].map(i=>({s0:pi+i*(wB+pi),s1:pi+i*(wB+pi)+wB,spring:sp+D(C),rise:ri})),yb=D(C); g.mat(LAY.plaster,COR,{top:Y1}); g.archWall(P(m1,-oa),P(m2,-oa),yb+sp,Y1,arcs,pi,18); g.archWall(P(m1,-ob+pi),P(m2,-ob+pi),yb+sp,Y1,arcs,pi,18);
    for(let i=0;i<4;i++){ const t=m1+pi/2+i*(wB+pi); for(const o of[-oa-pi/2,-ob+pi/2]){ const q=P(t,o),yaw=Math.atan2(-u[1],u[0]); g.mat(LAY.ashlar,BRIQUE); g.box(q[0],yb+.1,q[1],pi,sp-.35,pi,yaw); g.mat(LAY.ashlar,BRIQUE.map(v=>v*.9)); g.box(q[0],yb+.3,q[1],pi+.14,.22,pi+.14,yaw); g.box(q[0],yb+sp-.26,q[1],pi+.10,.09,pi+.10,yaw);g.box(q[0],yb+sp-.17,q[1],pi+.22,.10,pi+.22,yaw);g.box(q[0],yb+sp-.07,q[1],pi+.30,.08,pi+.30,yaw); W.stamp(q[0],q[1],.60); }
      const p0=P(t,-oa-pi),p1=P(t,-ob+pi),l=ob-oa-2*pi; g.mat(LAY.plaster,COR.map(v=>v*.92)); for(let k=0;k<12;k++)for(const e of[-pi/2,pi/2]){ const f=j=>{const x=2*j/12-1,o=-oa-pi-l*(x+1)/2;return [o,yb+sp+Math.sqrt(Math.max(0,1-x*x))*l/2];},[o0,y0]=f(k),[o1,y1]=f(k+1),a=P(t+e,o0),d=P(t+e,o1); g.poly([[a[0],y0,a[1]],[d[0],y1,d[1]],[d[0],yb+yC+.06,d[1]],[a[0],yb+yC+.06,a[1]]],[u[0]*Math.sign(e),0,u[1]*Math.sign(e)]); if(e<0){ const a2=P(t+pi/2,o0),d2=P(t+pi/2,o1);g.poly([[a[0],y0,a[1]],[d[0],y1,d[1]],[d2[0],y1,d2[1]],[a2[0],y0,a2[1]]],[0,-1,0]); } } }
    { const o0=-oa-pi,o1=-ob+pi,l=o0-o1,Nn=16; g.mat(LAY.plaster,[.72,.64,.50]); for(let i=0;i<3;i++){ const t0=m1+pi+i*(wB+pi),h=(x,z)=>yb+sp+Math.max(Math.sqrt(Math.max(0,1-x*x))*ri,Math.sqrt(Math.max(0,1-z*z))*ri),V3=(j,k)=>{const x=2*j/Nn-1,z=2*k/Nn-1,p=P(t0+(x+1)/2*wB,o0-(z+1)/2*l);return [p[0],h(x,z),p[1]];}; for(let j=0;j<Nn;j++)for(let k=0;k<Nn;k++){ const a=V3(j,k),b_=V3(j+1,k),c_=V3(j+1,k+1),d=V3(j,k+1); g.poly([a,b_,c_],[0,-1,0]);g.poly([a,c_,d],[0,-1,0]); } } }
    for(let i=0;i<3;i++){ const t=m1+pi+wB/2+i*(wB+pi),w=wB*.90/2,y0=yb+6.05,y1=yb+7.85,o=-oa; F.m(LAY.marble,[.035,.045,.052]).box(t-w,t+w,y0,y1,o-.02,o+.02); F.m(LAY.wood,[.19,.165,.14]); F.box(t-w-.12,t+w+.12,y0-.14,y0,o,o+.16);F.box(t-w-.12,t+w+.12,y1,y1+.12,o,o+.12); for(let k=0;k<=4;k++)F.box(t-w+2*w*k/4-.075,t-w+2*w*k/4+.075,y0,y1,o,o+.12); for(let k=0;k<4;k++){ const x=t-w+2*w*(k+.5)/4;F.box(x-.018,x+.018,y0,y1,o,o+.06);for(const q of[.33,.66])F.box(x-w/4,x+w/4,y0+(y1-y0)*q-.018,y0+(y1-y0)*q+.018,o,o+.06); } }
    // lanternes des arcades
    for(let i=0;i<4;i++){ const t=m1+pi/2+i*(wB+pi); lanterne(F,t+.9*(i<3?1:-1),yb+sp+.15,-oa-.3); } }
  function lanterne(F,a,y,o){ F.m(LAY.bronze,[.05,.05,.045]); F.box(a-.02,a+.02,y+.62,y+1.05,o-.02,o+.02);F.box(a-.16,a+.16,y+.55,y+.62,o-.16,o+.16);F.box(a-.12,a+.12,y-.02,y+.04,o-.12,o+.12);for(const x of[-.12,.12])for(const z of[-.12,.12])F.box(a+x-.012,a+x+.012,y,y+.56,o+z-.012,o+z+.012);F.m(LAY.marble,[.85,.78,.58]).box(a-.10,a+.10,y+.04,y+.54,o-.10,o+.10); }
  // parapets
  for(const c of[V,M])for(let i=0;i<6;i++){ const a=m1+16*i/6,e=m1+16*(i+1)/6,y=D((a+e)/2)+.30,q=[c.s*a,c.s*e].sort((p,r)=>p-r); c.F.m(LAY.oldstone,PIERRE.map(v=>v*1.05)).box(q[0],q[1],y-.7,y+.80,HW-.42,HW); c.F.m(LAY.ashlar,PIERRE.map(v=>v*1.1)).box(q[0],q[1],y+.80,y+.96,HW-.52,HW+.08); }
  // ---------- monument a Benvenuto Cellini (1901) : grille, degres, fontaine de bronze, buste
  { const o=7.35,y=D(C)+.32,q=P(C,o),yaw=Math.atan2(-n[0],-n[1]),bz=[.17,.185,.145],F=new Fac(g,face(q[0],q[1],-n[0],-n[1]),statues,yaw); const B=(w,h,y0,d=w)=>F.box(-w,w,y+y0,y+y0+h,-d,d); F.m(LAY.ashlar,[.47,.42,.34]);B(1.62,.22,0,1.30);B(1.05,.20,.22,.86);B(.86,.20,.42,.70);
    F.m(LAY.bronze,bz); g.lathe(q[0],q[1],[[.78,y+.62],[.80,y+.70],[.60,y+.86],[.86,y+1.0],[.90,y+1.06],[.55,y+1.12],[.36,y+1.2]],20); B(.36,.16,1.12,.32);F.box(-.27,.27,y+1.28,y+2.45,-.24,.24);F.box(-.34,.34,y+1.55,y+1.63,-.30,.30);F.box(-.36,.36,y+2.40,y+2.50,-.32,.32);F.box(-.30,.30,y+2.50,y+2.62,-.27,.27);F.box(-.38,.38,y+2.62,y+2.70,-.34,.34);
    for(const k of[-1,1])for(let j=0;j<7;j++){ const a=j/7*Math.PI*1.5; g.lathe(F.F(k*(.30+.13*Math.sin(a)),0,.26)[0],F.F(k*(.30+.13*Math.sin(a)),0,.26)[2],[[.01,y+2.18-j*.10],[.055,y+2.22-j*.10],[.055,y+2.27-j*.10],[.01,y+2.31-j*.10]],7); } // volutes et guirlandes
    F.m(LAY.marble,[.66,.62,.54]).box(-.18,.18,y+1.72,y+2.28,.24,.27); F.m(LAY.bronze,bz).disc(0,y+1.42,.15,.32,{face:LAY.bronze,fc:bz,ring:LAY.bronze}); for(const a of[-.72,0,.72])for(const d of[-.62,.62]){ const p=F.F(a,0,d); g.lathe(p[0],p[2],[[.10,y+.62],[.17,y+.70],[.11,y+.84],[.05,y+.94]],8); }
    statues.push({x:q[0],y:y+2.70,z:q[1],yaw,s:1.3,k:'cellini',bronze:1});
    F.m(LAY.bronze,[.075,.05,.036]); const X=1.52,Z=1.20; for(const [a0,a1,d0,d1] of[[-X,X,Z,Z],[-X,X,-Z,-Z],[-X,-X,-Z,Z],[X,X,-Z,Z]]){ for(const h of[.34,.98])F.box(Math.min(a0,a1)-.012,Math.max(a0,a1)+.012,y+h,y+h+.03,Math.min(d0,d1)-.012,Math.max(d0,d1)+.012); const l=Math.hypot(a1-a0,d1-d0),k=Math.round(l/.125); for(let i=0;i<=k;i++){ const a=a0+(a1-a0)*i/k,d=d0+(d1-d0)*i/k,r=i%k?.009:.022; F.box(a-r,a+r,y+.22,y+(i%k?1.08:1.18),d-r,d+r); } }
    W.stamp(q[0],q[1],1.55); }
}
// Portique du corridor de Vasari, du pont aux Offices : une suite d'arcades sur le quai, piliers a l'aplomb du parapet, jours carres au-dessus.
export function portique({b,S,W,statues,addWin}){
  const q0=[b.A[0]+b.u[0]*5+b.u[1]*9.2,b.A[1]+b.u[1]*5-b.u[0]*9.2],u=[.8875,.4608],n=[-u[1],u[0]],Dp=4.34,Ln=116.6,nB=26,pi=1.10,wB=(Ln-pi)/nB-pi,sp=3.25,ri=wB/2,Y1=9.75,YR=10.75,P=(t,o)=>[q0[0]+u[0]*t+n[0]*o,q0[1]+u[1]*t+n[1]*o]; // o=0 cote fleuve, o=-Dp cote rue
  const PL=[.66,.555,.385],GS=[.40,.36,.29],R=rng(12);
  for(let k=0;k<4;k++){ const i0=[0,7,13,20][k],i1=[7,13,20,26][k],m=P((i0+i1)/2*(wB+pi),-2),g=S(m[0],m[1]),T0=i0*(wB+pi),T1=i1*(wB+pi)+(i1===nB?pi:0),Fr=new Fac(g,face(q0[0],q0[1],n[0],n[1]),statues,Math.atan2(n[0],n[1])),Fs=new Fac(g,face(q0[0],q0[1],-n[0],-n[1]),statues,Math.atan2(-n[0],-n[1])); // Fr : a=t ; Fs : a=-t
    const arcs=(o,inv)=>Array.from({length:i1-i0},(_,i)=>({s0:pi+i*(wB+pi),s1:pi+i*(wB+pi)+wB,spring:sp,rise:ri})),rv=arcs().map(a=>({...a,s0:T1-T0-a.s1,s1:T1-T0-a.s0})).reverse(); g.mat(LAY.plaster,PL,{top:Y1}); g.archWall(P(T0,0),P(T1,0),-.4,Y1,arcs(),.62,14); g.archWall(P(T1,-Dp),P(T0,-Dp),0,Y1,rv,.62,14);
    const Nn=8; for(let i=i0;i<=i1;i++){ if(i===i1&&i1!==nB)break; const t=i*(wB+pi)+pi/2; for(const [F,s,o,w] of[[Fr,1,0,pi],[Fs,-1,Dp,pi]]){ F.m(LAY.ashlar,GS); const a=s*t,h=w/2; F.box(a-h-.05,a+h+.05,sp-.02,sp+.16,o-.66,o+.09);F.box(a-h-.02,a+h+.02,sp-.13,sp-.02,o-.64,o+.05);F.box(a-h-.05,a+h+.05,0,.34,o-.66,o+.08); F.m(LAY.ashlar,[.46,.42,.34]).box(a-h+.14,a+h-.14,.5,sp-.3,o-.1,o+.025); } const c=P(t,-Dp+.3); W.stamp(c[0],c[1],.50);
        // arc doubleau
        const l=Dp-1.24; g.mat(LAY.plaster,PL.map(v=>v*.95)); for(let k2=0;k2<8;k2++)for(const e of[-.28,.28]){ const f=j=>{const x=2*j/8-1;return [-.62-l*(x+1)/2,sp+Math.sqrt(Math.max(0,1-x*x))*l/2];},[o0,y0]=f(k2),[o1,y1]=f(k2+1),A=P(t+e,o0),D=P(t+e,o1); g.poly([[A[0],y0,A[1]],[D[0],y1,D[1]],[D[0],sp+ri+.05,D[1]],[A[0],sp+ri+.05,A[1]]],[u[0]*Math.sign(e),0,u[1]*Math.sign(e)]); if(e<0){const A2=P(t+.28,o0),D2=P(t+.28,o1);g.poly([[A[0],y0,A[1]],[D[0],y1,D[1]],[D2[0],y1,D2[1]],[A2[0],y0,A2[1]]],[0,-1,0]);} }
        if(i<nB&&i<i1){ const t0=i*(wB+pi)+pi/2,wt=wB+pi,V3=(j,k2)=>{const x=2*j/Nn-1,z=2*k2/Nn-1,p=P(t0+(x+1)/2*wt,-.62-(z+1)/2*l),xx=x*wt/wB;return [p[0],sp+Math.max(Math.sqrt(Math.max(0,1-xx*xx))*ri,Math.sqrt(Math.max(0,1-z*z))*Math.min(ri,l/2)),p[1]];}; g.mat(LAY.plaster,[.72,.65,.52]); for(let j=0;j<Nn;j++)for(let k2=0;k2<Nn;k2++){const a=V3(j,k2),b_=V3(j+1,k2),c_=V3(j+1,k2+1),d=V3(j,k2+1);g.poly([a,b_,c_],[0,-1,0]);g.poly([a,c_,d],[0,-1,0]);}
          // archivoltes de pierre, jours carres
          for(const [F,s,o] of[[Fr,1,0],[Fs,-1,Dp]]){ const cx=s*(i*(wB+pi)+pi+wB/2),N=14; F.m(LAY.ashlar,GS); for(let j=0;j<N;j++){ const p=(a,r)=>[cx+Math.cos(a)*r,sp+Math.sin(a)*r,o+.04],a0=Math.PI*j/N,a1=Math.PI*(j+1)/N; F.p([p(a0,ri),p(a1,ri),p(a1,ri+.26),p(a0,ri+.26)],[0,0,1]); } const w=F.F(cx,0,o+.015); addWin(w[0],7.55,w[2],F.yaw,.36,.42,2,R(),[.115,.055,.032]); } } }
    // toit, corniche, sol
    const A=[P(T0-(k?0:.5),0),P(T1+(k===3?.4:0),0)],toit=(o0,y0,o1,y1,ny)=>{const p=(i,o)=>[A[i][0]+n[0]*o,A[i][1]+n[1]*o],a=p(0,o0),b_=p(1,o0),c=p(1,o1),d=p(0,o1); return [[a[0],y0,a[1]],[b_[0],y0,b_[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]];}; for(const [oe,s] of[[.6,1],[-Dp-.6,-1]]){ g.mat(LAY.roof,TUILE).poly(toit(-Dp/2,YR,oe,Y1-.08),[n[0]*s*.35,1,n[1]*s*.35]); g.mat(LAY.wood,BOIS).poly(toit(-Dp/2,YR-.1,oe,Y1-.18),[-n[0]*s*.35,-1,-n[1]*s*.35]); g.mat(LAY.roof,TUILE.map(v=>v*.8)).poly(toit(oe,Y1-.18,oe,Y1-.08),[n[0]*s,0,n[1]*s]); }
    Fr.m(LAY.plaster,PL.map(v=>v*1.06)).run(T0,T1,Y1-.5,[[0,0],[.05,.08],[.14,.10],[.22,.20],[.34,.28],[.38,.28]],0,false); Fs.m(LAY.plaster,PL.map(v=>v*1.06)).run(-T1,-T0,Y1-.5,[[0,0],[.05,.08],[.14,.10],[.22,.20],[.34,.28],[.38,.28]],Dp,false); Fr.m(LAY.ashlar,GS).box(T0,T1,6.35,6.5,-.02,.06);Fs.m(LAY.ashlar,GS).box(-T1,-T0,6.35,6.5,Dp-.02,Dp+.06);
    if(k===3){ // retour vers les Offices : pignon perce et passage au-dessus de la rue
      const ga=P(Ln,0),gb=P(Ln,-Dp); g.mat(LAY.plaster,PL,{top:Y1}).archWall(gb,ga,0,Y1,[{s0:.62,s1:Dp-.62,spring:2.2,rise:Dp/2-.62}],.5,14); g.poly([[ga[0],Y1-.1,ga[1]],[gb[0],Y1-.1,gb[1]],[(ga[0]+gb[0])/2,YR-.1,(ga[1]+gb[1])/2]],[u[0],0,u[1]]);
      const w0=Ln-4.4,La=11,h=(t,o)=>P(t,-Dp-o); for(const [t,s] of[[w0,-1],[Ln,1]]){ const p=h(t,0),q=h(t,La); g.mat(LAY.plaster,PL,{top:Y1}); s>0?g.archWall(q,p,0,Y1,[{s0:La-6.6,s1:La-.5,spring:3.1,rise:2.6}],.5,16):g.archWall(p,q,0,Y1,[{s0:.5,s1:6.6,spring:3.1,rise:2.6}],.5,16); const f=new Fac(g,face(...h(t,3.6),u[0]*s,u[1]*s),statues,Math.atan2(u[0]*s,u[1]*s)),w=f.F(0,0,.015); addWin(w[0],7.55,w[2],f.yaw,.36,.42,2,R(),[.115,.055,.032]); }
      for(let j=0;j<12;j++){ const f=i=>{const x=2*i/12-1;return [.5+6.1*(x+1)/2,3.1+2.6*Math.sqrt(Math.max(0,1-x*x))];},[o0,y0]=f(j),[o1,y1]=f(j+1),a=h(w0,o0),b_=h(Ln,o0),c=h(Ln,o1),d=h(w0,o1); g.mat(LAY.plaster,[.72,.65,.52]).poly([[a[0],y0,a[1]],[b_[0],y0,b_[1]],[c[0],y1,c[1]],[d[0],y1,d[1]]],[0,-1,0]); }
      const m=(w0+Ln)/2; for(const s of[-1,1]){ const e=m+s*(2.2+.5),a=h(m,-1.2),b_=h(m,La),c=h(e,La),d=h(e,-.5); g.mat(LAY.roof,TUILE).poly([[a[0],YR,a[1]],[b_[0],YR,b_[1]],[c[0],Y1-.05,c[1]],[d[0],Y1-.05,d[1]]],[u[0]*s*.4,1,u[1]*s*.4]); } } }
}
