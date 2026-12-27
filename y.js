'use strict';
const TAU=Math.PI*2,FONTS={'BN Script':'pacifico-latin-400','BN Hand':'caveat-latin-700','BN Tall':'amatic-sc-latin-700','BN Round':'fredoka-latin-700'};
Promise.all(Object.entries(FONTS).map(async([n,f])=>{const x=new FontFace(n,`url(${f}-normal.woff2)`);await x.load();document.fonts.add(x)})).then(()=>book&&rebuild()).catch(console.error);
Object.assign(conf.head,{b:conf.head.b||'#9ec5c0',t:conf.head.t||'#18233f'});if(!(conf.head.h>=0))conf.head.h=0;

/* Überschriften: [Name, Schrift] */
const HS=[['Blockbuchstaben','BN Round'],['Wolke','BN Script'],['Seitenbalken','BN Script'],['Versetzt','BN Script'],['3D-Schreibschrift','BN Script'],['Wellenband','BN Script'],['Banner','BN Tall'],['Kringel','BN Script'],['Farbklecks','BN Script'],['Linien','BN Script'],['Kacheln','BN Hand'],['Bunt','BN Round'],['Karo','BN Script'],['Kreise','BN Hand'],['Perlenkette','BN Tall'],['Wimpel','BN Tall'],['Schild','BN Tall'],['Pfeil','BN Tall'],['Strahlen','BN Round'],['Herzen','BN Script']];
const style=()=>{const o=conf.head;return{hs:o.h,color:o.c,b:o.b,ink:o.t,font:HS[o.h][1]}};
const path=(g,p,fill)=>{g.beginPath();p.forEach(q=>g.lineTo(...q));if(fill){g.closePath();g.fill()}else g.stroke()};
const oval=(g,x,y,rx,ry,fill,r=0)=>{g.beginPath();g.ellipse(x,y,rx,ry,r,0,TAU);fill?g.fill():g.stroke()};
function drawHead(g,s){
  const L=layout(s),z=s.size,{x,y}=s,W_=L.w,H_=L.h,cx=x+W_/2,cy=y+H_/2,l=x+40,w=W_-80,k=s.hs,A=s.color,B=s.b||A,T=s.ink||'#18233f';
  g.save();g.font=fontOf(s);g.textBaseline='middle';g.lineCap=g.lineJoin='round';g.lineWidth=2.5;g.fillStyle=A;g.strokeStyle=B;
  const R=(a,b,c,d)=>g.fillRect(a,b,c,d),chars=[...s.text];let px=l;
  const each=f=>chars.forEach((ch,i)=>{const m=g.measureText(ch).width;f(ch,px,m,i);px+=m});
  if(k===0){R(l-6,cy-z*.15,w+12,z*.65)}
  if(k===1){for(let i=0;i<=6;i++)oval(g,l+w*i/6,cy,z*.6,z*(i%2?.8:.65));g.fillStyle='#fff';oval(g,cx,cy,w/2+8,z*.55,1)}
  if(k===2){R(x,cy,34,z*.3);R(x+W_-34,cy,34,z*.3)}
  if(k===3){R(cx,cy-z*.8,w/2+25,z*.3);g.fillStyle=B;R(x+15,cy+z*.55,w/2,z*.3)}
  if(k===5){for(const[d,c]of[[-.65,A],[.65,B]]){g.strokeStyle=c;g.lineWidth=z*.25;g.beginPath();for(let i=0;i<=W_;i+=4)g.lineTo(x+i,cy+d*z+Math.sin(i/22)*5);g.stroke()}}
  if(k===6){g.fillStyle=B;for(const d of[0,1]){const e=d?x+W_:x,q=d?-1:1;path(g,[[e,cy-z*.3],[e+q*40,cy-z*.3],[e+q*40,cy+z*.9],[e,cy+z*.9],[e+q*14,cy+z*.3]],1)}g.fillStyle=A;R(l-14,cy-z*.7,w+28,z*1.35)}
  if(k===7){g.lineWidth=4;for(const q of[-1,1]){g.beginPath();for(let a=0;a<14;a+=.2){const r=a*1.3;g.lineTo(cx+q*(w/2+20-Math.cos(a)*r),cy+z*.4+Math.sin(a)*r)}g.lineTo(cx+q*w/5,cy+z*.75);g.stroke()}}
  if(k===8){g.beginPath();for(let a=0;a<TAU;a+=.25){const r=1+.13*Math.sin(a*7);g.lineTo(cx+Math.cos(a)*(w/2+16)*r,cy+Math.sin(a)*z*.75*r)}g.fill()}
  if(k===9){g.fillStyle=A;R(x,cy+z*.15,W_,z*.22);g.fillStyle=B;R(x,cy+z*.48,W_,z*.22)}
  if(k===12){g.globalAlpha=.55;for(let i=0;i<w+20;i+=z*.5){g.fillStyle=(i/(z*.5)&1)?A:B;R(l-10+i,cy-z*.7,z*.3,z*1.4)}for(let j=0;j<3;j++)R(l-10,cy-z*.6+j*z*.5,w+20,z*.2);g.globalAlpha=1}
  if(k===13){g.globalAlpha=.7;for(let i=0;i<9;i++){g.fillStyle=i%2?A:B;oval(g,l+w*i/8,cy+(i%3-1)*z*.3,z*.45,z*.45,1)}g.globalAlpha=1}
  if(k===15){path(g,[[x,y+4],[cx,y+16],[x+W_,y+4]]);for(let i=0;i<8;i++){g.fillStyle=i%2?A:B;const a=x+i*W_/8;path(g,[[a+4,y+10],[a+W_/8-4,y+10],[a+W_/16,y+32]],1)}}
  if(k===16){path(g,[[x+10,y+6],[x+W_-10,y+6]]);path(g,[[l,y+6],[cx,cy-z*.65],[l+w,y+6]]);R(l-12,cy-z*.65,w+24,z*1.35);g.strokeRect(l-7,cy-z*.55,w+14,z*1.15)}
  if(k===17){R(l,cy+z*.2,w,z*.3);g.strokeStyle=T;path(g,[[x,cy+z*.75],[x+W_,cy+z*.75]]);path(g,[[x+W_-10,cy+z*.55],[x+W_,cy+z*.75],[x+W_-10,cy+z*.95]]);for(let i=0;i<3;i++)path(g,[[x+i*8,cy+z*.55],[x+8+i*8,cy+z*.75],[x+i*8,cy+z*.95]])}
  if(k===18){oval(g,cx,cy,w/2+14,z*.7,1);oval(g,cx,cy,w/2+19,z*.82);for(let a=0;a<TAU;a+=.4)path(g,[[cx+Math.cos(a)*(w/2+25),cy+Math.sin(a)*z*.92],[cx+Math.cos(a)*(w/2+36),cy+Math.sin(a)*z*1.08]])}
  if(k===19){g.font=`${z}px serif`;g.fillStyle=A;g.fillText('♥',x+6,cy);g.fillStyle=B;g.fillText('♥',x+W_-32,cy);g.font=fontOf(s)}
  if(k===10)each((ch,a,m,i)=>{g.fillStyle=i%2?A:B;R(a+1,cy-z*.6,m-2,z*1.2)});
  if(k===14){path(g,[[x+8,cy],[x+W_-8,cy]]);px=l;each((ch,a,m,i)=>{g.fillStyle=i%2?A:B;oval(g,a+m/2,cy,Math.max(m*.7,z*.4),z*.65,1)})}
  px=l;each((ch,a,m,i)=>{
    const up=k===11?(i%2?3:-3):0;
    if(k===4){g.fillStyle=B;g.fillText(ch,a+4,cy+4)}
    if(k===0||k===1||k===11){g.strokeStyle=k===0?B:T;g.lineWidth=k===0?6:4;g.strokeText(ch,a,cy+up)}
    g.fillStyle=k===11?(i%2?A:B):k===0?A:k===1?B:T;g.fillText(ch,a,cy+up);
  });
  g.restore();
}

