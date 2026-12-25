// Builds the bazaar: shop-houses along every street, landmarks, stalls, poles, trees, river.
import * as THREE from 'three';
import {Mesher,Frame,F0,geo,cap,col,shade,mix,M,cell,tex,canvas} from './gfx.js';
import {EDGES,STREETS,NODES,CHOWK,G,sd,onEdge,RNG,clamp,lerp,H,V,smooth} from './town.js';
import {PLACES,WALK,HOLES,BREAKERS,spot} from './places.js';
import {signAtlas,decalAtlas,SG,D} from './signs.js';
import {figure,SKIN,TOPS,SAREE,BLOUSE} from './people.js';
import {rod,extr,autoBody,wheel,KINDS} from './vehicles.js';
const R=RNG(42),CH=70,Y0=.14,V0=new THREE.Vector3();let adN=0;
export const OBST=[];                      // round things you can bump: carts, parked scooters
export const LAMPS=[],BULBS=[],SMOKE=[],DET=[];
export function detail(x,z,r){for(const m of DET){const s=m.geometry.boundingSphere;m.visible=Math.hypot(s.center.x-x,s.center.z-z)<r+s.radius}}
const chunks=new Map();let forced=null;
const at=(mat,x,z)=>{const c0=mat==='det'?34:CH,k=mat+Math.floor((x+100)/c0)+'_'+Math.floor((z+100)/c0);let c=chunks.get(k);if(!c)chunks.set(k,c={mat,m:new Mesher()});return c.m};
const WALLS={orange:['#dba04a',[0,7,12]],teal:['#93c5b4',[1,6,8,13]],coral:['#e39b78',[2,9,15]],cream:['#e4d2a6',[3,5,10,14]],pink:['#dca3a8',[4,11]]},WK=Object.keys(WALLS);
const foot=[];                              // footprints for overlap tests
const inside=(p,x,z,t)=>{const dx=x-p.x,dz=z-p.z,u=dx*p.c+dz*p.s,w=-dx*p.s+dz*p.c;return u>-p.w/2+t&&u<p.w/2-t&&w<-t&&w>-p.d+t};
const fits=(f,w,d)=>{for(let i=0;i<=4;i++)for(let j=0;j<=3;j++){const p=f.p(-w/2+i/4*w,0,-j/3*d);if(j&&sd(p[0],p[2])<1.0)return false;for(const q of foot)if(Math.abs(q.x-p[0])<34&&inside(q,p[0],p[2],.25))return false}
 const c=f.p(0,0,-d/2);for(const q of foot){const e=new Frame(q.x,q.z,0);e.c=q.c;e.s=q.s;for(const [a,b] of [[-.45,-.1],[.45,-.1],[0,-.5]]){const p=e.p(a*q.w,0,b*q.d);if(inside({x:f.x,z:f.z,c:f.c,s:f.s,w,d},p[0],p[2],.25))return false}}return true};
const claim=(f,w,d)=>foot.push({x:f.x,z:f.z,c:f.c,s:f.s,w,d});
const frameOn=(e,s,side,off)=>{const o=onEdge(e,s,side*(e.hw+off));return new Frame(o.x,o.z,side<0?o.a:o.a+Math.PI)};
const dec=(i,x,z,a,sx,sz,y=.012,c='#fff')=>{const f=new Frame(x,z,a),uv=cell(i,4,.002),m=at('decal',x,z);m.quad(f.p(-sx/2,y,sz/2),f.p(sx/2,y,sz/2),f.p(sx/2,y,-sz/2),f.p(-sx/2,y,-sz/2),c,uv)};
export {dec};
const sign=(m,f,u0,u1,y0,y1,w,uv,lean=.1,two=0)=>{m.quad(f.p(u0,y0,w),f.p(u1,y0,w),f.p(u1,y1,w+lean),f.p(u0,y1,w+lean),'#fff',uv);if(two)m.quad(f.p(u1,y0,w-.04),f.p(u0,y0,w-.04),f.p(u0,y1,w-.04+lean),f.p(u1,y1,w-.04+lean),'#fff',uv)};
function awning(m,f,w,y,out,a,b,drop=.55){const n=Math.max(5,Math.round(w/.42));for(let i=0;i<n;i++){const u0=-w/2+i/n*w,u1=u0+w/n,c=i%2?a:b;m.quad(f.p(u0,y-drop,out),f.p(u1,y-drop,out),f.p(u1,y,.08),f.p(u0,y,.08),c);m.quad(f.p(u1,y-drop-.02,out-.01),f.p(u0,y-drop-.02,out-.01),f.p(u0,y-.02,.07),f.p(u1,y-.02,.07),shade(c,.55));m.quad(f.p(u0,y-drop-.2,out+.01),f.p(u1,y-drop-.2,out+.01),f.p(u1,y-drop,out),f.p(u0,y-drop,out),shade(c,.9));m.quad(f.p(u1,y-drop-.2,out),f.p(u0,y-drop-.2,out),f.p(u0,y-drop,out-.01),f.p(u1,y-drop,out-.01),shade(c,.5))}
 for(const s of [-1,1])rod(m,f,[s*(w/2-.08),y-drop,out-.05],[s*(w/2-.08),y-.75-drop*.3,.05],.014,'#444')}
