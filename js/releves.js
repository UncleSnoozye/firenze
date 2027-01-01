// Releves d'immeubles ordinaires : couleur, hauteur, etages et rez-de-chaussee notes un par un dans les vues de rue.
// h : hauteur a l'egout ; c : enduit ; l : 'pierre' ou 'brute' si le mur n'est pas enduit ; rc/rl : rez-de-chaussee (couleur, matiere) ; g0 : sa hauteur
// et : une lettre par etage, de bas en haut : n fenetre simple, q corniche droite, p fronton, s fronton courbe, x frontons alternes, a fenetre cintree, c petite fenetre carree
// f : pierre des encadrements (1 pietra serena, 2 pierre claire, 3 gres chaud, 4 gris sombre, 5 macigno brun, 6 blanc) ; v : couleur des volets, 0 sans volets ; sp : travee
// r : a arcades lisses, b arcades a bossages, d devantures droites, m melange ; co : corniche a consoles ; bd : bandeaux d'etage ; ba : balcon au premier
import { LAY } from './materials.js';
export const PIERRE=[[.41,.36,.29],[.235,.232,.205],[.60,.56,.47],[.47,.36,.23],[.165,.162,.15],[.30,.235,.165],[.72,.70,.65]];
const V='#4a382b',VV='#38493d',VV_='#43302a',VG='#9aa4a8',VT='#6f7560',VB='#6d7f92';
export const RELEVES={
  // ---- piazza della Repubblica
  '-7008948':{h:20.4,c:'#dfd0a4',rc:'#cdbd93',g0:4.3,et:'cpqn',f:2,v:0,sp:3.7,r:'d',co:1},
  '112725476':{h:22.8,c:'#e6dcc2',rc:'#cdbf9e',g0:6.0,et:'aqqn',f:3,v:0,sp:3.6,r:'a',co:1},
  '454232387':{h:21.2,c:'#c4beae',rl:'bossage',g0:5.2,et:'apsc',f:0,v:0,sp:3.3,r:'b',co:1},
  '114185237':{h:20.2,c:'#b39a6e',rc:'#8d7a58',g0:4.6,et:'nnnn',f:3,v:0,sp:2.7,r:'d'},
  '-6829159':{h:19.6,c:'#d8c99f',rc:'#c3b48c',g0:4.2,et:'cpqn',f:2,v:0,sp:3.5,r:'d',co:1},
  '462375322':{h:21.4,c:'#d5d3cb',rc:'#bdbab0',g0:4.4,et:'cspn',f:6,v:0,sp:3.4,r:'d',co:1},
  '-6829160':{h:19.6,c:'#d8c99f',rc:'#c3b48c',g0:4.2,et:'cpqn',f:2,v:0,sp:3.5,r:'d',co:1},
  // ---- piazza della Signoria : cote nord, d'ouest en est
  '477557765':{h:19.7,c:'#dfcfa4',rc:'#a09484',rl:'bossage',g0:8.6,et:'nqn',f:4,v:0,sp:3.2,r:'a',co:1},
  '114221042':{h:19.2,c:'#d8cbb0',rc:'#8c7d66',rl:'bossage',g0:6.3,et:'qqn',f:3,v:VV_,sp:3.3,r:'a',co:1,ba:1},
  '307129122':{h:20.2,c:'#cbb092',rc:'#9a8a76',g0:4.8,et:'pqna',f:3,v:0,sp:3.9,r:'a',co:1,ba:1},
  '464134782':{h:20.6,c:'#e6e1d4',rc:'#a39c8e',g0:4.9,et:'sqnn',f:4,v:VV_,sp:3.3,r:'d',co:1,ba:1},
  '464134783':{h:23.6,c:'#e8d9a8',rc:'#b3a286',rl:'pierre',g0:7.4,et:'aaan',f:3,v:VV_,sp:4.0,r:'a',co:1},
  '307545798':{h:18.4,c:'#dfb67a',rc:'#a3937a',rl:'pierre',g0:5.6,et:'qnn',f:4,v:VV_,sp:3.1,r:'a',co:1},
  '307129121':{h:20.2,c:'#b09c7c',l:'pierre',rl:'bossage',g0:6.2,et:'pq',f:3,v:0,sp:4.2,r:'b',co:1,ba:1},
  // cote ouest : le palais des Generali, puis les maisons jusqu'a la Loggia
  '307129123':{h:24.7,c:'#bcae94',l:'pierre',rl:'pierre',g0:5.2,et:'caaa',f:2,v:0,sp:4.1,r:'a',co:1},
  '518531713':{h:15.9,c:'#cfb29e',rc:'#b59c8a',g0:4.2,et:'nnn',f:1,v:VV_,sp:3.0,r:'d'},
  '518531707':{h:20.1,c:'#e2cb90',rc:'#d2bb82',g0:4.6,et:'qnnn',f:1,v:VV_,sp:3.1,r:'a',ba:1},
  '518531693':{h:19.4,c:'#b8a884',rc:'#7f7868',g0:4.6,et:'qnnn',f:1,v:VV,sp:2.3,r:'a',ba:1},
  '518531699':{h:17.2,c:'#d2b598',rc:'#9a8a74',rl:'pierre',g0:5.6,et:'aan',f:3,v:0,sp:3.0,r:'d'},
  '518531701':{h:22.4,c:'#dccdaa',rc:'#a39274',g0:4.8,et:'nnnnn',f:1,v:0,sp:2.3,r:'a',co:1},
  '518531698':{h:16.3,c:'#d6b8a4',rc:'#b59c88',g0:4.4,et:'nnn',f:1,v:VV_,sp:2.6,r:'d'},
  // ---- piazza Santa Croce
  '484324883':{h:15.8,c:'#e0d6bd',rc:'#d2c6aa',g0:4.2,et:'nnn',f:1,v:VV_,sp:3.0,r:'a',bd:0},
  '484324904':{h:16.4,c:'#dfc78f',rc:'#d5bd86',g0:4.6,et:'ann',f:3,v:VV_,sp:2.9,r:'a'},
  '484324919':{h:16.6,c:'#e3d2a6',rc:'#d8c79c',g0:4.9,et:'qnn',f:3,v:VV_,sp:4.2,r:'a',ba:1},
  '484324930':{h:17.4,c:'#e2c588',rc:'#d6b87a',g0:4.3,et:'nnnn',f:1,v:VV_,sp:2.7,r:'a',bd:0},
  '484324889':{h:17.0,c:'#e6ddca',rc:'#dbd1bd',g0:4.2,et:'nnnn',f:1,v:VV_,sp:2.6,r:'a',bd:0},
  '484324898':{h:16.3,c:'#dfc591',rc:'#d2b781',g0:4.6,et:'nqn',f:3,v:VV_,sp:3.1,r:'a'},
  '484324908':{h:19.0,c:'#e4cc98',rc:'#d8bf8a',g0:4.6,et:'nnnn',f:1,v:VV_,sp:3.1,r:'a',bd:0},
  '-4100879':{h:14.9,c:'#d9c18a',rc:'#c9b27e',g0:4.8,et:'qqn',f:3,v:VV_,sp:3.4,r:'a',co:1},
  '-10782536':{h:9.5,c:'#a8926e',l:'brute',g0:5.5,et:'c',f:3,v:0,sp:7.5,r:'a'},
  '-4100876':{h:20.5,c:'#e2c68c',rc:'#d6b97e',g0:5.0,et:'nqnn',f:1,v:0,sp:3.6,r:'a',ba:1},
  '482503620':{h:16.0,c:'#d8cbb0',rc:'#cbbb98',g0:5.0,et:'aac',f:4,v:0,sp:2.9,r:'d',co:1},
  '307104291':{h:16.2,c:'#cdb594',rc:'#cdbc96',g0:5.0,et:'aac',f:4,v:0,sp:2.9,r:'d',co:1}, // palazzo dell'Antella
  '482503612':{h:16.0,c:'#ddd0b2',rc:'#cdbf9f',g0:4.4,et:'nnnn',f:3,v:VV_,sp:2.7,r:'a'},
  '307104281':{h:17.2,c:'#e0d5bb',rc:'#cfc3a8',g0:4.6,et:'nnnn',f:1,v:VV_,sp:2.7,r:'a'},
  '307104283':{h:15.0,c:'#c3b599',l:'pierre',rc:'#b5a78b',rl:'pierre',g0:4.9,et:'aqc',f:6,v:0,sp:3.9,r:'a',co:1}, // Cocchi-Serristori
  '307104293':{h:16.6,c:'#bcb19c',rc:'#a99d87',rl:'pierre',g0:4.8,et:'nqn',f:4,v:0,sp:3.7,r:'a',co:1},
  // ---- piazza Santa Maria Novella
  '-7010821':{h:16.0,c:'#dcd8cc',rc:'#c7bfae',g0:4.5,et:'nqn',f:4,v:VV_,sp:3.0,r:'a',ba:1},
  '477109828':{h:18.6,c:'#e4dabf',rc:'#d6c9a9',g0:4.8,et:'nnnn',f:3,v:VV_,sp:3.0,r:'a',ba:1},
  '-7010820':{h:18.2,c:'#dedbd0',rc:'#aba290',rl:'pierre',g0:4.8,et:'qnnn',f:1,v:VG,sp:3.2,r:'a',ba:1},
  '477105771':{h:16.4,c:'#e5dab9',rc:'#cdbd98',rl:'pierre',g0:5.0,et:'nnn',f:3,v:VV_,sp:3.0,r:'a'},
  '481068905':{h:20.4,c:'#e3dcc6',rc:'#cabd9f',rl:'pierre',g0:7.0,et:'qqnn',f:1,v:VT,sp:3.1,r:'d',co:1},
  '481068915':{h:17.4,c:'#e0d2ac',rc:'#bfa67c',rl:'pierre',g0:7.0,et:'nnn',f:3,v:VT,sp:3.0,r:'a'},
  '481068914':{h:18.0,c:'#e3d6b4',rc:'#cdb88c',rl:'pierre',g0:5.0,et:'qnnn',f:3,v:VT,sp:3.0,r:'a'},
  '481068910':{h:16.8,c:'#dfc78c',rc:'#d5bb80',g0:4.6,et:'nnnn',f:3,v:VG,sp:2.8,r:'a'},
  '481068909':{h:19.6,c:'#e2dfd6',rc:'#cfcabd',g0:5.0,et:'qqnn',f:4,v:0,sp:3.0,r:'d',co:1},
  '307295772':{h:15.8,c:'#cdb27e',rc:'#bda473',g0:4.8,et:'nqn',f:3,v:VV_,sp:3.2,r:'a',co:1},
  '442927253':{h:14.6,c:'#e2cb8e',rc:'#d6be80',g0:4.6,et:'nna',f:1,v:VV_,sp:3.0,r:'d'},
  '482739743':{h:18.4,c:'#dedad0',rc:'#c3bcab',g0:4.6,et:'nnnn',f:4,v:VG,sp:2.7,r:'a',co:1,ba:1},
  '482739746':{h:16.8,c:'#dad5c9',rc:'#beb6a5',g0:4.6,et:'qqnn',f:4,v:0,sp:2.9,r:'d',co:1},
  '482739742':{h:17.6,c:'#e0dbcf',rc:'#c9c1b0',g0:4.6,et:'nnnn',f:1,v:VV_,sp:2.9,r:'a'},
  '482739754':{h:20.6,c:'#dedad1',rc:'#cbc5b8',g0:4.8,et:'sqnnn',f:1,v:VB,sp:2.8,r:'d',ba:1},
  '482739783':{h:19.8,c:'#dfdbd2',rc:'#c9c3b6',g0:5.0,et:'sqnn',f:4,v:VB,sp:3.1,r:'d',ba:1,co:1}, // hotel Minerva
  '-6593382':{h:12.1,c:'#e4dfd2',rc:'#dcd5c4',g0:6.2,et:'n',f:1,v:0,sp:5.5,r:'d',bd:0}, // ancien hopital San Paolo
  '449369045':{h:8.4,c:'#e0d8c6',rc:'#cfc4ab',g0:4.8,et:'c',f:3,v:0,sp:4.0,r:'a'},
  // ---- place du Duomo et piazza San Giovanni
  '-1592495':{h:23.5,c:'#ecddb4',rc:'#e6d8b0',g0:5.6,et:'cxc',f:4,v:0,sp:4.5,r:'d',co:1}, // archeveche
  '306381526':{h:18.6,c:'#bba98c',l:'brute',g0:4.6,et:'nnnn',f:1,v:VV_,sp:3.2,r:'a'},
  '477257659':{h:17.6,c:'#e4dabd',rc:'#d9cdac',g0:4.3,et:'nnnn',f:1,v:VG,sp:3.0,r:'a',bd:0},
  '477257681':{h:19.4,c:'#e5dbc2',rc:'#dccfae',g0:4.4,et:'nnnn',f:1,v:VG,sp:3.0,r:'d',ba:1,bd:0},
  '477257685':{h:15.4,c:'#a8967a',l:'brute',g0:4.8,et:'cac',f:3,v:0,sp:2.4,r:'a'},
  '477257684':{h:22.4,c:'#e8e5dc',rc:'#b59d76',rl:'pierre',g0:5.0,et:'nqnnn',f:1,v:VG,sp:3.0,r:'a',ba:1},
  '491923445':{h:17.2,c:'#e2c684',rc:'#d8bb78',g0:4.2,et:'nnnn',f:1,v:VG,sp:3.0,r:'d',bd:0},
  '491923451':{h:20.6,c:'#e6e2d6',rc:'#a9a294',rl:'bossage',g0:5.0,et:'xqqn',f:1,v:VG,sp:3.0,r:'b',co:1,ba:1},
  '-1592494':{h:23.0,c:'#dedbd1',rc:'#99948a',rl:'pierre',g0:5.4,et:'xqqn',f:1,v:0,sp:3.1,r:'a',co:1},
  '114220149':{h:20.2,c:'#e4d8ba',rc:'#dccfb0',g0:5.75,et:'qqqn',f:4,v:VV_,sp:3.7,r:'a',bd:0}, // la Misericordia
  '491923432':{h:19.4,c:'#e2c98e',rc:'#b9ab8c',rl:'pierre',g0:5.55,et:'qnnn',f:1,v:VG,sp:3.1,r:'a',bd:0},
  '491889292':{h:19.5,c:'#dfc290',rc:'#a3a091',g0:6.4,et:'qqc',f:4,v:0,sp:3.9,r:'a',co:1},
  '114220146':{h:19.5,c:'#dfc290',rc:'#a3a091',g0:6.4,et:'qqc',f:4,v:0,sp:3.9,r:'a',co:1},
  '-1594403':{h:19.5,c:'#dfc290',rc:'#a3a091',g0:6.4,et:'qqc',f:4,v:0,sp:3.9,r:'a',co:1},
  // ---- piazza de' Pitti, face au palais
  '-1629420':{c:'#e2cfa0',rc:'#d2bf92',g0:4.0,et:'nnn',f:1,v:VT,sp:3.0,r:'d'},
  '306811236':{c:'#e8e0cc',rc:'#d8d0bc',g0:4.0,et:'nnnn',f:1,v:VG,sp:2.8,r:'d'},
  '306811225':{h:16.4,c:'#e9dfc0',rc:'#dacfae',g0:4.2,et:'nnn',f:1,v:VT,sp:3.0,r:'a',bd:0,ba:1},
  '483437556':{h:17.0,c:'#e8e0cb',rc:'#d6ccb4',g0:4.4,et:'nnn',f:1,v:VG,sp:3.1,r:'a',ba:1},
  '-7118014':{h:16.2,c:'#e6dcc0',rc:'#cdc2a6',g0:4.4,et:'snn',f:4,v:VB,sp:2.9,r:'a',bd:1},
  '483437558':{h:15.6,c:'#f0ead8',rc:'#dfd8c4',g0:4.0,et:'nnn',f:2,v:VV_,sp:3.0,r:'a',bd:0},
  '483437560':{h:15.4,c:'#dfcf9f',rc:'#cdbc8c',g0:4.2,et:'anc',f:3,v:VV_,sp:2.4,r:'d'},
  '-9572898':{h:16.6,c:'#dfb874',rc:'#d2aa68',g0:5.8,et:'aa',f:3,v:VV_,sp:2.9,r:'a',bd:1,ba:1},
  '483437554':{h:14.6,c:'#e9e0c4',rc:'#dbd1b2',g0:4.0,et:'nnn',f:2,v:VV_,sp:3.1,r:'d',bd:0},
  '482075082':{h:16.0,c:'#e6cf9a',rc:'#a98c5c',rl:'pierre',g0:5.4,et:'an',f:3,v:0,sp:3.0,r:'b',bd:1},
  '306692126':{h:15.0,c:'#dfb667',rc:'#d0a75c',g0:4.2,et:'nnn',f:3,v:0,sp:2.8,r:'d',bd:0},
  '482075072':{c:'#e8dec2',rc:'#d8ceb0',g0:4.0,et:'nnn',f:1,v:VT,sp:2.9,r:'d'},
  '482075076':{c:'#e2c890',rc:'#d2b87f',g0:3.8,et:'nn',f:1,v:VT,sp:2.9,r:'d'},
  // ---- via de' Tornabuoni
  '307174621':{h:16.4,c:'#cfac74',rc:'#a8926c',rl:'pierre',g0:5.0,et:'pnn',f:5,v:0,sp:3.3,r:'d',bd:1},
  '-4101723':{h:19.0,c:'#d5cdb8',rc:'#a8a08e',rl:'pierre',g0:4.8,et:'qnnn',f:4,v:0,sp:2.9,r:'d'},
  '307174624':{c:'#ddd2b6',rc:'#b3a88e',rl:'pierre',g0:5.0,et:'pnn',f:4,v:VT,sp:3.1,r:'d'},
  '307174626':{h:17.0,c:'#a8926c',l:'pierre',rc:'#98825e',rl:'pierre',g0:6.4,et:'nn',f:3,v:'#4f2a22',sp:3.4,r:'a',bd:1},
  '307174631':{h:18.6,c:'#e7dfc9',rc:'#a49474',rl:'pierre',g0:5.4,et:'ann',f:3,v:'#4f2a22',sp:3.0,r:'d',bd:0},
  '541408518':{h:22.0,c:'#dcc58e',rc:'#9a958a',rl:'bossage',g0:5.6,et:'qpnn',f:4,v:VT,sp:3.1,r:'b',co:1},
  '541408520':{h:18.0,c:'#e3d1a8',rc:'#9b978d',rl:'pierre',g0:5.2,et:'qnn',f:4,v:'#565149',sp:3.2,r:'d',bd:1},
  '307174628':{h:24.5,c:'#8f816b',l:'pierre',rc:'#847660',rl:'bossage',g0:6.6,et:'naan',f:5,v:'#3b332c',sp:3.1,r:'b',bd:1},
  // ---- le Bigallo (facades modelees dans bigallo.js) et le palais a gauche de San Lorenzo
  '166821304':{h:13.2,c:'#b9a583',rc:'#cfc8b6',g0:6.5,et:'n',f:3,v:0,bd:0},
  '307153309':{c:'#e6ddc6',rc:'#b59a6e',g0:7.0,et:'nn',f:2,v:0,sp:3.2,r:'d',bd:1},
  '495259318':{c:'#e6ddc6',rc:'#b59a6e',g0:7.0,et:'nn',f:2,v:0,sp:3.2,r:'d',bd:1},
  // ---- via dei Calzaiuoli
  '491889275':{c:'#b3ab9a',l:'pierre',rc:'#bab7ae',rl:'pierre',g0:5.85,et:'nnnn',f:4,v:0,sp:3.59,r:'d',bd:1},
  '682529759':{c:'#ece6d8',rc:'#bab6ac',rl:'pierre',g0:5.65,et:'pnnn',f:4,v:VG,sp:3.85,r:'b',bd:1,co:1},
  '542315428':{c:'#e6dcc0',rc:'#bab6ac',rl:'pierre',g0:5.45,et:'pnnn',f:4,v:VG,sp:3.1,r:'d',bd:1},
  '542315410':{c:'#dfd0a8',rc:'#bab6ac',rl:'pierre',g0:5.45,et:'qnnn',f:4,v:VV_,sp:3.5,r:'d',bd:1},
  '542315407':{c:'#e6dcc4',rc:'#bab6ac',rl:'pierre',g0:5.45,et:'qnnn',f:4,v:VG,sp:3.6,r:'d',bd:1},
  '542315394':{c:'#e0cc98',rc:'#bab6ac',rl:'pierre',g0:5.45,et:'nnnn',f:3,v:VV_,sp:3.3,r:'a',bd:1},
  '497263259':{c:'#e4dcc6',rc:'#cfc6b0',rl:'pierre',g0:5.75,et:'qnnn',f:1,v:VT,sp:3.0,r:'a',bd:1},
  '497263243':{c:'#d9ccab',rc:'#b8b5ad',rl:'pierre',g0:6.5,et:'nnnn',f:4,v:'#2f4a44',sp:3.75,r:'a',bd:1},
  '114504751':{c:'#e2cb90',rc:'#cbc2ab',rl:'pierre',g0:5.7,et:'nqnn',f:3,v:0,sp:4.3,r:'a',bd:1,co:1},
  '114504741':{c:'#e6d8b0',rc:'#e2cf9f',g0:5.3,et:'nnn',f:3,v:'#dcd8cc',sp:3.3,r:'a'},
  '-7752954':{c:'#ebe7da',rc:'#c6bca4',rl:'pierre',g0:5.95,et:'qnnn',f:3,v:'#b9b6aa',sp:4.55,r:'a',bd:1,co:1},
  '542316807':{c:'#e2d0a2',rc:'#aaa89c',rl:'pierre',g0:6.15,et:'pnnn',f:4,v:0,sp:3.5,r:'a',bd:1},
  '-7225171':{c:'#d6c8a4',rc:'#b8b4a8',rl:'pierre',g0:5.95,et:'nnnn',f:4,v:VT,sp:3.5,r:'d',bd:1},
  '491923449':{c:'#e0c27c',rc:'#d2b36e',g0:4.85,et:'nnnnn',f:3,v:V,sp:3.0,r:'d'},
  '491923431':{c:'#e0c27c',rc:'#8f8a80',rl:'pierre',g0:5.0,et:'nnnnn',f:3,v:V,sp:2.7,r:'d'},
  '491923435':{c:'#eae0c6',rc:'#bab6ab',rl:'pierre',g0:5.35,et:'nnnn',f:1,v:VG,sp:3.0,r:'d',bd:1},
  '491923438':{c:'#eae0c6',rc:'#bab6ab',rl:'pierre',g0:5.35,et:'nnnn',f:1,v:VG,sp:3.0,r:'d',bd:1},
  '491923440':{c:'#d9cba8',rc:'#b4ac98',rl:'pierre',g0:5.65,et:'nnnnn',f:5,v:V,sp:3.8,r:'d',bd:1},
  '491923439':{c:'#b5ad94',l:'pierre',rc:'#a39c86',rl:'pierre',g0:5.75,et:'qnnn',f:4,v:0,sp:3.9,r:'a',bd:1},
  '491923452':{c:'#c9c2a8',rc:'#aba58e',g0:5.3,et:'nnnnn',f:4,v:VT,sp:2.9,r:'d'},
  '234429576':{c:'#a08a66',l:'pierre',g0:5,et:'',f:3,v:0,bd:0}, // San Carlo dei Lombardi, tout en pietraforte
  '542316315':{c:'#e6dcc2',rc:'#8a7657',rl:'bossage',g0:7.05,et:'psnn',f:3,v:'#573028',sp:2.9,r:'a',bd:1},
  '542316317':{c:'#eae2cb',rc:'#8a7657',rl:'bossage',g0:6.65,et:'qnnn',f:3,v:VV_,sp:2.9,r:'a',bd:1},
  '542316318':{c:'#e2d3ac',rc:'#8f7c5c',rl:'bossage',g0:5.45,et:'nnnn',f:3,v:VV_,sp:2.4,r:'a'},
  '542316324':{c:'#e8d9b4',rc:'#8f7c5c',rl:'bossage',g0:5.45,et:'nnnn',f:3,v:'#573028',sp:2.1,r:'a'},
  '542316316':{c:'#e9dfc4',rc:'#8f7c5c',rl:'bossage',g0:5.45,et:'nnn',f:3,v:'#573028',sp:2.7,r:'a',bd:1},
  '477557776':{c:'#8f7a58',l:'brute',rc:'#846f4e',rl:'bossage',g0:7.15,et:'ann',f:3,v:0,sp:3.3,r:'a',bd:1},
  '477557752':{h:19.0,c:'#dcb257',rc:'#8f7b5a',rl:'bossage',g0:7.55,et:'nnn',f:3,v:V,sp:3.2,r:'a',bd:1},
  // ---- lungarno degli Acciaiuoli
  '-7267945':{h:19.4,c:'#ecdcb8',rc:'#e0cca6',g0:5.6,et:'snnn',f:3,v:VB,sp:3.3,r:'a',ba:1},
  '-7267946':{h:23.5,c:'#dfb663',rc:'#d2a957',g0:4.6,et:'nnnnn',f:3,v:V,sp:3.1,r:'d',ba:1},
  // ---- maisons du borgo San Jacopo, les pieds dans l'Arno
  '462322705':{c:'#dec795',rc:'#cdb684',g0:4.0,et:'nnnnn',f:3,v:0,sp:2.7,bd:0},
  '462322714':{c:'#e4d5b0',rc:'#d2c39e',g0:4.0,et:'nnnn',f:1,v:0,sp:2.6,bd:0},
  '-6828015':{c:'#e0cfa6',rc:'#cebd94',g0:4.0,et:'nnnnnn',f:1,v:0,sp:2.7,bd:0},
  '-6828013':{h:21.5,c:'#9c4034',rc:'#8d392e',g0:3.8,et:'nnnnn',f:2,v:0,sp:2.5,bd:0,ba:1},
  '462322703':{c:'#e3c98a',rc:'#d2b87a',g0:4.0,et:'nnnnnn',f:2,v:VV_,sp:2.5,bd:0},
  '462322701':{c:'#b9ab92',rc:'#a89a82',g0:4.0,et:'nnnnnn',f:5,v:0,sp:2.3,bd:1},
  '462322709':{c:'#c6b594',rc:'#b4a383',g0:4.0,et:'nnnnnn',f:5,v:0,sp:2.3,bd:1},
  '462322716':{c:'#cfbd98',rc:'#bcab88',g0:4.0,et:'nnnnnn',f:1,v:0,sp:2.7,bd:0},
  '462322704':{c:'#cdba92',rc:'#bba982',g0:4.0,et:'nnnnnn',f:1,v:0,sp:2.8,bd:0},
  '462322710':{c:'#c8b48c',rc:'#b6a27c',g0:4.0,et:'nnnnnn',f:1,v:0,sp:2.4,bd:1},
  '462322712':{c:'#c9ad80',rc:'#b89c70',g0:4.0,et:'nnnnn',f:1,v:0,sp:2.4,bd:0},
  '-6828011':{c:'#b58a68',rc:'#a47b5b',g0:4.0,et:'nnnnn',f:5,v:0,sp:2.6,bd:0},
  '-6828012':{c:'#d09a66',rc:'#be8a58',g0:4.2,et:'nnnn',f:3,v:0,sp:3.0,bd:0},
  '-6828009':{c:'#c98e58',rc:'#b87f4b',g0:4.2,et:'nnnn',f:3,v:0,sp:3.0,bd:0},
  '306811254':{c:'#cdb48a',rc:'#bba27a',g0:4.0,et:'nnn',f:3,v:0,sp:3.0,bd:0},
  '117950737':{c:'#dcb36c',rc:'#caa25e',g0:5.0,et:'nnaac',f:3,v:0,sp:3.2,bd:1},
};
export const releve=b=>RELEVES[b.i];
const MAT={pierre:LAY.ashlar,brute:LAY.oldstone,bossage:LAY.rustic};
export const matiereReleve=(k,d=LAY.plaster)=>MAT[k]??d;
// les ocres notes sur photo sortent plus vifs une fois eclaires : un cinquieme de gris chaud en plus
const calme=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),l=v[0]*.3+v[1]*.59+v[2]*.11,k=.22; return '#'+v.map((x,i)=>Math.round(x+(l*[1.02,1,.95][i]-x)*k).toString(16).padStart(2,'0')).join(''); };
for(const k in RELEVES){ const r=RELEVES[k];r.c=calme(r.c);if(r.rc)r.rc=calme(r.rc); }
export const applique=map=>{for(const b of map.buildings){if(b.i===-6593382){const p=b.p[0];for(let i=0;i<p.length;i+=2){if(p[i]===-471.45&&p[i+1]===232.65){p[i]=-474.18;p[i+1]=229.45;}else if(p[i]===-518.3&&p[i+1]===272.55){p[i]=-521.03;p[i+1]=269.35;}}} // San Paolo : le mur recule de la profondeur de la loggia
  const r=RELEVES[b.i];if(r&&r.h){b.dh=(b.dh||0)+r.h-b.h;b.h=r.h;}}};
// etages : [centre, demi-hauteur, lettre, bas de l'etage]
export function etages(r,h,g0){ const L=[...r.et],P=L.map(k=>k==='c'?.66:1),T=P.reduce((a,b)=>a+b,0),H=h-g0-(r.co?1.15:.75);let y=g0;return L.map((k,i)=>{const e=H*P[i]/T,hh=k==='c'?Math.min(.52,e*.27):Math.min(1.25,e*(k==='n'||k==='a'?.305:.285)),o=[y+e*(k==='c'?.5:.49),hh,k,y];y+=e;return o;}); }