/* Diagramme und Sticker (alles gezeichnet, frei skalierbar) */
const DIA=['Tabelle','Koordinaten 1. Quadrant','Koordinatenkreuz','Zahlenstrahl','Balkendiagramm','Kreisdiagramm','Mindmap','Zeitstrahl','Venn-Diagramm','Flussdiagramm'];
const THEMES=[['Klar','#18233f','#cfd8ee'],['Pastell','#8a4f7d','#f6cfe0','#fff6fa'],['Skizze','#2f6f62','#c9e8dc',null,[7,4]],['Blaupause','#eaf4ff','#5b8fd0','#163a63'],['Notizbuch','#7a5418','#ffe39a','#fffaea']];
const STK={atom:'Chemie: Atom',h2o:'Chemie: Wasser',co2:'Chemie: CO₂',benzol:'Chemie: Benzol',methan:'Chemie: Methan',dna:'Bio: DNA',zelle:'Bio: Zelle',magnet:'Physik: Magnet',strom:'Physik: Stromkreis','🧪':'Labor','🔬':'Mikroskop','🧠':'Psychologie','🫀':'Medizin','⚖️':'Jura','📈':'Wirtschaft','π':'Mathe: Pi','∑':'Mathe: Summe','∫':'Mathe: Integral','💻':'Informatik','🌍':'Geografie','📜':'Geschichte','🎵':'Musik','💡':'Idee','❗':'Wichtig'};
function drawStamp(g,s){
  const t=THEMES[s.d??0],ink=s.color||t[1],fill=t[2];
  g.save();g.translate(s.x,s.y);g.scale(s.w/200,s.h/150);g.strokeStyle=g.fillStyle=ink;g.lineWidth=2;g.lineCap=g.lineJoin='round';g.textAlign='center';g.textBaseline='middle';
  if(t[3]&&s.d!==undefined){g.fillStyle=t[3];g.fillRect(0,0,200,150)}
  if(t[4])g.setLineDash(t[4]);
  const ln=(...p)=>path(g,p),dot=(x,y,r,c=ink,label)=>{g.fillStyle=c;oval(g,x,y,r,r,1);oval(g,x,y,r,r);if(label){g.fillStyle=ink;g.font='700 14px system-ui';g.fillText(label,x,y)}},box=(x,y,w,h,c=fill)=>{g.fillStyle=c;g.fillRect(x,y,w,h);g.strokeRect(x,y,w,h)},arrow=(a,b,c,d)=>{const q=Math.atan2(d-b,c-a);ln([a,b],[c,d]);ln([c-8*Math.cos(q-.5),d-8*Math.sin(q-.5)],[c,d],[c-8*Math.cos(q+.5),d-8*Math.sin(q+.5)])},k=s.k;
  if(k===0){g.fillStyle=fill;g.fillRect(10,15,180,30);g.strokeRect(10,15,180,120);for(let i=1;i<4;i++)ln([10,15+i*30],[190,15+i*30]);ln([70,15],[70,135]);ln([130,15],[130,135])}
  if(k===1||k===2){const ox=k===1?25:100,oy=k===1?125:75;g.globalAlpha=.25;for(let i=0;i<=200;i+=15){ln([i+10,5],[i+10,145])}for(let j=5;j<150;j+=15)ln([0,j],[200,j]);g.globalAlpha=1;arrow(5,oy,195,oy);arrow(ox,145,ox,5);g.font='12px system-ui';g.fillStyle=ink;g.fillText('x',192,oy-9);g.fillText('y',ox+10,9)}
  if(k===3){arrow(5,75,195,75);for(let i=0;i<11;i++){ln([15+i*17,68],[15+i*17,82]);g.font='10px system-ui';g.fillText(i-5,15+i*17,95)}}
  if(k===4){[60,100,45,85].forEach((h,i)=>box(35+i*40,135-h,26,h));arrow(20,135,195,135);arrow(20,135,20,10)}
  if(k===5){[[0,2.4,fill],[2.4,4.4,'#f2a7a0'],[4.4,TAU,'#a8d5b8']].forEach(([a,b,c])=>{g.beginPath();g.moveTo(100,75);g.arc(100,75,65,a,b);g.closePath();g.fillStyle=c;g.fill();g.stroke()})}
  if(k===6){for(const[x,y]of[[35,30],[165,30],[35,120],[165,120]]){ln([100,75],[x,y]);g.fillStyle=fill;oval(g,x,y,30,17,1);oval(g,x,y,30,17)}g.fillStyle=fill;oval(g,100,75,40,24,1);oval(g,100,75,40,24)}
  if(k===7){arrow(5,75,195,75);for(let i=0;i<4;i++){const x=30+i*45,u=i%2?1:-1;ln([x,75],[x,75+u*22]);box(x-20,u>0?97:30,40,23);dot(x,75,5,fill)}}
  if(k===8){g.globalAlpha=.65;dot(75,75,55,fill);dot(125,75,55,'#f2a7a0');g.globalAlpha=1}
  if(k===9){box(60,5,80,30);arrow(100,35,100,55);g.fillStyle=fill;path(g,[[100,55],[145,80],[100,105],[55,80]],1);ln([100,55],[145,80],[100,105],[55,80],[100,55]);arrow(100,105,100,120);box(60,120,80,27)}
  if(k==='atom'){for(const r of[0,1.05,2.1])oval(g,100,75,70,24,0,r);dot(100,75,12,'#e8695f');dot(170,75,6,'#4a7fd0')}
  if(k==='h2o'){ln([100,55],[55,110]);ln([100,55],[145,110]);dot(100,55,30,'#f2948c','O');dot(55,110,20,'#dbe9ff','H');dot(145,110,20,'#dbe9ff','H')}
  if(k==='co2'){for(const d of[-5,5])ln([45,75+d],[155,75+d]);dot(100,75,26,'#c9ced6','C');dot(40,75,28,'#f2948c','O');dot(160,75,28,'#f2948c','O')}
  if(k==='benzol'){const p=[...Array(7)].map((_,i)=>[100+65*Math.sin(i*TAU/6),75-65*Math.cos(i*TAU/6)]);ln(...p);oval(g,100,75,38,38)}
  if(k==='methan'){for(const[x,y]of[[100,18],[40,105],[160,105],[115,135]]){ln([100,75],[x,y]);dot(x,y,15,'#dbe9ff','H')}dot(100,75,24,'#c9ced6','C')}
  if(k==='dna'){for(let x=20;x<=180;x+=16){const d=40*Math.sin(x/25);ln([x,75+d],[x,75-d])}for(const q of[1,-1])ln(...[...Array(41)].map((_,i)=>[20+i*4,75+q*40*Math.sin((20+i*4)/25)]))}
  if(k==='zelle'){g.fillStyle='#d8f0d2';oval(g,100,75,88,62,1);oval(g,100,75,88,62);dot(80,65,24,'#b79ad6');dot(80,65,7,'#6d4a9c');for(const[x,y]of[[140,55],[125,108],[55,108]]){g.fillStyle='#f4b183';oval(g,x,y,17,8,1,.5);oval(g,x,y,17,8,0,.5)}}
  if(k==='magnet'){for(const[r,c]of[[55,'#e8695f'],[25,null]]){g.beginPath();g.arc(100,70,r,Math.PI,0);g.stroke()}box(45,70,30,60,'#e8695f');box(125,70,30,60,'#4a7fd0');g.font='700 18px system-ui';g.fillStyle='#fff';g.fillText('N',60,115);g.fillText('S',140,115)}
  if(k==='strom'){g.strokeRect(30,30,140,90);box(75,20,50,20,'#fff');g.clearRect(88,108,24,24);ln([88,102],[88,138]);ln([112,112],[112,128]);dot(170,75,15,'#ffe680','⊗')}
  if(typeof k==='string'&&!(k.length>2&&/^[a-z]/.test(k))){g.fillStyle=ink;g.font='110px system-ui';g.fillText(k,100,80)}
  g.restore();
}