function pile(m,f,u,y,w,r,n,cols){for(let i=0;i<n;i++){const a=i*2.4,q=r*.9*Math.sqrt(i/n);m.add(geo.sphT,f.mat(u+Math.cos(a)*q,y+(1-i/n)*r*.8,w+Math.sin(a)*q*.8,0,0,0,r*.3),R.pick(cols))}}
const FRUIT=[['#f08c00','#ff9f1a'],['#c81d25','#a4161a'],['#7cb518','#5c940d'],['#ffd43b','#fab005'],['#6a1b4d','#4a1942'],['#e85d04','#dc2f02']];
function goods(m,f,cat,w){                  // things spilling on to the footpath
 const s=R()<.5?-1:1,u=s*(w/2-.62);
 if(cat===0){for(let i=0;i<3;i++){const x=u-s*i*.52;m.add(geo.cyl,f.mat(x,.27,.42,0,0,0,.23,.36,.23),'#b99b6b');m.add(geo.sph,f.mat(x,.44,.42,0,0,0,.21,.09,.21),R.pick(['#f3ead2','#e0a526','#a8502a','#e9d8a6','#6b8e23']))}}
 else if(cat===5||cat===2&&R()<.4){for(let i=0;i<3;i++){const x=u-s*i*.66;m.box(f,x-.3,x+.3,.05,.32+i%2*.06,.15,.72,['#b3541e','#2b6cb0','#2f855a'][i],'flrt');pile(m,f,x,.32,.43,.3,14,R.pick(FRUIT))}}
 else if(cat===11){for(let i=0;i<4;i++)m.add(geo.cyl,f.mat(u,.22+i*.2,.4,0,0,0,.26-i*.035,.2,.26-i*.035),i%2?'#c9ced3':'#aab2b8');m.add(geo.sph,f.mat(u-s*.62,.28,.42,0,0,0,.27,.24,.27),'#c46a2f')}
 else if(cat===4){for(let i=0;i<5;i++)m.add(geo.cyl,f.mat(u-s*(i%3)*.4,.22+((i/3)|0)*.34,.4,0,0,0,.17,.32,.17),R.pick(['#f2f2ef','#c92a2a','#1971c2','#f08c00','#2b8a3e']))}
 else if(cat===1||cat===7){for(let i=0;i<5;i++){const c=R.pick(SAREE),x=-w/2+.5+i*(w-1)/4;if(R()<.35)continue;const b0=R.pick(['#e8b80c','#f8f0dc','#1b7a5a','#b3261e']),lo=1.35+R()*.3;for(let q=0;q<6;q++){const x0=x-.24+q*.08,x1=x0+.08,z0=q%2?.26:.34,z1=q%2?.34:.26,k=q%2?.72:1;m.quad(f.p(x0,lo,z0),f.p(x1,lo,z1),f.p(x1,2.8,z1),f.p(x0,2.8,z0),shade(c,k*.9),undefined,shade(c,k));m.quad(f.p(x0,lo-.12,z0),f.p(x1,lo-.12,z1),f.p(x1,lo,z1),f.p(x0,lo,z0),shade(b0,k))}}}
 else if(cat===12){m.box(f,u-.5,u+.5,.05,.42,.3,.62,'#6b4522');m.add(geo.cyl,f.mat(u,.5,.45,0,0,0,.14,.16,.14),'#8a5a2c')}
 else if(cat===9){for(let i=0;i<6;i++)m.box(f,u-.3+i*.1,u-.23+i*.1,1.9-R()*.3,2.8,.2,.22,R.pick(['#d6336c','#f59f00','#2f9e44','#1c7ed6','#f03e3e']),'fb')}
 else if(R()<.5){m.box(f,u-.28,u+.28,.05,.5,.2,.66,R.pick(['#a9793f','#c49a5c','#8f6a3a']));m.box(f,u-.22,u+.2,.5,.84,.24,.6,R.pick(['#b98a4b','#d1ac72']))}
}
const CATS={'Station Road':[3,13,12,2,9,8,0,14],'Mandai Lane':[5,0,5,2,9,12,4],'Laxmi Road':[1,15,2,1,3,15,10,8,7],'Bol Gali':[7,6,14,13,4,12],'River Road':[12,0,9,5,14,2,4],'Temple Road':[9,2,5,13,12,0,10],'Kapda Bazaar':[1,7,1,10,15,1],'Bhandi Gali':[11,4,11,11,6],'Tower Road':[2,3,8,10,15,12,14],'Masala Gali':[0,0,9,0,2,6],'School Road':[13,14,3,0,12,5,8]};
let lastSign=-1;
function shop(e,f,w,d,first,last){
 const p=at('plain',f.x,f.z),sh=at('shops',f.x,f.z),ho=at('homes',f.x,f.z),si=at('signs',f.x,f.z);
 const [wall,cells]=WALLS[R.pick(WK)],wc=col(wall),cat=R.pick(CATS[e.name]),fl=e.kind==='gali'?R.i(1,2):R.chance(.12)?0:R.i(1,3),wood=R.pick(['#1f5d5a','#7a2e1d','#31507a','#5c3a1e','#2f6b3f','#8a6a2a']);
 f.y=Y0;const hs=3.05,b=w/2;
 // recess, frame, step
 const uv=cell(cat);sh.quad(f.p(-b+.17,.26,-.42),f.p(b-.17,.26,-.42),f.p(b-.17,hs,-.42),f.p(-b+.17,hs,-.42),'#fff',uv);
 p.quad(f.p(-b+.17,.26,-.0),f.p(b-.17,.26,0),f.p(b-.17,.26,-.42),f.p(-b+.17,.26,-.42),'#6d5a48');
 p.quad(f.p(-b+.17,.2,-.42),f.p(-b+.17,.2,0),f.p(-b+.17,hs,0),f.p(-b+.17,hs,-.42),shade(wood,.55));p.quad(f.p(b-.17,.2,0),f.p(b-.17,.2,-.42),f.p(b-.17,hs,-.42),f.p(b-.17,hs,0),shade(wood,.55));
 p.quad(f.p(-b+.17,hs,-.42),f.p(b-.17,hs,-.42),f.p(b-.17,hs,0),f.p(-b+.17,hs,0),'#20140f');
 p.box(f,-b,-b+.18,0,hs,-.4,.07,wood,'flr',shade(wood,1.15));p.box(f,b-.18,b,0,hs,-.4,.07,wood,'flr',shade(wood,1.15));
 p.box(f,-b+.1,b-.1,-.1,.26,-.05,.3,'#8b7a68','flrt','#a39079');
 // sign board
 let k;const L=SG.shop.map((s,i)=>i).filter(i=>SG.shop[i].cat===cat&&i!==lastSign);k=L.length?R.pick(L):0;lastSign=k;const s=SG.shop[k];
 p.box(f,-b+.04,b-.04,hs-.03,hs+.98,-.02,.1,shade(s.bg,.6),'flrtd');sign(si,f,-b+.07,b-.07,hs,hs+.93,.115,s.uv,.12);
 if(R.chance(.42)&&e.kind!=='gali'){const c=R.pick([['#c92a2a','#f8f0dc'],['#1b7a5a','#f5e9c8'],['#e8890c','#fff3d0'],['#1d4e89','#f3ead2'],['#b5179e','#fde2f0']]);awning(p,f,w-.2,hs-.02,1.25,c[0],c[1])}
 if(cat!==6)goods(at('det',f.x,f.z),f,cat,w);else if(R.chance(.6)){const q=R.pick(SG.pati);p.box(f,-.55,.55,1.35,2.05,-.4,-.36,'#5c3a1e','flrtd');sign(si,f,-.52,.52,1.38,2.02,-.35,q,0)}
 // storeys
 const c0=R.pick(cells);let y=hs+1.0;
 for(let i=0;i<fl;i++){const c=R.chance(.75)?c0:R.pick(cells),h=3.05;ho.quad(f.p(-b,y,0),f.p(b,y,0),f.p(b,y+h,0),f.p(-b,y+h,0),shade('#fff',.86+R()*.14),cell(c));p.box(f,-b-.05,b+.05,y-.09,y+.03,-.05,.16,shade(wc,.72),'flrtd');
  if(R.chance(.16)&&w>4.6){p.box(f,-b+.3,b-.3,y+.02,y+.13,0,.8,shade(wc,.8),'flrtd');for(let q=0;q<=9;q++){const u=-b+.34+q*(w-.68)/9;p.box(f,u-.012,u+.012,y+.13,y+.92,.75,.78,'#2a2a30','fblr')}p.box(f,-b+.3,b-.3,y+.9,y+.96,.73,.8,'#2a2a30','fblrt')}
  if(R.chance(.5))BULBS.push({f:new Frame(f.x,f.z,f.a,Y0),u:R.pick([-.8,0,.8]),y:y+1.5,w:.05,r:R.r(1.1,1.7)});y+=h}
 if(!fl)y=hs+1.0;
 // sides and roof
 const sc=shade(wc,.78),sl=shade(wc,.52);for(const q of [-1,1]){const A=f.p(q*b,-.1,-d),B=f.p(q*b,-.1,0),C=f.p(q*b,y+.55,0),E=f.p(q*b,y+.55,-d);q>0?p.quad(B,A,E,C,sl,undefined,sc):p.quad(A,B,C,E,sl,undefined,sc);
  const sm=f.p(q*(b+1.2),0,-d*.3);if(((q<0?first:last)||sd(sm[0],sm[2])<2.6)&&d>2.9){const n=q>0?new Frame(...[f.p(b,0,-d/2)].flatMap(v=>[v[0],v[2]]),f.a-Math.PI/2):new Frame(...[f.p(-b,0,-d/2)].flatMap(v=>[v[0],v[2]]),f.a+Math.PI/2);n.y=Y0;const sw=Math.min(d-.5,4.6)/2;
   const nc=Math.max(1,Math.round(d/4.3)),cw=d/nc;if(nc>1){sign(si,n,-d/2+.3,-d/2+4.3,.7,2.8,.02,SG.ad[adN++%3],0);sh.quad(n.p(d/2-3.6,.1,.02),n.p(d/2-.5,.1,.02),n.p(d/2-.5,2.9,.02),n.p(d/2-3.6,2.9,.02),'#fff',cell(R.pick([6,14,12])));p.box(n,-d/2,d/2,hs,hs+.16,0,.12,shade(wc,.6),'flrtd')}else sign(si,n,-sw,sw,.7,.7+sw*1.04,.02,SG.ad[adN++%3],0);
   for(let i=0,yy=hs+1;i<fl;i++,yy+=3.05)for(let q=0;q<nc;q++)ho.quad(n.p(-d/2+q*cw,yy,.02),n.p(-d/2+(q+1)*cw,yy,.02),n.p(-d/2+(q+1)*cw,yy+3.05,.02),n.p(-d/2+q*cw,yy+3.05,.02),'#f1ece2',cell(c0))}}
 p.box(f,-b-.06,b+.06,y,y+.55,-.12,.1,shade(wc,.86),'fblrt',wc);p.quad(f.p(-b,y+.1,-.1),f.p(b,y+.1,-.1),f.p(b,y+.1,-d),f.p(-b,y+.1,-d),'#8c7c6a');p.quad(f.p(b,-.1,-d),f.p(-b,-.1,-d),f.p(-b,y+.4,-d),f.p(b,y+.4,-d),sl);
 if(R.chance(.35)){const u=R.r(-b+1,b-1);p.add(geo.cyl,f.mat(u,y+1.25,-1.6,0,0,0,.62,1.2,.62),'#22242a');p.add(geo.cylL,f.mat(u,y+1.92,-1.6,0,0,0,.25,.14,.25),'#2f3238');for(const q of [-.4,.4])p.box(f,u+q-.05,u+q+.05,y,y+.7,-2,-1.2,'#6b5a4a')}
 if(R.chance(.2)){rod(p,f,[-b*.4,y,-.6],[-b*.4,y+1.7,-.6],.02,'#555');p.add(geo.half,f.mat(-b*.4,y+1.5,-.5,.9,0,0,.34),'#9aa3aa')}
 if(R.chance(.22)&&e.kind!=='gali'){const s2=SG.shop[R.i(0,SG.shop.length-1)],u=(R()<.5?-1:1)*(b-.12);p.box(f,u-.03,u+.03,hs+1.15,hs+1.75,.1,1.45,'#222','flrbtd');const n=new Frame(...[f.p(u,0,.8)].flatMap(v=>[v[0],v[2]]),f.a+Math.PI/2);n.y=Y0;sign(si,n,-.63,.63,hs+1.18,hs+1.72,.035,s2.uv,0);const n2=new Frame(n.x,n.z,n.a+Math.PI);n2.y=Y0;sign(si,n2,-.63,.63,hs+1.18,hs+1.72,.035,s2.uv,0)}
}
function vendor(m,f,u,w,face,o={}){const p=f.p(u,0,w);m=at('det',p[0],p[2]);const fr=new Frame(p[0],p[2],f.a+face);fr.y=o.y??f.y;const lady=o.lady??R()<.4;figure(m,fr,lady?{low:1,type:'saree',A:R.pick(BLOUSE),B:R.pick(SAREE),S:R.pick(SKIN),bindi:1,flowers:R()<.5,...o}:{low:1,type:R.pick(['man','kurta','uncle']),A:R.pick(TOPS),B:'#4a4a55',S:R.pick(SKIN),tache:R()<.7,topi:R()<.35?'#f7f3e8':null,...o})}
function thela(x,z,a,kind){                 // hand cart stall: x,z on the road edge, a = facing the road
 const f=new Frame(x,z,a),m=at('det',x,z);m.box(f,-.95,.95,.72,.84,-.5,.5,'#7a4a22');m.box(f,-.97,.97,.84,.95,-.53,-.48,'#2f855a');m.box(f,-.97,.97,.84,.95,.48,.53,R.pick(['#2f855a','#1c6ea4','#c92a2a']));
 for(const s of [-1,1])for(const u of [-.68,.68]){m.add(geo.torL,f.mat(u,.33,s*.5,0,0,0,.31),'#1c1c1c');for(let i=0;i<3;i++){const q=i*1.05;rod(m,f,[u+Math.cos(q)*.3,.33+Math.sin(q)*.3,s*.5],[u-Math.cos(q)*.3,.33-Math.sin(q)*.3,s*.5],.012,'#8a8f94')}rod(m,f,[u,.3,s*.45],[u,.74,s*.45],.03,'#5b3a1c')}
 if(kind===0){for(let i=0;i<3;i++)for(let j=0;j<2;j++)pile(m,f,-.62+i*.62,.84,-.24+j*.46,.27,13,FRUIT[Math.abs(i*2+j+((x*7)|0))%6])}
 else if(kind===1){for(let i=0;i<26;i++)m.add(geo.sphL,f.mat(R.r(-.85,.85),.9+R()*.12,R.r(-.4,.4),0,R()*3,0,.13,.07,.09),R.pick(['#2b8a3e','#5c940d','#c92a2a','#7b2cbf','#f1f3f5','#e8590c']));}
 else if(kind===2){m.box(f,-.5,.5,.84,1.5,-.3,.3,'#e8f0f0','fblr');m.box(f,-.52,.52,1.5,1.56,-.32,.32,'#c92a2a');for(let i=0;i<9;i++)m.add(geo.sphL,f.mat(-.4+i*.1,1.0+(i%3)*.12,.31,0,0,0,.05),'#e3b04b');m.add(geo.cyl,f.mat(.75,1.0,.1,0,0,0,.14,.32,.14),'#c46a2f')}
 else{for(let i=0;i<12;i++){const h=R.r(.3,.6);m.add(geo.sph,f.mat(-.7+(i%6)*.28,1.0,-.2+((i/6)|0)*.4,0,0,0,.13,.16,.13),R.pick(['#b5562a','#9a4520','#c76b3a']))}}
 if(R()<.6){rod(m,f,[.8,.8,-.42],[.8,2.35,-.42],.022,'#777');const c=R.pick([['#e8590c','#fff3bf'],['#1971c2','#f8f9fa'],['#c2255c','#ffdeeb'],['#2b8a3e','#fff3bf']]);for(let i=0;i<10;i++){const a0=i*.6283,a1=a0+.6283,t=[.6,2.55,-.2];const P=(q,r,y)=>f.p(t[0]+Math.cos(q)*r,y,t[2]+Math.sin(q)*r);m.tri(P(a1,1.25,2.22),P(a0,1.25,2.22),f.p(...t),c[i%2]);m.tri(P(a0,1.25,2.2),P(a1,1.25,2.2),f.p(t[0],2.52,t[2]),shade(c[i%2],.5))}}
 vendor(m,f,.1,-.95,Math.PI/2,{y:sd(...[0,2].map(i=>f.p(.1,0,-.95)[i]))>.1?Y0:0});
 OBST.push({x,z,r:.92,kind:'thela'});
}
function parked(x,z,a){const k=R.pick(['scooter','scooter','bike','cycle']);const m=at('det',x,z),f=new Frame(x,z,a),c=R.pick(KINDS[k].col);
 rod(m,f,[.55,1.0,-.3],[.55,1.0,.3],.018,'#222');wheel(m,f,-.6,.23,0,.23,.09);wheel(m,f,.68,.23,0,.23,.09);
 if(k==='cycle'){rod(m,f,[-.6,.3,0],[-.1,.85,0],.018,c);rod(m,f,[-.1,.8,0],[.5,.9,0],.018,c);rod(m,f,[-.05,.3,0],[.5,.88,0],.018,c);m.box(f,-.25,0,.85,.92,-.08,.08,'#222')}
 else{m.add(extr([[-.85,.36],[-.8,.7],[-.12,.72],[-.05,.3],[.4,.28],[.5,.95],[.6,.95],[.62,.28],[.4,.2],[-.3,.2]],.34,.05),f.mat(),c);m.add(geo.sphL,f.mat(.55,.97,0,0,0,0,.12,.1,.16),c);m.box(f,-.8,-.12,.7,.79,-.14,.14,'#211c1a')}}
