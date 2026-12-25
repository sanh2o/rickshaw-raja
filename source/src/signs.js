import {canvas,tex} from './gfx.js';import {RNG} from './town.js';
// [shop art cell, Marathi, English, background, text]
export const SHOPS=[
[0,'श्री गणेश किराणा','GENERAL STORES','#c8261c','#fff3c4'],[0,'आपला किराणा','UDHAAR BAND HAI','#f2b20c','#7a1010'],[0,'जोशी आणि पुत्र','SINCE 1952. SAME RATES (NO)','#0d6b57','#ffe9a6'],
[1,'पैठणी घर','PAITHANI & SILK','#7a1f7c','#ffd84a'],[1,'रूपकला साडी सेंटर','FIXED RATE. DON\'T EVEN TRY.','#d81f6a','#ffffff'],[1,'शुभम वस्त्रालय','SUITING SHIRTING','#123a8c','#ffe14d'],
[2,'गोड बोला मिठाई','SWEETS & FARSAN','#e8590c','#fff6d6'],[2,'काका पेढेवाले','FAMOUS SINCE KAKA','#f7c21a','#8a1111'],[2,'बाकरवडी भवन','SOLD OUT BY 11 AM','#a3140f','#ffdf6b'],
[3,'हॅलो मोबाईल','COVER · CHARGER · GYAAN','#0b57b0','#ffffff'],[3,'स्मार्ट पॉइंट','WE REPAIR. YOU PRAY.','#111827','#5ef2c0'],
[4,'विश्वकर्मा हार्डवेअर','PAINTS & PIPES','#1d3f72','#ffd23f'],[4,'लोखंडे अँड सन्स','NUTS. ALSO BOLTS.','#b91c1c','#ffffff'],
[5,'ताजी फळे','FRESH FRUITS','#1b7a34','#fff27a'],[5,'आंबा एक्सप्रेस','REAL HAPUS. TRUST ME.','#f59f00','#7a1f05'],
[6,'१ ते ४ बंद','CLOSED 1 TO 4. ALWAYS.','#e9e2cf','#a11212'],[6,'लवकरच येत आहे','COMING SOON SINCE 1998','#0f5d73','#ffe9b0'],
[7,'परफेक्ट टेलर्स','READY TOMORROW (SINCE MONDAY)','#3b2a7a','#ffe066'],[7,'न्यू स्टाईल टेलर','LADIES · GENTS · CONFUSED','#c2255c','#fff'],
[8,'संजीवनी मेडिकल','24 HRS (EXCEPT NIGHTS)','#0a7d55','#ffffff'],[8,'गुणकारी मेडिकल','WE CAN READ HANDWRITING','#ffffff','#c1121f'],
[9,'राजा पान मंदिर','MEETHA · SAADA · GOSSIP','#0c6b3c','#ffd43b'],[9,'रंगीला पान','COLOUR GUARANTEED','#a4133c','#ffe5a0'],
[10,'कोल्हापुरी चप्पल','BOTH FEET AVAILABLE','#5b3312','#ffd27a'],[10,'पायताण','GENUINE LEATHER, GENUINE NOISE','#f1c40f','#4a1b05'],
[11,'भांडण भांडी','LOUD & DURABLE UTENSILS','#22577a','#ffffff'],[11,'तांबा पितळ','COPPER & BRASS','#8a3b12','#ffe0a3'],
[12,'अमृततुल्य','CHAI · BUN MASKA','#b3541e','#fff1cc'],[12,'कटिंग कट्टा','HALF CHAI, FULL GOSSIP','#134e4a','#fde68a'],
[13,'सरस्वती बुक डेपो','2ND HAND, 1ST CLASS','#1e3a8a','#fff'],[13,'विद्या पुस्तकालय','GUIDES · SURE QUESTIONS','#b45309','#fff7d6'],
[14,'स्टायलो हेअर कट','HERO CUT ₹60','#111','#ff5db1'],[14,'मॉडर्न सलून','NO POLITICAL DISCUSSION','#0369a1','#fff'],
[15,'सुवर्ण ज्वेलर्स','22K SINCE 1931','#6b0f1a','#ffd700'],[15,'लखलख ज्वेलर्स','LOOK. DON\'T TOUCH.','#14213d','#fca311'],
];
export const SPECIAL={
 station:['बोंबाबोंब पेठ जं.','BOMBABOMB PETH JN.','#f7c600','#111'],temple:['॥ श्री गणेश मंदिर ॥','PLEASE LEAVE EGO WITH SHOES','#b3261e','#ffe9a8'],
 school:['ज्ञान मंदिर शाळा','SILENCE IS (NOT) GOLDEN','#1e4fa3','#fff'],cinema:['नटराज टॉकीज','AC* · DOLBY* · SAMOSA','#7b0f3a','#ffdf5e'],
 karyalay:['शुभमंगल कार्यालय','WEDDINGS · 2000 RELATIVES MAX','#8f1239','#ffd766'],hotel:['हॉटेल वेटिंग','PURE VEG · 40 MIN','#0f766e','#fff7c2'],
 tuition:['आईनस्टाईन क्लासेस','99% GUARANTEE · 1% GRAVITY','#312e81','#fde047'],jalebi:['काका जलेबीवाले','STRAIGHT PEOPLE, ROUND JALEBI','#ea580c','#fff4cf'],
 stand:['रिक्षा स्टँड','NAHI JAYENGE · SPEAK SOFTLY','#f5c518','#151515'],kumbhar:['कुंभारवाडा','POTS. PLEASE BREATHE GENTLY.','#9a4b22','#ffe6c0'],
 chai:['गुरुकृपा टी हाऊस','CUTTING ₹10 · ADVICE FREE','#7c2d12','#fde68a'],home:['सुखनिवास चाळ','ESTD. 1938 · STILL STANDING','#e6d3a3','#6b1d1d'],
 phool:['फुलवाला','FRESH FLOWERS','#be185d','#fff'],office:['सेवा कार्यालय','COME BACK TOMORROW','#e8e4d8','#1f2937'],
};
export const PATYA=['गाडी लावू नये.|हवा सोडली जाईल.|पंप मिळणार नाही.','पत्ता विचारण्यासाठी|थांबू नये.|आम्हालाही माहीत नाही.','बेल एकदाच वाजवावी.|आम्ही बहिरे नाही.','चहा मिळेल.|सल्ला मिळणार नाही.','येथे थुंकू नये.|संस्कार दिसतात.','१ ते ४ झोपेची वेळ.|भूकंप आला तरी|उठवू नये.','फुले तोडू नयेत.|काटे आमचे आहेत.','उधार उद्या मिळेल.|(ही पाटी रोज असते)'];
export let SG={shop:[],sp:{},pati:[],st:{},poster:[],ad:[]};
export function signAtlas(S,streets){
 const W=4096,HT=5120,[c,x]=canvas(W*S,HT*S),R=RNG(21);x.scale(S,S);x.fillStyle='#d8c39a';x.fillRect(0,0,W,HT);
 let px=4,py=4,rh=0;
 const pack=(w,h,draw)=>{if(px+w+4>W){px=4;py+=rh+6;rh=0}const X=px,Y=py;px+=w+6;rh=Math.max(rh,h);if(py+h>HT)console.warn('sign atlas full');x.save();x.beginPath();x.rect(X,Y,w,h);x.clip();x.translate(X,Y);draw(w,h);x.restore();const q=1.5;return [(X+q)/W,1-(Y+h-q)/HT,(X+w-q)/W,1-(Y+q)/HT]};
 const fit=(t,font,max,sz)=>{do{x.font=font.replace('$',sz);sz-=2}while(x.measureText(t).width>max&&sz>10);return sz+2};
 const wear=(w,h,a=.12)=>{for(let i=0;i<40;i++){x.fillStyle=R()<.5?`rgba(60,35,15,${R()*a})`:`rgba(255,245,220,${R()*a})`;x.beginPath();x.ellipse(R()*w,R()*h,R()*90,R()*16,0,0,7);x.fill()}const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.12)');g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.26)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(70,40,15,.25)';x.lineWidth=3;for(let i=0;i<5;i++){const a=R()*w;x.beginPath();x.moveTo(a,0);x.lineTo(a+R.r(-6,6),h*R.r(.2,.9));x.stroke()}};
 const board=([mr,en,bg,fg],k)=>(w,h)=>{
  x.fillStyle=bg;x.fillRect(0,0,w,h);
  if(k%3===0){x.fillStyle='rgba(255,255,255,.1)';for(let i=-2;i<14;i++){x.beginPath();x.moveTo(i*90,h);x.lineTo(i*90+45,h);x.lineTo(i*90+165,0);x.lineTo(i*90+120,0);x.fill()}}
  if(k%3===1){const g=x.createRadialGradient(w/2,h/2,20,w/2,h/2,w*.6);g.addColorStop(0,'rgba(255,255,255,.22)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,w,h)}
  x.strokeStyle=fg;x.lineWidth=7;x.strokeRect(11,11,w-22,h-22);x.lineWidth=2.5;x.strokeRect(21,21,w-42,h-42);
  x.fillStyle=fg;for(const [a,b] of [[34,34],[w-34,34],[34,h-34],[w-34,h-34]]){x.beginPath();x.arc(a,b,7,0,7);x.fill()}
  x.textAlign='center';x.textBaseline='alphabetic';
  const s=fit(mr,'800 $px "Baloo 2"',w-110,k%2?128:136);x.fillStyle='rgba(0,0,0,.42)';x.fillText(mr,w/2+6,h*.6+7);x.fillStyle=fg;x.fillText(mr,w/2,h*.6);
  fit(en,'700 $px "Baloo 2"',w-130,44);x.fillText(en,w/2,h*.86);wear(w,h)};
 SHOPS.forEach((s,i)=>SG.shop.push({cat:s[0],uv:pack(1010,226,board(s.slice(1),i)),bg:s[3]}));
 let i=0;for(const k in SPECIAL)SG.sp[k]={uv:pack(1010,226,board(SPECIAL[k],++i)),bg:SPECIAL[k][2]};
 for(const t of PATYA)SG.pati.push(pack(500,330,(w,h)=>{x.fillStyle='#f4ecd8';x.fillRect(0,0,w,h);x.strokeStyle='#8c1c13';x.lineWidth=10;x.strokeRect(10,10,w-20,h-20);const L=t.split('|');x.fillStyle='#8c1c13';x.textAlign='center';L.forEach((l,j)=>{fit(l,'700 $px Mukta',w-60,L.length>2?62:74);x.fillText(l,w/2,h/2+(j-(L.length-1)/2)*(L.length>2?84:100)+22)});wear(w,h,.1)}));
 for(const s of streets)SG.st[s.name]=pack(500,150,(w,h)=>{x.fillStyle='#0b4f9c';x.fillRect(0,0,w,h);x.strokeStyle='#fff';x.lineWidth=6;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#fff';x.textAlign='center';fit(s.mr,'800 $px "Baloo 2"',w-50,72);x.fillText(s.mr,w/2,78);fit(s.name,'700 $px "Baloo 2"',w-50,38);x.fillText(s.name.toUpperCase(),w/2,124);wear(w,h,.08)});
 // film poster, painted: hero, auto, villain sky
 SG.poster.push(pack(1010,560,(w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#ffb703');g.addColorStop(.5,'#e63946');g.addColorStop(1,'#3a0ca3');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let k=0;k<26;k++){x.fillStyle=k%2?'rgba(255,240,180,.17)':'rgba(120,0,40,.12)';x.beginPath();x.moveTo(720,250);const a=k/26*6.283;x.lineTo(720+Math.cos(a)*1300,250+Math.sin(a)*1300);x.lineTo(720+Math.cos(a+.24)*1300,250+Math.sin(a+.24)*1300);x.fill()}
  // hero
  x.save();x.translate(720,250);x.fillStyle='#2b1206';x.beginPath();x.ellipse(0,-92,138,112,0,0,7);x.fill();x.fillStyle='#b8713e';x.beginPath();x.ellipse(0,0,112,142,0,0,7);x.fill();x.fillStyle='#2b1206';x.beginPath();x.ellipse(-10,-108,128,66,-.12,0,7);x.fill();x.fillStyle='#c5162e';x.beginPath();x.moveTo(-210,330);x.quadraticCurveTo(-170,130,-50,128);x.lineTo(50,128);x.quadraticCurveTo(170,130,210,330);x.fill();x.fillStyle='#111';x.fillRect(-88,-32,76,44);x.fillRect(12,-32,76,44);x.fillRect(-20,-26,40,10);x.fillStyle='rgba(255,255,255,.5)';x.fillRect(-78,-26,18,30);x.fillRect(22,-26,18,30);x.fillStyle='#1a0a04';x.beginPath();x.ellipse(-28,56,42,14,.25,0,7);x.ellipse(28,56,42,14,-.25,0,7);x.fill();x.strokeStyle='#fff';x.lineWidth=9;x.beginPath();x.arc(0,60,40,.35,2.8);x.stroke();x.restore();
  x.textAlign='left';x.lineJoin='round';x.font='800 128px "Baloo 2"';for(const [t,Y,f] of [['फिर से',170,'#fff'],['रिक्षा ४',320,'#ffe14d']]){x.strokeStyle='#23012e';x.lineWidth=26;x.strokeText(t,46,Y);x.fillStyle=f;x.fillText(t,46,Y)}
  x.font='800 50px "Baloo 2"';x.strokeStyle='#23012e';x.lineWidth=14;for(const [t,Y] of [['THIS TIME, METER SE.',410],['Housefull. 3rd week.',474]]){x.strokeText(t,48,Y);x.fillStyle='#fff';x.fillText(t,48,Y)}wear(w,h,.08)}));
 for(const [a,b,bg,fg] of [['जाई साबण','धुवा. विसरा. पुन्हा धुवा.','#f8f3df','#1d4ed8'],['हत्ती छाप सिमेंट','भिंत पडेल, जाहिरात नाही','#e4572e','#fff8dc'],['डोंगरे चहा','झोप उडाली? पैसे परत नाही','#14532d','#fde047']])SG.ad.push(pack(1000,520,(w,h)=>{x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle=fg;x.textAlign='center';fit(a,'800 $px "Baloo 2"',w-90,190);x.fillText(a,w/2,h*.52);fit(b,'700 $px Mukta',w-90,70);x.fillText(b,w/2,h*.8);wear(w,h,.35)}));
 return tex(c);
}
// Decals on the road: 4 x 4 cells
export const D={hole:0,manhole:1,zebra:2,dash:3,puddle:4,paan:5,patch:6,pool:7,petals:8,slow:9,breaker:10,rangoli:11,arrow:12,litter:13,oil:14,blob:15};
export function decalAtlas(){
 const n=2048,q=512,[c,x]=canvas(n),R=RNG(5);
 const at=(i,f)=>{x.save();x.beginPath();x.rect((i%4)*q,((i/4)|0)*q,q,q);x.clip();x.translate((i%4)*q+q/2,((i/4)|0)*q+q/2);f();x.restore()};
 const blob=(r,j,f)=>{x.beginPath();for(let k=0;k<=26;k++){const a=k/26*6.283,rr=r*(1+Math.sin(a*3+j)*.12+Math.sin(a*7+j*2)*.07);x.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}x.closePath();x.fillStyle=f;x.fill()};
 at(D.hole,()=>{blob(222,1,'rgba(150,120,86,.5)');blob(200,1,'rgba(92,72,54,.95)');blob(172,1.3,'rgba(38,29,24,1)');x.translate(6,14);blob(134,1.6,'rgba(18,14,14,1)');for(let i=0;i<46;i++){const a=R()*6.3,r=R.r(150,235);x.fillStyle=R()<.5?'#6b5a49':'#8c7a66';x.beginPath();x.arc(Math.cos(a)*r,Math.sin(a)*r,R.r(3,11),0,7);x.fill()}});
 at(D.manhole,()=>{x.fillStyle='#3a3533';x.beginPath();x.arc(0,0,190,0,7);x.fill();x.strokeStyle='#5f5751';x.lineWidth=12;x.stroke();x.fillStyle='#575049';for(let i=-4;i<5;i++)for(let j=-4;j<5;j++)if(i*i+j*j<19)x.fillRect(i*36-13,j*36-13,24,24)});
 at(D.zebra,()=>{for(let i=0;i<5;i++){x.fillStyle=`rgba(236,230,212,${R.r(.7,.86)})`;x.fillRect(-250+i*104,-256,60,512)}for(let i=0;i<90;i++){x.globalCompositeOperation='destination-out';x.fillStyle=`rgba(0,0,0,${R()*.6})`;x.beginPath();x.ellipse(R.r(-256,256),R.r(-256,256),R()*34,R()*12,R()*3,0,7);x.fill()}});
 at(D.dash,()=>{x.fillStyle='rgba(238,226,190,.82)';x.fillRect(-250,-60,500,120);x.globalCompositeOperation='destination-out';for(let i=0;i<50;i++){x.fillStyle=`rgba(0,0,0,${R()*.7})`;x.beginPath();x.ellipse(R.r(-256,256),R.r(-70,70),R()*36,R()*9,0,0,7);x.fill()}});
 at(D.puddle,()=>{blob(232,2.2,'rgba(70,58,44,.42)');blob(210,2.2,'rgba(104,96,86,.9)');const g=x.createLinearGradient(-150,-150,150,170);g.addColorStop(0,'rgba(170,186,196,.95)');g.addColorStop(1,'rgba(98,100,98,.9)');blob(192,2.3,g);x.strokeStyle='rgba(235,245,250,.5)';x.lineWidth=5;x.beginPath();x.ellipse(-40,-50,70,26,-.3,0,7);x.stroke()});
 at(D.paan,()=>{for(let i=0;i<34;i++){const a=R()*6.3,r=R()*R()*220;x.fillStyle=`rgba(${R.i(120,170)},${R.i(18,36)},${R.i(14,30)},${R.r(.3,.7)})`;x.beginPath();x.ellipse(Math.cos(a)*r,Math.sin(a)*r,R.r(5,40)*(1-r/300),R.r(5,26)*(1-r/300),a,0,7);x.fill()}});
 at(D.patch,()=>{x.fillStyle='rgba(34,31,32,.62)';x.beginPath();x.moveTo(-210,-170);x.lineTo(190,-200);x.lineTo(222,150);x.lineTo(-180,205);x.fill();x.strokeStyle='rgba(20,18,20,.8)';x.lineWidth=10;x.stroke()});
 at(D.pool,()=>{const g=x.createRadialGradient(0,0,0,0,0,250);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.45)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-256,-256,512,512)});
 at(D.petals,()=>{for(let i=0;i<150;i++){const a=R()*6.3,r=Math.sqrt(R())*240;x.fillStyle=R.pick(['#f59f00','#f76707','#ffd43b','#e8590c','#d6336c']);x.beginPath();x.ellipse(Math.cos(a)*r,Math.sin(a)*r,R.r(4,10),R.r(3,6),R()*3,0,7);x.fill()}});
 at(D.slow,()=>{x.rotate(Math.PI/2);x.fillStyle='rgba(240,230,200,.85)';x.textAlign='center';x.font='800 190px "Baloo 2"';x.fillText('हळू',0,20);x.font='800 130px "Baloo 2"';x.fillText('SLOW',0,150)});
 at(D.breaker,()=>{for(let i=0;i<8;i++){x.fillStyle=i%2?'rgba(24,22,22,.95)':'rgba(245,190,20,.95)';x.beginPath();const a=-256+i*64;x.moveTo(a,256);x.lineTo(a+64,256);x.lineTo(a+64,-256);x.lineTo(a,-256);x.fill()}});
 at(D.rangoli,()=>{const ring=(r,k,s,f,shape)=>{for(let i=0;i<k;i++){x.save();x.rotate(i/k*6.2832);x.translate(r,0);x.fillStyle=f;x.beginPath();shape(s);x.fill();x.restore()}};const pet=s=>{x.moveTo(-s,0);x.quadraticCurveTo(0,-s*.7,s,0);x.quadraticCurveTo(0,s*.7,-s,0)},dot=s=>x.arc(0,0,s,0,7);
  x.lineWidth=9;x.strokeStyle='#fff';for(const r of [244,176,96]){x.beginPath();x.arc(0,0,r,0,7);x.stroke()}ring(211,20,27,'#ff2e88',pet);ring(211,20,8,'#fff',dot);ring(136,14,38,'#ffb703',pet);ring(136,14,11,'#d6125f',dot);ring(64,8,30,'#12b5a6',pet);ring(188,40,5,'#ffe14d',dot);x.fillStyle='#ff6a00';x.beginPath();x.arc(0,0,26,0,7);x.fill()});
 at(D.arrow,()=>{x.lineJoin=x.lineCap='round';for(const [o,f,w] of [[0,'#fff',140],[0,'#ff2e88',104],[0,'#ffd43b',34]]){x.strokeStyle=f;x.lineWidth=w;x.beginPath();x.moveTo(-90,-150);x.lineTo(90,0);x.lineTo(-90,150);x.stroke()}});
 at(D.litter,()=>{for(let i=0;i<22;i++){x.save();x.translate(R.r(-220,220),R.r(-220,220));x.rotate(R()*6);x.fillStyle=R.pick(['#e9e4d6','#c9412c','#2f7ec4','#ded08a','#5b8c3a','#f1efe8']);x.fillRect(-9,-6,R.r(8,26),R.r(6,18));x.restore()}});
 at(D.oil,()=>{blob(200,3,'rgba(20,18,22,.32)');blob(120,4,'rgba(12,10,14,.4)')});
 at(D.blob,()=>{const g=x.createRadialGradient(0,0,0,0,0,250);g.addColorStop(0,'rgba(10,8,14,.75)');g.addColorStop(.55,'rgba(10,8,14,.42)');g.addColorStop(1,'rgba(10,8,14,0)');x.fillStyle=g;x.fillRect(-256,-256,512,512)});
 return tex(c);
}
