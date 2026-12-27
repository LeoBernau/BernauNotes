'use strict';
const fail=m=>{let d=document.getElementById('fail');if(!d){d=document.createElement('div');d.id='fail';d.style.cssText='position:fixed;left:8px;right:8px;top:45px;background:#8c2f39;color:#fff;padding:12px;border-radius:8px;z-index:99';d.onclick=()=>d.remove();document.body.append(d)}d.textContent='Fehler: '+m+' (antippen zum Schließen)'};
addEventListener('error',e=>fail(e.message));
addEventListener('unhandledrejection',e=>fail(e.reason?.message||e.reason));
firebase.initializeApp({apiKey:'AIzaSyALpRkWRnUKfWfYkxKnhuv2Gk2AajduWMA',authDomain:'bernaunotes.firebaseapp.com',databaseURL:'https://bernaunotes-default-rtdb.europe-west1.firebasedatabase.app',projectId:'bernaunotes',appId:'1:1025957424856:web:26a97f24e45ed238ec71ad'});
const auth=firebase.auth();let cloud=null,editing=null,ta=null;
const pw=()=>book?.margin?W+220:W;

/* Icons */
const I={head:'M5 5v14M13 5v14M5 12h8M17 10l3-2v11',pen:'M4 20l4-1L20 7l-3-3L5 16z',marker:'M9 11l6-6 4 4-6 6zM9 11l-3 6 1 1 6-3M4 21h9',eraser:'M4 16l9-10 7 6-7 8H8zM9 11l7 6',text:'M5 6V4h14v2M12 4v16M9 20h6',lasso:'M12 4c5 0 9 2 9 5s-4 6-9 6-9-3-9-6 4-5 9-5zM7 14c-2 2 1 3 0 7',laser:'M4 20l9-9M16 3v3M21 8h-3M20 4l-3 3',shape:'M3 3h9v9H3zM16 13a4.5 4.5 0 110 9 4.5 4.5 0 010-9z',bucket:'M5 11l7-7 7 7-7 7zM5 11h14M20 16q3 4 0 4t0-4',sticky:'M4 4h16v11l-5 5H4zM15 20v-5h5',note:'M4 3h16v18H4zM15 3v18M7 8h5M7 12h5',img:'M3 5h18v14H3zM3 17l6-6 5 5 3-3 4 4',imp:'M12 3v12M7 10l5 5 5-5M4 21h16',undo:'M9 7L4 12l5 5M4 12h10a6 6 0 016 6',redo:'M15 7l5 5-5 5M20 12H10a6 6 0 00-6 6',zin:'M5 12h14M12 5v14',zout:'M5 12h14',pdf:'M12 15V3M7 8l5-5 5 5M5 13v8h14v-8',back:'M4 4h7v16H4zM13 4h7v16h-7z'};
document.querySelectorAll('[data-i]').forEach(b=>b.insertAdjacentHTML('afterbegin',`<svg viewBox="0 0 24 24"><path d="${I[b.dataset.i]}"/></svg>`));