const LEAF=[1,2,3].map(q=>{const g=new THREE.IcosahedronGeometry(1,2),P=g.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),n=1+.17*Math.sin(x*7+q*2+z*5)*Math.cos(y*8-q+x*3)+.09*Math.sin(z*15+y*13+q);P.setXYZ(i,x*n,y*n,z*n)}g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<P.count;i++){V0.fromBufferAttribute(P,i).normalize();N.setXYZ(i,N.getX(i)*.45+V0.x*.55,N.getY(i)*.45+V0.y*.55,N.getZ(i)*.45+V0.z*.55)}return g});
function tree(x,z,k=1){const m=at('plain',x,z),f=new Frame(x,z,R()*6);rod(m,f,[0,0,0],[.15*k,2.6*k,.1],.2*k,'#5b4433');rod(m,f,[.12*k,2.2*k,.1],[-.7*k,3.9*k,.4],.1*k,'#5b4433');rod(m,f,[.12*k,2.4*k,0],[.8*k,4.0*k,-.5],.1*k,'#5b4433');
 for(let i=0;i<11;i++){const a=i*2.4,r=1.7*k*Math.sqrt(i/11),g=R.pick(['#3d7a35','#4c8f3b','#2f6630','#5d9e42']);m.add(LEAF[i%3],f.mat(Math.cos(a)*r,4.1*k+R.r(-.5,.9)*k,Math.sin(a)*r,R()*.5,R()*6,0,1.2*k*R.r(.8,1.2),.95*k,1.15*k),(X,Y,Z)=>shade(g,(.55+.6*smooth(-1,1,Y))*(.8+.45*Math.abs(Math.sin(X*13+Z*7)*Math.cos(Y*11+Z*5)))))}
 m.add(geo.cylL,f.mat(0,.2,0,0,0,0,.55*k,.4,.55*k),'#b9a58a')}
function lamp(f,h=5.2,out=1.6){const m=at('plain',f.x,f.z);rod(m,f,[0,0,0],[0,h,0],.055,'#4a4f57');rod(m,f,[0,h,0],[0,h+.25,out],.035,'#4a4f57');m.box(f,-.12,.12,h+.18,h+.28,out-.4,out+.1,'#5b6068');const p=f.p(0,h+.16,out-.15);LAMPS.push({x:p[0],y:p[1],z:p[2]})}
const wires=[];const wire=(a,b,sag=.5,n=7)=>{for(let i=0;i<n;i++){const t=i/n,u=(i+1)/n,g=(q)=>[lerp(a[0],b[0],q),lerp(a[1],b[1],q)-sag*4*q*(1-q),lerp(a[2],b[2],q)];wires.push(...g(t),...g(u))}};
function bunting(a,b,y){const n=Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.42),C=['#e03131','#f59f00','#2f9e44','#1c7ed6','#d6336c','#ffd43b'],m=at('flag',a[0],a[1]);const g=t=>[lerp(a[0],b[0],t),y-1.0*4*t*(1-t)*.6,lerp(a[1],b[1],t)];for(let i=0;i<n;i++){const p=g(i/n),q=g((i+.86)/n),c=[(p[0]+q[0])/2,(p[1]+q[1])/2-.42,(p[2]+q[2])/2];m.tri(p,c,q,C[i%6]);m.tri(q,c,p,C[i%6])}wire([a[0],y,a[1]],[b[0],y,b[1]],.6,10)}
const garland=(m,f,u0,y0,u1,y1,w,sag=.3,r=.055)=>{const n=Math.max(4,Math.round(Math.hypot(u1-u0,y1-y0)/(r*1.7)));for(let i=0;i<=n;i++){const t=i/n;m.add(geo.sphT,f.mat(lerp(u0,u1,t),lerp(y0,y1,t)-sag*4*t*(1-t),w,0,0,0,r),i%7===3?'#d6336c':i%2?'#ff8c00':'#ffd000')}};
export {garland};

