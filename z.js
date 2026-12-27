'use strict';
const esc=t=>String(t??'').replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
function panel(title,html){const el=$('#gal');el.hidden=false;el.innerHTML=`<div><header><b>${esc(title)}</b><button class="x">Schließen</button></header>${html}</div>`;el.querySelector('.x').onclick=()=>{el.hidden=true;if(!book)home()};return el}

/* Karteikarten: eigenes Element im Regal, Wiederholung nach Leitner */
const DAYS=[0,1,3,7,16,35];
const store=d=>{d.updated=Date.now();return put(d)};
const openBook0=openBook;
openBook=b=>b.cards?deck(b):openBook0(b);
$('#newdeck').onclick=async()=>{const n=prompt('Name des Kartenstapels','Karteikarten');if(!n?.trim())return;const d={id:uid(),name:n.trim(),color:'#8c2f39',pages:[],cards:[]};await store(d);await home();deck(d)};
function deck(d){
  const due=d.cards.filter(k=>k.due<=Date.now());
  const el=panel(d.name,`<button id="learn" class="primary" ${due.length?'':'disabled'}>Lernen (${due.length} fällig)</button>
  <textarea class="f" id="q" placeholder="Vorderseite: Frage"></textarea><textarea class="f" id="a" placeholder="Rückseite: Antwort"></textarea><button id="addc">Karte hinzufügen</button>
  ${d.cards.map((k,i)=>`<p class="row"><span><b>${esc(k.q)}</b><br>${esc(k.a)}</span><button data-n="${i}">Löschen</button></p>`).join('')}`);
  el.querySelector('#addc').onclick=async()=>{const q=el.querySelector('#q').value.trim(),a=el.querySelector('#a').value.trim();if(!q||!a)return;d.cards.push({q,a,box:0,due:0});await store(d);deck(d)};
  el.querySelectorAll('[data-n]').forEach(b=>b.onclick=async()=>{if(!confirm('Karte löschen?'))return;d.cards.splice(+b.dataset.n,1);await store(d);deck(d)});
  el.querySelector('#learn').onclick=()=>learn(d,due);
}
function learn(d,queue){
  const k=queue[0];if(!k)return deck(d);
  const el=panel(`Noch ${queue.length}`,`<button class="flip">${esc(k.q)}</button><div class="rate" hidden><button>Nochmal</button><button>Schwer</button><button class="primary">Gut</button></div>`);
  const f=el.querySelector('.flip');if(k.img)f.insertAdjacentHTML('beforebegin',`<img class="card" src="${k.img}">`);f.onclick=()=>{f.textContent=k.a;f.classList.add('back');el.querySelector('.rate').hidden=false};
  el.querySelectorAll('.rate button').forEach((b,i)=>b.onclick=async()=>{
    k.box=i===0?0:i===1?Math.max(1,k.box):Math.min(5,k.box+1);k.due=i?Date.now()+DAYS[k.box]*864e5:0;
    await store(d);learn(d,i?queue.slice(1):[...queue.slice(1),k]);
  });
}

/* Ordner (z. B. „3. Semester / Chemie“) */
const home0=home;
home=async function(){
  await home0();
  const list=(await all()).filter(b=>!b.kind).sort((a,b)=>b.updated-a.updated),shelf=$('#shelf'),els=[...shelf.children];
  if(!list.length||els.length!==list.length)return;
  list.forEach((b,i)=>{
    els[i].dataset.id=b.id;
    if(b.cards)els[i].querySelector('.cover').classList.add('cards');
    const btn=document.createElement('button');btn.textContent='Ordner';els[i].querySelector('.meta').append(btn);
    btn.onclick=async()=>{const n=prompt('Ordner, z. B. „3. Semester / Chemie“ (leer = ohne)',b.folder||'');if(n===null)return;b.folder=n.trim();await store(b);home()};
  });
  shelf.textContent='';
  for(const name of[...new Set(list.map(b=>b.folder||''))].sort()){
    if(name){const h=document.createElement('h2');h.textContent=name;h.style.borderColor=`hsl(${[...name].reduce((a,c)=>a*31+c.charCodeAt(0),7)%360} 55% 45%)`;shelf.append(h)}
    list.forEach((b,i)=>(b.folder||'')===name&&shelf.append(els[i]));
  }
};

