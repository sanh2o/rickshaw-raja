// People. One builder makes walkers (instanced, animated on the GPU), riders and passengers.
import * as THREE from 'three';
import {Mesher,Frame,F0,geo,cap,col,shade,U} from './gfx.js';import {clamp,damp,lerp} from './town.js';
const lo=(r,l)=>new THREE.CapsuleGeometry(r,l,1,6),HI={leg:cap(.068,.62,7),arm:cap(.045,.42,6),short:cap(.07,.3,7),fore:cap(.042,.2,6)},LO={leg:lo(.07,.62),arm:lo(.047,.42),short:lo(.073,.3),fore:lo(.044,.2)};
const lathe=(pts,seg=12)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
const torsoM=lathe([[.001,.8],[.15,.8],[.165,.9],[.17,1.05],[.195,1.2],[.17,1.29],[.07,1.345],[.001,1.35]]),torsoU=lathe([[.001,.78],[.17,.78],[.235,.93],[.235,1.06],[.2,1.2],[.165,1.29],[.07,1.345],[.001,1.35]]),
 torsoW=lathe([[.001,.86],[.135,.86],[.125,.98],[.16,1.13],[.165,1.22],[.14,1.29],[.06,1.335],[.001,1.34]]),
 skirt=lathe([[.255,.03],[.25,.06],[.205,.45],[.175,.75],[.13,.93],[.001,.94]],14),kurta=lathe([[.21,.42],[.2,.62],[.17,.86],[.17,1.05],[.19,1.2],[.165,1.29],[.07,1.345],[.001,1.35]]),lungi=lathe([[.17,.22],[.175,.5],[.185,.8],[.17,.86],[.001,.87]]),
 frock=lathe([[.27,.5],[.22,.65],[.14,.9],[.15,1.1],[.16,1.22],[.13,1.29],[.001,1.33]]);
