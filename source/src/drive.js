// How the auto drives. Goals: a short key tap is a small lane nudge, letting go
// straightens you along the street, a held key makes a clean corner, and touching
// a wall or a cart makes you slide along it instead of stopping dead.
import {clamp,lerp,wrap,damp,smooth,sd,sdN,where,NODES,CHOWK} from './town.js';
export const VMAX=12.6;                       // 45 km/h: flat out for an auto
export const R_BODY=.64, HALF=.68;            // two circles make the body
const N={x:0,z:0};
export const turnRadius=v=>{v=Math.abs(v);return v<2?2.5:v<6?lerp(2.5,5,(v-2)/4):v<9?lerp(5,8.6,(v-6)/3):lerp(8.6,15,(v-9)/3.6)};
export class Drive{
 constructor(){this.assist=1;this.reset(0,0,0)}
 reset(x,z,a){Object.assign(this,{x,z,a,v:0,steer:0,yaw:0,revT:0,free:0,acc:0,lat:0,wall:0,road:null,roadT:0,
  heave:0,hv:0,pitch:0,pv:0,roll:0,rv:0,hit:0,wet:0,braking:false,odo:0,slow:0,cap:VMAX,stuck:0,follow:0,hold:0,holdSt:null,chowk:null});this.px=x;this.pz=z;this.pa=a}
 // inp: {gas:0..1, brake:0..1, steer:-1..1, analog:bool}; obs: [{x,z,r,vx,vz,ref}] near the auto
 step(dt,inp,obs,onHit){
  this.px=this.x;this.pz=this.z;this.pa=this.a;
  const v0=this.v,av=Math.abs(this.v);
  // --- steering input
  const want=clamp(inp.steer,-1,1);
  if(inp.analog)this.steer=damp(this.steer,want,16,dt);
  else{const against=want*this.steer<0,rate=want===0?6.5:against?10:3.8,d=want-this.steer;
   if(want&&want*this.steer<.28)this.steer=want*.28;else this.steer+=clamp(d,-rate*dt,rate*dt)}   // answers at once, then builds
  const eff=Math.sign(this.steer)*Math.pow(Math.abs(this.steer),1.2);
  // --- engine and brakes
  const slip=1-this.wet*.3,cap=Math.min(this.cap,lerp(VMAX,5.6,Math.pow(Math.abs(eff),1.6)));
  this.braking=false;
  if(inp.brake>.05){
   if(this.v>.15){this.v=Math.max(0,this.v-11*inp.brake*slip*dt);this.revT=.16;this.braking=true}
   else if((this.revT-=dt)<=0)this.v=Math.max(-3.2,this.v-4*inp.brake*dt);
   else this.v=0;
  }else if(inp.gas>.05){
   if(this.v<0){this.v=Math.min(0,this.v+12*dt)}
   else if(this.v<cap)this.v=Math.min(cap,this.v+(6.2*(1-Math.pow(this.v/(VMAX*1.06),2))+.25)*inp.gas*slip*dt);
   else this.v=Math.max(cap,this.v-(4+(this.v-cap)*2.2)*dt);
  }else{const c=(1.5+av*.16)*dt;this.v=Math.abs(this.v)<c?0:this.v-Math.sign(this.v)*c}
  // --- ease off behind whatever is dead ahead, the way any driver does
  this.follow=0;
  if(this.assist>.2&&this.v>0){const co=Math.cos(this.a),si=Math.sin(this.a);let lim=99;
   for(const o of obs){const dx=o.x-this.x,dz=o.z-this.z,f=dx*co+dz*si,l=Math.abs(-dx*si+dz*co);if(f<.6||l>o.r+R_BODY*(Math.abs(want)>.3?.45:.72))continue;
    const ov=Math.max(0,(o.vx||0)*co+(o.vz||0)*si),gap=f-o.r-HALF-R_BODY-.22,q=ov+Math.sqrt(Math.max(0,2*7.5*gap));if(q<lim)lim=q}
   if(this.v>lim){this.v=Math.max(lim,this.v-10.5*slip*dt);this.braking=true;this.follow=1}else if(lim<1.2)this.follow=1}
  // --- turn
  let yaw=this.v/turnRadius(this.v)*eff;
  if(av<1.2&&(inp.gas>.05||inp.brake>.05)&&Math.abs(eff)>.2)yaw+=eff*.95*(1-av/1.2)*(this.v<0?-1:1); // paddle the nose round when stopped
  // --- help: line up with the street once the key is released
  this.roadT-=dt;if(this.roadT<=0||!this.road){this.road=where(this.x,this.z,this.a);this.roadT=.05}
  const idle=Math.abs(want)<.12;this.free=idle?Math.min(1,this.free+dt*2.6):0;
  let help=0;const rd=this.road;
  if(this.assist>0&&this.v>1.2&&rd){
   let ra=rd.a;if(Math.cos(ra-this.a)<0)ra+=Math.PI;
   const e=wrap(ra-this.a),kk=Math.cos(rd.a-this.a)<0?-rd.k:rd.k;
   const c=NODES[CHOWK.n],nearC=Math.hypot(this.x-c.x,this.z-c.z);
   if(nearC<CHOWK.r+1&&nearC>CHOWK.island){          // follow the roundabout
    if(this.chowk==null||!idle)this.chowk=!idle?this.a:ra;           // the way you were heading
    const at=Math.atan2(this.z-c.z,this.x-c.x),left=wrap(this.chowk-at);     // angle still to go round
    const past=left<.62&&left>-1.2,R=9.2;
    let tgt;
    if(past)tgt=this.chowk+clamp(left*.5,-.4,.25)*.6;                      // peel off, straight on
    else tgt=at+Math.PI/2+clamp((nearC-R)*.16,-.7,.7);                    // round the tower, clockwise
    const ec=wrap(tgt-this.a);if(Math.abs(ec)<1.5)help=this.free*(clamp(ec*3.4,-1.35,1.35)+(past?0:this.v/R*.85));
   }else if(this.chowk=null,Math.abs(e)<.85&&rd.d<rd.st.hw+2){
    // keep the line you chose: hold the same distance from the middle of the street
    const side=Math.cos(rd.a-this.a)<0?-1:1,lat=rd.lat*side;
    if(this.free<.35||this.holdSt!==rd.st||Math.abs(e)>.2){this.hold=lat+Math.sin(-e)*this.v*.95;this.holdSt=rd.st}
    this.hold=clamp(this.hold,-rd.st.hw+1.15,rd.st.hw-1.15);
    const off=this.free<.35?0:clamp((this.hold-lat)*.22,-.16,.16);
    help=this.free*(clamp((e+off)*3,-.95,.95)+kk*this.v*(1-Math.abs(e)));
   }
   // feel for the kerb ahead and lean away from it
   const co=Math.cos(this.a),si=Math.sin(this.a),t=1.1+this.v*.42;
   const fx=this.x+co*t,fz=this.z+si*t,d=sd(fx,fz);
   if(d>-1.15){sdN(fx,fz,N);const into=co*N.x+si*N.z;if(into>.04){const side=co*N.z-si*N.x; // >0: wall on the right
     help-=Math.sign(side||1)*smooth(-1.15,.6,d)*clamp(into*2.2,.25,1)*this.v*.2*(idle?1:want*side>0?.55:.2)}}
   // turn a would-be clip into a near miss
   for(const o of obs){const dx=o.x-this.x,dz=o.z-this.z,f=dx*co+dz*si,l=-dx*si+dz*co,C=o.r+R_BODY+.12;
    if(f>.3&&f<2.5+this.v*.7&&Math.abs(l)<C&&Math.abs(l)>C-.75)help-=Math.sign(l)*(C-Math.abs(l))/.75*.34*Math.min(1,this.v/5)*(idle?1:.5)}
  }
  yaw+=help*this.assist;
  this.yaw=damp(this.yaw,yaw,13-this.wet*4,dt);
  this.a+=this.yaw*dt;
  this.x+=Math.cos(this.a)*this.v*dt;this.z+=Math.sin(this.a)*this.v*dt;this.odo+=Math.abs(this.v)*dt;
  // --- walls, then things
  this.hit=Math.max(0,this.hit-dt);this.wall=Math.max(0,this.wall-dt*4);
  for(let pass=0;pass<2;pass++){
   for(const s of [1,-1]){
    const cx=this.x+Math.cos(this.a)*HALF*s,cz=this.z+Math.sin(this.a)*HALF*s;
    const pen=sd(cx,cz)+R_BODY-.32;                       // tyres may kiss the kerb
    if(pen>0){sdN(cx,cz,N);this.contact(-N.x,-N.z,pen,s,0,0,dt,'wall',null,onHit)}
    const c=NODES[CHOWK.n],dx=cx-c.x,dz=cz-c.z,dd=Math.hypot(dx,dz);
    if(dd<CHOWK.island+R_BODY)this.contact(dx/dd,dz/dd,CHOWK.island+R_BODY-dd,s,0,0,dt,'wall',null,onHit);
    for(const o of obs){const ox=cx-o.x,oz=cz-o.z,m=o.r+R_BODY,q=ox*ox+oz*oz;if(q<m*m&&q>1e-6){const l=Math.sqrt(q);
      const give=o.give||0;if(give&&o.push)o.push(-ox/l*(m-l)*give,-oz/l*(m-l)*give);
      this.contact(ox/l,oz/l,(m-l)*(1-give),s,o.vx||0,o.vz||0,dt,'thing',o,onHit)}}
   }
  }
  // --- body on its springs
  this.acc=damp(this.acc,(this.v-v0)/dt,12,dt);this.lat=damp(this.lat,this.v*this.yaw,10,dt);
  this.hv+=(-150*this.heave-11*this.hv)*dt;this.heave+=this.hv*dt;
  this.pv+=((-this.acc*.0062-this.pitch)*110-11*this.pv)*dt;this.pitch+=this.pv*dt;
  this.rv+=((-this.lat*.0115-this.roll)*95-9.5*this.rv)*dt;this.roll+=this.rv*dt;
 }
 contact(nx,nz,pen,s,ovx,ovz,dt,kind,o,onHit){
  this.x+=nx*pen;this.z+=nz*pen;
  const co=Math.cos(this.a),si=Math.sin(this.a),d=this.v<0?-1:1;
  const into=-((co*this.v-ovx)*nx+(si*this.v-ovz)*nz);if(into<=0)return;
  const sinA=clamp(-(co*nx+si*nz)*d,0,1),turn=Math.sign(co*nz-si*nx)||1;
  if(sinA>.82&&into>.8){                                   // square hit: a soft bounce
   if(this.hit<=0&&onHit)onHit(kind,into,o);this.hit=.5;
   const ov=ovx*co+ovz*si;this.v=clamp(ov-(this.v-ov)*.18,-1.6,12);this.hv-=Math.min(into,6)*.04;
  }else{                                                   // glancing: slide along
   if(s*d>0)this.a+=turn*d*clamp(sinA*9+.5,0,5)*dt;
   this.v-=d*Math.min(Math.abs(this.v),into*4.2*dt*(kind==='wall'?1:1.3));
   if(kind==='wall')this.wall=1;
   if(into>1.6&&this.hit<=0){if(onHit)onHit(kind,into,o);this.hit=.5}
  }
 }
 jolt(p){this.hv+=p;this.pv+=p*.22;this.rv+=(Math.random()-.5)*p*.5}
 pose(t,o){o.x=lerp(this.px,this.x,t);o.z=lerp(this.pz,this.z,t);o.a=this.pa+wrap(this.a-this.pa)*t;return o}
}