/* Seitenweise Synchronisierung: nur geänderte Seiten werden übertragen */
const hash=s=>{let a=0x811c9dc5,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return(a>>>0).toString(36)+'-'+(b>>>0).toString(36)+'-'+s.length};
upload=async function(rec){
  if(!cloud)return;
  try{
    const r=cloud.child('books/'+rec.id),hr=cloud.child('h/'+rec.id),old=(await hr.get()).val()||[];
    const{pages=[],...meta}=rec,json=pages.map(p=>JSON.stringify(p)),ids=json.map(hash);
    if(!old.length)await r.remove();
    for(let i=0;i<ids.length;i++)if(!old.includes(ids[i]))await r.child('p/'+ids[i]).set(json[i]);
    await r.child('m').set(JSON.stringify({...meta,hashes:ids}));await hr.set(ids);
    for(const x of old)if(!ids.includes(x))await r.child('p/'+x).remove();
    await cloud.child('index/'+rec.id).set(rec.updated);status('Synchronisiert');
  }catch(e){console.error(e);status('Nicht in der Cloud gespeichert. Regeln und Internet prüfen.')}
};
async function fetchBook(id,mine){
  const r=cloud.child('books/'+id),m=(await r.child('m').get()).val();
  if(!m){const v=(await r.get()).val();return v&&JSON.parse(Object.values(v).join(''))}
  const{hashes,...meta}=JSON.parse(m),have=new Map((mine?.pages||[]).map(p=>{const s=JSON.stringify(p);return[hash(s),s]})),pages=[];
  for(const x of hashes)pages.push(JSON.parse(have.get(x)??(await r.child('p/'+x).get()).val()));
  return{...meta,pages};
}

/* Zahlenbereiche für Koordinatensysteme und Zahlenstrahl */
const ranged=s=>s?.type==='stamp'&&[1,2,3].includes(s.k);
const defaults=k=>k===1?{a:0,b:10,c:0,d:10}:{a:-5,b:5,c:-5,d:5};
const nice=v=>{const p=10**Math.floor(Math.log10(v)),m=v/p;return p*(m<=1?1:m<=2?2:m<=5?5:10)};
const stamp0=drawStamp;
drawStamp=function(g,s){
  if(!ranged(s))return stamp0(g,s);
  const t=THEMES[s.d??0],r={...defaults(s.k),...s.r},ink=s.color||t[1],line=s.k===3;
  g.save();g.translate(s.x,s.y);g.scale(s.w/200,s.h/150);if(t[3]){g.fillStyle=t[3];g.fillRect(0,0,200,150)}
  g.strokeStyle=g.fillStyle=ink;g.lineWidth=1.8;g.font='8px system-ui';g.textAlign='center';g.textBaseline='middle';if(t[4])g.setLineDash(t[4]);
  const X=v=>14+(v-r.a)/(r.b-r.a)*172,Y=v=>136-(v-r.c)/(r.d-r.c)*122,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const y0=line?75:Y(clamp(0,r.c,r.d)),x0=X(clamp(0,r.a,r.b));
  const ticks=(a,b,f)=>{let st=r.s>0?+r.s:nice((b-a)/10);if((b-a)/st>50)st=nice((b-a)/10);for(let i=Math.ceil(a/st-1e-9);i*st<=b+st*1e-6;i++)f(+(i*st).toFixed(6))};
  const grid=p=>{g.globalAlpha=.22;path(g,p);g.globalAlpha=1};
  ticks(r.a,r.b,v=>{if(!line)grid([[X(v),14],[X(v),136]]);path(g,[[X(v),y0-3],[X(v),y0+3]]);if(v||line)g.fillText(v,X(v),y0+10)});
  if(!line)ticks(r.c,r.d,v=>{grid([[14,Y(v)],[186,Y(v)]]);path(g,[[x0-3,Y(v)],[x0+3,Y(v)]]);if(v)g.fillText(v,x0-10,Y(v))});
  path(g,[[6,y0],[196,y0]]);path(g,[[190,y0-4],[196,y0],[190,y0+4]]);
  if(!line){path(g,[[x0,144],[x0,4]]);path(g,[[x0-4,10],[x0,4],[x0+4,10]]);g.fillText('x',195,y0-9);g.fillText('y',x0+9,6)}
  g.restore();
};
function askRange(s,done){
  const r={...defaults(s.k),...s.r},f=(k,n)=>`<label>${n} <input type="number" step="any" data-r="${k}" value="${r[k]??''}"></label>`;
  const el=panel('Zahlenbereich',`<div class="rate">${f('a','x von')}${f('b','x bis')}${s.k===3?'':f('c','y von')+f('d','y bis')}${f('s','Schritt (leer = automatisch)')}</div><button id="ok" class="primary">Übernehmen</button>`);
  el.querySelector('#ok').onclick=()=>{
    const n={};el.querySelectorAll('[data-r]').forEach(i=>i.value!==''&&(n[i.dataset.r]=+i.value));
    const v={...defaults(s.k),...n};if(v.b<=v.a||v.d<=v.c)return alert('„bis“ muss größer als „von“ sein.');
    el.hidden=true;done({...s,r:n});
  };
}
const place0=place;
place=s=>ranged(s)?askRange(s,place0):place0(s);
$('#range').onclick=()=>{const s=sel[0];if(!ranged(s))return alert('Wähle mit dem Lasso genau ein Koordinatensystem oder einen Zahlenstrahl aus.');askRange(s,n=>replace([n]))};

