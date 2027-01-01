// Type d'appareil et choix des images : sur telephone, en qualite fluide, les versions reduites d'assets/m/ (voir tools/mobile.py).
const P=new URLSearchParams(location.search),mq=q=>!!(window.matchMedia&&matchMedia(q).matches);
// telephone ou tablette : pas de souris, des doigts
export const MOBILE=P.has('tactile')||(mq('(pointer:coarse)')&&!mq('(any-pointer:fine)'));
let q=null;try{q=localStorage.getItem('firenze-q');}catch(e){}
export const PETIT=MOBILE&&+(P.get('q')??q??0)===0;
// chargement interrompu la fois d'avant (page fermee par le telephone faute de memoire) : on repart en version econome
let c=null;try{c=JSON.parse(localStorage.getItem('firenze-cours')||'null');}catch(e){}
export const COUPE=c&&Date.now()-c.t<9e5?c.e:null;
export const ECO=PETIT&&(!!COUPE||P.has('eco'));
export const etape=e=>{try{e?localStorage.setItem('firenze-cours',JSON.stringify({e,t:Date.now()})):localStorage.removeItem('firenze-cours');}catch(x){}};
export const src=u=>PETIT?u.replace(/^assets\/(textures|people|vecchio|smn|battistero|santacroce|duomo|odeon)\/([^/]+\.(?:jpg|webp|png))$/,'assets/m/$1/$2'):u;
// traite une liste avec n taches a la fois : les images decodees ne s'accumulent pas
export async function file(L,n,f){ let i=0;await Promise.all(Array.from({length:Math.min(n,L.length)},async()=>{while(i<L.length){const k=i++;await f(L[k],k);}})); }
