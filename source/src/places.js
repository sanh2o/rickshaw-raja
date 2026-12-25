// Where things are. side: +1 = right of the edge's a->b direction, -1 = left.
// For across streets (H) +1 is south; for down streets (V) +1 is west.
import {H,V,onEdge,TAU} from './town.js';
export const WALK={main:1.9,bazaar:1.35,gali:.6};
const P=(id,e,side,t,w,set=0)=>({id,e,side,s:e.len*t,w,set});
export const PLACES={
 stand:P('stand',H(2,4),-1,.5,15),
 phool:P('phool',H(1,4),1,.6,0),
 temple:P('temple',V(0,2),1,.5,26,3),
 wada:P('wada',H(0,2),-1,.55,0),
 school:P('school',V(5,1),-1,.52,30,1),
 office:P('office',V(5,2),1,.5,0),
 station:P('station',H(2,0),-1,.5,46,3),
 kumbhar:P('kumbhar',V(0,0),1,.5,18,0),
 hotel:P('hotel',V(3,1),1,.42,13,0),
 tower:P('tower',H(3,2),1,.62,0),
 cinema:P('cinema',H(4,2),-1,.5,22,0),
 karyalay:P('karyalay',H(1,4),-1,.42,20,1),
 tuition:P('tuition',V(5,0),1,.5,8,0),
 jalebi:P('jalebi',H(3,2),1,.32,0),
 home:P('home',H(3,4),-1,.55,20,0),
 mandai:P('mandai',H(1,1),1,.5,0),
};
// Stopping spot on the left for someone arriving in direction dir (+1 = a->b), and where the passenger waits
export function spot(p,dir){const side=-dir,o=onEdge(p.e,p.s,side*(p.e.hw-1.5)),k=onEdge(p.e,p.s,side*(p.e.hw+.75));return {id:p.id,e:p.e,s:p.s,dir,x:o.x,z:o.z,a:dir>0?o.a:o.a+Math.PI,wx:k.x,wz:k.z,wa:dir>0?o.a+Math.PI/2:o.a-Math.PI/2}}
for(const p of Object.values(PLACES)){const q=spot(p,-p.side);for(const k of ['x','z','a','wx','wz','wa','dir'])p[k]=q[k]}
// bumps: [edge, fraction along, lateral fraction of half width, radius]
export const HOLES=[[H(1,4),.2,-.45,.8],[H(0,4),.55,.4,.9],[V(0,3),.4,-.4,.75],[V(0,1),.6,.35,.8],[H(0,2),.72,-.4,.9],[H(1,2),.4,.45,.85],[H(3,2),.75,-.35,.9],[H(4,2),.3,.4,.8],[V(5,2),.3,.4,.9],[V(5,0),.35,-.45,.8],[H(3,0),.5,-.4,.95],[H(1,0),.45,.35,.9],[H(0,0),.6,-.45,.9],[V(3,0),.45,.4,.8],[V(3,1),.72,-.4,.85],[V(3,2),.6,-.45,.9],[V(3,3),.35,.4,.8],[H(3,4),.25,.42,.9],[H(2,1),.35,-.3,.8],[H(4,1),.6,.3,.7],[V(1,1),.5,-.3,.7],[V(1,2),.35,.35,.7],[V(4,1),.5,0,.6],[H(2,3),.45,0,.6],[H(4,4),.6,-.35,.9]]
 .map(([e,t,l,r])=>{const o=onEdge(e,e.len*t,l*e.hw);return {x:o.x,z:o.z,r,a:o.a,e}});
export const BREAKERS=[[V(5,1),.3],[V(5,1),.76],[V(0,2),.25],[H(3,4),.82],[H(2,0),.2],[V(3,3),.7],[H(1,1),.5]]
 .map(([e,t])=>{const o=onEdge(e,e.len*t);return {x:o.x,z:o.z,a:o.a,hw:e.hw,e}});
export const TOWN='Bombabomb Peth';
