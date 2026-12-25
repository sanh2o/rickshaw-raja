// Mesh building, canvas textures and shared materials.
import * as THREE from 'three';
import {G,SD,RNG,clamp,lerp,smooth} from './town.js';
const cc={};export const col=h=>Array.isArray(h)?h:cc[h]||(cc[h]=new THREE.Color(h).toArray());
export const shade=(c,k)=>{c=col(c);return [c[0]*k,c[1]*k,c[2]*k]};
export const mix=(a,b,t)=>{a=col(a);b=col(b);return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]};
export class Frame{                       // u along, y up, w outwards
 constructor(x,z,a,y=0){this.x=x;this.z=z;this.c=Math.cos(a);this.s=Math.sin(a);this.a=a;this.y=y}
 p(u,y,w){return [this.x+u*this.c-w*this.s,this.y+y,this.z+u*this.s+w*this.c]}
 mat(u=0,y=0,w=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx){const m=new THREE.Matrix4().compose(new THREE.Vector3(u,y,w),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
  return new THREE.Matrix4().makeRotationY(-this.a).setPosition(this.x,this.y,this.z).multiply(m)}
}
export const F0=new Frame(0,0,0);
const V3=new THREE.Vector3(),NM=new THREE.Matrix3();
export class Mesher{
 constructor(ext=0){this.P=[];this.N=[];this.U=[];this.C=[];this.I=[];this.E=ext?[]:null;this.e=[0,0]}
 get n(){return this.P.length/3}
 vert(p,n,u,v,c){this.P.push(p[0],p[1],p[2]);this.N.push(n[0],n[1],n[2]);this.U.push(u,v);this.C.push(c[0],c[1],c[2]);if(this.E)this.E.push(this.e[0],this.e[1])}
 quad(a,b,c,d,co='#fff',uv=[0,0,1,1],top){
  const i=this.n,x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=d[0]-a[0],y2=d[1]-a[1],z2=d[2]-a[2];
  let nx=y1*z2-z1*y2,ny=z1*x2-x1*z2,nz=x1*y2-y1*x2;const l=Math.hypot(nx,ny,nz)||1,n=[nx/l,ny/l,nz/l];co=col(co);const t=top?col(top):co;
  this.vert(a,n,uv[0],uv[1],co);this.vert(b,n,uv[2],uv[1],co);this.vert(c,n,uv[2],uv[3],t);this.vert(d,n,uv[0],uv[3],t);this.I.push(i,i+1,i+2,i,i+2,i+3);
 }
 tri(a,b,c,co){const i=this.n,x1=b[0]-a[0],y1=b[1]-a[1],z1=b[2]-a[2],x2=c[0]-a[0],y2=c[1]-a[1],z2=c[2]-a[2];const n=[y1*z2-z1*y2,z1*x2-x1*z2,x1*y2-y1*x2],l=Math.hypot(...n)||1;n[0]/=l;n[1]/=l;n[2]/=l;co=col(co);for(const p of [a,b,c])this.vert(p,n,.5,.5,co);this.I.push(i,i+1,i+2)}
 // faces: string of f(ront) b(ack) l(eft) r(ight) t(op) d(own)
 box(f,u0,u1,y0,y1,w0,w1,co,faces='fblrtd',topc){
  const p=(u,y,w)=>f.p(u,y,w),t=topc||co;
  if(faces.includes('f'))this.quad(p(u0,y0,w1),p(u1,y0,w1),p(u1,y1,w1),p(u0,y1,w1),co,undefined,t);
  if(faces.includes('b'))this.quad(p(u1,y0,w0),p(u0,y0,w0),p(u0,y1,w0),p(u1,y1,w0),co,undefined,t);
  if(faces.includes('l'))this.quad(p(u0,y0,w0),p(u0,y0,w1),p(u0,y1,w1),p(u0,y1,w0),co,undefined,t);
  if(faces.includes('r'))this.quad(p(u1,y0,w1),p(u1,y0,w0),p(u1,y1,w0),p(u1,y1,w1),co,undefined,t);
  if(faces.includes('t'))this.quad(p(u0,y1,w1),p(u1,y1,w1),p(u1,y1,w0),p(u0,y1,w0),t);
  if(faces.includes('d'))this.quad(p(u0,y0,w0),p(u1,y0,w0),p(u1,y0,w1),p(u0,y0,w1),shade(co,.6));
 }
 add(g,m,co='#fff'){
  const P=g.attributes.position,Nn=g.attributes.normal,U=g.attributes.uv,i0=this.n;NM.getNormalMatrix(m);const fn=typeof co==='function'?co:null,k=fn?null:col(co);
  for(let i=0;i<P.count;i++){V3.fromBufferAttribute(P,i);const lx=V3.x,ly=V3.y,lz=V3.z;V3.applyMatrix4(m);const p=[V3.x,V3.y,V3.z];V3.fromBufferAttribute(Nn,i).applyMatrix3(NM).normalize();this.vert(p,[V3.x,V3.y,V3.z],U?U.getX(i):0,U?U.getY(i):0,fn?col(fn(lx,ly,lz)):k)}
  if(g.index)for(let i=0;i<g.index.count;i++)this.I.push(i0+g.index.getX(i));else for(let i=0;i<P.count;i++)this.I.push(i0+i);
 }
 // surface through a grid of points: pts[i][j]
 sheet(R,co,flip=false){const i0=this.n,m=R[0].length,g=new THREE.BufferGeometry(),pos=[],id=[];R.forEach(r=>r.forEach(p=>pos.push(...p)));for(let i=0;i<R.length-1;i++)for(let j=0;j<m-1;j++){const a=i*m+j,b=a+1,c=a+m,d=c+1;flip?id.push(a,b,d,a,d,c):id.push(a,d,b,a,c,d)}g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(id);g.computeVertexNormals();
  const uv=[];for(let i=0;i<R.length;i++)for(let j=0;j<m;j++)uv.push(i/(R.length-1),j/(m-1));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));this.add(g,new THREE.Matrix4(),co)}
 build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.N,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(this.U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(this.C,3));if(this.E)g.setAttribute('ext',new THREE.Float32BufferAttribute(this.E,2));g.setIndex(this.I);g.computeBoundingSphere();return g}
}
export const geo={
 sph:new THREE.SphereGeometry(1,12,9),sphL:new THREE.SphereGeometry(1,8,6),sphH:new THREE.SphereGeometry(1,20,14),
 cyl:new THREE.CylinderGeometry(1,1,1,14),cylL:new THREE.CylinderGeometry(1,1,1,8),cone:new THREE.ConeGeometry(1,1,10),
 ico:new THREE.IcosahedronGeometry(1,1),sphT:new THREE.SphereGeometry(1,6,4),tor:new THREE.TorusGeometry(1,.28,7,16),torT:new THREE.TorusGeometry(1,.1,6,18),torL:new THREE.TorusGeometry(1,.1,4,12),half:new THREE.SphereGeometry(1,12,6,0,Math.PI*2,0,Math.PI/2),
};
export const cap=(r,l,s=8)=>new THREE.CapsuleGeometry(r,l,3,s);

