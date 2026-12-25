// The auto, and everything else on the road. Local axes: +x forward, z right.
import * as THREE from 'three';
import {Mesher,Frame,F0,geo,cap,col,shade,mix,canvas,tex,M} from './gfx.js';import {smooth,lerp} from './town.js';import {figure} from './people.js';
const YEL='#f7bd12',BLK='#19191d',CHR='#c9ced3',RED='#a81d1d';
const extr=(pts,w,bev=.04)=>{const s=new THREE.Shape();pts.forEach((p,i)=>{if(!i)s.moveTo(p[0],p[1]);else if(p.length===4)s.quadraticCurveTo(p[2],p[3],p[0],p[1]);else s.lineTo(p[0],p[1])});const g=new THREE.ExtrudeGeometry(s,{depth:w-bev*2,bevelEnabled:true,bevelSize:bev,bevelThickness:bev,bevelSegments:2,curveSegments:8});g.translate(0,0,-(w-bev*2)/2);return g};
const warp=(g,f)=>{const P=g.attributes.position;for(let i=0;i<P.count;i++){const [x,y,z]=f(P.getX(i),P.getY(i),P.getZ(i));P.setXYZ(i,x,y,z)}g.computeVertexNormals();return g};
const rod=(m,f,a,b,r,c)=>{const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());m.add(geo.cylL,f.mat().multiply(new THREE.Matrix4().compose(A.add(B).multiplyScalar(.5),q,new THREE.Vector3(r,d.length(),r))),c)};
export {rod,extr,warp};
const I4=new THREE.Matrix4();
export function wheel(m,f,x,y,z,r,w,hub=CHR){m.add(geo.cyl,f.mat(x,y,z,Math.PI/2,0,0,r,w,r),'#1b1a1c');m.add(geo.cyl,f.mat(x,y,z,Math.PI/2,0,0,r*.55,w*1.06,r*.55),hub);m.add(geo.sphL,f.mat(x,y,z,0,0,0,r*.2,r*.2,w*.62),'#444')}
const tint=(m,c,on=true)=>{if(m.E)m.e=[0,on?1:0];return m.E&&on?'#ffffff':c};
// o: hood, body, inside(false: skip seats' detail), driver
export function autoBody(m,f,o={}){
 const hood=o.hood||YEL,body=o.body||BLK;
 const T=()=>f.mat();
 m.add(extr([[-1.3,.44],[-1.36,.96],[-.44,.96],[-.38,.34],[-.56,.34],[-.72,.56,-.6,.52],[-.96,.6,-.84,.64],[-1.16,.44,-1.12,.58]],1.28),T(),body);
 m.add(warp(extr([[.42,.3],[1.0,.33],[1.24,.6,1.2,.36],[1.13,1.0,1.26,.88],[.86,1.09,1.06,1.09],[.8,1.06],[.72,.42],[.42,.37]],1.24,.05),(x,y,z)=>[x,y,z*(1-.5*smooth(.62,1.32,x))]),T(),body);
 // painted band and trim
 m.add(warp(extr([[1.0,.62],[1.255,.62],[1.235,.74],[1.0,.74]],1.26,.02),(x,y,z)=>[x,y,z*(1-.5*smooth(.62,1.32,x))]),T(),hood);
 m.box(f,-1.35,-.42,.86,.93,-.665,.665,hood);
 m.box(f,-.5,.8,.27,.35,-.6,.6,'#2a2a2e');m.box(f,-1.34,-1.2,.3,.42,-.6,.6,CHR);
 // hood: a rounded section swept back
 const sec=(u,ys,yt,W,r=.15)=>{const R=[];R.push(f.p(u,ys,-W));for(let i=0;i<=5;i++){const a=i/5*Math.PI/2;R.push(f.p(u,yt-r+Math.sin(a)*r,-W+r-Math.cos(a)*r))}R.push(f.p(u,yt+.025,0));for(let i=5;i>=0;i--){const a=i/5*Math.PI/2;R.push(f.p(u,yt-r+Math.sin(a)*r,W-r+Math.cos(a)*r))}R.push(f.p(u,ys,W));return R};
 const S=[sec(-1.38,1.4,1.52,.6),sec(-1.36,1.4,1.62,.64),sec(-1.26,1.4,1.72,.66),sec(-.9,1.4,1.77,.67),sec(-.5,1.45,1.78,.67),sec(0,1.52,1.77,.67),sec(.55,1.54,1.74,.66),sec(.84,1.57,1.7,.62)];
 m.sheet(S,hood,true);
 if(!o.noliner)m.sheet(S.map(r=>r.map(p=>{const q=[p[0]-f.x,p[1]-f.y,p[2]-f.z],u=q[0]*f.c+q[2]*f.s,w=-q[0]*f.s+q[2]*f.c;return f.p(u+.012,q[1]-.022,w*.97)})),'#352b26');
 if(!o.noliner)for(const s of [-1,1]){const a=f.p(-1.36,.94,s*.635),b=f.p(-.52,.94,s*.635),c=f.p(-.46,1.47,s*.655),d=f.p(-1.36,1.5,s*.635);s>0?m.quad(b,a,d,c,'#2f2723'):m.quad(a,b,c,d,'#2f2723');m.quad(f.p(-1.36,.94,s>0?.36:-.65),f.p(-1.36,.94,s>0?.65:-.36),f.p(-1.36,1.62,s>0?.65:-.36),f.p(-1.36,1.62,s>0?.36:-.65),'#2f2723')}
 // rear canvas: sides and back, with a window left open
 for(const s of [-1,1]){const a=f.p(-1.37,.94,s*.65),b=f.p(-.52,.94,s*.65),c=f.p(-.46,1.47,s*.67),d=f.p(-1.37,1.45,s*.65);s>0?m.quad(a,b,c,d,hood):m.quad(b,a,d,c,hood);rod(m,f,[-.45,.95,s*.64],[-.42,1.5,s*.66],.017,CHR);rod(m,f,[.8,1.06,s*.54],[.76,1.62,s*.6],.02,BLK);
  rod(m,f,[-.45,.95,s*.65],[.0,.62,s*.65],.014,CHR);}
 const bk=(y0,y1,w0,w1)=>m.quad(f.p(-1.375,y0,w0),f.p(-1.375,y0,w1),f.p(-1.375,y1,w1),f.p(-1.375,y1,w0),hood);
 bk(.94,1.26,-.65,.65);bk(1.26,1.53,-.65,-.36);bk(1.26,1.53,.36,.65);bk(1.53,1.66,-.63,.63);
 for(const [a,b] of [[[-1.385,1.26,-.36],[-1.385,1.26,.36]],[[-1.385,1.53,-.36],[-1.385,1.53,.36]],[[-1.385,1.26,-.36],[-1.385,1.53,-.36]],[[-1.385,1.26,.36],[-1.385,1.53,.36]]])rod(m,f,a,b,.013,BLK);
 rod(m,f,[.76,1.63,-.6],[.76,1.63,.6],.02,BLK);
 // wheels, guard, lights, mirrors
 wheel(m,f,-.86,.235,.52,.235,.12);wheel(m,f,-.86,.235,-.52,.235,.12);if(!o.nofront)wheel(m,f,1.04,.235,0,.235,.11);
 m.add(new THREE.CylinderGeometry(.29,.29,.2,14,1,true,-1.2,2.5),f.mat(1.03,.25,0,Math.PI/2,Math.PI/2,0),hood);
 m.add(geo.sph,f.mat(1.235,.83,0,0,0,0,.05,.1,.1),'#fff3c8');m.add(geo.torT,f.mat(1.235,.83,0,0,Math.PI/2,0,.105),CHR);
 for(const s of [-1,1]){m.add(geo.sphL,f.mat(1.16,.7,s*.3,0,0,0,.035,.035,.05),'#ff8a1f');m.box(f,-1.385,-1.36,.62,.8,s*.5-.07,s*.5+.07,'#e01b1b');m.box(f,-1.387,-1.36,.8,.86,s*.5-.07,s*.5+.07,'#ff9a1f');
  rod(m,f,[.82,1.1,s*.5],[.9,1.2,s*.72],.01,CHR);m.add(geo.sph,f.mat(.9,1.22,s*.76,0,0,0,.022,.075,.06),CHR)}
 rod(m,f,[1.22,.42,-.32],[1.22,.42,.32],.02,CHR);
 // seats
 m.box(f,-.05,.34,.36,.68,-.3,.3,'#3b2419');m.add(extr([[-.02,.66],[.34,.66],[.34,.74],[-.02,.76]],.64),T(),'#5b1717');m.box(f,-.12,-.05,.6,1.12,-.29,.29,'#4a1414');
 m.add(extr([[-1.22,.42],[-.68,.42],[-.68,.62],[-1.22,.64]],1.14),T(),RED);m.add(extr([[-1.3,.64],[-1.18,.62],[-1.26,1.2],[-1.34,1.2]],1.14),T(),RED);
 for(let i=-3;i<4;i++)m.box(f,-1.205,-1.17,.7,1.14,i*.155-.006,i*.155+.006,'#6f1010');
 if(o.driver!==false)figure(m,new Frame(...(p=>[p[0],p[2]])(f.p(.12,0,0)),f.a,f.y),{type:'man',A:'#b79a63',B:'#b79a63',S:'#8a5733',tache:1,ride:1,sy:-.06,low:1});
}
export function backArt(txt='आईची कृपा',plate='MH 12 AR 2611'){const [c,x]=canvas(1024,768);x.clearRect(0,0,1024,768);x.textAlign='center';
 const flower=(X,Y,r,a,b)=>{for(let i=0;i<8;i++){x.save();x.translate(X,Y);x.rotate(i*.785);x.fillStyle=i%2?a:b;x.beginPath();x.ellipse(r*.62,0,r*.42,r*.22,0,0,7);x.fill();x.restore()}x.fillStyle='#ffe14d';x.beginPath();x.arc(X,Y,r*.24,0,7);x.fill()};
 flower(110,110,74,'#d6125f','#e8590c');flower(914,110,74,'#d6125f','#e8590c');x.font='800 150px "Baloo 2"';x.lineJoin='round';x.lineWidth=14;x.strokeStyle='#fff6d8';x.strokeText(txt,512,160);x.fillStyle='#b3140f';x.fillText(txt,512,160);
 x.fillStyle='#b3140f';x.fillRect(60,222,904,96);x.strokeStyle='#ffd43b';x.lineWidth=7;x.strokeRect(70,232,884,76);x.fillStyle='#ffe066';x.font='800 72px "Baloo 2"';x.fillText('HORN  OK  PLEASE',512,296);
 x.fillStyle='#f6c500';x.strokeStyle='#111';x.lineWidth=8;x.beginPath();x.roundRect(262,470,500,116,14);x.fill();x.stroke();x.fillStyle='#111';x.font='800 78px "Baloo 2"';x.fillText(plate,512,556);
 x.font='700 50px Mukta';x.fillStyle='#ffd43b';x.fillText('बघतोस काय रागाने, चाललोय ऑटोने',512,410);x.font='800 44px "Baloo 2"';x.fillStyle='#fff';x.fillText('KEEP DISTANCE  ·  OR KEEP QUIET',512,660);return tex(c)}
