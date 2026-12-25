// The driver's seat: windscreen, handlebar, hands, meter, mirror, garland, nimbu-mirchi.
import * as THREE from 'three';
import {Mesher,Frame,F0,geo,cap,canvas,tex,shade,U} from './gfx.js';import {rod,autoBody,backArt} from './vehicles.js';import {clamp,damp,lerp} from './town.js';
export class Cockpit{
 constructor(mirrorTex){
  this.G=new THREE.Group();this.parts=new THREE.Group();this.G.add(this.parts);
  const mat=new THREE.MeshPhongMaterial({vertexColors:true,shininess:45,specular:'#555',side:THREE.DoubleSide}),lam=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});this.mat=mat;
  const m=new Mesher(),f=F0;
  // eye is at (0,0,0); x forward, y up, z right
  const X=.64,B=-.315,T=.315;
  // dashboard
  m.sheet([[-.8,0],[-.5,0],[0,0],[.5,0],[.8,0]].map(([z])=>[[X+.05,B+.01,z],[X-.02,B+.02,z],[X-.1,B-.03,z],[X-.14,B-.2,z],[X-.1,B-.42,z]]),'#20462f');
  m.box(f,X-.055,X-.035,B-.004,B+.012,-.8,.8,'#c79a2c');m.box(f,X+.0,X+.06,B-.01,B+.022,-.8,.8,'#131315');
  // frame
  rod(m,f,[X+.04,B,-.585],[X-.02,T,-.545],.018,'#151517');rod(m,f,[X+.04,B,.585],[X-.02,T,.545],.018,'#151517');rod(m,f,[X-.02,T,-.56],[X-.02,T,.56],.02,'#151517');
  m.sheet([-.7,-.5,-.2,.2,.5,.7].map(z=>[[X+.1,T+.0-Math.abs(z)*.04,z],[X-.04,T+.03-Math.abs(z)*.04,z],[X-.5,T+.07-Math.abs(z)*.05,z],[X-1.2,T+.09-Math.abs(z)*.05,z]]),'#2c2320');
  for(let i=0;i<24;i++){const z=-.56+i*.0487,c=['#d6336c','#ffd43b','#1c7ed6','#ff8c00'][i%4];m.tri([X-.03,T-.005,z-.022],[X-.03,T-.05,z],[X-.03,T-.005,z+.022],c);m.add(geo.sphT,f.mat(X-.03,T-.055,z,0,0,0,.006),'#ffe14d')}
  for(const s of [-1,1]){rod(m,f,[X-.02,T,s*.56],[X-1.1,T+.03,s*.6],.018,'#c9ced3');rod(m,f,[X-.06,B-.0,s*.6],[X-.16,B-.5,s*.6],.016,'#c9ced3')}
  this.parts.add(new THREE.Mesh(m.build(),mat));
  // wiper
  const w=new Mesher();rod(w,f,[0,0,0],[0,.4,0],.005,'#111');rod(w,f,[0,.12,.004],[0,.42,.004],.008,'#0b0b0c');this.wiper=new THREE.Mesh(w.build(),lam);this.wiper.position.set(X+.03,B+.02,.18);this.parts.add(this.wiper);
  // garland along the top, nimbu-mirchi, tassels: pendulums
  this.pend=[];const pend=(x,y,z,make,k=1)=>{const g=new THREE.Group();g.position.set(x,y,z);const q=new Mesher();make(q);g.add(new THREE.Mesh(q.build(),lam));this.parts.add(g);this.pend.push({g,a:0,v:0,b:0,w:0,k});return g};
  const gl=new Mesher();for(let k=0;k<4;k++)for(let i=0;i<=16;i++){const t=i/16,z=-.52+k*.26+t*.26;gl.add(geo.sphT,f.mat(X-.05,T-.03-.055*4*t*(1-t),z,0,0,0,.0135),(i+k)%5===2?'#d6336c':i%2?'#ff8c00':'#ffc400')}this.garland=new THREE.Mesh(gl.build(),lam);this.parts.add(this.garland);
  pend(X-.06,T-.05,-.235,q=>{rod(q,f,[0,0,0],[0,-.05,0],.0025,'#222');for(let i=0;i<3;i++)for(const s of [-1,1])q.add(geo.sphL,f.mat(.0,-.065-i*.018,s*.018,s*1.1,0,0,.006,.026,.006),'#2b8a3e');q.add(geo.sph,f.mat(0,-.135,0,0,0,0,.021,.023,.021),'#ffe03a');for(const s of [-1,1])q.add(geo.sphL,f.mat(0,-.165,s*.014,s*.8,0,0,.006,.022,.006),'#3c9d43');q.add(geo.sphL,f.mat(0,-.185,0,0,0,0,.009),'#1a1a1a')});
  for(const s of [-1,1])pend(X-.05,T-.035,s*.525,q=>{rod(q,f,[0,0,0],[0,-.03,0],.003,'#d6336c');for(let i=0;i<7;i++){const a=i*.9;rod(q,f,[Math.cos(a)*.004,-.03,Math.sin(a)*.004],[Math.cos(a)*.011,-.11,Math.sin(a)*.011],.003,i%2?'#d6336c':'#ffd43b')}q.add(geo.sphL,f.mat(0,-.032,0,0,0,0,.009),'#ffd43b')});
  // small lamp-lit shrine picture frame: a plain Om, and a pair of agarbatti
  {const [c,x]=canvas(128,128);x.fillStyle='#7a1010';x.fillRect(0,0,128,128);x.strokeStyle='#ffd43b';x.lineWidth=8;x.strokeRect(6,6,116,116);x.fillStyle='#ffd43b';x.font='700 88px Mukta';x.textAlign='center';x.fillText('ॐ',64,94);const p=new THREE.Mesh(new THREE.PlaneGeometry(.062,.062),new THREE.MeshLambertMaterial({map:tex(c),emissive:'#552200'}));p.scale.setScalar(.8);p.position.set(X-.02,B+.085,.34);p.rotation.set(0,-Math.PI/2,0);this.parts.add(p)}
  // meter
  const mb=new Mesher();mb.box(f,-.05,.05,-.09,.09,-.085,.085,'#1b1b1e');mb.box(f,-.056,-.05,-.084,.084,-.079,.079,'#f2b90f','b');rod(mb,f,[0,-.09,0],[.0,-.2,.02],.012,'#555');const meter=new THREE.Group();meter.add(new THREE.Mesh(mb.build(),mat));
  [this.mc,this.mx]=canvas(256,256);this.mt=tex(this.mc);this.meterMat=new THREE.MeshBasicMaterial({map:this.mt,toneMapped:false});const face=new THREE.Mesh(new THREE.PlaneGeometry(.146,.154),this.meterMat);face.position.x=-.0575;face.rotation.y=-Math.PI/2;meter.add(face);
  const fl=new Mesher();fl.box(f,-.008,.008,0,.1,-.045,.045,'#c92a2a');rod(fl,f,[0,0,0],[0,.03,0],.01,'#888');this.flag=new THREE.Group();this.flag.add(new THREE.Mesh(fl.build(),mat));{const [c,x]=canvas(128,140);x.fillStyle='#c92a2a';x.fillRect(0,0,128,140);x.fillStyle='#fff';x.font='800 42px "Baloo 2"';x.textAlign='center';x.fillText('FOR',64,58);x.fillText('HIRE',64,106);const p=new THREE.Mesh(new THREE.PlaneGeometry(.088,.096),new THREE.MeshLambertMaterial({map:tex(c)}));p.position.set(-.0095,.05,0);p.rotation.y=-Math.PI/2;this.flag.add(p)}this.flag.position.set(0,.09,0);meter.add(this.flag);
  meter.position.set(X-.08,B+.07,-.40);meter.rotation.y=-.5;meter.scale.setScalar(.74);this.parts.add(meter);this.meter=meter;
  // speedometer
  [this.sc,this.sx]=canvas(256);this.st=tex(this.sc);const sp=new THREE.Mesh(new THREE.CircleGeometry(.062,24),this.spMat=new THREE.MeshBasicMaterial({map:this.st,toneMapped:false}));sp.scale.setScalar(.7);sp.position.set(-.03,.058,0);sp.rotation.set(-.42,-Math.PI/2,0,'YXZ');this.spd=sp;const sb=new Mesher();sb.add(geo.cyl,f.mat(0,0,0,0,0,Math.PI/2,.07,.05,.07),'#c9ced3');rod(sb,f,[0,-.03,0],[.03,-.12,0],.015,'#444');const sbm=new THREE.Mesh(sb.build(),mat);sbm.scale.setScalar(.7);sbm.position.set(-.008,.048,0);sbm.rotation.z=-.42;this.spb=sbm;
  // handlebar with hands
  const h=new Mesher(),hs=new Mesher();rod(h,f,[.05,-.24,0],[0,0,0],.03,'#2a2a2e');h.box(f,-.04,.045,-.03,.022,-.05,.05,'#1a1a1d');for(const s of [-1,1]){rod(h,f,[0,0,0],[-.03,.02,s*.2],.0125,'#c9ced3');rod(h,f,[-.03,.02,s*.2],[-.065,.015,s*.32],.0125,'#c9ced3');rod(h,f,[-.055,.016,s*.27],[-.08,.012,s*.405],.019,'#141416');rod(h,f,[-.02,.018,s*.24],[-.012,.0,s*.38],.006,'#dfe3e6');
   // fist and khaki sleeve
   hs.add(geo.sphH,f.mat(-.07,.022,s*.335,0,s*.25,0,.04,.034,.052),'#8a5733');for(let i=0;i<4;i++){hs.add(geo.sph,f.mat(-.05,.04,s*(.303+i*.021),0,0,0,.026,.016,.0108),i%2?'#94603a':'#8a5733')};hs.add(geo.sph,f.mat(-.075,.0,s*.285,0,0,.3,.014,.013,.026),'#97613a');
   rod(hs,f,[-.09,.012,s*.345],[-.2,-.065,s*.4],.028,'#8a5733');rod(hs,f,[-.16,-.03,s*.385],[-.46,-.2,s*.47],.047,'#b79a63');hs.add(geo.torT,f.mat(-.16,-.031,s*.386,0,Math.PI/2,.6,.045,.045,.05),'#a3854f')}
  h.add(geo.torT,f.mat(-.125,-.012,.36,0,Math.PI/2,.6,.031),'#d6336c');
  this.bar=new THREE.Group();const bm=new THREE.Mesh(h.build(),mat);this.bar.add(bm,this.spd,this.spb);this.bar.add(new THREE.Mesh(hs.build(),lam));this.bar.scale.setScalar(.88);this.bar.position.set(X-.1,B+.058,0);this.barTilt=new THREE.Group();this.barTilt.add(this.bar);this.parts.add(this.barTilt);
  // rubber bulb horn
  const hb=new Mesher();hb.add(geo.sphH,f.mat(0,0,0,0,0,0,.03,.027,.03),'#17171a');this.bulb=new THREE.Mesh(hb.build(),mat);this.bulb.position.set(-.02,.05,.2);this.bar.add(this.bulb);const ht=new Mesher();rod(ht,f,[0,.045,.2],[.05,.055,.17],.01,'#d4a017');ht.add(new THREE.LatheGeometry([[.009,0],[.011,.03],[.017,.055],[.034,.078],[.036,.08],[.03,.076],[.012,.05],[.001,.03]].map(p=>new THREE.Vector2(...p)),16),f.mat(.045,.055,.17,0,.25,-Math.PI/2),'#d4a017');this.bar.add(new THREE.Mesh(ht.build(),mat));
  // mirror
  const mm=new Mesher();mm.box(f,.0,.022,-.05,.05,-.146,.146,'#101012');rod(mm,f,[.01,.05,0],[.03,.1,0],.008,'#101012');this.mirror=new THREE.Group();this.mirror.add(new THREE.Mesh(mm.build(),mat));const gl2=new THREE.Mesh(new THREE.PlaneGeometry(.28,.0865),this.mirMat=new THREE.MeshBasicMaterial({map:mirrorTex,toneMapped:false}));gl2.position.x=-.002;gl2.rotation.y=-Math.PI/2;gl2.scale.x=-1;this.mirMat.side=THREE.DoubleSide;this.mirror.add(gl2);this.mirror.position.set(X-.08,T-.098,0);this.parts.add(this.mirror);
  // stickers
  {const [c,x]=canvas(512,96);x.clearRect(0,0,512,96);x.fillStyle='#ffe066';x.strokeStyle='#8a1010';x.lineWidth=12;x.lineJoin='round';x.font='800 66px "Baloo 2"';x.textAlign='center';x.strokeText('आई तुझा आशीर्वाद',256,68);x.fillText('आई तुझा आशीर्वाद',256,68);const p=new THREE.Mesh(new THREE.PlaneGeometry(.2,.0375),new THREE.MeshBasicMaterial({map:tex(c),transparent:true,depthWrite:false}));p.position.set(X+.01,B+.08,-.18);p.rotation.y=-Math.PI/2;p.renderOrder=6;this.parts.add(p)}
  this.sq=0;this.drawMeter(true,0,0);this.drawSpeed(0);this.t=0;this.G.traverse(o=>{o.frustumCulled=false});
 }
 drawMeter(hire,fare,km){const x=this.mx;x.fillStyle='#f2b90f';x.fillRect(0,0,256,256);x.fillStyle='#111';x.font='800 27px "Baloo 2"';x.textAlign='center';x.fillText('RAJA DIGITAL METER',128,34);x.fillStyle='#160404';x.fillRect(16,48,224,86);x.fillRect(16,164,224,52);x.fillStyle=hire?'#5b1512':'#ff3b2f';x.shadowColor='#ff2a1a';x.shadowBlur=hire?0:16;x.font='800 82px "Baloo 2"';x.textAlign='right';x.fillText(hire?'--':'₹'+Math.round(fare),228,120);x.font='800 44px "Baloo 2"';x.fillText(hire?'KHALI':km.toFixed(1)+' km',228,206);x.shadowBlur=0;x.fillStyle='#7a1010';x.font='700 21px Mukta';x.textAlign='center';x.fillText('मीटरप्रमाणे (कधी कधी)',128,242);this.mt.needsUpdate=true;this.hire=hire}
 drawSpeed(k){const x=this.sx;x.fillStyle='#f6f1e2';x.fillRect(0,0,256,256);x.save();x.translate(128,128);x.strokeStyle='#111';x.fillStyle='#111';x.textAlign='center';x.font='800 27px "Baloo 2"';for(let i=0;i<=6;i++){const a=2.4+i/6*4.62;x.lineWidth=5;x.beginPath();x.moveTo(Math.cos(a)*112,Math.sin(a)*112);x.lineTo(Math.cos(a)*97,Math.sin(a)*97);x.stroke();x.fillText(i*10,Math.cos(a)*76,Math.sin(a)*76+9)}x.font='700 20px "Baloo 2"';x.fillText('km/h',0,62);const a=2.4+clamp(k/60,0,1)*4.62;x.strokeStyle='#d6211a';x.lineWidth=8;x.lineCap='round';x.beginPath();x.moveTo(-Math.cos(a)*18,-Math.sin(a)*18);x.lineTo(Math.cos(a)*88,Math.sin(a)*88);x.stroke();x.fillStyle='#111';x.beginPath();x.arc(0,0,13,0,7);x.fill();x.restore();this.st.needsUpdate=true;this.sk=k}
 update(dt,d,horn,rain,night){this.t+=dt;const t=this.t,v=Math.abs(d.v),shake=(1-Math.min(1,v/7))*.0011+.00035+Math.min(.004,Math.abs(d.hv)*.0016);
  this.parts.position.set(0,Math.sin(t*61)*shake-d.heave*.18,Math.sin(t*47)*shake*.6);this.parts.rotation.set(d.roll*.1,0,-d.pitch*.3);
  this.bar.rotation.y=damp(this.bar.rotation.y,-d.steer*.52,18,dt);this.mirror.rotation.x=Math.sin(t*53)*shake*3.2;
  for(const p of this.pend){p.v+=(-p.a*62-p.v*2.1-d.lat*4.2*p.k-(Math.random()-.5)*d.hv*20)*dt;p.a=clamp(p.a+p.v*dt,-1.1,1.1);p.w+=(-p.b*62-p.w*2.1+d.acc*3.4*p.k)*dt;p.b=clamp(p.b+p.w*dt,-.9,.9);p.g.rotation.set(p.a,0,-p.b)}if(!this.ns){this.ns=1;this.pend[0].g.scale.setScalar(.78)}
  this.garland.rotation.x=this.pend[0].a*.05;this.sq=damp(this.sq,horn?1:0,horn?30:12,dt);this.bulb.scale.set(1+this.sq*.12,1-this.sq*.42,1+this.sq*.12);
  this.flag.rotation.x=damp(this.flag.rotation.x,this.hire?0:-1.75,7,dt);this.wiper.rotation.x=rain>.2?-.5+Math.sin(t*4.4)*.78:-1.46;
  const k=Math.round(v*3.6);if(k!==this.sk)this.drawSpeed(k);const g=1-night*.45;this.spMat.color.setScalar(g);this.meterMat.color.setScalar(1-night*.25)}
}
// your auto seen from outside; also what the mirror looks back into
export function myAuto(){const G=new THREE.Group(),m=new Mesher();autoBody(m,F0,{driver:false,nofront:true});const body=new THREE.Mesh(m.build(),new THREE.MeshPhongMaterial({vertexColors:true,shininess:55,specular:'#555',side:THREE.DoubleSide}));body.castShadow=true;G.add(body);
 const am=new THREE.MeshLambertMaterial({map:backArt(),transparent:true,polygonOffset:true,polygonOffsetFactor:-2});let p;for(const [w,h,y,v0,v1] of [[1.2,.27,1.1,.73,1],[.98,.5,.6,.1,.72]]){const g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv;for(let k=0;k<4;k++)a.setY(k,v0+(v1-v0)*a.getY(k));p=new THREE.Mesh(g,am);p.position.set(-1.4,y,0);p.rotation.y=-Math.PI/2;G.add(p)}
 const fw=new Mesher();fw.add(geo.cyl,F0.mat(0,0,0,Math.PI/2,0,0,.235,.11,.235),'#1b1a1c');fw.add(geo.cyl,F0.mat(0,0,0,Math.PI/2,0,0,.13,.12,.13),'#c9ced3');const front=new THREE.Mesh(fw.build(),new THREE.MeshLambertMaterial({vertexColors:true}));front.position.set(1.04,.235,0);G.add(front);
 return {G,body,front,art:p}}