// ---------------------------------------------------------------- landmarks
const L={
temple(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z),W='#f3e3c3',O='#e8590c',RR='#b3261e';f.y=Y0;const z=-9;
 m.box(f,-w/2,w/2,-.12,.03,-19,3,'#b9a68a','ft','#cdbb9d');for(let i=0;i<4;i++)m.box(f,-7+i*.3,7-i*.3,i*.24,.24+i*.24,-16,-1.4-i*.45,i%2?'#d8c7a5':'#cbb893','flrt');
 const y=.96;for(const u of [-5,-1.9,1.9,5])for(const q of [-3.6,-7.4]){m.add(geo.cyl,f.mat(u,y+1.5,q,0,0,0,.24,3,.24),W);m.box(f,u-.38,u+.38,y,y+.3,q-.38,q+.38,O);m.box(f,u-.36,u+.36,y+2.8,y+3.1,q-.36,q+.36,O)}
 m.box(f,-5.8,5.8,y+3.1,y+3.6,-8.2,-2.9,W,'fblrtd');m.box(f,-5.9,5.9,y+3.22,y+3.4,-8.3,-2.8,RR,'fblr');for(let i=0;i<4;i++)m.box(f,-5.2+i*1.15,5.2-i*1.15,y+3.6+i*.5,y+4.1+i*.5,-7.9+i*.5,-3.2-i*.5,i%2?O:W,'fblrt');
 m.box(f,-4.4,4.4,y,y+4.2,-15.5,-8.2,W,'flrb',shade(W,1.05));m.box(f,-1.1,1.1,y,y+2.7,-8.22,-8.12,'#3a1408','f');m.box(f,-.75,.75,y+.1,y+2.3,-8.12,-8.1,'#ffb84d','f');
 for(let i=0;i<13;i++){const t=i/13,r=3.5*Math.pow(1-t,.62)+.55,h=y+4.2+i*.72;m.box(f,-r,r,h,h+.74,-11.8-r,-11.8+r,i%3===2?O:W,'flrbt',shade(i%3===2?O:W,1.1));for(const u of [-r*.5,r*.5])m.box(f,u-.16,u+.16,h,h+.6,-11.8+r,-11.8+r+.14,RR,'flrt')}
 const top=y+4.2+13*.72;m.add(geo.sph,f.mat(0,top+.2,-11.8,0,0,0,.95,.4,.95),O);m.add(geo.sph,f.mat(0,top+.8,-11.8,0,0,0,.42,.5,.42),'#ffd43b');m.add(geo.cone,f.mat(0,top+1.5,-11.8,0,0,0,.16,.7,.16),'#ffd43b');rod(m,f,[.35,top,-11.8],[.35,top+3.2,-11.8],.045,'#8a5a2c');at('flag',f.x,f.z).tri(f.p(.35,top+3.1,-11.8),f.p(.35,top+2.0,-11.8),f.p(2.3,top+2.6,-11.5),'#ff6a00');at('flag',f.x,f.z).tri(f.p(2.3,top+2.6,-11.5),f.p(.35,top+2.0,-11.8),f.p(.35,top+3.1,-11.8),'#ff6a00');
 // gate with bells
 for(const u of [-3.2,3.2]){m.box(f,u-.45,u+.45,0,4,.2,1.1,RR,'fblr','#cf4a34');m.add(geo.sph,f.mat(u,4.35,.65,0,0,0,.4),'#ffd43b')}m.box(f,-3.9,3.9,4,5.1,.25,1.05,W,'fblrtd');sign(s,f,-3.6,3.6,4.06,5.04,1.06,SG.sp.temple.uv,.05);garland(m,f,-2.8,3.95,2.8,3.95,1.0,.5,.075);for(let i=-2;i<3;i++){rod(m,f,[i*.8,4,.65],[i*.8,3.55,.65],.012,'#777');m.add(geo.cone,f.mat(i*.8,3.45,.65,0,0,0,.13,.26,.13),'#d4a017')}
 for(const u of [-6.5,6.5]){m.box(f,u-1.3,u+1.3,0,.7,.2,1.2,'#8a5a2c');pile(m,f,u-.6,.7,.7,.42,20,['#ff8c00','#ffd000']);pile(m,f,u+.5,.7,.7,.42,20,['#fff','#d6336c','#ffc9de']);vendor(m,f,u,-.3,Math.PI/2,{lady:1});awning(m,new Frame(f.p(u,0,.1)[0],f.p(u,0,.1)[2],f.a,Y0),2.8,2.6,1.4,'#e8590c','#fff3d0',.35);for(let i=0;i<5;i++)garland(m,f,u-1.1+i*.55,2.2,u-1.1+i*.55,1.2,1.1,0,.06)}
 claim(f,w,19)},
station(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z);f.y=Y0;const W='#d9b98a',S='#a5502f',b=w/2;m.box(f,-b,b,-.12,.02,-14,3,'#b7a78f','ft','#c9baa0');
 m.box(f,-b,b,0,6.4,-13,-2.4,W,'flr',shade(W,1.06));m.box(f,-b-.2,b+.2,6.2,6.6,-13.2,-2.1,shade(W,.7),'fblrtd');for(let i=0;i<15;i++){const u=-b+1.6+i*(w-3.2)/14;if(Math.abs(u)<4)continue;m.box(f,u-.95,u+.95,.1,2.7,-2.4,-2.32,'#2b2320','f');m.add(new THREE.CircleGeometry(.95,12,0,Math.PI),f.mat(u,2.7,-2.31),'#2b2320');m.box(f,u-.6,u+.6,4,5.4,-2.4,-2.3,'#3c5a66','f');m.box(f,u-.72,u+.72,3.86,3.98,-2.4,-2.1,shade(W,.7),'ftlrd');m.box(f,u+1.2,u+1.45,0,6.2,-2.4,-2.1,shade(W,.85),'flr')}
 for(let i=0;i<4;i++)m.box(f,-b-.2,b+.2,6.6+i*.5,7.1+i*.5,-12.4+i*1.2,-2.6-i*1.2,i%2?S:shade(S,.85),'flrt',S);
 m.box(f,-3.8,3.8,0,9.4,-9,-1.6,'#e2c79c','flrb');m.box(f,-4.1,4.1,9.2,9.7,-9.3,-1.3,S,'fblrtd');m.box(f,-2.2,2.2,0,3.6,-1.62,-1.5,'#241a16','f');m.add(new THREE.CircleGeometry(2.2,18,0,Math.PI),f.mat(0,3.6,-1.49),'#241a16');
 m.box(f,-1.7,1.7,9.7,13.2,-7.2,-3.8,'#e2c79c','fblr');m.add(geo.cone,f.mat(0,14.4,-5.5,0,Math.PI/4,0,2.8,2.4,2.8),S);m.add(geo.cyl,f.mat(0,11.6,-3.78,Math.PI/2,0,0,1.15,.1,1.15),'#fbf6e6');m.add(geo.torT,f.mat(0,11.6,-3.72,0,0,0,1.15),'#222');m.box(f,-.05,.05,11.6,12.4,-3.72,-3.68,'#111','f');m.box(f,0,.6,11.55,11.65,-3.72,-3.68,'#111','f');
 m.box(f,-5.2,5.2,6.7,8.9,-1.5,-1.3,'#111','flrtd');sign(s,f,-5,5,6.8,8.8,-1.28,SG.sp.station.uv,.1);
 for(const u of [-15,-9,9,15]){m.box(f,u-.8,u+.8,0,.45,.4,.9,'#6b4522');m.box(f,u-.8,u+.8,.45,.9,.4,.46,'#6b4522')}for(const u of [-18,18]){tree(...(p=>[p[0],p[2]])(f.p(u,0,.2)),.9)}
 for(let i=0;i<7;i++){const u=-13+i*4.4;if(Math.abs(u)<3)continue;m.box(f,u-.3,u+.3,0,.5,-.3,.1,R.pick(['#a4161a','#1d4e89','#6b4522']));vendor(m,f,u+.5,-.2,Math.PI/2+R.r(-1,1))}claim(f,w,14)},