/* Einstellungen je Werkzeug */
const conf={pen:{c:'#18233f',s:3},marker:{c:'#ffd600',s:4},text:{c:'#18233f',s:3,f:'system-ui'},shape:{c:'#1f4e46',s:3,k:'rect'},bucket:{c:'#d1495b',m:'all'},laser:{c:'#ff2d2d'},sticky:{c:'#ffe680'},note:{c:'#e08a00'},head:{c:'#ffd600',h:'marker'},lasso:{c:'#1f4e46'},eraser:{}};
try{const o=JSON.parse(localStorage.bn||'{}');for(const k in o)Object.assign(conf[k]||{},o[k])}catch{}
const keep=()=>{try{localStorage.bn=JSON.stringify(conf)}catch{}};
let fontNames=[];
queueMicrotask(()=>apply());
function apply(){const o=conf[tool];if(o.c)$('#color').value=o.c;if(o.s)$('#size').value=o.s}
function setTool(t){
  const p=$('#pop'),same=t===tool;tool=t;apply();
  document.querySelectorAll('[data-tool]').forEach(x=>x.classList.toggle('on',x.dataset.tool===t));
  if(!same){p.hidden=true;if(book&&t!=='lasso')select([]);return}
  p.hidden=!p.hidden||t==='eraser';
  const o=conf[t],opt=(list,v)=>list.map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('');
  p.innerHTML=(o.c?`<label>Farbe <input type="color" data-k="c" value="${o.c}"></label>`:'')
   +(o.s?`<label>Größe <input type="range" data-k="s" min="1" max="12" value="${o.s}"></label>`:'')
   +(t==='shape'?`<select data-k="k">${opt([['rect','Rechteck'],['ellipse','Ellipse'],['line','Linie'],['arrow','Pfeil'],['tri','Dreieck']],o.k)}</select>`:'')
   +(t==='bucket'?`<select data-k="m">${opt([['all','Ganzer Text'],['word','Nur das Wort']],o.m)}</select>`:'')
   +(t==='head'?`<select data-k="h">${opt([['marker','Marker'],['block','Farbblock'],['line','Unterstrichen'],['wave','Welle'],['frame','Rahmen'],['shadow','Schatten'],['grad','Farbverlauf']],o.h)}</select>`:'')
   +(t==='text'?`<select data-k="f"></select><label class="btn">Font hochladen<input type="file" id="font" accept=".ttf,.otf,.woff,.woff2" hidden></label>`:'');
  const f=p.querySelector('[data-k=f]');
  if(f)for(const n of ['system-ui','serif','monospace','cursive',...fontNames])f.add(new Option(n,n,false,n===o.f));
  p.querySelectorAll('[data-k]').forEach(el=>el.oninput=el.onchange=ev=>{o[el.dataset.k]=el.value;keep();apply();if(t==='lasso'&&ev.type==='change')$('#color').onchange({target:$('#color')})});
  if(f)$('#font').onchange=async e=>{
    const file=e.target.files[0];if(!file)return;if(file.size>4e6)return alert('Die Schrift darf höchstens 4 MB groß sein.');
    const data=await new Promise(ok=>{const r=new FileReader();r.onload=()=>ok(r.result);r.readAsDataURL(file)}),name=file.name.replace(/\.\w+$/,'').replace(/["\\]/g,'');
    try{await addFont({name,data})}catch{return alert('Diese Schriftdatei ist ungültig.')}
    await put({id:uid(),kind:'font',name,data,updated:Date.now()});o.f=name;keep();p.hidden=true;
  };
}
async function addFont({name,data}){if(fontNames.includes(name))return;const f=new FontFace(name,`url(${data})`);await f.load();document.fonts.add(f);fontNames.push(name)}

/* Text, Sticky Note und Randnotiz */
const fontOf=s=>`${s.type==='head'?'800 ':''}${s.size}px "${s.font||'system-ui'}", system-ui`;
function layout(s){
  ctx.save();ctx.font=fontOf(s);const max=s.type==='text'||s.type==='head'?1e9:s.size*12-16;let i=0;
  const lines=[];
  for(const para of s.text.split('\n')){
    let line=[],w=0;
    for(const t of para.split(/(\s+)/).filter(Boolean)){
      const tw=ctx.measureText(t).width,word=t.trim()?i++:-1;
      if(w+tw>max&&line.length){lines.push(line);line=[];w=0}
      line.push({t,x:w,w:tw,word});w+=tw;
    }
    lines.push(line);
  }
  ctx.restore();
  const free=s.type==='text'||s.type==='head',pad=s.type==='text'?0:8,width=free?Math.max(10,...lines.map(l=>l.reduce((a,t)=>a+t.w,0))):s.size*12;
  return{lines,pad,w:width,h:Math.max(s.type==='sticky'?s.size*10:0,lines.length*s.size*1.3+pad*2)};
}
const draw0=item;
item=function(g,s){
  if(s.text===undefined){
    if(!s.straight)return draw0(g,s);
    g.save();g.strokeStyle=s.color;g.lineWidth=s.size;g.lineCap=g.lineJoin='round';g.beginPath();s.pts.forEach(p=>g.lineTo(...p));g.stroke();g.restore();return;
  }
  const L=layout(s);g.save();
  if(s.type==='sticky'){g.shadowColor='#0004';g.shadowBlur=10;g.shadowOffsetY=4;g.fillStyle=s.color;g.fillRect(s.x,s.y,L.w,L.h);g.shadowColor='transparent'}
  if(s.type==='note'){g.fillStyle=s.color;g.fillRect(s.x,s.y,4,L.h)}
  g.font=fontOf(s);g.textBaseline='top';
  if(s.type==='head'){heading(g,s,L);g.restore();return}
  L.lines.forEach((l,n)=>l.forEach(t=>{g.fillStyle=s.ws?.[t.word]||(s.type==='text'?s.color:'#18233f');g.fillText(t.t,s.x+L.pad+t.x,s.y+L.pad+n*s.size*1.3)}));
  g.restore();
};
function heading(g,s,L){
  const k=s.hs,n=parseInt(s.color.slice(1),16),dark=(n>>16)*.3+(n>>8&255)*.6+(n&255)*.1<150;
  L.lines.forEach((l,i)=>{
    const x=s.x+8,y=s.y+8+i*s.size*1.3,w=l.reduce((a,t)=>a+t.w,0),h=s.size;
    g.fillStyle=g.strokeStyle=s.color;g.lineWidth=4;g.lineCap='round';
    if(k==='marker'){g.beginPath();[[x-7,y+h*.35],[x+w+9,y+h*.22],[x+w+4,y+h*1.12],[x-4,y+h*1.2]].forEach(p=>g.lineTo(...p));g.fill()}
    if(k==='block'){g.beginPath();g.roundRect?g.roundRect(x-8,y-6,w+16,h+12,9):g.rect(x-8,y-6,w+16,h+12);g.fill()}
    if(k==='line'){g.fillRect(x,y+h*1.1,w,5)}
    if(k==='wave'){g.beginPath();for(let d=0;d<=w;d+=3)g.lineTo(x+d,y+h*1.17+Math.sin(d/6)*3);g.stroke()}
    if(k==='frame')g.strokeRect(x-7,y-5,w+14,h+11);
    let ink=k==='block'&&dark?'#fff':'#18233f';
    if(k==='grad'){ink=g.createLinearGradient(x,y,x+w,y);ink.addColorStop(0,s.color);ink.addColorStop(1,'#18233f')}
    l.forEach(t=>{
      if(k==='shadow'){g.fillStyle=s.color;g.fillText(t.t,x+t.x+3,y+3)}
      g.fillStyle=s.ws?.[t.word]||ink;g.fillText(t.t,x+t.x,y);
    });
  });
}
bounds=function(s){
  if(s.text!==undefined){const L=layout(s);return[s.x,s.y,s.x+L.w,s.y+L.h]}
  if(s.type==='image')return[s.x,s.y,s.x+s.w,s.y+s.h];
  const x=s.pts.map(p=>p[0]),y=s.pts.map(p=>p[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
};
const near0=near;
near=function(s,p){if(s.pts)return near0(s,p);const b=bounds(s);return p[0]>=b[0]&&p[0]<=b[2]&&p[1]>=b[1]&&p[1]<=b[3]};
function edit(old,s){
  editing=old;ta=document.createElement('textarea');ta.value=s.text;ta.placeholder='Schreiben …';ta.wrap=s.type==='text'||s.type==='head'?'off':'soft';
  const page=idx,target=book,L=layout(s);
  Object.assign(ta.style,{left:c.offsetLeft+s.x*zoom+'px',top:c.offsetTop+s.y*zoom+'px',font:fontOf({...s,size:s.size*zoom}),lineHeight:1.3,padding:L.pad*zoom+'px',width:(s.type==='text'||s.type==='head'?Math.max(240,L.w+40):L.w)*zoom+'px',height:Math.max(L.h,s.size*4)*zoom+'px',color:s.type==='text'?s.color:'#18233f',background:s.type==='sticky'?s.color:'#fffc'});
  stage.append(ta);rebuild();ta.focus();
  ta.onblur=()=>{
    const el=ta,t=el.value;ta=null;editing=null;el.remove();
    if(book!==target||idx!==page)return;
    const list=book.pages[idx],n={...s,text:t};if(t!==s.text)delete n.ws;
    if(old&&(t!==old.text||s!==old||!t))change(list.flatMap(x=>x===old?(t.trim()?[n]:[]):[x]));
    else if(!old&&t.trim())change([...list,n]);
    else rebuild();
  };
}

/* Formen */
function shapePts(k,[a,b],[x,y]){
  if(k==='line')return[[a,b],[x,y]];
  if(k==='rect')return[[a,b],[x,b],[x,y],[a,y],[a,b]];
  if(k==='tri')return[[(a+x)/2,b],[x,y],[a,y],[(a+x)/2,b]];
  if(k==='ellipse')return Array.from({length:61},(_,i)=>[(a+x)/2+Math.cos(i*Math.PI/30)*(x-a)/2,(b+y)/2+Math.sin(i*Math.PI/30)*(y-b)/2]);
  const w=Math.atan2(y-b,x-a),h=d=>[x-16*Math.cos(w+d),y-16*Math.sin(w+d)];return[[a,b],[x,y],h(.5),[x,y],h(-.5)];
}
const down=stage.onpointerdown,move=stage.onpointermove;let origin;
stage.onpointerdown=e=>{
  if(e.target===ta)return;
  if(!['text','head','sticky','note','bucket','shape'].includes(tool)||e.target!==c||e.button>0||e.pointerType==='touch'&&penSeen)return down(e);
  if(e.pointerType==='pen')penSeen=true;
  e.preventDefault();$('#pop').hidden=true;
  const p=pos(e),o=conf[tool],list=book.pages[idx];
  if(tool==='shape'){pid=e.pointerId;stage.setPointerCapture(pid);origin=p;live={type:'pen',straight:true,color:o.c,size:+o.s,pts:[p,p]};return}
  const hit=list.findLast(s=>!s.bg&&s.type!=='image'&&near(s,p));
  if(tool==='bucket'){
    if(!hit)return;let n={...hit,color:o.c};
    if(hit.text!==undefined&&o.m==='word'){
      const L=layout(hit),l=L.lines[Math.floor((p[1]-hit.y-L.pad)/(hit.size*1.3))],t=l?.find(t=>t.word>=0&&p[0]>=hit.x+L.pad+t.x&&p[0]<=hit.x+L.pad+t.x+t.w);
      if(!t)return;n={...hit,ws:{...hit.ws,[t.word]:o.c}};
    }else delete n.ws;
    return change(list.map(s=>s===hit?n:s));
  }
  if(hit&&hit.text!==undefined&&hit.type===tool)return edit(hit,tool==='head'?{...hit,hs:o.h,color:o.c}:hit);
  if(tool==='head')return edit(null,{type:'head',text:'',x:p[0],y:p[1],size:34,font:conf.text.f,color:o.c,hs:o.h});
  if(tool==='text')return edit(null,{type:'text',text:'',x:p[0],y:p[1],size:14+conf.text.s*3,font:o.f,color:o.c});
  if(tool==='note'&&!book.margin){book.margin=true;save();size()}
  edit(null,{type:tool,text:'',x:tool==='note'?W+10:p[0],y:p[1],size:16,color:o.c});
};
stage.onpointermove=e=>{if(tool==='shape'&&live&&e.pointerId===pid){live.pts=shapePts(conf.shape.k,origin,pos(e));return draw()}move(e)};
document.addEventListener('pointerdown',e=>{if(ta&&e.target!==ta)ta.blur();if(e.target===c)$('#pop').hidden=true},true);
addEventListener('keydown',e=>{if(book&&!ta&&(e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='z'){e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()}});

/* Cloud-Synchronisierung */
const local=put,timers={},status=t=>$('#status').textContent=t;
async function upload(b){
  if(!cloud)return;
  try{const s=JSON.stringify(b);const r=cloud.child('books/'+b.id);await r.remove();for(const[i,part]of s.match(/[\s\S]{1,3000000}/g).entries())await r.child(i).set(part);await cloud.child('index/'+b.id).set(b.updated);status('Synchronisiert')}
  catch(e){console.error(e);status('Nicht in der Cloud gespeichert. Regeln und Internet prüfen.')}
}
put=b=>local(b).then(()=>{clearTimeout(timers[b.id]);timers[b.id]=setTimeout(upload,3000,b)});
async function sync(){
  if(!cloud||!navigator.onLine)return status('Offline: auf diesem Gerät gespeichert');
  status('Synchronisiere …');
  try{
    const ix=(await cloud.child('index').get()).val()||{},mine=new Map((await all()).map(b=>[b.id,b]));
    for(const[id,t]of Object.entries(ix)){
      const b=mine.get(id);if(book?.id===id)continue;
      if(t>0&&(!b||t>b.updated)){const v=(await cloud.child('books/'+id).get()).val();if(v)await local(JSON.parse(Object.values(v).join('')))}
      else if(t<0&&b&&-t>=b.updated)await tx('readwrite',s=>s.delete(id));
    }
    for(const b of mine.values())if(b.updated>Math.abs(ix[b.id]||0))await upload(b);
    status('Synchronisiert');
  }catch(e){console.error(e);status('Synchronisierung fehlgeschlagen. Regeln und Internet prüfen.')}
}
home=async function(){
  await flush();book=null;$('#editor').hidden=true;$('#pop').hidden=true;$('#home').hidden=false;
  const list=(await all()).filter(b=>!b.kind).sort((a,b)=>b.updated-a.updated),shelf=$('#shelf');
  shelf.textContent=list.length?'':'Noch kein Heft. Tippe unten rechts auf +.';
  for(const b of list){
    const el=document.createElement('div');
    el.innerHTML='<button class="cover"></button><div class="meta"><button>Umbenennen</button><button>Löschen</button></div>';
    const[cv,ren,rm]=el.querySelectorAll('button');cv.textContent=b.name;cv.style.background=b.color;cv.onclick=()=>openBook(b);
    ren.onclick=async()=>{const n=prompt('Neuer Name',b.name);if(n?.trim()){b.name=n.trim();b.updated=Date.now();await put(b);home()}};
    rm.onclick=async()=>{if(!confirm(`„${b.name}“ endgültig löschen?`))return;clearTimeout(timers[b.id]);await tx('readwrite',s=>s.delete(b.id));cloud?.child('index/'+b.id).set(-Date.now());cloud?.child('books/'+b.id).remove();home()};
    shelf.append(el);
  }
};
$('#back').onclick=()=>home();
$('#plus').onclick=()=>$('#menu').hidden=!$('#menu').hidden;
$('#menu').onclick=()=>$('#menu').hidden=true;
addEventListener('online',()=>sync());

/* Anmeldung */
$('#go').onclick=()=>auth.signInWithEmailAndPassword($('#mail').value.trim(),$('#pass').value).catch(e=>$('#err').textContent=e.code==='auth/network-request-failed'?'Keine Internetverbindung.':'Anmeldung fehlgeschlagen. E-Mail und Passwort prüfen.');
$('#out').onclick=async()=>{await flush();await sync();await auth.signOut();location.reload()};
auth.onAuthStateChanged(async u=>{
  $('#login').hidden=!!u;if(!u){$('#home').hidden=true;return}
  $('#home').hidden=false;
  db=await open('bernaunotes-'+u.uid);cloud=firebase.database().ref('users/'+u.uid);
  try{
    const old=await open(),cur=db;db=old;const rest=await all().finally(()=>db=cur);
    for(const b of rest)await local(b);
    if(rest.length){db=old;await tx('readwrite',s=>s.clear()).finally(()=>db=cur)}
  }catch(e){console.error(e)}
  await home();await sync();
  for(const f of (await all()).filter(b=>b.kind==='font'))await addFont(f).catch(()=>{});
  if(!book)home();
  navigator.storage?.persist?.();
});
