'use strict';
const W=794,H=1123,$=s=>document.querySelector(s);
const c=$('#c'),ctx=c.getContext('2d'),stage=$('#stage'),cache=document.createElement('canvas');
const COLORS=['#1f4e46','#8c2f39','#2b4c8c','#a66a14','#4b3b72'];
let db,book,idx=0,tool='pen',zoom=1,live=null,pid=null,pan=null,penSeen=false,hist=[],future=[],timer,changed=false;

/* Speicher (IndexedDB) */
const open=(name='bernaunotes')=>new Promise((ok,no)=>{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('books',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const tx=(mode,fn)=>new Promise((ok,no)=>{const t=db.transaction('books',mode),r=fn(t.objectStore('books'));t.oncomplete=()=>ok(r.result);t.onerror=t.onabort=()=>no(t.error)});
let put=b=>tx('readwrite',s=>s.put(b)).catch(()=>alert('Speichern fehlgeschlagen. Ist der Speicher voll?'));
const all=()=>tx('readonly',s=>s.getAll());
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
function save(){changed=true;clearTimeout(timer);timer=setTimeout(flush,500)}
function flush(){clearTimeout(timer);if(book&&changed){changed=false;book.updated=Date.now();return put(book)}}
addEventListener('pagehide',flush);
document.addEventListener('visibilitychange',()=>document.hidden&&flush());

/* Heftregal */
async function home(){
  await flush();book=null;$('#editor').hidden=true;$('#home').hidden=false;
  const list=(await all()).sort((a,b)=>b.updated-a.updated),shelf=$('#shelf');
  shelf.textContent=list.length?'':'Noch kein Heft. Tippe auf „Neues Heft“.';
  for(const b of list){
    const el=document.createElement('div');
    el.innerHTML='<button class="cover"></button><div class="meta"><button>Umbenennen</button><button>Löschen</button></div>';
    const [cv,ren,rm]=el.querySelectorAll('button');
    cv.textContent=b.name;cv.style.background=b.color;cv.onclick=()=>openBook(b);
    ren.onclick=async()=>{const n=prompt('Neuer Name',b.name);if(n&&n.trim()){b.name=n.trim();await put(b);home()}};
    rm.onclick=async()=>{if(confirm(`„${b.name}“ endgültig löschen?`)){await tx('readwrite',s=>s.delete(b.id));home()}};
    shelf.append(el);
  }
}
$('#new').onclick=async()=>{
  const n=prompt('Name des Hefts','Mein Heft');if(!n||!n.trim())return;
  const b={id:uid(),name:n.trim(),color:COLORS[Math.random()*COLORS.length|0],paper:'lines',pages:[[]],updated:Date.now()};
  await put(b);openBook(b);
};
function openBook(b){
  book=b;$('#home').hidden=true;$('#editor').hidden=false;$('#paper').value=b.paper;
  zoom=Math.min(1,(stage.clientWidth-32)/W);show(0);
}
$('#back').onclick=home;

/* Zeichnen */
function paper(g,type){
  g.fillStyle='#fff';g.fillRect(0,0,W,H);g.fillStyle=g.strokeStyle='#c5d3e0';g.lineWidth=1;g.beginPath();
  if(type==='lines'||type==='grid')for(let y=96;y<H-30;y+=32){g.moveTo(0,y);g.lineTo(W,y)}
  if(type==='grid')for(let x=32;x<W;x+=32){g.moveTo(x,0);g.lineTo(x,H)}
  if(type==='dots')for(let y=32;y<H;y+=32)for(let x=32;x<W;x+=32)g.fillRect(x-1,y-1,2,2);
  g.stroke();
}
function item(g,s){
  g.save();g.fillStyle=g.strokeStyle=s.color;
  if(s.type==='image'){const m=pic(s.src);if(m.complete&&m.naturalWidth)g.drawImage(m,s.x,s.y,s.w,s.h)}
  else if(s.type==='text'){
    g.font=`${s.size}px system-ui,sans-serif`;g.textBaseline='top';
    s.text.split('\n').forEach((l,i)=>g.fillText(l,s.x,s.y+i*s.size*1.3));
  }else{
    if(s.type==='marker'){g.globalAlpha=.35;g.globalCompositeOperation='multiply'}
    g.lineWidth=s.size;g.lineCap=g.lineJoin='round';
    const p=s.pts;g.beginPath();g.moveTo(p[0][0],p[0][1]);
    for(let i=1;i<p.length-1;i++)g.quadraticCurveTo(p[i][0],p[i][1],(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2);
    const e=p[p.length-1];g.lineTo(e[0],e[1]);g.stroke();
  }
  g.restore();
}
const pics=new Map();
function pic(src){let m=pics.get(src);if(!m){m=new Image();m.onload=()=>book&&rebuild();m.src=src;pics.set(src,m)}return m}
function render(g,page,skip=[]){paper(g,page.some(s=>s.bg)?'blank':book.paper);if(book.margin){g.fillStyle='#fbf7ea';g.fillRect(W,0,220,H);g.fillStyle='#d8cfae';g.fillRect(W,0,2,H)}page.forEach(s=>skip.includes(s)||s===editing||item(g,s));}
function rebuild(){const g=cache.getContext('2d');g.setTransform(c.height/H,0,0,c.height/H,0,0);render(g,book.pages[idx],sel);draw()}
function draw(){ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(cache,0,0);ctx.setTransform(c.height/H,0,0,c.height/H,0,0);if(live){
    if(live.type==='lasso')dashed(()=>{ctx.beginPath();live.pts.forEach(p=>ctx.lineTo(...p));ctx.closePath();ctx.fillStyle='#1f4e4618';ctx.fill();ctx.stroke()});
    else if(live.type!=='laser')item(ctx,live);
  }
  if(sel.length){
    const t=drag?sel.map(s=>moved(s,drag)):sel,[x,y,x2,y2]=box(t);t.forEach(s=>item(ctx,s));
    dashed(()=>ctx.strokeRect(x,y,x2-x,y2-y));ctx.fillStyle='#1f4e46';ctx.beginPath();ctx.arc(x2,y2,9,0,7);ctx.fill();
  }
  drawLasers();
}
function dashed(fn){ctx.save();ctx.strokeStyle='#1f4e46';ctx.lineWidth=1.5;ctx.setLineDash([7,5]);fn();ctx.restore()}

/* Laser: wird nicht gespeichert, verblasst nach dem Loslassen */
let lasers=[],raf=0;
function drawLasers(){
  const now=performance.now();lasers=lasers.filter(l=>!l.end||now-l.end<1200);
  for(const l of lasers){
    ctx.save();ctx.globalAlpha=l.end?1-(now-l.end)/1200:1;ctx.lineCap=ctx.lineJoin='round';ctx.shadowColor=l.color;ctx.shadowBlur=18;
    ctx.beginPath();l.pts.forEach(p=>ctx.lineTo(...p));ctx.lineTo(...l.pts.at(-1));
    ctx.strokeStyle=l.color;ctx.lineWidth=8;ctx.stroke();ctx.shadowBlur=0;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.restore();
  }
  if(lasers.length&&!raf)raf=requestAnimationFrame(()=>{raf=0;book&&draw()});
}

/* Lasso */
let sel=[],drag=null;
function bounds(s){
  if(s.type==='image')return[s.x,s.y,s.x+s.w,s.y+s.h];
  if(s.type==='text'){const l=s.text.split('\n');ctx.save();ctx.font=`${s.size}px system-ui,sans-serif`;const w=Math.max(...l.map(t=>ctx.measureText(t).width));ctx.restore();return[s.x,s.y,s.x+w,s.y+l.length*s.size*1.3]}
  const xs=s.pts.map(p=>p[0]),ys=s.pts.map(p=>p[1]);return[Math.min(...xs),Math.min(...ys),Math.max(...xs),Math.max(...ys)];
}
function box(list){const b=list.map(bounds);return[0,1,2,3].map(i=>Math[i<2?'min':'max'](...b.map(a=>a[i])))}
function inside([x,y],poly){let r=false;for(let i=0,k=poly.length-1;i<poly.length;k=i++){const[a,b]=poly[i],[d,e]=poly[k];if(b>y!==e>y&&x<(d-a)*(y-b)/(e-b)+a)r=!r}return r}
function moved(s,{dx,dy,k,o}){
  const X=x=>o[0]+(x-o[0])*k+dx,Y=y=>o[1]+(y-o[1])*k+dy;
  if(s.pts)return{...s,size:s.size*k,pts:s.pts.map(p=>[X(p[0]),Y(p[1]),...p.slice(2)])};
  return{...s,x:X(s.x),y:Y(s.y),...(s.w!==undefined?{w:s.w*k,h:s.h*k}:{size:s.size*k})};
}
function select(list){sel=list;drag=null;$('#selbar').hidden=!sel.length;rebuild()}
function pick(poly){
  const free=book.pages[idx].filter(s=>!s.bg),[x,y]=poly[0];
  if(poly.every(p=>Math.hypot(p[0]-x,p[1]-y)<8)){
    const hit=free.findLast(s=>{const b=bounds(s);return x>=b[0]-6&&x<=b[2]+6&&y>=b[1]-6&&y<=b[3]+6});return select(hit?[hit]:[]);
  }
  select(free.filter(s=>{if(s.pts)return s.pts.filter(p=>inside(p,poly)).length>s.pts.length/2;const b=bounds(s);return inside([(b[0]+b[2])/2,(b[1]+b[3])/2],poly)}));
}
function replace(next){const page=book.pages[idx].map(s=>{const i=sel.indexOf(s);return i<0?s:next[i]});sel=next;change(page)}
function size(){
  const r=Math.min(devicePixelRatio*zoom,3);
  c.style.width=pw()*zoom+'px';c.style.height=H*zoom+'px';
  c.width=cache.width=Math.round(pw()*r);c.height=cache.height=Math.round(H*r);rebuild();
}
function ui(){
  $('#pos').textContent=`Seite ${idx+1} von ${book.pages.length}`;
  $('#prev').disabled=!idx;$('#next').disabled=idx===book.pages.length-1;
  $('#undo').disabled=!hist.length;$('#redo').disabled=!future.length;
}
function show(i){idx=i;hist=[];future=[];live=null;pid=null;sel=[];drag=null;lasers=[];$('#selbar').hidden=true;size();ui();stage.scrollTop=0}
function change(next){hist.push(book.pages[idx]);if(hist.length>100)hist.shift();future=[];book.pages[idx]=next;save();rebuild();ui()}

/* Eingabe: Stift zeichnet, nach erstem Stiftkontakt verschiebt der Finger */
const pos=e=>{const r=c.getBoundingClientRect();return[Math.round((e.clientX-r.left)/zoom*10)/10,Math.round((e.clientY-r.top)/zoom*10)/10]};
function near(s,[x,y]){
  if(s.type==='text'){const l=s.text.split('\n'),w=Math.max(...l.map(t=>t.length))*s.size*.6;return x>s.x-8&&x<s.x+w&&y>s.y-8&&y<s.y+l.length*s.size*1.3}
  return s.pts.some((a,i)=>{const b=s.pts[i+1]||a,dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)<10+s.size/2});
}
function erase(p){const page=book.pages[idx],rest=page.filter(s=>s.w!==undefined||!near(s,p));if(rest.length<page.length)change(rest)}
stage.onpointerdown=e=>{
  if(e.pointerType==='pen'){penSeen=true;live=null;drag=null;pan=null;pid=null;draw()}
  if(e.pointerType==='touch'&&penSeen||e.target!==c){pan={id:e.pointerId,x:e.clientX,y:e.clientY};return}
  if(pid!==null||e.button>0)return;
  const p=pos(e),color=$('#color').value,s=+$('#size').value;
  if(tool==='text'){
    e.preventDefault();
    setTimeout(()=>{const t=prompt('Text eingeben');if(t)change([...book.pages[idx],{type:'text',text:t,x:p[0],y:p[1],color,size:14+s*3}])},50);
    return;
  }
  pid=e.pointerId;stage.setPointerCapture(pid);
  if(tool==='eraser')erase(p);
  else if(tool==='lasso'){
    if(sel.length){
      const[x,y,x2,y2]=box(sel);
      if(Math.hypot(p[0]-x2,p[1]-y2)<24)drag={start:p,dx:0,dy:0,k:1,o:[x,y],scale:true};
      else if(p[0]>=x&&p[0]<=x2&&p[1]>=y&&p[1]<=y2)drag={start:p,dx:0,dy:0,k:1,o:[x,y]};
      if(drag)return;
      select([]);
    }
    live={type:'lasso',pts:[p]};draw();
  }
  else if(tool==='laser'){live={type:'laser',color,pts:[p]};lasers.push(live);draw()}
  else{live={type:tool,color,size:tool==='marker'?s*5:s,pts:[p]};draw()}
};
stage.onpointermove=e=>{
  if(pan&&pan.id===e.pointerId){stage.scrollLeft-=e.clientX-pan.x;stage.scrollTop-=e.clientY-pan.y;pan.x=e.clientX;pan.y=e.clientY;return}
  if(e.pointerId!==pid)return;
  if(drag){
    const p=pos(e),[ox,oy]=drag.o;
    if(drag.scale)drag.k=Math.max(.2,Math.hypot(p[0]-ox,p[1]-oy)/(Math.hypot(drag.start[0]-ox,drag.start[1]-oy)||1));
    else{drag.dx=p[0]-drag.start[0];drag.dy=p[1]-drag.start[1]}
    return draw();
  }
  const list=e.getCoalescedEvents?.();
  for(const ev of list?.length?list:[e])tool==='eraser'?erase(pos(ev)):live&&live.pts.push(pos(ev));
  if(live)draw();
};
stage.onpointerup=stage.onpointercancel=e=>{
  if(pan&&pan.id===e.pointerId)pan=null;
  if(e.pointerId!==pid)return;
  pid=null;
  if(drag){const d=drag;drag=null;if(d.dx||d.dy||d.k!==1)replace(sel.map(s=>moved(s,d)));else draw()}
  else if(live){
    const s=live;live=null;
    if(s.type==='lasso')pick(s.pts);
    else if(s.type==='laser'){s.end=performance.now();draw()}
    else change([...book.pages[idx],s]);
  }
};

/* Werkzeuge und Seiten */
let inkColor='#18233f',laserColor='#ff2d2d';
function setTool(t){
  if(tool==='laser')laserColor=$('#color').value;else inkColor=$('#color').value;
  tool=t;$('#color').value=t==='laser'?laserColor:inkColor;
  document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x.dataset.tool===t));
  if(book&&t!=='lasso')select([]);
}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
$('#color').onchange=e=>{if(tool==='lasso'&&sel.length)replace(sel.map(s=>s.type==='image'?s:{...s,color:e.target.value}))};
$('#dup').onclick=()=>{const copy=sel.map(s=>moved(s,{dx:24,dy:24,k:1,o:[0,0]}));sel=copy;change([...book.pages[idx],...copy])};
$('#rm').onclick=()=>{const rest=book.pages[idx].filter(s=>!sel.includes(s));sel=[];$('#selbar').hidden=true;change(rest)};

/* Bilder */
$('#img').onclick=()=>$('#imgfile').click();
$('#imgfile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const url=URL.createObjectURL(f),m=new Image();m.src=url;
  try{await m.decode()}catch{return alert('Dieses Bildformat kann nicht geöffnet werden.')}finally{URL.revokeObjectURL(url)}
  const r=Math.min(1,1600/Math.max(m.width,m.height)),cv=document.createElement('canvas');cv.width=m.width*r;cv.height=m.height*r;
  cv.getContext('2d').drawImage(m,0,0,cv.width,cv.height);
  const src=cv.toDataURL(f.type==='image/png'?'image/png':'image/jpeg',.85),k=Math.min(500/cv.width,600/cv.height);
  const s={type:'image',src,w:cv.width*k,h:cv.height*k};s.x=(W-s.w)/2;s.y=120;
  await pic(src).decode();setTool('lasso');change([...book.pages[idx],s]);select([s]);
};

/* PDF-Import: jede PDF-Seite wird ein fester Seitenhintergrund */
$('#imp').onclick=$('#imphome').onclick=()=>$('#pdffile').click();
$('#pdffile').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  const busy=$('#busy'),target=book;busy.hidden=false;busy.textContent='PDF wird geladen …';
  try{
    const lib=await import('./pdf.min.mjs');lib.GlobalWorkerOptions.workerSrc='./pdf.worker.min.mjs';
    const doc=await lib.getDocument({data:await f.arrayBuffer()}).promise,pages=[];
    for(let n=1;n<=doc.numPages;n++){
      busy.textContent=`Seite ${n} von ${doc.numPages} …`;
      const pg=await doc.getPage(n),v=pg.getViewport({scale:1}),fit=Math.min(W/v.width,H/v.height),vp=pg.getViewport({scale:fit*1.8});
      const cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;
      await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;
      const w=v.width*fit,h=v.height*fit;
      pages.push([{type:'image',bg:true,src:cv.toDataURL('image/jpeg',.85),x:(W-w)/2,y:(H-h)/2,w,h}]);
    }
    if(target){target.pages.splice(idx+1,0,...pages);save();if(book===target)show(idx+1)}
    else{const b={id:uid(),name:f.name.replace(/\.pdf$/i,''),color:COLORS[0],paper:'blank',pages,updated:Date.now()};await put(b);openBook(b)}
  }catch(err){console.error(err);alert('Die PDF konnte nicht importiert werden (beschädigt, passwortgeschützt oder zu groß).')}
  busy.hidden=true;
};
function step(from,to){if(!from.length)return;sel=[];$('#selbar').hidden=true;to.push(book.pages[idx]);book.pages[idx]=from.pop();save();rebuild();ui()}
$('#undo').onclick=()=>step(hist,future);
$('#redo').onclick=()=>step(future,hist);
$('#paper').onchange=e=>{book.paper=e.target.value;save();rebuild()};
$('#zin').onclick=()=>{zoom=Math.min(3,zoom*1.25);size()};
$('#zout').onclick=()=>{zoom=Math.max(.3,zoom/1.25);size()};
$('#prev').onclick=()=>show(idx-1);
$('#next').onclick=()=>show(idx+1);
$('#add').onclick=()=>{book.pages.splice(idx+1,0,[]);save();show(idx+1)};
$('#del').onclick=()=>{if(!confirm('Diese Seite löschen?'))return;book.pages.splice(idx,1);if(!book.pages.length)book.pages=[[]];save();show(Math.min(idx,book.pages.length-1))};