school(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z);f.y=Y0;const b=w/2,W='#f0c95a',B='#2b6cb0';for(const q of [-1,1]){m.box(f,q>0?2.4:-b,q>0?b:-2.4,0,2,-.1,.12,'#e9dcc0','fblrt');m.box(f,q>0?2.4:-b,q>0?b:-2.4,0,.7,-.12,.14,B,'fb');for(let i=0;i<6;i++){const u=q*(3.6+i*1.8);m.add(geo.sph,f.mat(u,1.35,.13,0,0,0,.38,.38,.02),['#e03131','#f59f00','#2f9e44','#ae3ec9','#1c7ed6','#d6336c'][i])}m.box(f,q*2.4-.4,q*2.4+.4,0,3.6,-.3,.3,B)}
 m.box(f,-3.2,3.2,3.6,4.7,-.25,.25,'#fff','fblrtd');sign(s,f,-3.05,3.05,3.66,4.64,.27,SG.sp.school.uv,.05);m.box(f,-b,b,-.12,.01,-20,0,'#c2a57c','t');
 m.box(f,-b+2,b-2,0,8.2,-18,-9,W,'flr',shade(W,1.08));for(let y=0;y<2;y++)for(let i=0;i<9;i++){const u=-b+3.8+i*(w-7.6)/8;m.box(f,u-.75,u+.75,1+y*3.8,2.9+y*3.8,-9,-8.92,'#29434f','f');m.box(f,u-.85,u+.85,.85+y*3.8,1+y*3.8,-9,-8.75,'#fff','ftlr')}m.box(f,-b+1.7,b-1.7,8.1,8.6,-18.3,-8.6,B,'fblrtd');m.box(f,-b+2,b-2,3.9,4.2,-9,-8.7,'#fff','fblrtd');rod(m,f,[5,0,-5],[5,8.5,-5],.05,'#ddd');
 const q=at('flag',f.x,f.z);for(const [y,c] of [[8.4,'#ff8c1a'],[7.9,'#ffffff'],[7.4,'#138808']]){q.quad(f.p(5,y-.5,-5),f.p(7.2,y-.5,-4.7),f.p(7.2,y,-4.7),f.p(5,y,-5),c);q.quad(f.p(7.2,y-.5,-4.7),f.p(5,y-.5,-5),f.p(5,y,-5),f.p(7.2,y,-4.7),c)}for(const u of [-8,9])tree(...(p=>[p[0],p[2]])(f.p(u,0,-4.5)),1.05);claim(f,w,20)},
cinema(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z);f.y=Y0;const b=w/2,W='#c8d9c4';m.box(f,-b,b,0,11,-14,-1.5,W,'flrb',shade(W,1.1));for(let i=0;i<5;i++)m.box(f,-b+1+i*.0,-b+1.3+i*.0,0,0,0,0,W,'');for(const u of [-b+.8,b-.8]){m.box(f,u-.8,u+.8,0,13.5,-2.2,-.9,'#a83253','fblrt','#d14b70')}m.box(f,-b-.2,b+.2,10.8,11.4,-14.2,-1.2,'#a83253','fblrtd');
 m.box(f,-5.4,5.4,4.9,10.5,-1.5,-1.35,'#111','flrtd');sign(s,f,-5.2,5.2,5,10.4,-1.33,SG.poster[0],.12);m.box(f,-b+1.6,b-1.6,3.5,4.1,-1.5,1.1,'#a83253','fblrtd','#c8456a');sign(s,f,-4.2,4.2,11.5,13.3,-1.2,SG.sp.cinema.uv,.1);m.box(f,-4.3,4.3,11.4,13.4,-1.5,-1.25,'#222','flrtb');
 m.box(f,-b+1.6,b-1.6,0,3.5,-1.52,-1.48,'#2a1a1f','f');for(let i=0;i<4;i++){const u=-5.4+i*3.6;m.box(f,u-1.1,u+1.1,.1,3,-1.48,-1.42,'#5b4636','f');m.box(f,u-.9,u+.9,.8,2.8,-1.42,-1.4,'#ffd9a0','f')}for(let i=0;i<34;i++){const p=f.p(-b+1.8+i*(w-3.6)/33,3.8,1.13);LAMPS.push({x:p[0],y:p[1],z:p[2],bulb:1})}claim(f,w,14)},
karyalay(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z);f.y=Y0;const b=w/2,A='#c2255c',B='#ffd43b';m.box(f,-b,b,-.12,.01,-16,1,'#b03a48','t');m.box(f,-b,b,0,6,-16,-8,'#f3e3c3','flr');m.box(f,-b-.2,b+.2,6,6.6,-16,-7.7,A,'fblrtd');
 for(let i=0;i<12;i++){const u0=-b+i*w/12,u1=u0+w/12,c=i%2?A:B;m.quad(f.p(u0,3.6,.2),f.p(u1,3.6,.2),f.p(u1,5.2,-4),f.p(u0,5.2,-4),c);m.quad(f.p(u0,5.2,-4),f.p(u1,5.2,-4),f.p(u1,3.9,-8),f.p(u0,3.9,-8),c);m.quad(f.p(u1,3.55,.2),f.p(u0,3.55,.2),f.p(u0,5.15,-4),f.p(u1,5.15,-4),shade(c,.6));m.tri(f.p(u0,3.6,.2),f.p((u0+u1)/2,3.05,.22),f.p(u1,3.6,.2),i%2?B:A)}
 for(const u of [-b+.3,-3,3,b-.3]){m.add(geo.cyl,f.mat(u,1.8,.1,0,0,0,.12,3.6,.12),B);for(let i=0;i<7;i++)m.add(geo.torT,f.mat(u,.4+i*.5,.1,Math.PI/2,0,0,.14),A)}m.box(f,-4,4,4.4,5.6,.2,.4,A,'flrtd');sign(s,f,-3.9,3.9,4.45,5.55,.42,SG.sp.karyalay.uv,.1);garland(m,f,-3,3.6,3,3.6,.25,.7,.08);garland(m,f,-b+.3,3.5,-3,3.5,.25,.6,.07);garland(m,f,3,3.5,b-.3,3.5,.25,.6,.07);
 for(let i=0;i<40;i++){const p=f.p(-b+i*w/39,3.7+Math.sin(i*.8)*.12,.32);LAMPS.push({x:p[0],y:p[1],z:p[2],bulb:2})}for(let i=0;i<6;i++)vendor(m,f,-b+2+i*3.1,-2-R()*3,R()*6,{lady:i%2});claim(f,w,16)},
kumbhar(f,w){const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z);f.y=Y0;const b=w/2,C=['#b5562a','#9a4520','#c76b3a','#a34f26'];m.box(f,-b,b,-.12,.01,-12,.5,'#a47f55','t');m.box(f,-b,b,0,4.2,-12,-8,'#cfa779','flr');for(let i=0;i<4;i++)m.box(f,-b-.3,b+.3,4.1+i*.35,4.5+i*.35,-12+i*.7,-7.4-i*.7,'#8d4a2b','flrt');
 for(let i=0;i<64;i++){const u=R.r(-b+1,b-1),q=R.r(-6.5,-.6),r=R.r(.2,.42);if(Math.abs(u)<1.3)continue;m.add(geo.sph,f.mat(u,r*.85,q,0,0,0,r,r*.9,r),R.pick(C));m.add(geo.torT,f.mat(u,r*1.72,q,Math.PI/2,0,0,r*.45),R.pick(C))}for(let i=0;i<20;i++)m.add(geo.sph,f.mat(-b+2+(i%7)*.62,.3+((i/7)|0)*.5,-1.2,0,0,0,.31,.28,.31),R.pick(C));
 m.box(f,b-6.4,b-.4,2.5,3.9,-.1,0,'#6b4522','flrtbd');sign(s,f,b-6.3,b-.5,2.55,3.85,.02,SG.sp.kumbhar.uv,.05);for(const u of [b-6.2,b-.6])m.box(f,u-.08,u+.08,0,3.9,-.2,-.08,'#5b3a1c');vendor(m,f,-1,-2.6,Math.PI/2,{type:'lungi',A:'#f2eee2',B:'#c9b99a',sit:0});m.add(geo.cyl,f.mat(0,.35,-2,0,0,0,.55,.12,.55),'#5b4433');m.add(geo.sph,f.mat(0,.62,-2,0,0,0,.24,.26,.24),'#8a4a2a');tree(...(p=>[p[0],p[2]])(f.p(-b+2,0,-7)),1);claim(f,w,12)},
hotel(f,w){big(f,w,'hotel','#0f766e',2,'#f3ead2')},home(f,w){f.y=Y0;const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z),b=w/2,W='#dcbf8c';m.box(f,-b,b,0,9.8,-10,-1.6,W,'flrb',shade(W,1.06));for(let y=0;y<3;y++){const Y=y*3.2;if(y)m.box(f,-b,b,Y-.12,Y+.06,-1.7,.15,'#8a6a45','fblrtd');for(let i=0;i<8;i++){const u=-b+1.3+i*(w-2.6)/7;m.box(f,u-.45,u+.45,Y+.06,Y+2.2,-1.6,-1.55,['#2f6b5f','#31507a','#7a2e1d'][(i+y)%3],'f');m.box(f,u+.62,u+1.2,Y+1,Y+2,-1.6,-1.55,i%3?'#33302c':'#ffcf87','f')}
  if(y){m.box(f,-b,b,Y+.9,Y+.98,.05,.13,'#4a2f1a','fblrtd');for(let i=0;i<60;i++){const u=-b+.1+i*(w-.2)/59;m.box(f,u-.02,u+.02,Y+.06,Y+.9,.07,.11,'#4a2f1a','fb')}for(let i=0;i<5;i++){const u=R.r(-b+1,b-1),c=R.pick(SAREE);m.quad(f.p(u-.4,Y+.1,.16),f.p(u+.4,Y+.1,.16),f.p(u+.4,Y+.95,.15),f.p(u-.4,Y+.95,.15),c)}}for(let i=0;i<7;i++){const u=-b+i*w/6;m.box(f,clamp(u-.1,-b,b-.2),clamp(u+.1,-b+.2,b),Y,Y+3.1,-.05,.12,'#6b4a2c','fblr')}}
  for(let i=0;i<4;i++)m.box(f,-b-.4,b+.4,9.6+i*.45,10.1+i*.45,-10.4+i*1.1,.5-i*1.1,'#93492b','flrt','#a85a38');sign(s,f,-3.4,3.4,2.35,3.1,.2,SG.sp.home.uv,.03);for(let i=0;i<4;i++)vendor(m,f,-b+2+i*4.6,-.7,Math.PI/2+R.r(-.6,.6),{lady:i%2});for(let i=0;i<14;i++)BULBS.push({f:new Frame(f.x,f.z,f.a,Y0),u:-b+1.8+i%7*2.7,y:1.6+((i/7|0)+1)*3.2-1.6,w:-1.4,r:1.3});claim(f,w,10)},
