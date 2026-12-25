// The town: 6 x 5 junctions = 20 blocks. Streets are smooth curves, not a grid.
// Everything (kerbs, collisions, walking, shops) comes from one distance field:
// sd(x,z) < 0 is road, > 0 is footpath and then buildings. Units are metres.
export const TAU=Math.PI*2;
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
export const wrap=a=>{a%=TAU;return a>Math.PI?a-TAU:a<-Math.PI?a+TAU:a};
export const damp=(v,t,k,dt)=>t+(v-t)*Math.exp(-k*dt);
export const smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export function RNG(seed){let s=seed>>>0;const f=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 f.r=(a,b)=>a+(b-a)*f();f.i=(a,b)=>Math.floor(f.r(a,b+1));f.pick=a=>a[Math.floor(f()*a.length)];f.chance=p=>f()<p;return f}

export const COLS=6,ROWS=5;
export const NODES=[
 [0,5],[60,-2],[122,-6],[184,-1],[240,6],[300,0],
 [-7,58],[58,53],[115,48],[185,56],[246,51],[307,60],
 [1,109],[63,105],[124,103],[182,110],[238,106],[299,113],
 [-5,160],[55,163],[121,156],[187,161],[243,165],[305,158],
 [3,215],[61,209],[118,217],[183,212],[240,207],[297,215]].map(([x,z],i)=>({x,z,i,edges:[]}));
// kind: main (buses, two lanes), bazaar (two lanes, tight), gali (scooters only)
const row=(r,name,mr,hw,kind,bulge)=>({name,mr,hw,kind,bulge,nodes:[0,1,2,3,4,5].map(c=>r*6+c)});
const col=(c,name,mr,hw,kind,bulge)=>({name,mr,hw,kind,bulge,nodes:[0,1,2,3,4].map(r=>r*6+c)});
export const STREETS=[
 row(0,'Station Road','स्टेशन रोड',5,'main',[-3,2,0,3,-3]),
 row(1,'Mandai Lane','मंडई लेन',4.2,'bazaar',[4,-4,4,-3,4]),
 row(2,'Laxmi Road','लक्ष्मी रोड',5.2,'main',[-4,3,0,0,4]),
 row(3,'Bol Gali','बोळ गल्ली',2.7,'gali',[4,-5,5,-4,4]),
 row(4,'River Road','नदी रस्ता',5,'main',[5,-4,4,-4,5]),
 col(0,'Temple Road','मंदिर रोड',4.6,'main',[4,-4,-3,4]),
 col(1,'Kapda Bazaar','कापड बाजार',4,'bazaar',[-4,4,-4,4]),
 col(2,'Bhandi Gali','भांडी गल्ली',2.7,'gali',[4,-4,4,-4]),
 col(3,'Tower Road','टॉवर रोड',5,'main',[-3,0,0,3]),
 col(4,'Masala Gali','मसाला गल्ली',2.8,'gali',[-4,4,-4,4]),
 col(5,'School Road','शाळा रोड',4.6,'main',[-4,4,4,-4]),
];
function build(){
 STREETS.forEach((st,si)=>{
  const P=[];
  st.nodes.forEach((n,i)=>{
   const a=NODES[n];P.push([a.x,a.z]);
   const b=NODES[st.nodes[i+1]];
   if(b){const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),k=st.bulge[i];P.push([(a.x+b.x)/2-dz/l*k,(a.z+b.z)/2+dx/l*k])}
  });
  // Dense Catmull-Rom, then resample every metre
  const D=[];const at=i=>P[clamp(i,0,P.length-1)];
  for(let i=0;i<P.length-1;i++)for(let k=0;k<40;k++){
   const t=k/40,p0=at(i-1),p1=at(i),p2=at(i+1),p3=at(i+2);
   const f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);
   D.push([f(0),f(1),i,t]);
  }
  D.push([...P[P.length-1],P.length-1,0]);
  const cum=[0];for(let i=1;i<D.length;i++)cum.push(cum[i-1]+Math.hypot(D[i][0]-D[i-1][0],D[i][1]-D[i-1][1]));
  const L=cum[cum.length-1],n=Math.round(L);st.len=L;st.step=L/n;st.n=n;
  st.X=new Float32Array(n+1);st.Z=new Float32Array(n+1);st.A=new Float32Array(n+1);st.K=new Float32Array(n+1);
  let j=0;for(let i=0;i<=n;i++){const s=i*st.step;while(j<cum.length-2&&cum[j+1]<s)j++;const t=clamp((s-cum[j])/(cum[j+1]-cum[j]),0,1);st.X[i]=lerp(D[j][0],D[j+1][0],t);st.Z[i]=lerp(D[j][1],D[j+1][1],t)}
  for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1);st.A[i]=Math.atan2(st.Z[b]-st.Z[a],st.X[b]-st.X[a])}
  for(let i=0;i<=n;i++){const a=Math.max(0,i-3),b=Math.min(n,i+3);st.K[i]=wrap(st.A[b]-st.A[a])/((b-a)*st.step)}
  st.ns=st.nodes.map((_,i)=>cum[i*2*40]);
  st.edges=[];st.i=si;
  for(let i=0;i<st.nodes.length-1;i++){
   const e={id:EDGES.length,st,a:st.nodes[i],b:st.nodes[i+1],s0:st.ns[i],s1:st.ns[i+1],hw:st.hw,kind:st.kind,name:st.name};
   e.len=e.s1-e.s0;EDGES.push(e);st.edges.push(e);NODES[e.a].edges.push(e);NODES[e.b].edges.push(e);
  }
 });
}
export const EDGES=[];
build();
export const edgeOf=(a,b)=>EDGES.find(e=>(e.a===a&&e.b===b)||(e.a===b&&e.b===a));
export const H=(c,r)=>edgeOf(r*6+c,r*6+c+1), V=(c,r)=>edgeOf(r*6+c,r*6+c+6);
export function onStreet(st,s,lat=0,o={}){
 const f=clamp(s/st.step,0,st.n-.0001),i=f|0,t=f-i,a=st.A[i]+wrap(st.A[i+1]-st.A[i])*t;
 o.a=a;o.k=lerp(st.K[i],st.K[i+1],t);
 o.x=lerp(st.X[i],st.X[i+1],t)-Math.sin(a)*lat;o.z=lerp(st.Z[i],st.Z[i+1],t)+Math.cos(a)*lat;return o;
}
export const onEdge=(e,s,lat=0,o)=>onStreet(e.st,e.s0+s,lat,o);   // lat > 0 is to the right of a->b