/* Export: Teilen-Menü (iPad/Handy), sonst Download */
async function give(blob,name){
  const f=new File([blob],name,{type:blob.type});
  if(navigator.maxTouchPoints>0&&navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return}catch(e){
      if(e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){const r=$('#ready');r.hidden=false;r.onclick=()=>{r.hidden=true;give(blob,name)};return}
    }
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
/* Minimaler PDF-Generator: jede Seite als JPEG auf A4 */
function makePDF(){
  const cv=document.createElement('canvas');cv.width=pw()*2;cv.height=H*2;const g=cv.getContext('2d');g.scale(2,2);
  const enc=new TextEncoder(),parts=[],off=[];let len=0;
  const add=d=>{if(typeof d==='string')d=enc.encode(d);parts.push(d);len+=d.length};
  const obj=(n,dict,data)=>{off[n]=len;add(`${n} 0 obj\n${dict}\n`);if(data){add('stream\n');add(data);add('\nendstream\n')}add('endobj\n')};
  const N=book.pages.length;
  add('%PDF-1.4\n');
  obj(1,'<</Type/Catalog/Pages 2 0 R>>');
  obj(2,`<</Type/Pages/Count ${N}/Kids[${book.pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
  book.pages.forEach((page,i)=>{
    render(g,page);
    const jpg=Uint8Array.from(atob(cv.toDataURL('image/jpeg',.9).split(',')[1]),x=>x.charCodeAt(0));
    const n=3+i*3,cmd=`q ${595*pw()/W} 0 0 842 0 0 cm /I Do Q`;
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${595*pw()/W} 842]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R>>`);
    obj(n+1,`<</Length ${cmd.length}>>`,cmd);
    obj(n+2,`<</Type/XObject/Subtype/Image/Width ${cv.width}/Height ${cv.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${jpg.length}>>`,jpg);
  });
  const x=len,size=3+N*3;
  add(`xref\n0 ${size}\n0000000000 65535 f \n`);
  for(let n=1;n<size;n++)add(String(off[n]).padStart(10,'0')+' 00000 n \n');
  add(`trailer\n<</Size ${size}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(parts,{type:'application/pdf'});
}
const clean=n=>n.replace(/[\\/:*?"<>|]/g,'_');
$('#pdf').onclick=async()=>{
  select([]);
  await Promise.all(book.pages.flat().filter(s=>s.src).map(s=>pic(s.src).decode().catch(()=>{})));
  give(makePDF(),clean(book.name)+'.pdf');
};

/* Backup */
$('#backup').onclick=async()=>give(new Blob([JSON.stringify(await all())],{type:'application/json'}),'BernauNotes-Backup.json');
$('#restore').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{
  try{
    const data=JSON.parse(await e.target.files[0].text());
    if(!Array.isArray(data)||!data.every(b=>b.id&&b.name&&(b.kind||Array.isArray(b.pages))))throw 0;
    const have=new Set((await all()).map(b=>b.id));
    for(const b of data){if(have.has(b.id)){b.id=uid();b.name+=' (Backup)'}await put(b)}
    home();
  }catch{alert('Diese Datei ist kein BernauNotes-Backup.')}
  e.target.value='';
};

if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