/* Abdeckstreifen */
const item2=item;
item=function(g,s){
  if(s.type!=='tape')return item2(g,s);
  g.save();g.globalAlpha=s.open?.18:1;g.fillStyle=s.color;g.fillRect(s.x,s.y,s.w,s.h);g.fillStyle='#fff5';
  g.beginPath();g.rect(s.x,s.y,s.w,s.h);g.clip();for(let i=-s.h;i<s.w;i+=14){path(g,[[s.x+i,s.y+s.h],[s.x+i+6,s.y+s.h],[s.x+i+6+s.h,s.y],[s.x+i+s.h,s.y]],1)}g.restore();
};
conf.tape={c:conf.tape?.c||'#e8a3a3'};
const down1=stage.onpointerdown,move1=stage.onpointermove;let from;
stage.onpointerdown=e=>{
  if(tool!=='tape'||e.target!==c||e.pointerType==='touch'&&penSeen)return down1(e);
  if(e.pointerType==='pen')penSeen=true;
  from=pos(e);const hit=book.pages[idx].findLast(s=>s.type==='tape'&&near(s,from));
  if(hit)return change(book.pages[idx].map(s=>s===hit?{...s,open:!s.open}:s));
  pid=e.pointerId;stage.setPointerCapture(pid);live={type:'tape',x:from[0],y:from[1],w:1,h:1,color:conf.tape.c};
};
stage.onpointermove=e=>{
  if(live?.type==='tape'&&e.pointerId===pid){const p=pos(e);Object.assign(live,{x:Math.min(p[0],from[0]),y:Math.min(p[1],from[1]),w:Math.max(20,Math.abs(p[0]-from[0])),h:Math.max(14,Math.abs(p[1]-from[1]))});return draw()}
  move1(e);
};

/* Zoomen mit zwei Fingern */
const fingers=new Map();let pinch=null;
const spread=()=>{const[a,b]=[...fingers.values()];return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!stage.contains(e.target))return;
  fingers.set(e.pointerId,e);
  if(fingers.size===2){live=null;drag=null;pan=null;pid=null;draw();pinch={d:spread()||1,z:zoom};e.stopPropagation()}
},true);
document.addEventListener('pointermove',e=>{
  if(!fingers.has(e.pointerId))return;fingers.set(e.pointerId,e);
  if(!pinch||fingers.size<2)return;
  e.stopPropagation();zoom=Math.max(.3,Math.min(3,pinch.z*spread()/pinch.d));c.style.width=pw()*zoom+'px';c.style.height=H*zoom+'px';
},true);
for(const t of['pointerup','pointercancel'])document.addEventListener(t,e=>{if(fingers.delete(e.pointerId)&&pinch&&fingers.size<2){pinch=null;size()}},true);

$('[data-tool=tape]').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h18v7H3zM7 16l5-7M13 16l5-7"/></svg>';