/* Post-it, Randnotiz und Einbindung */
const lay0=layout;
layout=s=>{if(s.type!=='head')return lay0(s);ctx.save();ctx.font=fontOf(s);const w=Math.max(60,ctx.measureText(s.text).width)+80;ctx.restore();return{lines:[],pad:40,w,h:s.size*2.4}};
const item1=item;
item=function(g,s){
  if(s.type==='head')return drawHead(g,s);
  if(s.type==='stamp')return drawStamp(g,s);
  if(s.type!=='sticky'&&s.type!=='note')return item1(g,s);
  const L=layout(s),{x,y}=s,w=L.w,h=L.h;g.save();g.lineCap='round';
  if(s.type==='sticky'){
    g.shadowColor='#0005';g.shadowBlur=12;g.shadowOffsetY=7;g.fillStyle=s.color;path(g,[[x,y],[x+w,y],[x+w,y+h-22],[x+w-22,y+h],[x,y+h]],1);g.shadowColor='transparent';
    const gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#0001');gr.addColorStop(.18,'#fff3');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(x,y,w,h-22);
    g.fillStyle='#0002';path(g,[[x+w,y+h-22],[x+w-18,y+h-18],[x+w-22,y+h]],1);
    g.fillStyle='#ffffffa8';path(g,[[x+w/2-34,y-9],[x+w/2+32,y-12],[x+w/2+35,y+9],[x+w/2-32,y+12]],1);
  }else{
    g.strokeStyle=s.color;g.lineWidth=2;g.setLineDash([3,7]);
    if(s.ax!==undefined){const ex=s.ax<x?x:s.ax>x+w?x+w:x+w/2,ey=ex===x+w/2?(s.ay<y?y:y+h):y+h/2;g.beginPath();g.moveTo(s.ax,s.ay);g.quadraticCurveTo((s.ax+ex)/2,s.ay-24,ex,ey);g.stroke();g.fillStyle=s.color;oval(g,s.ax,s.ay,4,4,1)}
    g.fillStyle='#ffffffd9';g.beginPath();g.roundRect?g.roundRect(x,y,w,h,14):g.rect(x,y,w,h);g.fill();g.setLineDash([7,6]);g.stroke();
  }
  g.font=fontOf(s);g.textBaseline='top';g.fillStyle='#18233f';
  L.lines.forEach((l,n)=>l.forEach(t=>{g.fillStyle=s.ws?.[t.word]||'#18233f';g.fillText(t.t,x+L.pad+t.x,y+L.pad+n*s.size*1.3)}));
  g.restore();
};
/* freie Stelle für Randnotizen suchen, sonst rechter Rand */
function freeSpot([ax,ay]){
  const page=book.pages[idx],w=192,h=80,used=page.map(bounds);
  if(!page.some(s=>s.bg)){
    const spots=[];for(let x=20;x<=W-w-20;x+=40)for(let y=20;y<=H-h-20;y+=40)if(!used.some(b=>x<b[2]+12&&x+w>b[0]-12&&y<b[3]+12&&y+h>b[1]-12))spots.push([x,y]);
    const d=([x,y])=>Math.abs(Math.hypot(x+w/2-ax,y+h/2-ay)-170);
    if(spots.length)return spots.sort((a,b)=>d(a)-d(b))[0];
  }
  if(!book.margin){book.margin=true;save();size()}
  return[W+14,Math.max(10,Math.min(H-h,ay-30))];
}