// ---------- textures
export let MAXA=8;export const setAniso=a=>MAXA=Math.min(8,a);
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')]}
export function tex(c,rep){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXA;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping}return t}
export function noiseTile(n,oct,seed){            // tileable value noise 0..1
 const R=RNG(seed),out=new Float32Array(n*n);let amp=1,tot=0;
 for(let o=0;o<oct.length;o++){const g=oct[o],L=new Float32Array(g*g).map(()=>R());amp=1/(o*.8+1);tot+=amp;
  for(let y=0;y<n;y++){const fy=y/n*g,j=fy|0,v=smooth(0,1,fy-j);for(let x=0;x<n;x++){const fx=x/n*g,i=fx|0,u=smooth(0,1,fx-i),i1=(i+1)%g,j1=(j+1)%g;out[y*n+x]+=amp*lerp(lerp(L[j*g+i],L[j*g+i1],u),lerp(L[j1*g+i],L[j1*g+i1],u),v)}}}
 for(let i=0;i<out.length;i++)out[i]/=tot;return out}
function asphalt(){const n=1024,[c,x]=canvas(n),A=noiseTile(n,[5,11,37],3),B=noiseTile(n,[256,512],9),R=RNG(4),im=x.createImageData(n,n);
 for(let i=0;i<n*n;i++){let k=96+(A[i]-.5)*58+(B[i]-.5)*52;const g=R();if(g>.985)k+=38;else if(g<.02)k-=28;im.data[i*4]=k*1.02;im.data[i*4+1]=k*.985;im.data[i*4+2]=k*.95;im.data[i*4+3]=255}
 x.putImageData(im,0,0);x.lineCap='round';
 for(let i=0;i<26;i++){let px=R()*n,py=R()*n,a=R()*7;x.strokeStyle=`rgba(28,24,24,${R.r(.25,.6)})`;x.lineWidth=R.r(1,2.6);x.beginPath();x.moveTo(px,py);for(let k=0;k<16;k++){a+=R.r(-.7,.7);px+=Math.cos(a)*14;py+=Math.sin(a)*14;x.lineTo(px,py)}x.stroke()}
 for(let i=0;i<9;i++){x.fillStyle=`rgba(40,37,40,${R.r(.16,.34)})`;x.beginPath();x.ellipse(R()*n,R()*n,R.r(30,95),R.r(20,60),R()*3,0,7);x.fill()}
 return tex(c,1)}