// o: type, A(top) B(bottom) S(skin) H(hair), sit:0|1, ride:1, topi, beard, tache, glasses, bindi, low
export function figure(m,f,o){
 const ext=!!m.E,pal=[null,col(o.A||'#3f7fbf'),col(o.B||'#3a3f4b'),col(o.S||'#9a6238'),col(o.H||'#17110e')];
 const put=(g,u,y,w,rx,ry,rz,sx,sy,sz,cid,k=1,part=0,fix)=>{if(ext)m.e=[part,cid];const c=cid?(ext?[k,k,k]:shade(pal[cid],k)):shade(fix,k);m.add(g,f.mat(u,y,w,rx,ry,rz,sx,sy,sz),c)};
 const S=o.low?geo.sphL:geo.sph,tiny=o.low?geo.sphT:geo.sphL,Q=o.low?LO:HI,legG=Q.leg,armG=Q.arm,shortG=Q.short,foreG=Q.fore,t=o.type,W=t==='saree'||t==='kurti'||t==='girl',sit=o.sit||o.ride,dy=o.sy||0;
 // legs
 if(sit){
  const spread=o.ride?.17:.1;
  for(const s of [-1,1]){
   if(t==='saree'&&!o.ride)continue;
   put(shortG,.2,.8+dy,s*spread,0,0,1.42,1,1.05,1,2,.95);put(shortG,.4,.57+dy,s*spread,0,0,.12,.85,1,.85,2,.85);put(tiny,.45,.36+dy,s*spread,0,0,0,.12,.045,.05,0,1,0,o.shoe||'#2b1d16')}
  if(t==='saree'&&!o.ride){put(S,.16,.82+dy,0,0,0,0,.33,.15,.23,2);put(geo.cyl,.42,.58+dy,0,0,0,.08,.13,.22,.2,2,.9);put(S,.47,.36+dy,0,0,0,0,.1,.04,.12,0,1,0,'#5a3a22')}
 }else if(t==='saree'){put(skirt,0,0,0,0,0,0,1,1,1.05,2,1,5);for(const s of [-1,1])put(tiny,.07,.04,s*.08,0,0,0,.1,.04,.045,3,.8,s<0?1:2)}
 else for(const s of [-1,1]){const p=s<0?1:2;put(legG,0,.43,s*.09,0,0,0,1.05,1,1.05,t==='lungi'?3:2,1,p);put(tiny,.05,.045,s*.09,0,0,0,.115,.045,.052,0,1,p,o.shoe||'#2b1d16')}
 // torso
 const b=dy+(sit?0:0),sc=t==='uncle'?1.12:1;
 if(t==='saree'){put(torsoW,0,b,0,0,0,0,.82,1,1.08,1,.9);
  put(geo.half,-.03,1.29+b,-.13,0,0,.25,.13,.06,.09,2,1.08);
  if(ext)m.e=[0,2];{const R=[];for(let i=0;i<=6;i++){const q=i/6,y=lerp(1.325,.9,q)+b,w=lerp(-.135,.13,q),row=[];for(const k of [-1,-.33,.33,1]){const ww=w+k*.055,yy=y+k*.06,rr=lerp(.118,.158,Math.sin(Math.min(1,q*1.15+.12)*Math.PI))-ww*ww*1.7;row.push(f.p(rr+(k>-.9&&k<.9?.008:0),yy,ww))}R.push(row)}const kk=(x,y,z)=>ext?[1.12,1.12,1.12]:shade(pal[2],1.12);m.sheet(R,ext?[1.12,1.12,1.12]:shade(pal[2],1.12),true);m.sheet(R,ext?[.7,.7,.7]:shade(pal[2],.7),false)}   // pallu across
  put(S,-.13,1.02+b,-.09,0,0,-.05,.035,.3,.1,2,1.1,5)}
 else if(t==='kurti'){put(sit?torsoW:kurta,0,b,0,0,0,0,.8,1,1,1);for(const s of [-1,1])put(S,.06,1.2+b,s*.1,0,0,-.1,.1,.13,.035,2,1.15);put(S,-.12,1.03+b,.05,0,0,0,.03,.28,.05,2,1.1,5)}
 else if(t==='kurta'){put(sit?torsoU:kurta,0,b,0,0,0,0,.84,1,1.08,1)}
 else if(t==='girl'){put(frock,0,b,0,0,0,0,.9,1,1,1)}
 else if(t==='uncle'){put(torsoU,.02,b,0,0,0,0,1.02,1,1.08,1)}
 else{put(torsoM,0,b,0,0,0,0,.72,1,1.12,1);if(t==='lungi'&&!sit)put(lungi,0,0,0,0,0,0,.95,1,1.05,2,1,5)}
 // arms: shoulders at y 1.25
 for(const s of [-1,1]){const p=s<0?3:4,w=s*.205*sc;
  if(o.ride||o.reach){put(shortG,.13,1.15+b,w,0,0,.95,.68,.72,.68,1,1);put(foreG,.35,1.06+b,w*.95,0,s*.1,1.5,1,1,1,3,1);put(tiny,.48,1.06+b,w*.9,0,0,0,.05,.045,.045,3)}
  else if(sit){put(shortG,.03,1.1+b,w,0,0,.2,.68,.72,.68,1,1);put(foreG,.17,.94+b,w*.8,0,s*.25,1.3,1,1,1,3,1);put(tiny,.29,.92+b,w*.62,0,0,0,.05,.04,.045,3)}
  else{put(shortG,0,1.13,w,0,0,0,.72,.78,.72,1,1,p);put(armG,.01,.93,w*1.05,0,0,0,.92,.72,.92,t==='kurta'?1:3,1,p);put(tiny,.02,.7,w*1.06,0,0,0,.05,.06,.042,3,1,p)}}
 // head
 const hy=1.5+b,hp=6;
 put(geo.cylL,0,1.36+b,0,0,0,0,.055,.07,.055,3,.85,0);
 put(S,.01,hy,0,0,0,0,.132,.163,.128,3,1,hp);
 if(!o.noface){put(tiny,.142,hy-.018,0,0,0,0,.028,.03,.02,3,.92,hp);
  for(const s of [-1,1]){put(tiny,.115,hy+.026,s*.05,0,0,0,.024,.026,.024,0,1,hp,'#f4efe6');put(tiny,.13,hy+.026,s*.05,0,0,0,.014,.016,.014,0,1,hp,'#120c0a');put(tiny,.12,hy+.066,s*.05,0,0,s*.0,.012,.009,.032,4,1,hp);put(tiny,0,hy,s*.128,0,0,0,.03,.042,.016,3,.9,hp)}
  put(tiny,.118,hy-.078,0,0,0,0,.016,.009,.04,0,1,hp,'#7c2f28');
  if(o.tache)put(tiny,.128,hy-.052,0,0,0,0,.02,.015,.062,4,1,hp);
  if(o.beard)put(S,.045,hy-.085,0,0,0,0,.095,.09,.105,4,1.05,hp);
  if(o.bindi)put(tiny,.138,hy+.07,0,0,0,0,.006,.011,.011,0,1,hp,'#d3122b');
  if(o.glasses)for(const s of [-1,1])put(geo.torT,.138,hy+.026,s*.052,0,Math.PI/2,0,.038,.036,.038,0,1,hp,'#1b1b1b')}
 if(o.topi){put(geo.cyl,-.01,hy+.125,0,0,0,.08,.13,.075,.105,0,1,hp,o.topi)}
 else if(o.pheta){for(let i=0;i<4;i++)put(geo.tor,-.01,hy+.08+i*.028,0,Math.PI/2+.16*(i%2?1:-1),0,.1,.115-.012*i,.12-.012*i,.11,0,i%2?.88:1.05,hp,o.pheta);put(S,-.1,hy-.05,.03,0,0,.2,.03,.2,.045,0,1,hp,o.pheta);put(geo.cone,.04,hy+.25,.02,0,0,-.2,.05,.16,.02,0,1,hp,'#ffd43b')}
 else if(o.helmet){put(S,-.012,hy+.03,0,0,0,0,.16,.165,.155,0,1,hp,o.helmet)}
 else if(!o.bald){put(geo.half,-.018,hy+.02,0,0,0,.28,.147,.16,.142,4,1,hp);if(W)put(S,-.15,hy-.02,0,0,0,0,.062,.066,.075,4,1.1,hp);if(t==='kurti'||t==='girl')put(S,-.13,hy-.2,0,0,0,-.05,.035,.2,.04,4,1.1,hp);if(W&&o.flowers)put(geo.tor,-.17,hy+.0,0,0,Math.PI/2,0,.055,.055,.05,0,1,hp,'#fff4e0')}
 if(o.load){put(geo.tor,0,hy+.17,0,Math.PI/2,0,0,.09,.09,.12,0,1,hp,'#b8322a');put(geo.cyl,0,hy+.28,0,0,0,0,.27,.13,.27,0,1,hp,'#a9793f');for(let i=0;i<9;i++)put(geo.sphL,Math.cos(i*2.4)*.055*Math.sqrt(i),hy+.37,Math.sin(i*2.4)*.055*Math.sqrt(i)*1.1,0,0,0,.09,.075,.09,0,1,hp,o.load)}
 if(o.bag&&!sit){m.e=[0,0];m.box(f,-.3,-.14,.86,1.26,-.14,.14,'#d2362f');m.box(f,-.34,-.3,.9,1.06,-.1,.1,'#a4241f')}
 if(ext)m.e=[0,0];
}
export const SKIN=['#8d5a34','#a56d42','#74452a','#b57d50','#6a3f27','#c08a5c'],TOPS=['#e8e2d0','#4d8ccc','#e07a2c','#5a9a58','#c94f4f','#f0c24b','#7b6bb5','#3e6f8e','#f5f2ea','#cf6a8c','#87b6c9'],PANTS=['#3b4252','#5a4a3a','#6b7280','#2f3a34','#8a7a5c','#e9e4d4'],
 SAREE=['#d81f6a','#f08c00','#7a1f9c','#0c8a5f','#c2210f','#1455b8','#e8b80c','#0b7f8c','#b3261e','#e85d9a'],BLOUSE=['#ffd43b','#1b7a34','#b3261e','#112f6b','#e8590c','#7a1f5c'];
