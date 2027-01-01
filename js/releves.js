// Releves d'immeubles ordinaires : couleur, hauteur, etages et rez-de-chaussee notes un par un dans les vues de rue.
// h : hauteur a l'egout ; c : enduit ; l : 'pierre' ou 'brute' si le mur n'est pas enduit ; rc/rl : rez-de-chaussee (couleur, matiere) ; g0 : sa hauteur
// et : une lettre par etage, de bas en haut : n fenetre simple, q corniche droite, p fronton, s fronton courbe, x frontons alternes, a fenetre cintree, c petite fenetre carree
// f : pierre des encadrements (1 pietra serena, 2 pierre claire, 3 gres chaud, 4 gris sombre, 5 macigno brun, 6 blanc) ; v : couleur des volets, 0 sans volets ; sp : travee
// r : a arcades lisses, b arcades a bossages, d devantures droites, m melange ; co : corniche a consoles ; bd : bandeaux d'etage ; ba : balcon au premier
import { LAY } from './materials.js';
export const PIERRE=[[.41,.36,.29],[.235,.232,.205],[.60,.56,.47],[.47,.36,.23],[.165,.162,.15],[.30,.235,.165],[.72,.70,.65]];
const V='#4a382b',VV='#38493d';
export const RELEVES={
  // ---- piazza della Repubblica
  '-7008948':{h:20.4,c:'#dfd0a4',rc:'#cdbd93',g0:4.3,et:'cpqn',f:2,v:0,sp:3.7,r:'d',co:1},
  '112725476':{h:22.8,c:'#e6dcc2',rc:'#cdbf9e',g0:6.0,et:'aqqn',f:3,v:0,sp:3.6,r:'a',co:1},
  '454232387':{h:21.2,c:'#c4beae',rl:'bossage',g0:5.2,et:'apsc',f:0,v:0,sp:3.3,r:'b',co:1},
  '114185237':{h:20.2,c:'#b39a6e',rc:'#8d7a58',g0:4.6,et:'nnnn',f:3,v:0,sp:2.7,r:'d'},
  '-6829159':{h:19.6,c:'#d8c99f',rc:'#c3b48c',g0:4.2,et:'cpqn',f:2,v:0,sp:3.5,r:'d',co:1},
  '462375322':{h:21.4,c:'#d5d3cb',rc:'#bdbab0',g0:4.4,et:'cspn',f:6,v:0,sp:3.4,r:'d',co:1},
  '-6829160':{h:19.6,c:'#d8c99f',rc:'#c3b48c',g0:4.2,et:'cpqn',f:2,v:0,sp:3.5,r:'d',co:1},
  // ---- place du Duomo et piazza San Giovanni
  '-1594403':{h:19.5,c:'#dfb469',rc:'#8f8c80',g0:6.4,et:'qqc',f:1,v:0,sp:3.9,r:'a',co:1},
};
export const releve=b=>RELEVES[b.i];
const MAT={pierre:LAY.ashlar,brute:LAY.oldstone,bossage:LAY.rustic};
export const matiereReleve=(k,d=LAY.plaster)=>MAT[k]??d;
export const applique=map=>{for(const b of map.buildings){const r=RELEVES[b.i];if(r&&r.h){b.dh=(b.dh||0)+r.h-b.h;b.h=r.h;}}};
// etages : [centre, demi-hauteur, lettre, bas de l'etage]
export function etages(r,h,g0){ const L=[...r.et],P=L.map(k=>k==='c'?.66:1),T=P.reduce((a,b)=>a+b,0),H=h-g0-(r.co?1.15:.75);let y=g0;return L.map((k,i)=>{const e=H*P[i]/T,hh=k==='c'?Math.min(.52,e*.27):Math.min(1.25,e*(k==='n'||k==='a'?.305:.285)),o=[y+e*(k==='c'?.5:.49),hh,k,y];y+=e;return o;}); }