// ---- junction trims: how far from the node an edge's own kerb starts
export const CHOWK={n:15,r:14.5,island:4.6};                       // clock tower roundabout
for(const e of EDGES)for(const k of ['a','b']){
 const other=NODES[e[k]].edges.filter(o=>o.st!==e.st);
 e['trim'+k]=e[k]===CHOWK.n?CHOWK.r-.5:Math.max(...other.map(o=>o.hw))+2.2;
}
// ---- distance field
export const G={x0:-44,z0:-52,c:.5,w:0,h:0};
G.w=Math.round((356-G.x0)/G.c);G.h=Math.round((262-G.z0)/G.c);
export const SD=new Float32Array(G.w*G.h).fill(99);
(()=>{
 const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25};
 const T=new Float32Array(SD.length),R=26;
 for(const st of STREETS){
  T.fill(99);
  for(let i=0;i<st.n;i++){
   const ax=st.X[i],az=st.Z[i],bx=st.X[i+1]-ax,bz=st.Z[i+1]-az,L2=bx*bx+bz*bz;
   const i0=Math.max(0,((Math.min(ax,ax+bx)-R-G.x0)/G.c)|0),i1=Math.min(G.w-1,((Math.max(ax,ax+bx)+R-G.x0)/G.c)|0);
   const j0=Math.max(0,((Math.min(az,az+bz)-R-G.z0)/G.c)|0),j1=Math.min(G.h-1,((Math.max(az,az+bz)+R-G.z0)/G.c)|0);
   for(let j=j0;j<=j1;j++){const pz=G.z0+j*G.c-az;for(let q=i0;q<=i1;q++){const px=G.x0+q*G.c-ax,t=clamp((px*bx+pz*bz)/L2,0,1),dx=px-bx*t,dz=pz-bz*t,d=dx*dx+dz*dz,k=j*G.w+q;if(d<T[k])T[k]=d}}
  }
  for(let k=0;k<T.length;k++){if(T[k]<98*98){const d=(T[k]===99?R:Math.sqrt(T[k]))-st.hw;SD[k]=smin(SD[k],d,5.5)}}
 }
 const c=NODES[CHOWK.n];
 for(let j=0;j<G.h;j++)for(let i=0;i<G.w;i++){const d=Math.hypot(G.x0+i*G.c-c.x,G.z0+j*G.c-c.z)-CHOWK.r;const k=j*G.w+i;if(d<20)SD[k]=smin(SD[k],d,4)}
})();
export function sd(x,z){
 const fx=clamp((x-G.x0)/G.c,0,G.w-1.001),fz=clamp((z-G.z0)/G.c,0,G.h-1.001),i=fx|0,j=fz|0,u=fx-i,v=fz-j,k=j*G.w+i;
 return (SD[k]*(1-u)+SD[k+1]*u)*(1-v)+(SD[k+G.w]*(1-u)+SD[k+G.w+1]*u)*v;
}
export function sdN(x,z,o){const h=.6,gx=sd(x+h,z)-sd(x-h,z),gz=sd(x,z+h)-sd(x,z-h),l=Math.hypot(gx,gz)||1;o.x=gx/l;o.z=gz/l;return o}