// ---- other traffic. paint parts take the instance colour
const rider=(m,f,x,o)=>figure2(m,f,x,{ride:1,low:1,...o});
function figure2(m,f,x,o){const p=f.p(x,0,o.z||0);const mm=new Mesher();figure(mm,new Frame(0,0,0),o);const g=mm.build();if(m.E)m.e=[0,0];
 // copy with colours
 const P=g.attributes.position,N=g.attributes.normal,C=g.attributes.color,i0=m.n,T=f.mat(x,0,o.z||0),v=new THREE.Vector3(),nm=new THREE.Matrix3().getNormalMatrix(T);for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(T);const q=[v.x,v.y,v.z];v.fromBufferAttribute(N,i).applyMatrix3(nm);m.vert(q,[v.x,v.y,v.z],0,0,[C.getX(i),C.getY(i),C.getZ(i)])}for(let i=0;i<g.index.count;i++)m.I.push(i0+g.index.getX(i))}
export const KINDS={
 auto:{L:2.7,W:1.35,v:[6,8],wt:5,col:['#ffffff'],mk(m){const f=F0;m.e=[0,0];autoBody(m,f,{hood:YEL});}},
 scooter:{L:1.8,W:.7,v:[7,9.5],wt:7,two:1,col:['#e8f0f2','#c9184a','#1d6fa5','#f2b705','#2a9d8f','#444'],mk(m){const f=F0;
  let c=tint(m,'#fff');m.add(warp(extr([[-.85,.4],[-.8,.72],[-.15,.74],[-.05,.32],[.4,.28],[.5,.95],[.6,.95],[.62,.3],[.4,.2],[-.3,.2]],.36,.05),(x,y,z)=>[x,y,z*(x<-.1?1.05:.85)]),I4,c);m.add(geo.sph,f.mat(.56,1.0,0,0,0,0,.12,.1,.16),c);m.add(new THREE.CylinderGeometry(.26,.26,.14,10,1,true,-1.3,2.6),f.mat(.72,.24,0,Math.PI/2,Math.PI/2,0),c);tint(m,'',false);
  m.box(f,-.82,-.12,.72,.8,-.15,.15,'#26211f');wheel(m,f,-.6,.22,0,.22,.1);wheel(m,f,.72,.22,0,.22,.1);rod(m,f,[.5,1.06,-.32],[.5,1.06,.32],.018,'#222');m.add(geo.sphL,f.mat(.68,.98,0,0,0,0,.03,.06,.06),'#fff3c8');m.box(f,-.88,-.84,.55,.63,-.08,.08,'#e01b1b');
  rider(m,f,-.12,{type:'man',A:'#e7dfc8',B:'#4a5568',tache:1,helmet:'#20242c'});rider(m,f,-.55,{type:'saree',A:'#ffd43b',B:'#c2185b',sit:1,ride:0,sy:.02,bindi:1,flowers:1})}},
 bike:{L:1.95,W:.7,v:[7.5,10],wt:5,two:1,col:['#111418','#9b1c1c','#12355b','#30343b'],mk(m){const f=F0;let c=tint(m,'#fff');m.add(geo.sph,f.mat(.18,.8,0,0,0,.1,.28,.13,.13),c);m.box(f,-.85,-.5,.62,.74,-.07,.07,c);tint(m,'',false);m.box(f,-.7,.0,.76,.84,-.12,.12,'#1f1a18');m.box(f,-.18,.32,.3,.62,-.12,.12,'#5b6067');wheel(m,f,-.66,.29,0,.29,.09);wheel(m,f,.72,.29,0,.29,.08);rod(m,f,[.72,.3,.07],[.42,1.0,.07],.02,CHR);rod(m,f,[.72,.3,-.07],[.42,1.0,-.07],.02,CHR);rod(m,f,[.4,1.04,-.34],[.4,1.04,.34],.016,'#222');m.add(geo.sphL,f.mat(.56,.92,0,0,0,0,.05,.08,.08),'#fff3c8');rod(m,f,[-.1,.3,.13],[-.85,.36,.15],.035,CHR);
  rider(m,f,-.14,{type:'man',A:'#3a6ea5',B:'#3b3b3b',tache:1});for(const s of [-1,1]){m.add(geo.cyl,f.mat(-.68,.6,s*.27,0,0,0,.14,.42,.14),'#c4c9cd');m.add(geo.cyl,f.mat(-.68,.84,s*.27,0,0,0,.08,.09,.08),'#aeb4b8')}}},
 cycle:{L:1.75,W:.6,v:[3.2,4.4],wt:4,two:1,col:['#1c1c1c','#22577a','#6b1d1d'],mk(m){const f=F0;const c=tint(m,'#fff');rod(m,f,[-.52,.33,0],[-.1,.9,0],.016,c);rod(m,f,[-.05,.35,0],[-.14,.92,0],.016,c);rod(m,f,[-.1,.82,0],[.42,.88,0],.016,c);rod(m,f,[-.05,.35,0],[.42,.85,0],.016,c);rod(m,f,[.55,.33,0],[.4,1.0,0],.016,c);tint(m,'',false);for(const x of [-.52,.55]){m.add(geo.torT,f.mat(x,.33,0,0,0,0,.31),'#1a1a1a');for(let i=0;i<4;i++){const a=i*.785;rod(m,f,[x+Math.cos(a)*.3,.33+Math.sin(a)*.3,0],[x-Math.cos(a)*.3,.33-Math.sin(a)*.3,0],.004,CHR)}}rod(m,f,[.36,1.02,-.26],[.36,1.02,.26],.012,CHR);m.box(f,-.24,-.02,.9,.95,-.08,.08,'#3b2419');m.box(f,-.8,-.32,.7,.73,-.14,.14,'#555');m.box(f,-.78,-.36,.73,1.05,-.2,.2,'#b98a4b');rider(m,f,-.12,{type:'kurta',A:'#f2eee2',B:'#e9e4d4',topi:'#f7f3e8',tache:1,sy:.12})}},
 car:{L:3.6,W:1.6,v:[6,8.5],wt:3,col:['#f2f2ef','#b9bec4','#8c1c1c','#1f3a5f','#d9c7a0'],mk(m){const f=F0;let c=tint(m,'#fff');m.add(extr([[-1.75,.35],[-1.78,.85,-1.85,.5],[-1.5,.93],[1.0,.9],[1.72,.72,1.6,.86],[1.78,.35,1.85,.5]],1.56,.08),I4,c);m.add(warp(extr([[-1.52,.9],[-1.2,1.44,-1.42,1.4],[.15,1.44,-.5,1.5],[.82,.9]],1.4,.06),(x,y,z)=>[x,y,z*(1-.22*smooth(.9,1.45,y))]),I4,c);tint(m,'',false);
  const g='#1c2a33';for(const s of [-1,1]){const w=s*.66;const q=(a,b,cc,d)=>s>0?m.quad(a,b,cc,d,g):m.quad(b,a,d,cc,g);q(f.p(-1.32,.95,s*.7),f.p(-.42,.95,s*.7),f.p(-.42,1.36,s*.58),f.p(-1.12,1.36,s*.58));q(f.p(-.34,.95,s*.7),f.p(.6,.95,s*.7),f.p(.16,1.36,s*.58),f.p(-.34,1.36,s*.58));wheel(m,f,-1.12,.3,s*.7,.3,.18);wheel(m,f,1.1,.3,s*.7,.3,.18);m.add(geo.sphL,f.mat(1.72,.66,s*.52,0,0,0,.06,.08,.15),'#fff3c8');m.box(f,-1.83,-1.76,.62,.8,s*.6-.12,s*.6+.12,'#d61f1f')}
  m.quad(f.p(.86,.94,.62),f.p(.86,.94,-.62),f.p(.24,1.4,-.52),f.p(.24,1.4,.52),g);m.quad(f.p(-1.57,.96,-.6),f.p(-1.57,.96,.6),f.p(-1.3,1.4,.5),f.p(-1.3,1.4,-.5),g);m.box(f,1.74,1.84,.34,.5,-.7,.7,'#333');m.box(f,-1.86,-1.76,.34,.5,-.7,.7,'#333');m.box(f,-1.87,-1.85,.52,.62,-.22,.22,'#f4f4f4')}},
 tempo:{L:3.7,W:1.6,v:[5.5,7.5],wt:3,col:['#f0b310','#e8e4da','#2b6cb0','#2f855a'],mk(m){const f=F0;let c=tint(m,'#fff');m.add(extr([[.55,.4],[1.72,.4],[1.78,.95,1.82,.7],[1.5,1.72,1.7,1.62],[.62,1.76],[.55,1.7]],1.5,.06),I4,c);m.box(f,-1.8,.48,.62,.72,-.78,.78,c);m.box(f,-1.8,.48,.72,1.12,.72,.78,c);m.box(f,-1.8,.48,.72,1.12,-.78,-.72,c);m.box(f,-1.8,-1.74,.72,1.12,-.78,.78,c);tint(m,'',false);
  const g='#1c2a33';m.quad(f.p(1.8,1.02,.62),f.p(1.8,1.02,-.62),f.p(1.6,1.58,-.58),f.p(1.6,1.58,.58),g);for(const s of [-1,1]){const a=f.p(.8,1.05,s*.765),b=f.p(1.55,1.05,s*.765),d=f.p(.8,1.55,s*.765),e=f.p(1.42,1.55,s*.765);s>0?m.quad(a,b,e,d,g):m.quad(b,a,d,e,g);wheel(m,f,-1.15,.29,s*.66,.29,.18);wheel(m,f,1.15,.29,s*.66,.29,.18);m.add(geo.sphL,f.mat(1.8,.78,s*.55,0,0,0,.05,.09,.1),'#fff3c8');m.box(f,-1.83,-1.79,.64,.76,s*.6-.1,s*.6+.1,'#d61f1f')}
  for(let i=0;i<16;i++){const x=-1.5+(i%4)*.48,z=-.5+((i/4|0)%4)*.34;m.add(geo.sphL,f.mat(x,1.18+((i*7)%3)*.1,z,0,i,0,.27,.24,.24),['#c9a875','#d8bb88','#b8935f'][i%3])}
  for(let i=-6;i<7;i++)m.add(geo.sphL,f.mat(1.74,.98-Math.cos(i*.22)*.08,i*.1,0,0,0,.05),i%2?'#ff8c00':'#ffd000')}},
 bus:{L:8,W:2.4,v:[5,7],wt:2,main:1,col:['#c92a2a'],mk(m){const f=F0;m.e=[0,0];m.add(extr([[-3.95,.5],[-3.98,2.7],[-3.8,2.95,-3.98,2.95],[3.7,2.95],[3.98,2.6,3.95,2.95],[4.0,.5]],2.36,.08),I4,'#c92a2a');m.box(f,-3.9,3.9,1.62,2.42,-1.215,1.215,'#17222b');m.box(f,-3.96,3.98,1.42,1.54,-1.225,1.225,'#f3d9a4');m.box(f,-3.96,3.98,.5,.66,-1.225,1.225,'#f0b310');for(let i=0;i<8;i++)m.box(f,-3.6+i*.98,-3.5+i*.98,1.6,2.44,-1.23,1.23,'#b02222');
  m.quad(f.p(4.03,1.35,1.05),f.p(4.03,1.35,-1.05),f.p(4.0,2.35,-1.05),f.p(4.0,2.35,1.05),'#1c2a33');m.quad(f.p(-4.03,1.5,-.95),f.p(-4.03,1.5,.95),f.p(-4.03,2.3,.95),f.p(-4.03,2.3,-.95),'#1c2a33');
  for(const s of [-1,1]){wheel(m,f,-2.4,.46,s*1.02,.46,.3);wheel(m,f,2.55,.46,s*1.02,.46,.3);m.add(geo.sph,f.mat(4.04,.86,s*.85,0,0,0,.05,.14,.14),'#fff3c8');m.box(f,-4.06,-4.0,.8,1.1,s*.95-.1,s*.95+.1,'#ff3b30');for(let i=0;i<5;i++)m.add(geo.sphL,f.mat(-2.9+i*1.3,2.0,s*1.1,0,0,0,.14,.17,.14),['#8d5a34','#a56d42','#6a3f27'][i%3])}
  for(let i=-8;i<9;i++)m.add(geo.sphL,f.mat(4.07,1.22-Math.cos(i*.17)*.16,i*.11,0,0,0,.07),i%2?'#ff8c00':'#ffd000')}},
 haath:{L:2.6,W:1.1,v:[1.3,1.9],wt:2,col:['#ffffff'],mk(m){const f=F0;m.e=[0,0];m.box(f,-.5,1.3,.62,.7,-.52,.52,'#8a5a2c');for(const s of [-1,1]){m.add(geo.torT,f.mat(.4,.42,s*.58,0,0,0,.4),'#5b3a1c');for(let i=0;i<4;i++){const a=i*.785;rod(m,f,[.4+Math.cos(a)*.38,.42+Math.sin(a)*.38,s*.58],[.4-Math.cos(a)*.38,.42-Math.sin(a)*.38,s*.58],.02,'#6b4522')}rod(m,f,[-.5,.66,s*.4],[-1.0,.98,s*.38],.025,'#8a5a2c')}
  const R=['#d8bb88','#c9a875','#b8935f'];for(let i=0;i<11;i++)m.add(geo.sph,f.mat(-.2+(i%4)*.4,.86+((i/4)|0)*.27,-.24+((i*5)%3)*.24,0,i,0,.26,.17,.2),R[i%3]);
  figure2(m,f,-1.38,{type:'lungi',A:'#e9e4d4',B:'#3b6ea8',S:'#6a3f27',tache:1,low:1,reach:1})}},
};
for(const k in KINDS)KINDS[k].k=k;
export function cowGeo(sit){const m=new Mesher(),f=F0,W='#e9e1d2',D='#b9a78e',y=sit?-.46:0;
 m.add(cap(.36,.9,12),f.mat(0,1.02+y,0,0,0,Math.PI/2,1.05,1,.95),(a,b,c)=>b>.1&&c>0?'#cdbb9f':W);m.add(geo.sph,f.mat(.42,1.36+y,0,0,0,0,.24,.2,.17),W);m.add(geo.sph,f.mat(-.6,1.08+y,0,0,0,0,.27,.33,.33),W);
 m.add(cap(.17,.42,8),f.mat(.86,1.28+y,0,0,0,-.75),W);m.add(geo.sph,f.mat(1.16,1.44+y,0,0,0,-.35,.27,.15,.14),W);m.add(geo.sph,f.mat(1.36,1.36+y,0,0,0,-.3,.11,.1,.115),'#5a4a42');
 for(const s of [-1,1]){m.add(geo.sph,f.mat(1.02,1.5+y,s*.2,s*.5,0,0,.05,.05,.15),D);m.add(geo.cone,f.mat(1.03,1.7+y,s*.12,s*.35,0,.2,.035,.3,.035),s>0?'#2f7ec4':'#e8590c');m.add(geo.sphL,f.mat(1.24,1.49+y,s*.115,0,0,0,.028),'#1a120e');
  if(!sit)for(const x of [-.55,.42]){m.add(cap(.075,.6,6),f.mat(x,.4,s*.2,0,0,0),W);m.add(geo.cylL,f.mat(x,.05,s*.2,0,0,0,.085,.1,.085),'#3c322c')}else{m.add(cap(.08,.4,6),f.mat(.4,.2,s*.36,0,.3,Math.PI/2),W);m.add(cap(.08,.4,6),f.mat(-.5,.2,s*.38,0,-.3,Math.PI/2),W)}}
 for(let i=0;i<14;i++){const a=i/14*6.283;m.add(geo.sphL,f.mat(.78+Math.cos(a)*.09,1.2+y+Math.cos(a)*.24,Math.sin(a)*.24,0,0,0,.055),i%2?'#ff8c00':'#ffd000')}
 m.add(geo.sphL,f.mat(.9,.94+y,0,0,0,0,.05),'#d4a017');rod(m,f,[-.86,1.2+y,0],[-.98,.6+y,.06],.022,W);m.add(geo.sphL,f.mat(-.99,.54+y,.06,0,0,0,.05,.12,.05),'#4a3b32');return m.build()}
export function dogGeo(sit){const m=new Mesher(),f=F0,c='#b9824a',y=sit?-.16:0;m.add(cap(.13,.42,8),f.mat(0,.42+y,0,0,0,Math.PI/2+(sit?.15:0)),c);m.add(geo.sph,f.mat(.36,.6+y,0,0,0,0,.13,.115,.11),c);m.add(geo.sph,f.mat(.48,.56+y,0,0,0,0,.09,.05,.05),'#d9ae7c');m.add(geo.sphL,f.mat(.56,.575+y,0,0,0,0,.02),'#111');for(const s of [-1,1]){m.add(geo.cone,f.mat(.31,.74+y,s*.07,s*.2,0,0,.04,.11,.03),'#8f5f30');m.add(geo.sphL,f.mat(.45,.63+y,s*.055,0,0,0,.016),'#111');for(const x of [-.22,.2])m.add(cap(.035,sit?.08:.26,5),f.mat(x,sit?.1:.18,s*.08),c)}rod(m,f,[-.33,.5+y,0],[-.52,.72+y,.04],.025,c);return m.build()}