tuition(f,w){big(f,w,'tuition','#312e81',2,'#e7d8b2')},
stand(f,w){f.y=Y0;const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z),b=w/2;const sh=at('shops',f.x,f.z);m.box(f,-b,b,-.12,.01,-6,0,'#b7a78f','t');m.box(f,-5,3,0,3.6,-6,-2.4,'#d98e5a','flr');sh.quad(f.p(-4.6,.2,-2.38),f.p(-1.2,.2,-2.38),f.p(-1.2,3.1,-2.38),f.p(-4.6,3.1,-2.38),'#fff',cell(12));sh.quad(f.p(-1,.2,-2.38),f.p(2.6,.2,-2.38),f.p(2.6,3.1,-2.38),f.p(-1,3.1,-2.38),'#fff',cell(9));
  m.box(f,-5.1,3.1,3.2,4.4,-2.5,-2.3,'#4a1d10','flrtd');sign(s,f,-5,-1.05,3.3,4.2,-2.28,SG.sp.chai.uv,.12);sign(s,f,-.95,3,3.3,4.2,-2.28,SG.shop[21].uv,.12);awning(m,new Frame(...(p=>[p[0],p[2]])(f.p(-1,0,-2.4)),f.a,Y0),7.6,3.1,1.7,'#c92a2a','#fff3d0');
  m.box(f,-4.6,-2.6,0,.45,-1.2,-.8,'#6b4522');m.box(f,-1,1,0,.45,-1.2,-.8,'#6b4522');for(let i=0;i<4;i++)vendor(m,f,[-4.2,-3.1,-.4,1.6][i],i===3?-1.4:-1.0,Math.PI/2+R.r(-.8,.8),i===3?{type:'uncle',lady:0}:{type:'man',lady:0,A:'#b79a63',B:'#b79a63',tache:1});const p=f.p(-2.9,1.2,-1.9);SMOKE.push({x:p[0],y:1.5,z:p[2]});
  rod(m,f,[4.6,0,-.3],[4.6,3.3,-.3],.05,'#444');rod(m,f,[7,0,-.3],[7,3.3,-.3],.05,'#444');m.box(f,4.3,7.3,2.5,3.5,-.36,-.26,'#222');sign(s,f,4.35,7.25,2.55,3.45,-.24,SG.sp.stand.uv,0);tree(...(p=>[p[0],p[2]])(f.p(6,0,-3.4)),1.25);claim(f,w,6.5)},
};
function big(f,w,id,trim,fl,wall){f.y=Y0;const m=at('plain',f.x,f.z),s=at('signs',f.x,f.z),h=at('homes',f.x,f.z),sh=at('shops',f.x,f.z),b=w/2,H0=3.6;const n=Math.max(1,Math.round(w/4.2));for(let i=0;i<n;i++){const u=-b+i*w/n;sh.quad(f.p(u+.2,.2,-.6),f.p(u+w/n-.2,.2,-.6),f.p(u+w/n-.2,3.3,-.6),f.p(u+.2,3.3,-.6),'#fff',cell(id==='hotel'?[2,12,2][i%3]:13));m.box(f,u-.0,u+.2,0,H0,-.6,.05,trim,'flr');m.box(f,u+w/n-.2,u+w/n,0,H0,-.6,.05,trim,'flr')}
 m.box(f,-b,b,-.1,.2,-.6,.3,'#8b7a68','flrt');m.quad(f.p(-b,3.3,-.6),f.p(b,3.3,-.6),f.p(b,3.3,0),f.p(-b,3.3,0),'#20140f');m.box(f,-b,b,3.3,5.2,-.1,.1,trim,'flrtd');sign(s,f,-Math.min(b,4.2),Math.min(b,4.2),3.4,5.1,.12,SG.sp[id].uv,.14);let y=5.2;for(let k=0;k<fl;k++){for(let i=0;i<n;i++){const u=-b+i*w/n;h.quad(f.p(u,y,0),f.p(u+w/n,y,0),f.p(u+w/n,y+3.1,0),f.p(u,y+3.1,0),'#fff',cell([3,5,10,14][(i+k)%4]))}y+=3.1}m.box(f,-b,b,-.1,y+.5,-9,-.02,wall,'lrb',shade(wall,.9));m.box(f,-b-.1,b+.1,y,y+.6,-.2,.15,trim,'fblrt');m.quad(f.p(-b,y+.1,0),f.p(b,y+.1,0),f.p(b,y+.1,-9),f.p(-b,y+.1,-9),'#8c7c6a');
 if(id==='hotel')for(let i=0;i<5;i++)vendor(m,f,-b+1.5+i*2.3,.75,Math.PI/2+R.r(-.7,.7),{y:Y0});claim(f,w,9)}

