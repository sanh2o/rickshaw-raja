// A simulated keyboard player: on/off keys, 0.2 s reaction delay, imperfect aim.
import * as T from '../src/town.js';import {Drive} from '../src/drive.js';
const {clamp,wrap,EDGES,NODES,RNG}=T;
console.log('streets',T.STREETS.length,'edges',EDGES.length,'road km',(T.STREETS.reduce((a,s)=>a+s.len,0)/1000).toFixed(2));
const WH={},LOG=[];
export function run(assist,trips=40,wet=0,seed=5,dead=.11){
 const R=RNG(seed),D=new Drive();D.assist=assist;D.wet=wet;let time=0,dist=0,wall=0,hits=0,rev=0,lastS=0,jerk=0,py=0,fails=0,keys=0,lastK=0;const HZ=120;
 for(let q=0;q<trips;q++){
  const e=R.pick(EDGES),fw=R()<.5,s=e.len/2,o=T.onEdge(e,s,-e.hw*.42*(fw?1:-1));D.reset(o.x,o.z,fw?o.a:o.a+Math.PI);D.wet=wet;
  let te;do te=R.pick(EDGES);while(te===e);const ts=te.len*.5;{const r1=T.route(D.x,D.z,D.a,te,ts).dist,r2=T.route(D.x,D.z,D.a+Math.PI,te,ts).dist;if(r2<r1){const o=T.onEdge(e,s,-e.hw*.42*(fw?-1:1));D.reset(o.x,o.z,D.a+Math.PI);D.wet=wet}}
  const buf=[];let t=0,ok=false,noise=0;let rt,pts,rtT=0;
  while(t<120){
   if((rtT-=1/60)<=0){rtT=.4;rt=T.route(D.x,D.z,D.a,te,ts);pts=T.routePts(rt)}
   // look at a spot down the road
   const look=4.5+D.v*.62;let bi=0,bd=1e9;pts.forEach((p,i)=>{const d=Math.hypot(p.x-D.x,p.z-D.z);if(d<bd){bd=d;bi=i}});
   let k=bi;while(k<pts.length-1&&Math.hypot(pts[k].x-D.x,pts[k].z-D.z)<look)k++;
   if(R()<.02)noise=R.r(-.05,.05);
   const err=wrap(Math.atan2(pts[k].z-D.z,pts[k].x-D.x)-D.a)+noise;
   // slow for a sharp bend ahead
   let bend=0;for(let j=bi;j<Math.min(pts.length,bi+8);j++)bend=Math.max(bend,Math.abs(wrap(pts[j].a-D.a)));
   const cmd={steer:Math.abs(err)>dead?Math.sign(err):0,gas:!(bend>.7&&D.v>7.5)?1:0,brake:bend>.9&&D.v>8.5?1:0};
   buf.push(cmd);const c=buf.length>12?buf.shift():{steer:0,gas:0,brake:0};
   if(c.steer!==lastK){keys++;lastK=c.steer}
   for(let i=0;i<HZ/60;i++){D.step(1/HZ,c,[],(k,p)=>{hits++});jerk+=Math.abs(D.yaw-py);py=D.yaw}
   if(D.wall>0&&!D._w&&assist===1&&!wet&&LOG.length<14)LOG.push([D.road.st.name,'v',D.v.toFixed(1),'roadErr',D.road.err.toFixed(2),'lat',D.road.lat.toFixed(1),'steer',c.steer,'leg',rt.legs.length,'t',t.toFixed(1),'nextTurn',T.nextTurn(rt).dir,T.nextTurn(rt).dist.toFixed(0)].join(' '));D._w=D.wall>0;
   if(D.wall>0){wall+=1/60;const w=T.where(D.x,D.z,D.a),nd=Math.min(...NODES.map(n=>Math.hypot(n.x-D.x,n.z-D.z)));const key=w.st.kind+(nd<14?'-corner':'-mid')+(c.steer?'-steering':'-free');WH[key]=(WH[key]||0)+1/60}if(D.v<-.1)rev+=1/60;
   t+=1/60;time+=1/60;dist+=D.v/60;
   const g=T.onEdge(te,ts);if(Math.hypot(g.x-D.x,g.z-D.z)<te.hw+1){ok=true;break}
  }
  if(!ok)fails++;
 }
 return {assist,trips,fails,avg_kmh:+(dist/time*3.6).toFixed(1),wall_pct:+(wall/time*100).toFixed(1),hard_hits_per_min:+(hits/time*60).toFixed(2),wobble_rad_per_100m:+(jerk/dist*100).toFixed(1),keys_per_min:+(keys/time*60).toFixed(0)};
}
console.table([run(0),run(1),run(0,40,0,5,.2),run(1,40,0,5,.2),run(1,40,1,5,.2)]);
console.log(LOG.join('\n'));console.log(Object.fromEntries(Object.entries(WH).map(([k,v])=>[k,+v.toFixed(1)])));
{let m=0;for(const st of T.STREETS){for(const dir of [1,-1]){const D=new Drive(),o=T.onStreet(st,dir>0?14:st.len-14,-st.hw*.4*dir);D.reset(o.x,o.z,dir>0?o.a:o.a+Math.PI);let mx=0,t=0;const L0=T.project(st,D.x,D.z).lat;while(t<30&&T.project(st,D.x,D.z).s*dir<(dir>0?st.len-14:-14)){D.step(1/120,{gas:.7,brake:0,steer:0},[]);t+=1/120;mx=Math.max(mx,Math.abs(T.project(st,D.x,D.z).lat-L0))}m=Math.max(m,mx);console.log(st.name,dir,'hands-free drift',mx.toFixed(2),'m, time',t.toFixed(0))}}}
// single feel numbers
{const D=new Drive();const e=T.H(1,4),o=T.onEdge(e,8,-2);D.assist=0;D.reset(o.x,o.z,o.a);let t=0,t30=0;while(t<6){D.step(1/120,{gas:1,brake:0,steer:0},[]);t+=1/120;if(!t30&&D.v*3.6>30)t30=t}console.log('0-30 km/h',t30.toFixed(2),'s; top',(D.v*3.6).toFixed(1));}
{const D=new Drive();const e=T.H(1,4),o=T.onEdge(e,20,-1);D.reset(o.x,o.z,o.a);D.v=9;let t=0;const p0=T.project(e.st,D.x,D.z).lat;while(t<1.5){D.step(1/120,{gas:1,brake:0,steer:t<.12?1:0},[]);t+=1/120}const p=T.project(e.st,D.x,D.z);console.log('0.12 s tap at 32 km/h: moves',(p.lat-p0).toFixed(2),'m sideways; heading left over',(wrap(p.a-D.a)*57.3).toFixed(1),'deg')}
