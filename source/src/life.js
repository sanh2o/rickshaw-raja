// Everything that moves apart from you: traffic that keeps left (mostly), people, cows, dogs.
import * as THREE from 'three';
import {EDGES,NODES,CHOWK,onEdge,curve,clamp,lerp,wrap,damp,sd,sdN,TAU} from './town.js';
import {WALK,PLACES} from './places.js';import {KINDS,cowGeo,dogGeo} from './vehicles.js';import {Mesher,col,shade} from './gfx.js';
import {Crowd,TYPES,SKIN,TOPS,PANTS,SAREE,BLOUSE} from './people.js';import {OBST} from './city.js';
const rnd=(a,b)=>a+(b-a)*Math.random(),pick=a=>a[Math.random()*a.length|0];
const LANE=.42,turns=new Map();
const laneSeg=(e,dir)=>{const a=dir>0?e.trima:e.trimb,b=dir>0?e.trimb:e.trima;return {e,dir,from:dir>0?a:e.len-a,len:Math.max(1,e.len-a-b),lane:-e.hw*(e.kind==='gali'?.32:LANE)*dir}};
const segs={};for(const e of EDGES)for(const d of [1,-1])segs[e.id+(d>0?'+':'-')]=laneSeg(e,d);
const T1={},T2={};
const segPos=(g,s,o)=>{if(g.pts){const f=clamp(s/g.len,0,.9999)*(g.pts.length-1),i=f|0,t=f-i,a=g.pts[i],b=g.pts[i+1];o.x=lerp(a.x,b.x,t);o.z=lerp(a.z,b.z,t);o.a=a.a+wrap(b.a-a.a)*t;return o}
 onEdge(g.e,g.from+g.dir*s,g.lane,o);if(g.dir<0)o.a=wrap(o.a+Math.PI);return o};