export async function buildCity(scene,S){
 M.signs=new THREE.MeshLambertMaterial({map:signAtlas(S,STREETS),vertexColors:true});M.signs.emissiveMap=M.signs.map;M.signs.emissive=new THREE.Color('#fff');M.signs.emissiveIntensity=.08;
 const da=decalAtlas();M.decal=new THREE.MeshLambertMaterial({map:da,vertexColors:true,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});M.decalTex=da;M.flag=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide,emissive:'#fff',emissiveIntensity:0});
 // landmarks first so shops keep clear of them
 for(const p of Object.values(PLACES))if(p.w){const f=frameOn(p.e,p.s,p.side,WALK[p.e.kind]+p.set*.0+(p.id==='stand'?.2:.15));L[p.id](f,p.w)}
 // stop zones stay clear
 const SP=Object.values(PLACES).flatMap(p=>[spot(p,1),spot(p,-1)]);const clear=(x,z,r)=>SP.every(p=>Math.hypot(p.x-x,p.z-z)>r)&&BREAKERS.every(b=>Math.hypot(b.x-x,b.z-z)>3.5);
 for(const e of EDGES)for(const side of [-1,1]){
  if(e.st.name==='River Road'&&side===1)continue;
  const wk=WALK[e.kind]+.05;let s=e.trima-1.2,run=[];const end=e.len-e.trimb+1.2;
  while(s<end-3){let w=R.r(4.3,6.1);if(end-s-w<3.6)w=Math.min(end-s,7);if(w<3.4)break;const f=frameOn(e,s+w/2,side,wk);let d=0;for(const t of [8.5,6.5,4.6,3])if(fits(f,w,t)){d=t;break}
   const a=f.p(-w/2,0,0),b=f.p(w/2,0,0);if(d&&sd(a[0],a[2])>wk-.45&&sd(b[0],b[2])>wk-.45){run.push([f,w+.03,d]);claim(f,w,d);s+=w}else s+=.8}
  run.forEach((q,i)=>{const pr=run[i-1],nx=run[i+1],gap=(a,b)=>!a||Math.hypot(a[0].x-b[0].x,a[0].z-b[0].z)>(a[1]+b[1])/2+.7;shop(e,q[0],q[1],q[2],side<0?gap(pr,q):gap(nx,q),side<0?gap(nx,q):gap(pr,q))});
 }
 // chowk: clock tower
 {const c=NODES[CHOWK.n],f=new Frame(c.x,c.z,0),m=at('plain',c.x,c.z);m.add(geo.cyl,f.mat(0,.2,0,0,0,0,CHOWK.island,.4,CHOWK.island),'#c9b391');m.add(new THREE.CylinderGeometry(1,1,1,28,1,true),f.mat(0,.22,0,0,0,0,CHOWK.island+.04,.42,CHOWK.island+.04),(x,y,z)=>Math.floor(Math.atan2(z,x)*28/6.2832+100)%2?'#f5c518':'#1b1b1b');m.add(geo.cyl,f.mat(0,.55,0,0,0,0,3.3,.5,3.3),'#5a8f3e');for(let i=0;i<40;i++){const a=i/40*6.283;m.add(geo.sphL,f.mat(Math.cos(a)*3.1,.85,Math.sin(a)*3.1,0,0,0,.16),['#d6336c','#ffd43b','#fff','#f76707'][i%4])}
  const W='#c9905a',S='#7d3f26';m.box(f,-1.5,1.5,.6,7.5,-1.5,1.5,W,'fblr',shade(W,1.12));m.box(f,-1.75,1.75,.6,1.6,-1.75,1.75,S,'fblrt');for(const y of [4.2,7.4])m.box(f,-1.8,1.8,y,y+.35,-1.8,1.8,S,'fblrtd');m.box(f,-1.35,1.35,7.7,11,-1.35,1.35,shade(W,1.1),'fblr');m.box(f,-1.75,1.75,10.9,11.3,-1.75,1.75,S,'fblrtd');m.add(geo.cone,f.mat(0,12.6,0,0,Math.PI/4,0,2.1,2.7,2.1),S);m.add(geo.sph,f.mat(0,14.1,0,0,0,0,.22),'#ffd43b');
  for(let i=0;i<4;i++){const g=new Frame(c.x,c.z,i*Math.PI/2);m.add(geo.cyl,g.mat(0,9.4,1.37,Math.PI/2,0,0,.98,.06,.98),'#fff8e4');m.add(geo.torT,g.mat(0,9.4,1.42,0,0,0,.98),'#222');rod(m,g,[0,9.4,1.44],[.0,10.1,1.44],.035,'#111');rod(m,g,[0,9.4,1.44],[.48,9.2,1.44],.045,'#111');m.box(g,-.5,.5,1.6,3.6,1.5,1.53,'#3a2015','f');m.add(new THREE.CircleGeometry(.5,12,0,Math.PI),g.mat(0,3.6,1.53),'#3a2015');m.add(new THREE.CircleGeometry(.42,12,0,Math.PI),g.mat(0,6,1.52),'#3a2015');m.box(g,-.42,.42,5,6,1.5,1.52,'#3a2015','f');const at4=at('signs',c.x,c.z);sign(at4,g,-1.45,1.45,6.45,7.1,1.53,SG.ad[i%3],0)}
  for(let i=0;i<4;i++){const f2=new Frame(c.x+Math.cos(i*1.57+.78)*3.9,c.z+Math.sin(i*1.57+.78)*3.9,i*1.57+.78-Math.PI/2);lamp(f2,4.6,1.2)}}
 // street furniture
 for(const e of EDGES){
  const mk=(o)=>onEdge(e,o);
  // centre dashes, zebra crossings
  if(e.kind!=='gali'){for(let s=e.trima+4;s<e.len-e.trimb-3;s+=3.4){const o=mk(s);dec(D.dash,o.x,o.z,o.a,1.7,.55,.012)}
   if(e.kind==='main')for(const s of [e.trima+1.6,e.len-e.trimb-1.6]){const o=mk(s);dec(D.zebra,o.x,o.z,o.a+Math.PI/2,e.hw*2-.7,2.3,.013)}}
  for(let i=0;i<e.len/7;i++){const s=R.r(e.trima,e.len-e.trimb),l=R.r(-e.hw,e.hw+1),o=onEdge(e,s,l),k=R.pick([D.patch,D.oil,D.litter,D.litter,D.paan,D.petals,D.oil]);const z=k===D.paan||k===D.litter?R.r(.7,1.4):R.r(1.2,2.6);dec(k,o.x,o.z,R()*6.3,z,z,l>e.hw?Y0+.012:.014)}
  if(R.chance(.8)){const o=onEdge(e,e.len*R.r(.3,.7),R.r(-1,1));dec(D.manhole,o.x,o.z,R()*6,.85,.85,.016)}
  // poles, lamps, wires
  let pr=null,sd2=R()<.5?-1:1,n=0;for(let s=e.trima+1;s<e.len-e.trimb;s+=R.r(12,16)){const side=e.kind==='gali'?sd2:(n%2?-sd2:sd2),o=onEdge(e,s,side*(e.hw+(e.kind==='gali'?.35:.62)));if(!clear(o.x,o.z,3)){s-=7;n++;continue}n++;const f=new Frame(o.x,o.z,side<0?o.a:o.a+Math.PI,Y0);if(e.kind==='gali')lamp(f,4.4,.9);else lamp(f);const m=at('plain',o.x,o.z);rod(m,f,[-.5,6.2,0],[.5,6.2,0],.04,'#5b4433');rod(m,f,[0,5,0],[0,6.6,0],.05,'#4a4f57');if(R.chance(.3))m.box(f,-.3,.3,4.0,4.8,-.45,-.05,'#6b7a82');if(R.chance(.35)){const q=at('signs',o.x,o.z);sign(q,new Frame(o.x,o.z,f.a,Y0),-.42,.42,1.7,2.25,.09,R.pick(SG.pati),0)}
   const p=[o.x,6.3,o.z];if(pr){wire([pr[0]+.3,6.35,pr[2]],[p[0]+.3,6.35,p[2]],.6);wire([pr[0]-.3,6.2,pr[2]],[p[0]-.3,6.2,p[2]],.8);wire(pr,p,1.1)}for(let i=0;i<2;i++){const h=onEdge(e,s+R.r(-7,7),-side*(e.hw+WALK[e.kind]));wire(p,[h.x,R.r(4.4,6.5),h.z],.5)}pr=p}
  if(e.name==='Laxmi Road'||e.name==='Mandai Lane'||e.name==='Kapda Bazaar'||e.name==='Temple Road')for(let s=e.trima+3;s<e.len-e.trimb;s+=8.5){const a=onEdge(e,s,-(e.hw+WALK[e.kind])),b=onEdge(e,s+R.r(-2,2),e.hw+WALK[e.kind]);bunting([a.x,a.z],[b.x,b.z],R.r(5.6,6.6))}
  // carts and parked two-wheelers
  if(e.kind!=='gali'){const dens=e.name==='Mandai Lane'?.95:e.name==='Laxmi Road'?.6:e.kind==='main'?.42:.35;for(let s=e.trima+4;s<e.len-e.trimb-4;s+=R.r(5.5,8))for(const side of [-1,1]){if(e.name==='River Road'&&side>0&&R()<.4)continue;if(!R.chance(dens*.62))continue;const d=e.hw<4.5?.12:.5,o=onEdge(e,s,side*(e.hw-d));if(!clear(o.x,o.z,7.5))continue;if(HOLES.some(h=>Math.hypot(h.x-o.x,h.z-o.z)<2.6))continue;
    if(R.chance(e.hw<4.5?.9:.66))thela(o.x,o.z,side<0?o.a:o.a+Math.PI,e.name==='Mandai Lane'?R.pick([0,1,1,0]):R.pick([0,0,2,3,1]));
    else for(let i=0;i<3;i++){const q=onEdge(e,s+i*.85-1,side*(e.hw-.35));parked(q.x,q.z,q.a+side*(1.15+R()*.2));if(i!==1)OBST.push({x:q.x,z:q.z,r:.62,kind:'parked'});else OBST.push({x:q.x,z:q.z,r:.62,kind:'parked'})}}}
 }
 for(const h of HOLES)dec(D.hole,h.x,h.z,h.a,h.r*2.5,h.r*2.1,.018);
 for(const b of BREAKERS){const f=new Frame(b.x,b.z,b.a),m=at('plain',b.x,b.z);for(let i=0;i<Math.round(b.hw*2/.6);i++){const w0=-b.hw+.1+i*.6,c=i%2?'#1c1a1a':'#f0b90b',P=[[-.42,0],[-.2,.075],[.2,.075],[.42,0]];for(let k=0;k<3;k++)m.quad(f.p(P[k][0],P[k][1]+.005,w0+.58),f.p(P[k+1][0],P[k+1][1]+.005,w0+.58),f.p(P[k+1][0],P[k+1][1]+.005,w0),f.p(P[k][0],P[k][1]+.005,w0),c)}for(const q of [-5,5]){const o=f.p(q,0,q>0?b.hw*.42:-b.hw*.42);dec(D.slow,o[0],o[2],b.a+(q>0?0:Math.PI)+Math.PI,2.2,2.2,.013)}}
 // street names at junctions
 for(const n of NODES){const e=n.edges.find(e=>e.a===n.i&&e.st.nodes.length===6)||n.edges[0],s=e.a===n.i?e.trima-.6:e.len-e.trimb+.6,o=onEdge(e,s,-(e.hw+.7));const f=new Frame(o.x,o.z,o.a+.5,Y0),m=at('plain',o.x,o.z),q=at('signs',o.x,o.z);rod(m,f,[0,0,0],[0,2.9,0],.035,'#444');const o2=n.edges.find(k=>k.st!==e.st);sign(q,f,-.75,.75,2.4,2.84,.05,SG.st[e.name],0,1);if(o2){const g=new Frame(o.x,o.z,f.a+Math.PI/2,Y0);sign(q,g,-.75,.75,1.9,2.34,.05,SG.st[o2.name],0,1)}}
 // river side
 {const st=STREETS[4];const m0=(x,z)=>at('plain',x,z);for(let s=2;s<st.len-2;s+=3){const a=onS(st,s,st.hw+2.4),b=onS(st,s+3,st.hw+2.4);const f=new Frame((a.x+b.x)/2,(a.z+b.z)/2,Math.atan2(b.z-a.z,b.x-a.x)),m=m0(f.x,f.z),l=Math.hypot(b.x-a.x,b.z-a.z)/2+.02;m.box(f,-l,l,0,.95,-.18,.18,'#b9a07c','fbt','#d2bb95');m.box(f,-.2,.2,.95,1.25,-.22,.22,'#a5502f');for(let i=0;i<6;i++)m.box(f,-l,l,-3-i*.3,-.1-i*.42,.18+i*1.0,1.2+i*1.0,i%2?'#a8947a':'#b9a58a','ft')}
  for(let s=8;s<st.len;s+=R.r(13,19)){const o=onS(st,s,st.hw+1.35);if(clear(o.x,o.z,4))tree(o.x,o.z,R.r(.95,1.3))}}
 // kerbs traced from the distance field
 kerbs();
 // hills, far bank
 {const m=new Mesher();for(const [r,h,n,c,k] of [[430,46,64,'#7d9a86',1],[620,92,56,'#8fa9ad',2]]){const A=[],B=[];for(let i=0;i<=n;i++){const a=i/n*6.2832,q=h*(.35+.65*Math.abs(Math.sin(a*3+k)*Math.cos(a*2.3+k*2))+.12*Math.sin(a*17));A.push([150+Math.cos(a)*r,-8,105+Math.sin(a)*r]);B.push([150+Math.cos(a)*r*1.08,q,105+Math.sin(a)*r*1.08])}m.sheet([A,B],c);}
  // a hill temple to steer by
  const f=new Frame(-250,-120,-.6);for(let i=0;i<9;i++)m.box(f,-34+i*3.6,34-i*3.6,-5+i*4.4,-.4+i*4.4,-34+i*3.6,34-i*3.6,i%2?'#6f8f5e':'#7f9c68','fblrt');m.box(f,-6,6,34,40,-6,6,'#e8d6b0','fblrt');for(let i=0;i<7;i++)m.box(f,-4.6+i*.62,4.6-i*.62,40+i*2,42+i*2,-4.6+i*.62,4.6-i*.62,'#efe0bf','fblrt');m.add(geo.cone,f.mat(0,55.5,0,0,0,0,.8,3,.8),'#ffd43b');
  const me=new THREE.Mesh(m.build(),new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));scene.add(me)}
 const water=new THREE.Mesh(new THREE.PlaneGeometry(700,220).rotateX(-Math.PI/2),M.water=new THREE.MeshPhongMaterial({color:'#5f8f86',shininess:90,specular:'#cfe9ea'}));water.position.set(150,-2.6,338);scene.add(water);
 // the two ground sheets
 const gp=(mat,y)=>{const g=new THREE.PlaneGeometry(420,300,1,1).rotateX(-Math.PI/2),m=new THREE.Mesh(g,mat);m.position.set(150,y,82);m.receiveShadow=true;scene.add(m);return m};gp(M.road,0);gp(M.walk,Y0);
 for(const {mat,m} of chunks.values()){if(!m.n)continue;const me=new THREE.Mesh(m.build(),M[mat==='det'?'plain':mat]);me.matrixAutoUpdate=false;if(mat==='det')DET.push(me);me.receiveShadow=true;me.castShadow=mat!=='decal'&&mat!=='signs';if(mat==='decal')me.renderOrder=2;scene.add(me)}
 const wg=new THREE.BufferGeometry();wg.setAttribute('position',new THREE.Float32BufferAttribute(wires,3));scene.add(new THREE.LineSegments(wg,new THREE.LineBasicMaterial({color:'#17171a',transparent:true,opacity:.8})));
 // glows for the night: lamp pools, lit windows, lamp heads
 const pool=new Mesher(),bulb=new Mesher();const uvp=cell(D.pool,4,.002);for(const l of LAMPS){if(!l.bulb){const f=new Frame(l.x,l.z,0),r=6.4,y=.17;pool.quad(f.p(-r,y,r),f.p(r,y,r),f.p(r,y,-r),f.p(-r,y,-r),'#ffb861',uvp)}bulb.add(geo.sphL,new THREE.Matrix4().makeTranslation(l.x,l.y,l.z).scale(new THREE.Vector3(1,1,1).multiplyScalar(l.bulb?.075:.13)),l.bulb===2?['#ff5d8f','#ffd43b','#69db7c','#74c0fc'][(l.x*7&3)]:'#ffdf9e')}
 for(const b of BULBS)pool.quad(b.f.p(b.u-b.r,b.y-b.r,b.w),b.f.p(b.u+b.r,b.y-b.r,b.w),b.f.p(b.u+b.r,b.y+b.r,b.w),b.f.p(b.u-b.r,b.y+b.r,b.w),R.pick(['#ffab4a','#ffc77a','#ffd9a0','#8fd3ff']),uvp);
 M.pool=new THREE.MeshBasicMaterial({map:da,vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4});const pm=new THREE.Mesh(pool.build(),M.pool);pm.renderOrder=3;scene.add(pm);
 M.bulb=new THREE.MeshBasicMaterial({vertexColors:true});scene.add(new THREE.Mesh(bulb.build(),M.bulb));
 return {pool:pm};
}
import {onStreet as onS} from './town.js';
import {SD} from './town.js';
function kerbs(){ // marching squares on d = .1, joined into strips of alternating paint
 const iso=.1,seg=[];for(let j=0;j<G.h-1;j++)for(let i=0;i<G.w-1;i++){const a=SD[j*G.w+i]-iso,b=SD[j*G.w+i+1]-iso,c=SD[(j+1)*G.w+i+1]-iso,d=SD[(j+1)*G.w+i]-iso;const k=(a>0)|(b>0)<<1|(c>0)<<2|(d>0)<<3;if(!k||k===15)continue;const x=G.x0+i*G.c,z=G.z0+j*G.c,P={t:[x+G.c*a/(a-b),z],r:[x+G.c,z+G.c*b/(b-c)],b:[x+G.c*d/(d-c),z+G.c],l:[x,z+G.c*a/(a-d)]};
  const T={1:['l','t'],2:['t','r'],3:['l','r'],4:['r','b'],5:['l','t'],6:['t','b'],7:['l','b'],8:['b','l'],9:['b','t'],10:['t','r'],11:['b','r'],12:['r','l'],13:['r','t'],14:['t','l']}[k];if(T)seg.push([P[T[0]],P[T[1]]])}
 const key=p=>Math.round(p[0]*40)+'_'+Math.round(p[1]*40),M2=new Map();seg.forEach((s,i)=>{for(const p of s){const k=key(p);(M2.get(k)||M2.set(k,[]).get(k)).push(i)}});const used=new Uint8Array(seg.length);
 for(let i=0;i<seg.length;i++){if(used[i])continue;used[i]=1;const C=[...seg[i]];for(let g=1;g;){g=0;const e=C[C.length-1];for(const q of M2.get(key(e))||[])if(!used[q]){used[q]=1;const s=seg[q];C.push(key(s[0])===key(e)?s[1]:s[0]);g=1;break}}
  if(C.length<6)continue;const S=C.map((p,q)=>{const a=C[Math.max(0,q-1)],b=C[Math.min(C.length-1,q+1)];return [(a[0]+p[0]*2+b[0])/4,(a[1]+p[1]*2+b[1])/4]});let L=0;const N={x:0,z:0};
  let pv=null;for(let q=0;q<S.length;q++){const p=S[q],h=.4,gx=sd(p[0]+h,p[1])-sd(p[0]-h,p[1]),gz=sd(p[0],p[1]+h)-sd(p[0],p[1]-h),l=Math.hypot(gx,gz)||1,n=[gx/l,gz/l];if(pv){const len=Math.hypot(p[0]-pv.p[0],p[1]-pv.p[1]);L+=len;const c=Math.floor(L/1.1)%2?'#e8b414':'#2a2726',m=at('plain',p[0],p[1]);const A=pv,B={p,n};const w=.2,y=Y0+.012;
    const f0=[A.p[0],0,A.p[1]],f1=[B.p[0],0,B.p[1]],u0=[A.p[0],y,A.p[1]],u1=[B.p[0],y,B.p[1]],b0=[A.p[0]+A.n[0]*w,y,A.p[1]+A.n[1]*w],b1=[B.p[0]+B.n[0]*w,y,B.p[1]+B.n[1]*w];// wanted face: towards the road, i.e. -n
    const nx=-(f1[2]-f0[2]),nz=f1[0]-f0[0];
    if(nx*A.n[0]+nz*A.n[1]<0){m.quad(f0,f1,u1,u0,shade(c,.85));m.quad(u0,u1,b1,b0,c)}else{m.quad(f1,f0,u0,u1,shade(c,.85));m.quad(u1,u0,b0,b1,c)}}pv={p,n}}}
}