export const TYPES={
 man:{o:{type:'man',tache:1,low:1},h:[.98,1.06]},man2:{o:{type:'man',low:1},h:[.95,1.05]},topi:{o:{type:'kurta',topi:'#f7f3e8',tache:1,low:1},h:[.95,1.02]},uncle:{o:{type:'uncle',tache:1,glasses:1,low:1},h:[.96,1.02]},
 saree:{o:{type:'saree',bindi:1,flowers:1,low:1},h:[.9,.98]},kurti:{o:{type:'kurti',bindi:1,low:1},h:[.9,.98]},kid:{o:{type:'man',bag:1,low:1},h:[.68,.78]},load:{o:{type:'lungi',load:'#e8590c',tache:1,low:1},h:[.96,1.02]},
};
const PATCH=`
 float ph=iAnim.x,am=iAnim.y,ps=iAnim.z;float part=ext.x;float ang=0.;vec2 piv=vec2(0.);
 if(part>.5&&part<1.5){ang=sin(ph)*am*.62;piv=vec2(0.,.8);}else if(part>1.5&&part<2.5){ang=-sin(ph)*am*.62;piv=vec2(0.,.8);}
 else if(part>2.5&&part<3.5){ang=-sin(ph)*am*.55;piv=vec2(0.,1.26);if(ps>2.5)ang=2.6+sin(uTime*9.+ph)*.4;}
 else if(part>3.5&&part<4.5){ang=sin(ph)*am*.55;piv=vec2(0.,1.26);if(ps>.5&&ps<1.5)ang=2.55+sin(uTime*10.)*.32;if(ps>2.5)ang=2.6-sin(uTime*9.+ph)*.4;if(ps>1.5&&ps<2.5)ang=1.25+sin(uTime*3.+ph)*.25;}
 else if(part>4.5&&part<5.5){ang=sin(ph+.6)*am*.13;piv=vec2(0.,1.);}
 float ca=cos(ang),sa=sin(ang);mat2 R=mat2(ca,sa,-sa,ca);float bob=abs(cos(ph))*am*.035+(ps>2.5?abs(sin(uTime*6.+ph))*.14:0.);`;