function pavers(){const n=512,[c,x]=canvas(n),R=RNG(8),A=noiseTile(n,[4,9,40],12);x.fillStyle='#8f7f6c';x.fillRect(0,0,n,n);
 const s=64;for(let j=0;j<n/s;j++)for(let i=-1;i<n/s/1;i++){const k=R.r(-16,16),ox=j%2?s/2:0;x.fillStyle=`rgb(${182+k},${160+k},${134+k*.8})`;x.fillRect(i*s+ox+2,j*s+2,s-4,s-4);if(i===-1&&ox){x.fillRect(n-s/2+2,j*s+2,s-4,s-4)}}
 const im=x.getImageData(0,0,n,n);for(let i=0;i<n*n;i++){const k=.78+A[i]*.44;for(let q=0;q<3;q++)im.data[i*4+q]*=k}x.putImageData(im,0,0);
 for(let i=0;i<14;i++){x.fillStyle=R()<.5?'rgba(150,40,26,.35)':'rgba(60,50,45,.25)';x.beginPath();x.ellipse(R()*n,R()*n,R.r(3,12),R.r(3,8),R()*3,0,7);x.fill()}
 return tex(c,1)}
function noiseTex(){const n=256,A=noiseTile(n,[4,9,19,48],77),B=noiseTile(n,[6,13,31],31),[c,x]=canvas(n),im=x.createImageData(n,n);for(let i=0;i<n*n;i++){im.data[i*4]=A[i]*255;im.data[i*4+1]=B[i]*255;im.data[i*4+2]=128;im.data[i*4+3]=255}x.putImageData(im,0,0);const t=tex(c,1);t.colorSpace=THREE.NoColorSpace;return t}
function sdfTex(){const d=new Uint16Array(SD.length);for(let i=0;i<d.length;i++)d[i]=THREE.DataUtils.toHalfFloat(clamp(SD[i],-20,30));const t=new THREE.DataTexture(d,G.w,G.h,THREE.RedFormat,THREE.HalfFloatType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}

export const U={wet:{value:0},night:{value:0},time:{value:0},sky:{value:new THREE.Color('#9fd0e8')},dusk:{value:0}};
export const M={};
export function materials(img){
 const atlas=(im)=>{const t=new THREE.Texture(im);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=MAXA;t.needsUpdate=true;return t};
 const shops=atlas(img.shops),homes=atlas(img.homes),noise=noiseTex(),sdf=sdfTex();
 M.shops=new THREE.MeshLambertMaterial({map:shops,emissiveMap:shops,emissive:'#ffffff',emissiveIntensity:.2,vertexColors:true});
 M.homes=new THREE.MeshLambertMaterial({map:homes,vertexColors:true});
 // plaster, wood and cloth all get a little grime so nothing is a flat colour
 M.plain=new THREE.MeshLambertMaterial({vertexColors:true});M.plain.onBeforeCompile=s=>{s.uniforms.tN={value:noise};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D tN;').replace('#include <color_fragment>','#include <color_fragment>\n{vec2 q=vec2(vW.x+vW.z*.83,vW.y);float a=texture2D(tN,q*vec2(.21,.07)).r,b=texture2D(tN,q*.6+.3).g;diffuseColor.rgb*=.8+.24*a+.22*b;}')};
 M.plain2=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
 M.gloss=new THREE.MeshPhongMaterial({vertexColors:true,shininess:70,specular:'#8a8a8a',side:THREE.DoubleSide});
 M.glow=new THREE.MeshBasicMaterial({vertexColors:true,toneMapped:false});
 const ground=(walk)=>{const m=new THREE.MeshLambertMaterial({map:walk?pavers():asphalt()});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{tSD:{value:sdf},tN:{value:noise},uWet:U.wet,uSky:U.sky,uNight:U.night,uTime:U.time});
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>','#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;').replace('#include <uv_vertex>',`#ifdef USE_MAP\nvMapUv=(modelMatrix*vec4(position,1.)).xz/${walk?'3.6':'7.'};\n#endif`);
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW;uniform sampler2D tSD,tN;uniform float uWet,uNight,uTime;uniform vec3 uSky;float gWet;')
   .replace('#include <map_fragment>',`
    vec2 su=(vW.xz-vec2(${G.x0.toFixed(1)},${G.z0.toFixed(1)}))/vec2(${(G.w*G.c).toFixed(1)},${(G.h*G.c).toFixed(1)})+vec2(${(.5/G.w).toFixed(7)},${(.5/G.h).toFixed(7)});
    float d=texture2D(tSD,su).r;vec4 n1=texture2D(tN,vW.xz/23.),n2=texture2D(tN,vW.xz/5.3);
    ${walk?'if(d<.16)discard;':''}
    vec3 t=texture2D(map,vMapUv).rgb;
    ${walk?`t*=mix(1.,.52,smoothstep(.9,2.1,d))*(.86+.3*n1.r);vec3 dirt=vec3(.36,.27,.19)*(.7+.6*n2.r);t=mix(t,dirt,smoothstep(2.6,3.4,d)*.9);t=mix(t,dirt*1.2,smoothstep(.55,.8,n1.g)*.55);`
     :`t*=.82+.4*n1.r;vec3 dust=vec3(.46,.355,.255);float e=smoothstep(-1.9,.1,d+(n2.r-.5)*1.5);t=mix(t,dust*(.62+.5*n2.g),e*.72);t=mix(t,t*.62,smoothstep(.56,.62,n1.g)*.55);t=mix(t,dust*.8,smoothstep(.6,.85,n2.g)*.22);`}
    gWet=uWet*(${walk?'.6':'1.'})*(.55+.45*smoothstep(.42,.56,n1.r+.25*n2.r-.1));t*=1.-.5*gWet;
    diffuseColor.rgb*=t;`)
   .replace('#include <opaque_fragment>',`float fr=pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),4.);float rip=.85+.3*texture2D(tN,vW.xz*.7+uTime*.05).g;
    outgoingLight=mix(outgoingLight,uSky*rip,gWet*(.16+.7*fr));\n#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'g'+walk;return m};
 M.road=ground(false);M.walk=ground(true);
 // sky dome
 M.sky=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new THREE.Color()},hor:{value:new THREE.Color()},sunc:{value:new THREE.Color()},sun:{value:new THREE.Vector3(0,1,0)},tN:{value:noise},cloud:{value:.5},night:U.night,time:U.time},
  vertexShader:'varying vec3 v;void main(){v=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 v;uniform vec3 top,hor,sunc,sun;uniform sampler2D tN;uniform float cloud,night,time;
  void main(){vec3 d=normalize(v);float h=clamp(d.y,0.,1.);vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(d,sun),0.);c+=sunc*(pow(s,6.)*.28+pow(s,90.)*.6+smoothstep(.9988,.9992,s)*2.);
  vec2 q=d.xz/(d.y+.16);float n=texture2D(tN,q*.09+time*.0006).r*.6+texture2D(tN,q*.21-time*.0009).g*.4;float k=smoothstep(.62-cloud*.24,.8-cloud*.16,n)*smoothstep(.02,.22,d.y);
  c=mix(c,mix(hor*1.12+sunc*.12,vec3(1.)*dot(hor,vec3(.4)),.25),k*.8);
  if(night>.3){vec2 g=floor(d.xz/(d.y+.3)*150.);float r=fract(sin(dot(g,vec2(12.98,78.23)))*43758.5);c+=step(.9965,r)*(night-.3)*h*.8*(1.-k);}
  gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}`});
}
export const cell=(i,n=4,p=.0035)=>{const c=i%n,r=(i/n)|0;return [c/n+p,1-(r+1)/n+p,(c+1)/n-p,1-r/n-p]};