// ---- nearest centreline on each street
export function project(st,x,z){
 let best=1e9,bi=0;
 for(let i=0;i<=st.n;i+=4){const dx=st.X[i]-x,dz=st.Z[i]-z,d=dx*dx+dz*dz;if(d<best){best=d;bi=i}}
 for(let i=Math.max(0,bi-4),e=Math.min(st.n,bi+4);i<=e;i++){const dx=st.X[i]-x,dz=st.Z[i]-z,d=dx*dx+dz*dz;if(d<best){best=d;bi=i}}
 const a=st.A[bi],dx=x-st.X[bi],dz=z-st.Z[bi];
 return {st,s:clamp(bi*st.step+dx*Math.cos(a)+dz*Math.sin(a),0,st.len),lat:-dx*Math.sin(a)+dz*Math.cos(a),a,k:st.K[bi],d:Math.sqrt(best)};
}
export function where(x,z,head){            // best street for a position and heading
 let b=null,bs=1e9;
 for(const st of STREETS){const p=project(st,x,z);if(p.d>st.hw+9)continue;
  let e=wrap(p.a-head);if(Math.abs(e)>Math.PI/2)e=wrap(e+Math.PI);
  const sc=Math.max(0,p.d-st.hw)*1.5+p.d*.25+Math.abs(e)*5;if(sc<bs){bs=sc;b=p;b.err=e}}
 if(b){const st=b.st;b.edge=st.edges.find(e=>b.s<=e.s1)||st.edges[st.edges.length-1];b.es=b.s-b.edge.s0}
 return b;
}
// ---- route: list of edges with direction, from a pose to an edge position
export function route(x,z,head,tEdge,tS){
 const w=where(x,z,head);if(!w)return null;
 const e=w.edge,fwd=Math.cos(wrap(onEdge(e,w.es).a-head))>=0;
 if(e===tEdge&&(fwd?tS>=w.es-3:tS<=w.es+3))return {legs:[{e,from:w.es,to:tS}],dist:Math.abs(tS-w.es)};
 const D=new Array(NODES.length).fill(1e9),prev=[],done=[];
 D[fwd?e.b:e.a]=fwd?e.len-w.es:w.es;D[fwd?e.a:e.b]=(fwd?w.es:e.len-w.es)+45;
 for(;;){let u=-1;for(let i=0;i<D.length;i++)if(!done[i]&&D[i]<1e8&&(u<0||D[i]<D[u]))u=i;if(u<0)break;done[u]=1;
  for(const o of NODES[u].edges){const v=o.a===u?o.b:o.a,c=D[u]+o.len*(o.kind==='gali'?1.12:1)+4;if(c<D[v]){D[v]=c;prev[v]=[u,o]}}}
 const viaA=D[tEdge.a]+tS,viaB=D[tEdge.b]+tEdge.len-tS;let n=viaA<viaB?tEdge.a:tEdge.b;
 const legs=[{e:tEdge,from:viaA<viaB?0:tEdge.len,to:tS}];
 while(prev[n]){const [u,o]=prev[n];legs.unshift({e:o,from:o.a===u?0:o.len,to:o.a===u?o.len:0});n=u}
 if(!(legs[0].e===e&&legs.length>1&&false))legs.unshift({e,from:w.es,to:n===e.b?e.len:0});
 // drop a pointless there-and-back on the same edge
 if(legs.length>1&&legs[0].e===legs[1].e)legs.splice(0,2,{e,from:w.es,to:legs[1].to});
 return {legs,dist:Math.min(viaA,viaB)};
}
// Points along a route in the left-hand lane, with corners rounded
export function routePts(rt,laneFrac=.42,step=2){
 const P=[];
 rt.legs.forEach((g,i)=>{
  const dir=g.to>=g.from?1:-1,L=Math.abs(g.to-g.from),last=i===rt.legs.length-1;
  const t0=i?(dir>0?g.e.trima:g.e.trimb):0,t1=last?0:(dir>0?g.e.trimb:g.e.trima);
  const lane=-g.e.hw*laneFrac*dir;
  for(let s=t0;s<=L-t1;s+=step){const o=onEdge(g.e,g.from+dir*s,lane);P.push({x:o.x,z:o.z,a:dir>0?o.a:wrap(o.a+Math.PI),leg:i,e:g.e})}
  if(!last){const nx=rt.legs[i+1],node=dir>0?g.e.b:g.e.a;
   const nd=nx.to>=nx.from?1:-1,ns=nx.from+nd*(nd>0?nx.e.trima:nx.e.trimb);
   const A=P.length?P[P.length-1]:null,o=onEdge(nx.e,ns,-nx.e.hw*laneFrac*nd),B={x:o.x,z:o.z,a:nd>0?o.a:wrap(o.a+Math.PI)};
   if(A)curve(A,B,node,step).forEach(p=>P.push({...p,leg:i,e:null,node}));
  }
 });
 return P;
}
export function curve(A,B,node,step=2){
 const out=[];
 if(node===CHOWK.n){                       // go clockwise round the clock tower
  const c=NODES[node],R=9.4;let a0=Math.atan2(A.z-c.z,A.x-c.x),a1=Math.atan2(B.z-c.z,B.x-c.x);let d=a1-a0;while(d<.3)d+=TAU;
  if(d>TAU-.5&&d>5.6)d-=0;const n=Math.max(3,Math.ceil(d*R/step));
  for(let i=1;i<n;i++){const t=i/n,a=a0+d*t,e=Math.min(1,Math.min(t,1-t)*4),r=lerp(CHOWK.r-.5,R,smooth(0,1,e));out.push({x:c.x+Math.cos(a)*r,z:c.z+Math.sin(a)*r,a:wrap(a+Math.PI/2)})}
  return out;
 }
 const L=Math.hypot(B.x-A.x,B.z-A.z),k=L*.42,c1=[A.x+Math.cos(A.a)*k,A.z+Math.sin(A.a)*k],c2=[B.x-Math.cos(B.a)*k,B.z-Math.sin(B.a)*k],n=Math.max(2,Math.ceil(L*1.1/step));
 for(let i=1;i<n;i++){const t=i/n,u=1-t,f=(a,b,c,d)=>u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d,g=(a,b,c,d)=>3*u*u*(b-a)+6*u*t*(c-b)+3*t*t*(d-c);
  out.push({x:f(A.x,c1[0],c2[0],B.x),z:f(A.z,c1[1],c2[1],B.z),a:Math.atan2(g(A.z,c1[1],c2[1],B.z),g(A.x,c1[0],c2[0],B.x))})}
 return out;
}
// Next turn for the passenger to shout: {dir:'left'|'right'|'straight', dist, street}
export function nextTurn(rt){
 let d=0;
 for(let i=0;i<rt.legs.length-1;i++){
  const g=rt.legs[i],n=rt.legs[i+1];d+=Math.abs(g.to-g.from);
  const a=onEdge(g.e,g.to).a+(g.to>=g.from?0:Math.PI),b=onEdge(n.e,n.from).a+(n.to>=n.from?0:Math.PI),t=wrap(b-a);
  if(Math.abs(t)>.7)return {dir:Math.abs(t)>2.6?'uturn':t<0?'left':'right',dist:d,street:n.e.st,node:g.to>g.from?g.e.b:g.e.a};
 }
 return {dir:'straight',dist:d+Math.abs(rt.legs[rt.legs.length-1].to-rt.legs[rt.legs.length-1].from)};
}
