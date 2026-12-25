const T=r.town,K=r.keys,R1=()=>Math.random();r.noRender=true;
const obs=[];const out=[];const buf=[];let horn=0;
function drive(style){ // one 1/60 s decision, applied 0.2 s later
 const P=S.rp;let c={s:0,g:0,b:0,h:0};if(!P||!P.length||!S.stop){c.b=0;return c}
 const v=D.v,look=4.6+Math.max(0,v)*.6;let b=0,bd=1e9;for(let i=0;i<P.length;i++){const d=(P[i].x-D.x)**2+(P[i].z-D.z)**2;if(d<bd){bd=d;b=i}}
 let k=b;while(k<P.length-1&&Math.hypot(P[k].x-D.x,P[k].z-D.z)<look)k++;let tx=P[k].x,tz=P[k].z,ta=P[k].a;const dS=Math.hypot(S.stop.x-D.x,S.stop.z-D.z);if(dS<look+2){tx=S.stop.x;tz=S.stop.z}
 r.life.near(D,obs);let ok=false;for(const l of [0,-.8,.8,1.6,-1.6,2.4,3.2,-2.4,4]){const x=tx-Math.sin(ta)*l,z=tz+Math.cos(ta)*l;if(T.sd(x,z)>-.7)continue;const L=Math.hypot(x-D.x,z-D.z),ux=(x-D.x)/L,uz=(z-D.z)/L;let bad=false;for(const o of obs){const px=o.x+(o.vx||0)*.6-D.x,pz=o.z+(o.vz||0)*.6-D.z,f=px*ux+pz*uz,q=Math.abs(-px*uz+pz*ux);if(f>.4&&f<L+1&&q<o.r+.86){bad=true;break}}if(!bad){tx=x;tz=z;ok=true;break}}
 const e=T.wrap(Math.atan2(tz-D.z,tx-D.x)-D.a);let bend=0;for(let j=b;j<Math.min(P.length,b+6);j++)bend=Math.max(bend,Math.abs(T.wrap(P[j].a-D.a)));
 const vmax=(bend>.7?7:style.v)*(ok?1:.35);c.s=Math.abs(e)>.17?Math.sign(e):0;c.g=v<vmax?1:0;c.b=v>vmax+2.2?1:0;if(dS<3.2&&S.stop){c.g=0;c.b=v>.4?1:0}else if(dS<11&&v>4.5){c.g=0;c.b=v>6?1:0}
 for(const o of obs){const dx=o.x-D.x,dz=o.z-D.z,f=dx*Math.cos(D.a)+dz*Math.sin(D.a),q=Math.abs(-dx*Math.sin(D.a)+dz*Math.cos(D.a));if(f>.5&&f<2.2+v*.28&&q<o.r+.55&&(o.vx*Math.cos(D.a)+o.vz*Math.sin(D.a)||0)<v-1){c.g=0;c.b=1}}
 if(!ok||S.dance)c.h=1;return c}
const styles={aaji:{v:7},kids:{v:12.6},gupta:{v:12.6},matka:{v:6},tourist:{v:10},neta:{v:8},groom:{v:11},chhoti:{v:8}};
r.beginDay(FROM);let t=0,ph='',st=null,wallT=0,keysN=0,lk=0,odo=D.odo;let crash=0,oneHit=0;const t0=performance.now();
while(t<900&&S.mode==='play'){
 if(S.ph!==ph){if(S.ph==='pick'){st={ride:S.r.id,pickT:0,rideT:0,wall:0,keys:0,hop:0};odo=D.odo}if(S.ph==='haggle')r.choose(Math.random()*3|0);if(S.ph==='slip'){st.stars=S.log.at(-1).st;st.pay=S.log.at(-1).tot;st.mood=Math.round(S.mood);st.crash=S.stats.crash;st.cuts=S.stats.cut;st.bumps=S.stats.bump;st.onTime=S.limit?!S.fail:'-';st.kmh=+((D.odo-odo)/(st.pickT+st.rideT)*3.6).toFixed(1);if(S.r.pots)st.x=S.pots+' pots';if(S.bingo)st.x=Object.values(S.bingo).join('');if(S.r.puddles)st.x=S.spots+' stains';out.push(st);await new Promise(q=>setTimeout(q,20));r.next();if(S.mode!=='play')break;ph='slip';continue}ph=S.ph}
 if(S.ph==='fade'){await new Promise(q=>setTimeout(q,60));continue}
 const sty=styles[S.r&&S.r.id]||{v:9};buf.push(drive(sty));const c=buf.length>12?buf.shift():{s:0,g:0,b:0,h:0};K.ArrowLeft=c.s<0;K.ArrowRight=c.s>0;K.ArrowUp=!!c.g;K.ArrowDown=!!c.b;if(c.s!==lk){lk=c.s;st&&st.keys++}
 horn-=1/60;if(c.h&&horn<0){horn=.7;r.setHorn(true)}else if(horn<.55)r.setHorn(false);
 r.lifeStep(1/60);r.step(1/120);r.step(1/120);t+=1/60;if(st){if(S.ph==='pick')st.pickT+=1/60;if(S.ph==='ride')st.rideT+=1/60;if(D.wall>0)st.wall+=1/60}
 if(st&&st.pickT+st.rideT>240){out.push({...st,STUCK:[D.x,D.z,D.a,D.v,S.ph,S.dance?'dance':'',D.cap,JSON.stringify(K),r.life.near(D,[]).map(o=>[((o.x-D.x)*Math.cos(D.a)+(o.z-D.z)*Math.sin(D.a)).toFixed(1),(-(o.x-D.x)*Math.sin(D.a)+(o.z-D.z)*Math.cos(D.a)).toFixed(1),o.kind||(o.v?o.v.K.k:'cow'),o.r]).join(' | '),S.dance?S.dance.filter(d=>Math.hypot(d.x-D.x,d.z-D.z)<3.5).map(o=>[((o.x-D.x)*Math.cos(D.a)+(o.z-D.z)*Math.sin(D.a)).toFixed(1),(-(o.x-D.x)*Math.sin(D.a)+(o.z-D.z)*Math.cos(D.a)).toFixed(1),o.open.toFixed(1)]).join(' | '):'']});break}
}
for(const s of out)for(const k of ['pickT','rideT','wall'])s[k]=+s[k].toFixed(1);
return {out,mode:S.mode,t:Math.round(t),wallclock:Math.round((performance.now()-t0)/1000)}