const turnSeg=(g,h)=>{const k=g.e.id+(g.dir>0?'+':'-')+h.e.id+(h.dir>0?'+':'-');let t=turns.get(k);if(t)return t;const A=segPos(g,g.len,{}),B=segPos(h,0,{}),node=g.dir>0?g.e.b:g.e.a,P=[A,...curve(A,B,node,1.2),B];let L=0;for(let i=1;i<P.length;i++)L+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);t={pts:P,len:Math.max(L,.5),e:h.e,node,turn:Math.abs(wrap(B.a-A.a))};turns.set(k,t);return t};
export class Life{
 constructor(scene,q=1){this.scene=scene;this.vehs=[];this.peds=[];this.cows=[];this.dogs=[];this.ev=[];this.id=0;this.nV=Math.round(40*q);this.nP=Math.round(230*q);this.barrier=null;this.rain=0;this.pd={};
  this.vm={};const mat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:60,specular:'#666',side:THREE.DoubleSide});
  mat.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 ext;attribute vec3 iC;').replace('#include <color_vertex>','#include <color_vertex>\nvColor.rgb*=mix(vec3(1.),iC,ext.y);')};
  for(const k in KINDS){const m=new Mesher(1);KINDS[k].mk(m);const g=m.build(),n=26,I=new THREE.InstancedMesh(g,mat,n);g.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(n*3),3));I.castShadow=true;I.frustumCulled=false;I.count=0;scene.add(I);this.vm[k]=I}
  const cm=new THREE.MeshLambertMaterial({vertexColors:true});const im=(g,n)=>{const I=new THREE.InstancedMesh(g,cm,n);I.castShadow=true;I.frustumCulled=false;I.count=0;scene.add(I);return I};
  this.im={cow0:im(cowGeo(0),14),cow1:im(cowGeo(1),14),dog0:im(dogGeo(0),12),dog1:im(dogGeo(1),12)};
  this.crowd=new Crowd(scene,{man:90,man2:80,topi:60,uncle:50,saree:90,kurti:70,kid:50,load:24});
  this.grid=new Map();for(const o of OBST){const k=(o.x/8|0)+'_'+(o.z/8|0);(this.grid.get(k)||this.grid.set(k,[]).get(k)).push(o)}
  this.M=new THREE.Matrix4();this.Q=new THREE.Quaternion();this.P=new THREE.Vector3();this.S=new THREE.Vector3(1,1,1);this.E=new THREE.Euler();
 }
 obst(x,z,out=[]){const i=x/8|0,j=z/8|0;for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){const g=this.grid.get(a+'_'+b);if(g)for(const o of g)out.push(o)}return out}
 // ---- setup around a point
 fill(px,pz){this.vehs.length=this.peds.length=0;for(let i=0;i<this.nV;i++)this.spawnV(px,pz,14,130);for(let i=0;i<this.nP;i++)this.spawnP(px,pz,5,95)
  if(!this.cows.length){for(const [e,t,l,sit] of [[2,.5,-.75,1],[26,.4,.7,0],[17,.55,-.6,1],[12,.45,.6,0],[21,.6,-.7,1],[31,.5,.7,0],[38,.3,-.6,1],[8,.7,.65,0],[44,.45,-.7,0]]){const E=EDGES[e%EDGES.length];if(E.kind==='gali')continue;const o=onEdge(E,E.len*t,E.hw*l);this.cows.push({x:o.x,z:o.z,a:Math.random()*TAU,sit,e:E,s:E.len*t,lat:E.hw*l,t:rnd(3,12),v:0,la:E.hw*l,r:.62,cow:1})}
   for(let i=0;i<10;i++){const e=pick(EDGES),s=rnd(.2,.8)*e.len,o=onEdge(e,s,(Math.random()<.5?-1:1)*(e.hw-.2));this.dogs.push({x:o.x,z:o.z,a:Math.random()*TAU,t:0,st:'sleep',cd:rnd(0,8),ph:0})}}}
 spawnV(px,pz,r0,r1){for(let k=0;k<40;k++){const e=pick(EDGES);if(e.kind==='gali'&&Math.random()<.6||e===this.block)continue;const dir=Math.random()<.5?1:-1,g=segs[e.id+(dir>0?'+':'-')],s=rnd(0,g.len),o=segPos(g,s,{}),d=Math.hypot(o.x-px,o.z-pz);if(d<r0||d>r1)continue;
   let ks=Object.keys(KINDS).filter(q=>(e.kind==='gali'?KINDS[q].two:true)&&(!KINDS[q].main||e.kind==='main')),tot=0;for(const q of ks)tot+=KINDS[q].wt;let w=Math.random()*tot,kk=ks[0];for(const q of ks){w-=KINDS[q].wt;if(w<=0){kk=q;break}}
   if(kk==='bus'&&this.vehs.filter(v=>v.K.k==='bus').length>=3)kk='auto';const K=KINDS[kk];if(this.vehs.some(v=>Math.hypot(v.x-o.x,v.z-o.z)<(v.K.L+K.L)/2+1.5))continue;if(this.stopNear(o.x,o.z)<5)continue;
   const v={id:++this.id,K,seg:g,s,v:0,v0:rnd(...K.v),lat:0,latT:0,x:o.x,z:o.z,a:o.a,c:col(pick(K.col)),yield:0,honk:rnd(2,14),stuck:0,ghost:0,two:K.two,pass:0,wob:Math.random()*9,sh:0};v.v=v.v0*.7;this.pickNext(v);this.vehs.push(v);return v}return null}
 stopNear(x,z){const t=this.stop;return t?Math.hypot(t.x-x,t.z-z):99}
 pickNext(v){const g=v.seg,n=g.dir>0?g.e.b:g.e.a,O=NODES[n].edges.filter(e=>e!==g.e&&e!==this.block&&(v.K.two||e.kind!=='gali')&&(!v.K.main||e.kind==='main'));let e=O.length?pick(O):null;if(e&&O.length>1&&e.st!==g.e.st&&Math.random()<.35)e=O.find(q=>q.st===g.e.st)||e;if(!e)e=NODES[n].edges.find(q=>q!==g.e)||g.e;v.next=segs[e.id+(e.a===n?'+':'-')]}
 dress(p){const lady=p.type==='saree'||p.type==='kurti';p.S=col(pick(SKIN));if(p.type==='saree'){p.A=col(pick(BLOUSE));p.B=col(pick(SAREE))}else if(p.type==='kurti'){p.A=col(pick(SAREE));p.B=col(pick(BLOUSE))}else if(p.type==='kid'){p.A=col('#f4f1e6');p.B=col('#27408b')}else if(p.type==='topi'){p.A=col('#f3eee0');p.B=col('#e9e4d4')}else if(p.type==='load'){p.A=col(pick(TOPS));p.B=col(pick(['#c9b99a','#3b6ea8','#a4161a']))}else{p.A=col(pick(TOPS));p.B=col(pick(PANTS))}p.grey=!lady&&Math.random()<.25?.8:0;p.h=rnd(...TYPES[p.type].h);return p}
 spawnP(px,pz,r0,r1,p={}){for(let k=0;k<40;k++){const e=pick(EDGES),s=rnd(e.trima-1,e.len-e.trimb+1),side=Math.random()<.5?-1:1,o=onEdge(e,s,side*e.hw),d=Math.hypot(o.x-px,o.z-pz);if(d<r0||d>r1)continue;if(e.name==='River Road'&&side>0&&Math.random()<.6)continue;
   const old=p.type;p.type=pick(['man','man','man2','man2','topi','topi','uncle','saree','saree','saree','kurti','kurti','kid','load']);Object.assign(p,{e,s,side,dir:Math.random()<.5?-1:1,sp:rnd(.7,1.35),ph:Math.random()*TAU,am:0,st:'walk',t:rnd(4,20),hop:0,hx:0,hz:0,pose:0,cd:rnd(0,6),y:0});p.off=e.kind==='gali'?-rnd(.2,1.5):Math.random()<.24?-rnd(.4,1.5):rnd(.35,WALK[e.kind]-.35);p.lat=p.want=side*(e.hw+p.off);const q=onEdge(e,s,p.lat);p.x=q.x;p.z=q.z;p.a=q.a;if(Math.random()<.2){p.st='idle';p.t=rnd(5,30);p.a=Math.random()*TAU}this.dress(p);if(old===undefined)this.peds.push(p);return p}return p}
 // ---- player's horn: people hop, vehicles ahead pull left, cows do nothing
 horn(P){const co=Math.cos(P.a),si=Math.sin(P.a);let moved=0;for(const v of this.vehs){const dx=v.x-P.x,dz=v.z-P.z,f=dx*co+dz*si,l=Math.abs(-dx*si+dz*co);if(f>0&&f<20&&l<3&&Math.cos(v.a-P.a)>.5){if(v.yield<=0){moved++;if(Math.random()<.35)this.ev.push({t:'yield',v})}v.yield=2.6}}
  for(const p of this.peds){const dx=p.x-P.x,dz=p.z-P.z,f=dx*co+dz*si,l=-dx*si+dz*co;if(f>-.5&&f<10&&Math.abs(l)<1.7&&sd(p.x,p.z)<.3)this.jump(p,l>=0?1:-1,P,.9)}
  for(const c of this.cows){const dx=c.x-P.x,dz=c.z-P.z;if(dx*co+dz*si>0&&Math.hypot(dx,dz)<9){this.ev.push({t:'cow',c});c.t=Math.min(c.t,1.2);break}}
  for(const d of this.dogs)if(d.st==='sleep'&&Math.hypot(d.x-P.x,d.z-P.z)<7){d.st='up';d.t=2}return moved}
 jump(p,s,P,k=1){if(p.hop>0)return;p.hop=.42;const co=Math.cos(P.a),si=Math.sin(P.a);p.hx=-si*s*3.2*k;p.hz=co*s*3.2*k;if(p.cd<=0){p.cd=7;this.ev.push({t:'hop',p})}}
 update(dt,P,time){const pv=P.v,pco=Math.cos(P.a),psi=Math.sin(P.a);this.ev.length=0;
  // ---- traffic. Junctions admit only a few at a time, so they never lock up
  const occ=this.occ=this.occ||{};for(const k in occ)occ[k]=0;for(const v of this.vehs)if(v.seg.pts)occ[v.seg.node]=(occ[v.seg.node]||0)+1;
  let pn=-1;for(const n of NODES)if(Math.hypot(n.x-P.x,n.z-P.z)<(n.i===CHOWK.n?14:8.5)){pn=n.i;break}
  for(const v of this.vehs){
   const co=Math.cos(v.a),si=Math.sin(v.a);let gap=99,lv=0,who=null;v.ghost=Math.max(0,v.ghost-dt);v.yield=Math.max(0,v.yield-dt);v.honk-=dt;
   const see=(x,z,L,W,vx,vz,o)=>{const dx=x-v.x,dz=z-v.z;if(dx*dx+dz*dz>340)return;const f=dx*co+dz*si,l=-dx*si+dz*co-(v.latT-v.lat)*.6;if(f<=.2||Math.abs(l)>(W+v.K.W)/2+.18)return;const g=f-(L+v.K.L)/2;if(g<gap){gap=g;lv=vx*co+vz*si;who=o}};
   for(const o of this.vehs){if(o===v||v.ghost>0)continue;const cr=Math.cos(o.a-v.a);if(cr<.35&&cr>-.6&&v.id<o.id)continue;if(cr<-.6&&!v.pass)continue;see(o.x,o.z,cr<.5&&cr>-.5?o.K.W:o.K.L,cr<.5&&cr>-.5?o.K.L:o.K.W,Math.cos(o.a)*o.v,Math.sin(o.a)*o.v,o)}
   v.skip=Math.max(0,(v.skip||0)-dt);if(v.skip<=0)see(P.x,P.z,2.7,1.35,pco*pv,psi*pv,'P');
   if(!v.seg.pts){const left=v.seg.len-v.s;if(left<12){const n=v.seg.dir>0?v.seg.e.b:v.seg.e.a,mx=n===CHOWK.n?5:2;if((occ[n]||0)>=mx||n===pn&&(occ[n]||0)>=1){if(left<gap){gap=Math.max(.3,left+.4);lv=0;who=who||'J'}}}}for(const c of this.cows)see(c.x,c.z,1.3,1.3,0,0,c);if(v.ghost<=0)for(const p of this.peds)if(p.lat!==undefined&&Math.abs(p.lat)<p.e.hw-.2)see(p.x,p.z,.5,.6,0,0,p);if(this.barrier)for(const b of this.barrier)see(b.x,b.z,b.r*2,b.r*2,0,0,b);
   let v0=v.v0*(this.rain?.85:1);if(v.seg.pts)v0=Math.min(v0,v.seg.turn>.7?4.2:6);else if(v.seg.len-v.s<7)v0=Math.min(v0,5);if(v.yield>0)v0*=.62;
   const dv=v.v-lv,ss=1+Math.max(0,v.v*.75+v.v*dv/4.4);let ac=2.4*(1-Math.pow(v.v/v0,2)-(gap<60?Math.pow(ss/Math.max(.25,gap),2):0));v.v=Math.max(0,v.v+clamp(ac,-9,2.4)*dt);if(gap<.2)v.v=Math.min(v.v,Math.max(0,lv));
   // pass something slow, if the other side is free
   if(!v.seg.pts){const w=v.seg.e.hw;if(who&&gap<9&&lv<v.v0*.6&&w>3.4&&!v.K.main){v.slow=(v.slow||0)+dt;if(v.slow>.7&&!v.pass){const need=1.95;let ok=v.seg.len-v.s>14;const chk=(x,z,a)=>{const dx=x-v.x,dz=z-v.z,f=dx*co+dz*si,l=-dx*si+dz*co;if(f>-4&&f<22&&l>.5&&l<3.4)ok=false};if(ok){for(const o of this.vehs)if(o!==v&&o!==who)chk(o.x,o.z,o.a);if(who!=='P')chk(P.x,P.z);for(const c of this.cows)if(c!==who)chk(c.x,c.z)}if(ok){v.pass=3.6;v.latT=need}}}else v.slow=0;
    if(v.pass>0){v.pass-=dt;if(v.pass<=0){v.pass=0}}
    if(!v.pass)v.latT=v.yield>0?-Math.min(.85,w*.17):(v.two?Math.sin(time*.5+v.wob)*.28:0)}
   else{v.pass=0;v.latT=0}
   if(v.skip>0&&v.sq)v.latT=v.sq;else v.sq=0;
   v.lat=damp(v.lat,v.latT,v.two?2.6:1.7,dt);v.sh=damp(v.sh,0,1.4,dt);
   v.s+=v.v*dt;if(v.s>=v.seg.len){v.s-=v.seg.len;if(v.seg.pts){v.seg=v.next;this.pickNext(v)}else v.seg=turnSeg(v.seg,v.next)}
   const o=segPos(v.seg,v.s,T1),ll=v.lat+v.sh,nx=o.x-Math.sin(o.a)*ll,nz=o.z+Math.cos(o.a)*ll,oa=v.a;v.a=wrap(oa+wrap(o.a+clamp((v.latT-v.lat)*.22,-.3,.3)*Math.min(1,v.v/3)-oa)*(1-Math.exp(-14*dt)));v.vx=(nx-v.x)/dt;v.vz=(nz-v.z)/dt;v.x=nx;v.z=nz;
   if(v.v<.35){v.stuck+=dt;if(v.stuck>2.2&&v.honk<=0){v.honk=rnd(2.5,6);this.ev.push({t:'vhonk',v,at:who==='P'})}if(v.stuck>4&&who!=='P'&&who!=='J'){v.ghost=1.8;v.stuck=1}
    if(who==='P'&&v.stuck>(v.seg.pts?1.6:5)&&Math.abs(pv)<.6){const l=-(P.x-v.x)*si+(P.z-v.z)*co;v.skip=2.6;v.stuck=0;v.sq=l>0?-1.5:1.5}}else v.stuck=0;
   if(v.honk<=0){v.honk=rnd(5,16);this.ev.push({t:'vhonk',v})}
   const d=Math.hypot(v.x-P.x,v.z-P.z);v.d=d;
  }
  // far traffic comes back nearer, out of sight
  for(let i=this.vehs.length-1;i>=0;i--)if(this.vehs[i].d>135){this.vehs.splice(i,1);this.spawnV(P.x,P.z,58,128)}
  if(this.vehs.length<this.nV&&Math.random()<dt*2)this.spawnV(P.x,P.z,58,128);
  // ---- people
  for(const p of this.peds){
   const dx=p.x-P.x,dz=p.z-P.z,d2=dx*dx+dz*dz;if(d2>98*98){this.spawnP(P.x,P.z,48,92,p);continue}
   p.cd-=dt;p.t-=dt;let am=0;
   if(p.st==='walk'){const e=p.e;let mv=p.sp*(this.rain?1.35:1);p.s+=p.dir*mv*dt;am=.8;p.lat+=clamp(p.want-p.lat,-1.1*dt,1.1*dt);
    if(p.t<=0){p.t=rnd(6,22);const r=Math.random();if(r<.42){const near=Math.abs((P.x-p.x)*pco+(P.z-p.z)*psi)<16&&d2<400&&pv>2;if(!near){p.side*=-1;p.want=p.side*(e.hw+p.off)}}else if(r<.6){p.st='idle';p.t=rnd(3,12);p.a+=rnd(-1.5,1.5)}else if(r<.7)p.dir*=-1}
    const lo=e.trima-1.5,hi=e.len-e.trimb+1.5;if(p.s<lo&&p.dir<0||p.s>hi&&p.dir>0)p.dir*=-1;
    const o=onEdge(e,p.s,p.lat,T2),ta=(p.dir>0?o.a:o.a+Math.PI)+(Math.abs(p.want-p.lat)>.1?Math.sign(p.want-p.lat)*p.dir*.85:0);p.x=damp(p.x,o.x,9,dt);p.z=damp(p.z,o.z,9,dt);p.a+=wrap(ta-p.a)*Math.min(1,dt*7)}
   else if(p.st==='idle'){if(p.t<=0){p.st='walk';p.t=rnd(6,20)}}
   if(p.hop>0){p.hop-=dt;p.x+=p.hx*dt;p.z+=p.hz*dt;p.y=Math.sin(Math.max(0,p.hop)/.42*Math.PI)*.32;am=1.5;const pr=p.e?this.relat(p):0}else p.y=0;
   if(d2<60){ // step away from the auto
    const f=dx*pco+dz*psi,l=-dx*psi+dz*pco;if(Math.abs(l)<1.15&&(pv>1&&f>0&&f<2.2+pv*.42||pv<-.5&&f<0&&f>-3))this.jump(p,l>=0?1:-1,P);
    const fx=clamp(f,-1.2,1.2),ex=f-fx,q=Math.hypot(ex,l);if(q<.98){const k=(.98-q),ux=q>.01?ex/q:0,ul=q>.01?l/q:1;p.x+=(ux*pco-ul*psi)*k;p.z+=(ux*psi+ul*pco)*k;this.relat(p)}}
   if(sd(p.x,p.z)<.12&&p.y<=0)for(const o of this.obst(p.x,p.z)){const ax=p.x-o.x,az=p.z-o.z,m=o.r+.25,q=ax*ax+az*az;if(q<m*m&&q>.001){const l=Math.sqrt(q);p.x+=ax/l*(m-l);p.z+=az/l*(m-l)}}
   p.y+=sd(p.x,p.z)>.1?.14:0;p.am=damp(p.am,am,8,dt);p.ph+=dt*(3.2+p.sp*3.4)*(am>1?1.7:1);
  }
  // ---- cows and dogs
  for(const c of this.cows){c.t-=dt;if(c.t<=0){if(c.sit){c.t=rnd(14,40);if(Math.random()<.35)c.sit=0}else{const r=Math.random();if(r<.5){c.la=rnd(-.8,.8)*c.e.hw;c.sT=clamp(c.s+rnd(-14,14),c.e.trima+2,c.e.len-c.e.trimb-2);c.go=1}else if(r<.62)c.sit=1;c.t=rnd(6,18)}}
   if(c.go&&!c.sit){const o=onEdge(c.e,c.s,c.lat,T2),q=onEdge(c.e,c.sT,c.la,{}),d=Math.hypot(q.x-c.x,q.z-c.z);if(d<.4||this.stopNear(c.x,c.z)<5&&d<1)c.go=0;else{const a=Math.atan2(q.z-c.z,q.x-c.x);c.a+=wrap(a-c.a)*Math.min(1,dt*1.6);const nx=c.x+Math.cos(c.a)*.55*dt,nz=c.z+Math.sin(c.a)*.55*dt;if(Math.hypot(nx-P.x,nz-P.z)>1.9&&this.stopNear(nx,nz)>4&&this.vehs.every(v=>Math.hypot(v.x-nx,v.z-nz)>1.9||v.K.L>4)){c.x=nx;c.z=nz}}}}
  for(const d of this.dogs){d.cd-=dt;d.t-=dt;const dx=P.x-d.x,dz=P.z-d.z,q=Math.hypot(dx,dz);if(q>120){const e=pick(EDGES),o=onEdge(e,rnd(.2,.8)*e.len,(Math.random()<.5?-1:1)*(e.hw-.2));if(Math.hypot(o.x-P.x,o.z-P.z)>45){d.x=o.x;d.z=o.z;d.st='sleep'}continue}
   if(d.st==='sleep'||d.st==='up'){if(q<8&&Math.abs(pv)>4.5&&d.cd<0&&Math.random()<dt*(this.nightDogs?3:.9)){d.st='chase';d.t=rnd(3,5);d.side=(-dx*-psi+ -dz*pco)>0?1:-1;this.ev.push({t:'dog',d})}if(d.st==='up'&&d.t<0)d.st='sleep'}
   else if(d.st==='chase'){const tx=P.x-pco*.4-psi*1.9*d.side,tz=P.z-psi*.4+pco*1.9*d.side,ax=tx-d.x,az=tz-d.z,l=Math.hypot(ax,az)||1,sp=Math.min(l*3,Math.max(3,Math.abs(pv)*.93+1.2));if(l>.3)d.a+=wrap(Math.atan2(az,ax)-d.a)*Math.min(1,dt*10);d.x+=ax/l*sp*dt;d.z+=az/l*sp*dt;d.ph+=dt*sp*2.6;if(sd(d.x,d.z)>1.1){sdN(d.x,d.z,T2);d.x-=T2.x*.3;d.z-=T2.z*.3}if(d.t<0||q>11){d.st='up';d.t=2.5;d.cd=rnd(9,18);this.ev.push({t:'dogEnd',d})}}}
 }
 relat(p){if(!p.e)return;const o=onEdge(p.e,p.s,0,T2),dx=p.x-o.x,dz=p.z-o.z;p.lat=-dx*Math.sin(o.a)+dz*Math.cos(o.a);if(p.st!=='idle')p.want=p.lat+clamp(p.want-p.lat,-3,3)}
 // things near the auto that the driving model should know about
 near(P,out){out.length=0;for(const o of this.obst(P.x,P.z))if(Math.abs(o.x-P.x)<10&&Math.abs(o.z-P.z)<10)out.push(o);
  for(const v of this.vehs){const d=Math.hypot(v.x-P.x,v.z-P.z);if(d>13)continue;const co=Math.cos(v.a),si=Math.sin(v.a),r=v.K.W/2+(v.two?.02:.04),n=Math.max(1,Math.round((v.K.L-r*2)/(r*1.5))+1),h=v.K.L/2-r;for(let i=0;i<n;i++){const q=n===1?0:-h+2*h*i/(n-1);out.push({x:v.x+co*q,z:v.z+si*q,r,vx:co*v.v,vz:si*v.v,v,give:v.K.k==='bus'?.06:v.two?.6:.45,push:(ax,az)=>{v.sh=clamp(v.sh+(-ax*Math.sin(v.a)+az*Math.cos(v.a)),-1,1);v.v*=.985}})}}
  for(const c of this.cows){if(Math.hypot(c.x-P.x,c.z-P.z)<10)for(const q of [-.4,.5])out.push({x:c.x+Math.cos(c.a)*q,z:c.z+Math.sin(c.a)*q,r:.45,vx:0,vz:0,c})}
  if(this.barrier)for(const b of this.barrier)if(Math.hypot(b.x-P.x,b.z-P.z)<10)out.push(b);return out}
 draw(cam,extra,far=88){
  const put=(I,i,x,y,z,a,rx=0,rz=0,s=1)=>{this.E.set(rx,-a,rz,'YXZ');this.Q.setFromEuler(this.E);this.P.set(x,y,z);this.S.set(s,s,s);I.setMatrixAt(i,this.M.compose(this.P,this.Q,this.S))};
  const cx=cam.position.x,cz=cam.position.z,e=cam.matrixWorld.elements,fx=-e[8],fz=-e[10],vis=(x,z,r)=>{const dx=x-cx,dz=z-cz,f=dx*fx+dz*fz;return f<far&&f>-r&&(dx*dx+dz*dz<r*r*4||Math.abs(-dx*fz+dz*fx)<f*1.35+r)};
  for(const k in this.vm)this.vm[k].count=0;for(const v of this.vehs){const I=this.vm[v.K.k];if(I.count>=26||!vis(v.x,v.z,9))continue;const i=I.count++;put(I,i,v.x,Math.sin(v.wob*7+v.s*2.1)*.008,v.z,v.a,v.two?clamp(-(v.latT-v.lat)*.14,-.2,.2)*-1:0);I.geometry.attributes.iC.setXYZ(i,...v.c)}
  for(const k in this.vm){this.vm[k].instanceMatrix.needsUpdate=true;this.vm[k].geometry.attributes.iC.needsUpdate=true}
  this.crowd.begin();for(const p of this.peds)if(vis(p.x,p.z,3))this.crowd.put(p);if(extra)for(const p of extra)this.crowd.put(p);this.crowd.end();
  const m=this.im;for(const k in m)m[k].count=0;for(const c of this.cows){const I=c.sit?m.cow1:m.cow0;put(I,I.count++,c.x,0,c.z,c.a)}for(const d of this.dogs){const I=d.st==='sleep'?m.dog1:m.dog0;put(I,I.count++,d.x,d.st==='chase'?Math.abs(Math.sin(d.ph))*.12:0,d.z,d.a,0,d.st==='chase'?Math.sin(d.ph)*.16:0)}for(const k in m)m[k].instanceMatrix.needsUpdate=true;
 }
}