export function animate(mat){
 mat.onBeforeCompile=s=>{s.uniforms.uTime=U.time;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 ext;attribute vec3 iA,iB,iS;attribute vec4 iAnim;uniform float uTime;')
  .replace('void main() {','void main() {'+PATCH)
  .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nobjectNormal.xy=R*objectNormal.xy;')
  .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.xy=R*(transformed.xy-piv)+piv;transformed.y+=bob;')
  .replace('#include <color_vertex>','#include <color_vertex>\n#ifdef USE_COLOR\nfloat ci=ext.y;if(ci>.5){if(ci<1.5)vColor.rgb*=iA;else if(ci<2.5)vColor.rgb*=iB;else if(ci<3.5)vColor.rgb*=iS;else vColor.rgb*=vec3(.012,.009,.008)+iAnim.w*vec3(.4);}\n#endif')};
 mat.customProgramCacheKey=()=>'ppl';return mat}
export class Crowd{
 constructor(scene,max){this.t={};const mat=animate(new THREE.MeshLambertMaterial({vertexColors:true})),dep=animate(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking}));
  for(const k in TYPES){const m=new Mesher(1);figure(m,F0,TYPES[k].o);const g=m.build(),n=max[k]||40;
   for(const [a,s] of [['iA',3],['iB',3],['iS',3],['iAnim',4]]){const b=new THREE.InstancedBufferAttribute(new Float32Array(n*s),s);b.setUsage(THREE.DynamicDrawUsage);g.setAttribute(a,b)}
   const I=new THREE.InstancedMesh(g,mat,n);I.customDepthMaterial=dep;I.castShadow=true;I.frustumCulled=false;I.count=0;scene.add(I);this.t[k]={I,g,n}}
  this.m=new THREE.Matrix4();this.q=new THREE.Quaternion();this.p=new THREE.Vector3();this.s=new THREE.Vector3();this.up=new THREE.Vector3(0,1,0)}
 begin(){for(const k in this.t)this.t[k].I.count=0}
 put(p){const T=this.t[p.type],i=T.I.count;if(i>=T.n)return;T.I.count++;
  this.q.setFromAxisAngle(this.up,-p.a);this.p.set(p.x,p.y||0,p.z);this.s.set(p.h,p.h,p.h);this.m.compose(this.p,this.q,this.s);T.I.setMatrixAt(i,this.m);
  const g=T.g.attributes;g.iA.setXYZ(i,...p.A);g.iB.setXYZ(i,...p.B);g.iS.setXYZ(i,...p.S);g.iAnim.setXYZW(i,p.ph,p.am,p.pose||0,p.grey||0)}
 end(){for(const k in this.t){const T=this.t[k];T.I.instanceMatrix.needsUpdate=true;for(const a of ['iA','iB','iS','iAnim'])T.g.attributes[a].needsUpdate=true}}
}
// A passenger with a face that reacts
export function passenger(o){
 const G=new THREE.Group(),mat=new THREE.MeshLambertMaterial({vertexColors:true}),body=new Mesher(),head=new Mesher();
 const f=new Frame(0,0,0);figure(body,f,{...o,sit:1,sy:-.2,noface:1,low:0,topi:null,pheta:null,helmet:null,bald:1,S:o.S});
 const bm=new THREE.Mesh(body.build(),mat);G.add(bm);
 const H=new THREE.Group();H.position.set(0,1.2,0);G.add(H);const hf=new Frame(0,0,0,-1.2);
 const full=new Mesher();figure(full,hf,{...o,sit:1,sy:-.2,noface:1,low:0});
 // keep only the parts above the neck
 const g=full.build(),P=g.attributes.position,ix=[];for(let i=0;i<g.index.count;i+=3){const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2);if(Math.min(P.getY(a),P.getY(b),P.getY(c))>-.105&&Math.max(P.getY(a),P.getY(b),P.getY(c))>-.02)ix.push(a,b,c)}g.setIndex(ix);
 H.add(new THREE.Mesh(g,mat));
 const S=o.S||'#9a6238',mk=(ge,c,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0)=>{const m=new THREE.Mesh(ge,new THREE.MeshLambertMaterial({color:c}));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,ry,rz);H.add(m);return m};
 const y0=.1;mk(geo.sph,'#'+new THREE.Color(S).multiplyScalar(.92).getHexString(),.146,y0-.018,0,.03,.032,.023);
 const eye=[],pup=[],brow=[];for(const s of [-1,1]){eye.push(mk(geo.sph,'#fbf7ef',.112,y0+.028,s*.052,.03,.034,.034));pup.push(mk(geo.sph,'#140d0a',.135,y0+.028,s*.052,.013,.018,.018));brow.push(mk(geo.sph,o.grey?'#c9c4bc':'#17100c',.128,y0+.078,s*.054,.012,.0095,.038))}
 const dark='#5b1717',mouth={smile:mk(new THREE.TorusGeometry(1,.2,6,14,Math.PI),dark,.122,y0-.062,0,.042,.03,.05,0,Math.PI/2,Math.PI),flat:mk(geo.sph,dark,.124,y0-.08,0,.012,.008,.036),frown:mk(new THREE.TorusGeometry(1,.2,6,14,Math.PI),dark,.122,y0-.1,0,.036,.026,.045,0,Math.PI/2,0),open:mk(geo.sph,'#3c0d0d',.116,y0-.084,0,.022,.036,.034),grin:mk(geo.half,'#fffaf0',.112,y0-.066,0,.02,.034,.046,Math.PI,0,0)};
 if(o.tache)mk(geo.sph,o.grey?'#c9c4bc':'#17100c',.13,y0-.052,0,.02,.014,.056);
 if(o.glasses)for(const s of [-1,1])mk(geo.torT,'#1c1c1c',.146,y0+.028,s*.054,.043,.041,.043,0,Math.PI/2,0);
 if(o.bindi)mk(geo.sph,'#d3122b',.141,y0+.082,0,.006,.012,.012);
 if(o.shades)for(const s of [-1,1])mk(geo.sph,'#0b0b0d',.13,y0+.026,s*.052,.03,.036,.046);
 let t=Math.random()*9,face='smile',ft=0;
 const P2={G,H,o,mood:70,talk:0,shock:0,
  update(dt,lat,acc,jolt){t+=dt;this.shock=Math.max(0,this.shock-dt);this.talk=Math.max(0,this.talk-dt);
   const md=this.mood,want=this.shock>0?'open':this.talk>0?(Math.sin(t*17)>0?'open':md>60?'grin':'flat'):md>78?'grin':md>52?'smile':md>32?'flat':'frown';
   for(const k in mouth)mouth[k].visible=k===want;
   const b=clamp((55-md)/55,-.4,1),bl=(t%3.7)<.12?.12:1,e=this.shock>0?1.3:1;
   brow.forEach((m,i)=>{const s=i?1:-1;m.rotation.x=(this.shock>0?-.35:b*.55)*s;m.position.y=y0+(this.shock>0?.1:.078-Math.max(0,b)*.012)});
   eye.forEach(m=>{m.scale.y=.034*bl*e;m.scale.z=.034*e});pup.forEach((m,i)=>{m.scale.y=.018*bl;m.position.z=(i?1:-1)*.052+Math.sin(t*.7)*.008});
   H.rotation.x=damp(H.rotation.x,clamp(-lat*.034,-.34,.34)+Math.sin(t*1.3)*.03,7,dt);H.rotation.z=damp(H.rotation.z,clamp(-acc*.03,-.4,.4)+(this.talk>0?Math.sin(t*9)*.05:0),7,dt);H.rotation.y=damp(H.rotation.y,Math.sin(t*.37)*.35,3,dt);
   G.rotation.x=damp(G.rotation.x,clamp(-lat*.018,-.15,.15),6,dt);bm.position.y=0;G.position.y=(this.by||0)+Math.max(-.05,-jolt*.9)}};
 P2.update(.01,0,0,0);return P2}
