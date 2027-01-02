// Musique d'ambiance originale : partitions et instruments de synthese (calcules dans un fil separe).
export const SR=32000;
export const S=s=>s.trim().split(/\s+/).map(t=>{const[n,d]=t.split('/');return[n==='-'?null:midi(n),+d];});
function midi(n){ const m=/^([A-G])([#b]?)(\d)$/.exec(n);return 12*(+m[3]+1)+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]]+(m[2]==='#'?1:m[2]==='b'?-1:0); }
const Q={'':[0,4,7],m:[0,3,7],7:[0,4,7,10],h:[0,3,6,10]};
const chord=c=>{ const m=/^([A-G][#b]?)(.*)$/.exec(c),r=midi(m[1]+'2')%12;return{r,q:Q[m[2]]}; };
const voice=(c,lo)=>{ const o=[];for(let n=lo;o.length<4;n++)if(c.q.some(i=>(c.r+i)%12===n%12))o.push(n);return o; };
const bass=(c,k=0)=>{ let n=c.r+36+(k?7:0);if(c.q===Q.h&&k)n--;while(n<38)n+=12;while(n>52)n-=12;return n; };
// u = duree d'une croche, mes = croches par mesure, forme : [section, voix, reprise]
export const MORCEAUX={
 passeggiata:{ titre:'Passeggiata',u:.222,mes:6,style:'valse',
  A:['Dm Dm Gm A7 A7 A7 Dm Dm D7 Gm C7 F Bb Gm A7 Dm',S('F5/2 E5/1 D5/1 A4/2 D5/4 F5/2 G5/2 F5/1 G5/1 Bb5/2 A5/6 C#5/2 D5/1 E5/1 G5/2 F5/2 E5/4 D5/2 F5/1 E5/1 D5/2 A4/6 A4/2 D5/1 F#5/1 A5/2 Bb5/4 G5/2 E5/2 G5/1 Bb5/1 A5/1 G5/1 A5/4 F5/2 D5/2 F5/1 E5/1 D5/2 Bb4/2 D5/2 G5/2 F5/2 E5/2 C#5/2 D5/6')],
  B:['D D A7 A7 A7 A7 D D D B7 Em Em G D A7 D',S('F#5/3 G5/1 A5/2 A5/4 F#5/2 E5/3 F#5/1 G5/2 G5/6 C#5/2 E5/2 G5/2 B5/2 A5/2 G5/2 F#5/2 A5/1 G5/1 F#5/2 D5/6 A4/2 D5/2 F#5/2 D#5/2 F#5/2 A5/2 G5/4 F#5/1 E5/1 B4/6 B4/2 D5/1 G5/1 B5/2 A5/2 F#5/2 D5/2 E5/2 G5/1 F#5/1 E5/2 D5/6')],
  forme:[['A','m'],['B','a'],['B','ma'],['A','ma']] },
 sera:{ titre:'Sera sull’Arno',u:.40,mes:6,style:'barcarolle',
  A:['Am E7 Am Am Dm G C C F Dm Am Am Bh E7 Am Am',S('E5/3 D5/1 C5/2 B4/4 G#4/2 A4/2 C5/1 E5/3 E5/5 -/1 F5/3 E5/1 D5/2 D5/2 G5/1 F5/3 E5/2 G5/1 C6/3 B5/1 A5/1 G5/4 A5/3 G5/1 F5/2 F5/2 E5/1 D5/3 E5/2 C5/1 A4/3 C5/6 D5/2 F5/1 A5/3 G#5/3 F5/1 E5/2 A4/2 B4/1 C5/1 B4/2 A4/6')],
  B:['C G7 C C7 F C G7 C F G Em Am Dm E7 Am Am',S('G5/3 E5/1 G5/2 F5/4 D5/2 E5/2 C5/1 G4/3 Bb4/2 C5/1 E5/3 A5/3 F5/1 C5/2 G5/4 E5/2 D5/2 F5/1 B5/3 C6/6 A5/2 C6/1 A5/3 B5/2 G5/1 D5/3 G5/2 E5/1 B4/3 C5/2 D5/1 E5/3 F5/2 D5/1 A4/3 G#4/2 B4/1 E5/3 C5/2 B4/1 A4/3 A4/6')],
  forme:[['A','g'],['B','m'],['A','ma']] },
 mercato:{ titre:'Mattina al mercato',u:.186,mes:6,style:'tarantelle',
  A:['Em Em B7 B7 B7 B7 Em Em Am Em B7 Em Am Em B7 Em',S('E5/1 F#5/1 G5/1 B5/2 G5/1 E5/2 G5/1 B5/3 A5/1 G5/1 F#5/1 D#5/2 F#5/1 B4/6 F#5/1 G5/1 A5/1 C6/2 A5/1 F#5/2 D#5/1 B4/3 G5/1 F#5/1 E5/1 F#5/1 G5/1 F#5/1 E5/6 C6/2 B5/1 A5/2 E5/1 B5/2 A5/1 G5/2 E5/1 A5/1 G5/1 F#5/1 G5/1 F#5/1 D#5/1 E5/3 B4/3 C5/2 E5/1 A5/3 B4/2 E5/1 G5/3 F#5/1 A5/1 G5/1 F#5/1 E5/1 D#5/1 E5/6')],
  B:['G G D7 D7 D7 D7 G G C G D7 G Am Em B7 Em',S('D5/2 G5/1 B5/2 G5/1 D5/2 G5/1 B5/3 A5/2 C6/1 B5/2 A5/1 F#5/6 D5/2 F#5/1 A5/2 F#5/1 C6/2 B5/1 A5/3 B5/1 A5/1 G5/1 A5/1 G5/1 F#5/1 G5/6 E5/2 G5/1 C6/2 G5/1 D5/2 G5/1 B5/3 A5/1 B5/1 A5/1 F#5/2 D5/1 G5/6 C6/1 B5/1 A5/1 E5/3 B5/1 A5/1 G5/1 E5/3 F#5/1 G5/1 F#5/1 D#5/1 E5/1 F#5/1 E5/6')],
  forme:[['A','m'],['B','m'],['A','a'],['B','ma'],['A','ma']] },
 notturno:{ titre:'Notturno',u:.36,mes:8,style:'nocturne',
  A:['D Bm G A7 D F#m G A7 Bm F#m G D Em A7 D D',S('F#5/6 E5/2 D5/6 C#5/2 B4/4 D5/4 E5/8 F#5/3 G5/1 A5/4 C#5/4 F#5/4 G5/3 F#5/1 D5/4 E5/8 D5/4 F#5/4 A5/4 F#5/2 C#5/2 B4/2 D5/2 G5/4 F#5/6 D5/2 G5/3 F#5/1 E5/2 B4/2 C#5/3 D5/1 E5/4 D5/8 -/8')],
  forme:[['A','g'],['A','gm']] },
 // swing a quatre temps, guitare en pompe ; la derniere reprise monte d'un ton
 allegria:{ titre:'Allegria',u:.225,mes:8,style:'pompe',sec:1,
  I:['C G7 C G7',S('-/8 -/8 -/8 -/4 G4/1 A4/1 B4/1 D5/1')],
  A:['C C Dm G7 Dm G7 C G7',S('E5/2 G5/1 A5/1 G5/2 E5/2 C5/1 D5/1 E5/2 G5/4 F5/2 A5/1 C6/1 A5/2 F5/2 D5/1 E5/1 F5/2 B4/4 D5/1 F5/1 A5/2 G5/1 F5/1 D5/2 B4/1 D5/1 F5/2 E5/1 D5/1 B4/2 C5/2 E5/2 G5/2 C6/2 B5/1 A5/1 G5/2 D5/2 -/2')],
  C:['C C Dm G7 Dm G7 C C',S('E5/2 G5/1 A5/1 G5/2 E5/2 C5/1 D5/1 E5/2 G5/4 F5/2 A5/1 C6/1 A5/2 F5/2 D5/1 E5/1 F5/2 B4/4 D5/1 F5/1 A5/2 C6/1 A5/1 F5/2 B5/1 A5/1 G5/2 F5/1 D5/1 B4/2 C5/1 E5/1 G5/1 A5/1 G5/2 E5/2 C5/6 -/2')],
  B:['Am E7 Am A7 Dm Am Em A7',S('A5/3 E5/1 C5/2 E5/2 G#5/3 E5/1 B4/4 C5/1 D5/1 E5/2 A5/2 C6/2 C#6/4 A5/2 G5/2 F5/3 G5/1 A5/2 F5/2 E5/3 D5/1 C5/4 G5/1 A5/1 B5/2 G5/2 E5/2 C#6/4 A5/1 B5/1 C#6/2')],
  D:['D D Em A7 Em A7 D D',S('F#5/2 A5/1 B5/1 A5/2 F#5/2 D5/1 E5/1 F#5/2 A5/4 G5/2 B5/1 D6/1 B5/2 G5/2 E5/1 F#5/1 G5/2 C#5/4 E5/1 G5/1 B5/2 D6/1 B5/1 G5/2 C#6/1 B5/1 A5/2 G5/1 E5/1 C#5/2 D5/1 F#5/1 A5/1 B5/1 A5/2 F#5/2 D5/6 -/2')],
  Z:['G A7 D D',S('B5/1 A5/1 G5/2 B5/2 D6/2 C#6/1 B5/1 A5/2 E5/4 D5/1 F#5/1 A5/1 D6/5 -/8')],
  forme:[['I','m'],['A','m'],['C','ma'],['B','a'],['D','ma'],['Z','ma']] } };

// ---------- partition -> liste de notes {t,d,n,v,i}
export function partition(nom,R){ const M=MORCEAUX[nom],E=[],u=M.u,B=M.mes*u,h=()=>(R()-.5)*.014; const add=(t,d,n,v,i)=>E.push({t:Math.max(0,t+h()),d,n,v:v*(.88+R()*.24),i}); let T=M.sec?0:.15;
  const accomp=(c,t,b,k,last,sty=M.style)=>{ const C=chord(c),V=voice(C,sty==='nocturne'?52:50),f=.9+.1*k;
    if(last){ add(t,B*1.6,bass(C),.75,'b');V.forEach((n,i)=>add(t+i*.045,B*1.7,n,.5,'g'));return; }
    if(sty==='valse'||sty==='fete'){ if(sty==='fete')for(let q=0;q<6;q++)add(t+q*u,.1,0,q===0?.10:q===2||q===4?.20:.07,'t'); add(t,u*2.2,bass(C,b%2),.72*f,'b');for(const q of[2,4])V.slice(1).forEach((n,i)=>add(t+q*u+i*.011,u*1.5,n,(q===2?.40:.33)*f,'g')); }
    else if(sty==='tarantelle'){ add(t,u*2,bass(C),.62*f,'b');add(t+3*u,u*2,bass(C,1),.5*f,'b');for(const q of[1,2,4,5])V.slice(1).forEach((n,i)=>add(t+q*u+i*.007,u*.9,n,(q%3===2?.30:.20)*f,'g'));for(let q=0;q<6;q++)add(t+q*u,.1,0,(q%3?.10:.24)*k,'t'); }
    else if(sty==='pompe'){ for(const q of[0,4]){add(t+q*u,u*2.6,bass(C,q?1:0),.70*f,'b');add(t+q*u,u*.9,V[0],.22*f,'g');} for(const q of[2,6])V.slice(1).forEach((n,i)=>add(t+q*u+i*.008,u*.75,n,.42*f,'g')); add(t+7*u+u*.32,u*.5,V[2],.16*f,'g'); for(const q of[2,6])add(t+q*u,.1,0,.16*k,'t');for(const q of[3,7])add(t+(q+.32)*u,.1,0,.07*k,'t'); }
    else if(sty==='barcarolle'){ add(t,u*5,bass(C),.60,'b');[0,1,2,3,2,1].forEach((j,q)=>add(t+q*u,u*2.6,V[j],q?.34:.42,'g')); }
    else { add(t,u*7,bass(C),.50,'b');[0,1,2,3,2,3,2,1].forEach((j,q)=>add(t+q*u,u*3,V[j],.27,'g')); } };
  const intro=M[M.forme[0][0]][0].split(' ');if(!M.sec)for(let i=0;i<2;i++){accomp(intro[0],T,i,.6);T+=B;}
  M.forme.forEach(([s,v],fi)=>{ const[acc,mel,sty]=M[s],ch=acc.split(' '),fin=fi===M.forme.length-1;ch.forEach((c,b)=>accomp(c,T+b*B,b,Math.min(1,.5+fi*.25),fin&&b===ch.length-1,sty)); let t=T,q=0; for(const[n,d]of mel){ const t0=t;if(M.style==='pompe'&&q%2===1)t+=.30*u; if(n!==null){ const c=chord(ch[Math.min(ch.length-1,q/M.mes|0)]),ph=.80+.20*Math.sin(Math.PI*((q/M.mes%4)/4)),D=d*u*(fin&&q+d>=ch.length*M.mes?1.8:1); let lo=n-3;while(!c.q.some(i=>(c.r+i)%12===lo%12))lo--;
      if(v.includes('m'))add(t,D,n,.62*ph,'m');if(v.includes('a')){add(t,D*.97,v.includes('m')?lo:n,.42*ph,'a');if(!v.includes('m')&&d>=3)add(t,D*.97,lo,.24*ph,'a');}if(v.includes('g')){add(t,D*1.5,v==='gm'?n-12:n,.72*ph,'g');if(d>=3&&v==='g')add(t+.02,D*1.3,lo,.34*ph,'g');} } t=t0+d*u;q+=d; } T+=ch.length*B; });
  return{E,fin:T+3.2}; }

// ---------- instruments
export function corde(L,R,at,n,v,dur,o,rnd){ const f=440*2**((n-69)/12)*2**((o.det||0)/1200),s=o.s,per=SR/f-s,N=Math.floor(per-.35),fr=per-N,ap=(1-fr)/(1+fr),dl=new Float32Array(N); let lp=0,m=0;const br=Math.min(.95,o.br*(.7+.5*v)); for(let i=0;i<N;i++){lp+=(rnd()*2-1-lp)*br;dl[i]=lp;m+=lp;}m/=N; const pk=Math.max(1,Math.round(N*o.pick)),d2=new Float32Array(N);let mx=1e-6;for(let i=0;i<N;i++){d2[i]=(dl[i]-m)-(dl[(i-pk+N)%N]-m)*.85;mx=Math.max(mx,Math.abs(d2[i]));}for(let i=0;i<N;i++)d2[i]/=mx;
  const rho=10**(-3/(f*o.t60*(1-Math.max(0,n-60)*.012))),len=Math.min(L.length-at,Math.round((dur+o.rel)*SR)),off=Math.round(dur*SR); let p=0,x1=0,ax=0,ay=0,e=1;const kd=Math.exp(-1/(SR*o.rel*.22)),gl=v*Math.cos(o.pan),gr=v*Math.sin(o.pan); for(let i=0;i<len;i++){ const x=d2[p],w=rho*((1-s)*x+s*x1);x1=x;const y=ap*w+ax-ap*ay;ax=w;ay=y;d2[p]=y;if(++p===N)p=0;if(i>off)e*=kd;const a=x*e*(i<20?i/20:1);L[at+i]+=a*gl;R[at+i]+=a*gr; } }
let TAB=null; export function anche(L,R,at,n,v,dur,rnd){ if(!TAB){TAB=new Float32Array(2049);for(let k=1;k<=14;k++){const a=[0,1,.62,.70,.34,.38,.20,.20,.12,.10,.07,.06,.04,.03,.02][k];for(let i=0;i<=2048;i++)TAB[i]+=a*Math.sin(6.283185307*k*i/2048+k*k*.7);}} const f=440*2**((n-69)/12),len=Math.min(L.length-at,Math.round((dur+.14)*SR)),A=.055*SR,off=dur*SR; for(const[ct,g,pan]of[[-7,.8,.55],[0,1,.78],[8,.8,1.02]]){ let ph=rnd()*2048;const inc=f*2**(ct/1200)/SR*2048,gl=g*v*.23*Math.cos(pan),gr=g*v*.23*Math.sin(pan),w=rnd()*6;let lp=0;const c=Math.min(.6,.12+.35*v+f/6000); for(let i=0;i<len;i++){ ph+=inc;if(ph>=2048)ph-=2048;const j=ph|0;const x=TAB[j]+(TAB[j+1]-TAB[j])*(ph-j);lp+=(x-lp)*c;let e=i<A?.5-.5*Math.cos(Math.PI*i/A):1;if(i>off){const q=(i-off)/(.14*SR);e*=Math.max(0,1-q)**2;}e*=.90+.10*Math.sin(i/SR*5.1*6.283+w)*Math.min(1,i/(SR*.5));L[at+i]+=lp*e*gl;R[at+i]+=lp*e*gr; } } }
function grelots(L,R,at,v,rnd){ let hp=0,l=0;const n=Math.min(L.length-at,SR*.09|0);for(let i=0;i<n;i++){const x=rnd()*2-1;hp=.35*(hp+x-l);l=x;const y=hp*Math.exp(-i/(SR*.018))*v*.35*(1+.6*Math.sin(i*1.9)*Math.sin(i*2.63));L[at+i]+=y*.55;R[at+i]+=y*.85;} }
export const G={s:.42,br:.42,pick:.16,t60:3.2,rel:.35,pan:.98},MA={s:.24,br:.85,pick:.11,t60:1.7,rel:.12,pan:.62},BA={s:.5,br:.16,pick:.24,t60:2.6,rel:.22,pan:.785};
const pic=(X,f,q,db)=>{ const A=10**(db/40),w=2*Math.PI*f/SR,al=Math.sin(w)/2/q,c=Math.cos(w),a0=1+al/A,b0=(1+al*A)/a0,b1=-2*c/a0,b2=(1-al*A)/a0,a2=(1-al/A)/a0;let x1=0,x2=0,y1=0,y2=0;for(let i=0;i<X.length;i++){const x=X[i],y=b0*x+b1*x1+b2*x2-b1*y1-a2*y2;x2=x1;x1=x;y2=y1;y1=y;X[i]=y;} };
export function rendu(nom,graine=1){ let z=graine>>>0||1;const R=()=>{z=(Math.imul(z^z>>>15,1|z)+0x6D2B79F5)|0;let t=z;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;}; const{E,fin}=partition(nom,R),n=Math.ceil(fin*SR),bus=()=>[new Float32Array(n),new Float32Array(n)],BG=bus(),BM=bus(),BB=bus(),BX=bus();
  for(const e of E){ const at=Math.round(e.t*SR);if(at>=n-100)continue; if(e.i==='g')corde(...BG,at,e.n,e.v,e.d,G,R);else if(e.i==='b')corde(...BB,at,e.n,e.v,e.d,BA,R);else if(e.i==='a')anche(...BX,at,e.n,e.v,e.d,R);else if(e.i==='t')grelots(...BX,at,e.v,R);
    else { const pl=(t,v,d)=>{corde(...BM,Math.round(t*SR),e.n,v*.55,d,{...MA,det:-4},R);corde(...BM,Math.round((t+.004)*SR),e.n,v*.5,d,{...MA,det:4,pan:.72},R);}; if(e.d<.42)pl(e.t,e.v,e.d*.95);else{ const r=12.4+R()*1.2,k=Math.max(3,Math.round(e.d*.96*r)),st=e.d*.96/k;for(let i=0;i<k;i++){const q=i/k;pl(e.t+i*st+(R()-.5)*.006,e.v*(i?.50+.30*Math.sin(Math.PI*Math.min(1,q*1.15))+(i%2?-.07:0):.92)*(.92+R()*.16),st*1.05);} } } }
  for(const X of BG){pic(X,105,2.2,4);pic(X,215,2.5,3);pic(X,2600,.8,-3);} for(const X of BM){pic(X,420,1.6,4);pic(X,1150,1.4,2);pic(X,5200,.9,-4);} for(const X of BB){pic(X,95,1.2,4);pic(X,900,.7,-5);} for(const X of BX)pic(X,1500,.8,-2);
  const out=bus();for(let c=0;c<2;c++)for(let i=0;i<n;i++)out[c][i]=BG[c][i]*.62+BM[c][i]*.62+BB[c][i]*.72+BX[c][i]*.75;
  // reverberation de cour de palais
  const cb=[1116,1188,1277,1356,1422,1491],K=SR/44100*1.5; const wet=[0,1].map(c=>{const o=new Float32Array(n);for(const d of cb){const N=Math.round((d+c*23)*K),b=new Float32Array(N);let p=0,l=0;for(let i=0;i<n;i++){const y=b[p];l=y*.68+l*.32;b[p]=(out[c][i]*.7+out[1-c][i]*.3)+l*.80;if(++p===N)p=0;o[i]+=y;}} for(const d of[556,441,225]){const N=Math.round((d+c*13)*K),b=new Float32Array(N);let p=0;for(let i=0;i<n;i++){const y=b[p],x=o[i];b[p]=x+y*.5;o[i]=y-x;if(++p===N)p=0;}}return o;});
  let m=1e-6;for(let c=0;c<2;c++)for(let i=0;i<n;i++){out[c][i]+=wet[c][i]*.055;m=Math.max(m,Math.abs(out[c][i]));} for(let c=0;c<2;c++)for(let i=0;i<n;i++){const f=Math.min(1,(n-i)/(SR*1.6));out[c][i]=Math.tanh(out[c][i]/m*1.25)*.8*f;} return out; }
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{ const o=rendu(e.data.nom,e.data.graine);self.postMessage({nom:e.data.nom,o},o.map(x=>x.buffer)); };

// ---------- lecteur : un morceau selon l'heure, puis une respiration
const lire=()=>{try{const v=parseFloat(localStorage.getItem('firenze.musique'));return v>=0&&v<=1?v:.55;}catch(e){return .55;}};
export class Musique{ constructor(c,dest){ this.c=c;this.g=c.createGain();this.g.gain.value=0;this.g.connect(dest);this.vol=lire();this.prev=this.vol||.55;this.at=c.currentTime+2.5;this.cur=null;this.last=null;this.duck=1; try{this.w=new Worker(new URL('./musique.js',import.meta.url),{type:'module'});this.w.onmessage=e=>this.joue(e.data);this.w.onerror=()=>{this.w=null;};}catch(e){this.w=null;} }
  set(v){ this.vol=v;if(v>0)this.prev=v;try{localStorage.setItem('firenze.musique',v);}catch(e){} }
  toggle(){ this.set(this.vol>0?0:this.prev);return this.vol>0; }
  choix(h){ const L=h<6||h>=22?['notturno','sera']:h<11?['mercato','passeggiata']:h<17.5?['passeggiata','allegria','mercato','sera']:['sera','passeggiata','notturno'];const o=L.filter(n=>n!==this.last);return this.last===null?L[0]:o[Math.random()*o.length|0]; }
  joue({nom,o}){ this.att=0;const b=this.c.createBuffer(2,o[0].length,SR);o.forEach((x,i)=>b.copyToChannel(x,i));const s=this.c.createBufferSource();s.buffer=b;s.connect(this.g);s.onended=()=>{s.disconnect();if(this.cur===s){this.cur=null;this.at=this.c.currentTime+14+Math.random()*22;}};s.start(this.c.currentTime+.1);this.cur=s;this.last=nom;this.onTitre&&this.vol>0&&this.onTitre(MORCEAUX[nom].titre); }
  update(h,dedans){ const t=this.c.currentTime;this.g.gain.setTargetAtTime(this.vol*this.vol*(dedans===2?.12:dedans?.55:.8),t,.5);if(this.w&&!this.cur&&!this.att&&this.vol>0&&t>this.at){this.att=1;this.w.postMessage({nom:this.choix(h),graine:Math.random()*1e9|0});} } }