/* Galerie mit Vorschau */
function gallery(head,entries,pick){
  const el=$('#gal');el.hidden=false;el.innerHTML=`<div><header><b>${head}</b><span></span><button>Schließen</button></header><section></section></div>`;
  el.querySelector('button').onclick=()=>el.hidden=true;
  const grid=el.querySelector('section'),paint=()=>{grid.textContent='';entries.forEach(([label,it],i)=>{
    const b=document.createElement('button'),cv=document.createElement('canvas');cv.width=320;cv.height=200;
    const g=cv.getContext('2d'),s=it(),q=s.w?[s.x,s.y,s.x+s.w,s.y+s.h]:bounds(s),k=Math.min(310/(q[2]-q[0]),190/(q[3]-q[1]));
    g.translate(160,100);g.scale(k,k);g.translate(-(q[0]+q[2])/2,-(q[1]+q[3])/2);item(g,s);
    b.append(cv,label);b.onclick=()=>{el.hidden=true;pick(i,s)};grid.append(b)})};
  paint();return{bar:el.querySelector('span'),paint};
}
function headGallery(){
  const o=conf.head,G=gallery('Überschrift wählen, dann aufs Blatt tippen',HS.map(([n],i)=>[n,()=>({type:'head',text:'Titel',x:0,y:0,size:34,...style(),hs:i,font:HS[i][1]})]),i=>{o.h=i;keep()});
  for(const[k,n]of[['c','Akzent'],['b','Grundfarbe'],['t','Schrift']]){const l=document.createElement('label');l.innerHTML=`${n} <input type="color" value="${o[k]}">`;l.firstElementChild.oninput=e=>{o[k]=e.target.value;keep();apply();G.paint()};G.bar.append(l)}
}
const tool0=setTool;
setTool=t=>{if(t==='head'&&tool==='head')return headGallery();tool0(t);if(t==='head')headGallery()};
function place(s){const v={...s,x:(W-s.w)/2,y:Math.min(H-s.h-20,(stage.scrollTop/zoom)+120)};setTool('lasso');change([...book.pages[idx],v]);select([v])}
const stamp=(k,d,w=260)=>({type:'stamp',k,d,x:0,y:0,w,h:w*.75});
$('#stick').onclick=()=>gallery('Sticker für deine Fächer',Object.entries(STK).map(([k,n])=>[n,()=>stamp(k,undefined,150)]),(i,s)=>place(s));
$('#dia').onclick=()=>gallery('Diagramme und Tabellen',DIA.map((n,k)=>[n,()=>stamp(k,0)]),k=>gallery(DIA[k]+': Design wählen',THEMES.map((t,d)=>[t[0],()=>stamp(k,d,320)]),(i,s)=>place(s)));
for(const[id,d]of[['stick','M12 3a9 9 0 109 9l-9-9v6a3 3 0 003 3h6M8 13h.1M11 17h.1'],['dia','M3 3v18h18M7 17v-5M12 17V7M17 17v-8']])$('#'+id).innerHTML=`<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
