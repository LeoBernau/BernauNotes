'use strict';
/* Sticker: Atome, Moleküle, Schaltzeichen, Körper, Biologie, Lernmarken */
const CPK={H:'#e9eef5',C:'#6b7280',N:'#5b7ee5',O:'#ef6a5b',S:'#f2cf4a',P:'#f29a4a',Cl:'#58c46b',Na:'#a58be0'};
const EL='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca'.split(' ');
/* Molekül: Atome "Zeichen,x,y", Bindungen "i-j" bzw. "i=j" bzw. "i#j" */
const MOL={Wasserstoff:['H,0,0 H,1,0','0-1'],Sauerstoff:['O,0,0 O,1,0','0=1'],Stickstoff:['N,0,0 N,1,0','0#1'],Ozon:['O,0,1 O,1,0 O,2,1','0=1 1-2'],Wasser:['O,1,0 H,0,1 H,2,1','0-1 0-2'],'Kohlenstoffdioxid':['O,0,0 C,1,0 O,2,0','0=1 1=2'],'Schwefeldioxid':['O,0,1 S,1,0 O,2,1','0=1 1=2'],Ammoniak:['N,1,0 H,0,1 H,1,1.3 H,2,1','0-1 0-2 0-3'],Chlorwasserstoff:['H,0,0 Cl,1,0','0-1'],Natriumchlorid:['Na,0,0 Cl,1,0','0-1'],
Methan:['C,1,1 H,1,0 H,0,1 H,2,1 H,1,2','0-1 0-2 0-3 0-4'],Ethan:['C,1,1 C,2,1 H,0,1 H,1,0 H,1,2 H,3,1 H,2,0 H,2,2','0-1 0-2 0-3 0-4 1-5 1-6 1-7'],Ethen:['C,1,1 C,2,1 H,0,0 H,0,2 H,3,0 H,3,2','0=1 0-2 0-3 1-4 1-5'],Ethin:['H,0,0 C,1,0 C,2,0 H,3,0','0-1 1#2 2-3'],Methanol:['C,1,1 O,2,1 H,3,1 H,0,1 H,1,0 H,1,2','0-1 1-2 0-3 0-4 0-5'],Ethanol:['C,1,1 C,2,1 O,3,1 H,4,1 H,0,1 H,1,0 H,1,2 H,2,0 H,2,2','0-1 1-2 2-3 0-4 0-5 0-6 1-7 1-8'],Formaldehyd:['C,1,1 O,1,0 H,0,2 H,2,2','0=1 0-2 0-3'],Essigsäure:['C,1,1 C,2,1 O,2,0 O,3,1.5 H,4,1.5 H,0,1 H,1,0 H,1,2','0-1 1=2 1-3 3-4 0-5 0-6 0-7'],Aceton:['C,0,1 C,1,.5 C,2,1 O,1,-.6','0-1 1-2 1=3'],Harnstoff:['C,1,1 O,1,0 N,0,1.6 N,2,1.6','0=1 0-2 0-3'],Schwefelsäure:['S,1,1 O,1,0 O,1,2 O,0,1 O,2,1 H,-1,1 H,3,1','0=1 0=2 0-3 0-4 3-5 4-6'],Salpetersäure:['N,1,1 O,1,0 O,2,1.6 O,0,1.6 H,-1,1.6','0=1 0-2 0-3 3-4'],Benzol:['C,1,0 C,1.87,.5 C,1.87,1.5 C,1,2 C,.13,1.5 C,.13,.5','0=1 1-2 2=3 3-4 4=5 5-0'],Cyclohexan:['C,1,0 C,1.87,.5 C,1.87,1.5 C,1,2 C,.13,1.5 C,.13,.5','0-1 1-2 2-3 3-4 4-5 5-0']};
/* Linienzeichnungen auf 100×75: "x,y x,y|..." ; "o x,y,rx,ry" = Ellipse */
const LINE={Schaltzeichen:{Widerstand:'0,37 25,37|25,27 75,27 75,47 25,47 25,27|75,37 100,37',Kondensator:'0,37 44,37|44,15 44,60|56,15 56,60|56,37 100,37',Spule:'0,37 20,37 25,25 35,25 40,37 45,25 55,25 60,37 65,25 75,25 80,37 100,37',Batterie:'0,37 42,37|42,15 42,60|56,27 56,48|56,37 100,37',Lampe:'0,37 30,37|o 50,37,20,20|36,23 64,51|64,23 36,51|70,37 100,37',Schalter:'0,37 30,37 68,18|70,37 100,37|o 30,37,3,3|o 70,37,3,3',Diode:'0,37 35,37|35,20 65,37 35,55 35,20|65,20 65,55|65,37 100,37',Erdung:'50,10 50,40|28,40 72,40|36,50 64,50|44,60 56,60',Messgerät:'0,37 28,37|o 50,37,22,22|40,48 60,26|52,27 60,26 59,34|72,37 100,37'},
'Mathe & Körper':{'Rechtwinkliges Dreieck':'15,10 15,65 90,65 15,10|15,55 25,55 25,65',Einheitskreis:'o 50,37,32,32|10,37 92,37|50,72 50,2|50,37 76,18 76,37',Winkel:'15,62 90,62|15,62 70,12|45,62 43,50 37,42',Würfel:'20,25 60,25 60,65 20,65 20,25 40,8 80,8 60,25|80,8 80,48 60,65|20,65 40,48 80,48|40,48 40,8',Zylinder:'o 50,15,28,9|o 50,60,28,9|22,15 22,60|78,15 78,60',Kegel:'o 50,60,30,10|20,60 50,5 80,60',Pyramide:'50,5 15,58 60,70 90,50 50,5 60,70',Kugel:'o 50,37,33,33|o 50,37,33,11'},
'Physik & Bio':{Sammellinse:'50,5 62,37 50,70 38,37 50,5|0,37 100,37',Feder:'50,3 50,10 30,16 70,24 30,32 70,40 30,48 70,56 50,62 50,72',Pendel:'25,5 75,5|50,5 72,55|o 74,60,7,7',Neuron:'o 22,37,13,13|o 22,37,4,4|12,28 3,15|12,46 3,62|22,24 28,6|35,37 82,37 95,22|82,37 97,40|82,37 92,58',Mitochondrium:'o 50,37,46,28|14,37 22,20 30,50 38,20 46,55 54,20 62,55 70,20 78,48 86,37',Pflanzenzelle:'5,5 95,5 95,70 5,70 5,5|10,10 90,10 90,65 10,65 10,10|o 58,38,25,18|o 24,25,9,7|o 24,52,9,5'}};
const MARKS=['Wichtig!','Definition','Merke','Beispiel','Klausur!','Frage?','Zusammenfassung','Formel','Lernen','Verstanden ✓'];
function drawSticker(g,s){
  g.save();g.translate(s.x,s.y);g.scale(s.w/100,s.h/75);g.textAlign='center';g.textBaseline='middle';g.lineCap=g.lineJoin='round';g.lineWidth=1.8;const ink=s.color||'#18233f';g.strokeStyle=g.fillStyle=ink;
  const ball=(x,y,r,el,c)=>{const q=g.createRadialGradient(x-r/3,y-r/3,r/8,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.45,c||CPK[el]||'#8fd0c8');q.addColorStop(1,c||CPK[el]||'#5aa89f');g.fillStyle=q;oval(g,x,y,r,r,1);g.fillStyle='#111';g.font=`700 ${r}px system-ui`;g.fillText(el,x,y)};
  const text=(t,x,y,px)=>{g.font=`700 ${px}px system-ui`;g.fillText(t,x,y,96)};
  const[cat,name]=[s.cat,s.name];
  if(cat==='Atome')ball(50,37,33,name,s.color);
  else if(cat==='Bohr-Modelle'){let n=EL.indexOf(name)+1,i=0;for(const max of[2,8,8,2]){if(!n)break;const e=Math.min(n,max),r=14+i*7;oval(g,50,37,r,r);for(let j=0;j<e;j++){const a=j*TAU/e+i;oval(g,50+r*Math.cos(a),37+r*Math.sin(a),2.4,2.4,1)}n-=e;i++}ball(50,37,10,name,'#f7b267')}
  else if(cat==='Moleküle'){const[a,b]=MOL[name],A=a.split(' ').map(t=>{const[e,x,y]=t.split(',');return[e,+x,+y]}),xs=A.map(t=>t[1]),ys=A.map(t=>t[2]),mx=Math.min(...xs),my=Math.min(...ys),dx=Math.max(...xs)-mx,dy=Math.max(...ys)-my,u=Math.min(80/(dx||1),58/(dy||1),32),P=A.map(([e,x,y])=>[e,50+(x-mx-dx/2)*u,37+(y-my-dy/2)*u]);
    for(const bd of b.split(' ')){const[i,t,j]=bd.split(/([-=#])/),p=P[i],q=P[j],len=Math.hypot(q[1]-p[1],q[2]-p[2]),ox=-(q[2]-p[2])/len*2.6,oy=(q[1]-p[1])/len*2.6;for(const m of t==='-'?[0]:t==='='?[-.7,.7]:[-1,0,1])path(g,[[p[1]+m*ox,p[2]+m*oy],[q[1]+m*ox,q[2]+m*oy]])}
    for(const[e,x,y]of P){g.lineWidth=.6;ball(x,y,Math.min(10,u*.36),e)}}
  else if(cat==='Lernmarken'||cat==='Aufgaben'){g.fillStyle=s.color||'#ffd166';g.beginPath();g.roundRect?g.roundRect(3,23,94,28,14):g.rect(3,23,94,28);g.fill();g.stroke();g.fillStyle=ink===s.color?'#18233f':ink;text(name,50,38,14)}
  else for(const part of LINE[cat][name].split('|'))part[0]==='o'?oval(g,...part.slice(2).split(',').map(Number)):path(g,part.split(' ').map(p=>p.split(',').map(Number)));
  if(s.label){g.fillStyle='#18233f';text(s.label,50,80,9)}
  g.restore();
}
const stampW=drawStamp;drawStamp=(g,s)=>s.k==='st'?drawSticker(g,s):stampW(g,s);
const CATS={Atome:Object.keys(CPK).concat('F','Br','I','K','Ca','Mg','Fe'),'Bohr-Modelle':EL,Moleküle:Object.keys(MOL),...Object.fromEntries(Object.entries(LINE).map(([k,v])=>[k,Object.keys(v)])),Lernmarken:MARKS,Aufgaben:Array.from({length:10},(_,i)=>'Aufgabe '+(i+1))};
function stickers(cat='Atome',color=''){
  const G=gallery('Sticker',CATS[cat].map(n=>[n,()=>({type:'stamp',k:'st',cat,name:n,color:color||undefined,x:0,y:0,w:150,h:112})]),(i,s)=>place(s));
  const sel_=document.createElement('select');for(const k in CATS)sel_.add(new Option(k,k,false,k===cat));sel_.onchange=()=>stickers(sel_.value,color);
  const col=document.createElement('input');col.type='color';col.title='Farbe';col.value=color||'#18233f';col.onchange=()=>stickers(cat,col.value);G.bar.append(sel_,col);
}
$('#stick').onclick=()=>stickers();
$('#label').onclick=()=>{const s=sel[0];if(s?.k!=='st')return alert('Wähle mit dem Lasso genau einen Sticker aus.');const el=panel('Sticker beschriften','<input class="f" id="lb"><button id="ok" class="primary">Übernehmen</button>');el.querySelector('#lb').value=s.label||'';el.querySelector('#ok').onclick=()=>{el.hidden=true;replace([{...s,label:el.querySelector('#lb').value}])}};

/* Vorlagen und Lesezeichen */
const TPL=['Cornell-Notizen','Wochenplan','Klausurplaner'];
function drawTpl(g,s){
  g.save();g.strokeStyle='#9aa9c4';g.fillStyle='#2b4c8c';g.lineWidth=1.5;g.font='700 17px system-ui';
  const L=(a,b,c,d)=>path(g,[[a,b],[c,d]]),T=(t,x,y)=>g.fillText(t,x,y);
  T(TPL[s.t],40,50);L(30,70,764,70);
  if(s.t===0){L(230,70,230,900);L(30,900,764,900);T('Stichworte',40,95);T('Notizen',245,95);T('Zusammenfassung',40,928)}
  if(s.t===1)['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'].forEach((d,i)=>{T(d,40,100+i*145);L(30,215+i*145,764,215+i*145)});
  if(s.t===2){['Fach','Datum','Themen','Status'].forEach((t,i)=>T(t,[40,250,370,670][i],95));for(let y=110;y<=1070;y+=48)L(30,y,764,y);for(const x of[240,360,660])L(x,70,x,1070)}
  g.restore();
}
const itemW=item;
item=function(g,s){
  if(s.type==='tpl')return drawTpl(g,s);
  if(s.type==='mark'){g.save();g.fillStyle='#d1495b';path(g,[[s.x,0],[s.x+24,0],[s.x+24,40],[s.x+12,30],[s.x,40]],1);g.restore();return}
  if(s.type==='pen'&&!s.straight&&s.pts[0][2]!==undefined){g.save();g.strokeStyle=s.color;g.lineCap='round';for(let i=0;i<s.pts.length;i++){const a=s.pts[i-1]||s.pts[i],b=s.pts[i];g.lineWidth=s.size*(.35+1.3*(b[2]??.5));path(g,[[a[0],a[1]],[b[0],b[1]]])}g.restore();return}
  itemW(g,s);
};

/* Seitenübersicht */
function pages(){
  const el=panel('Seiten',`<div class="rate">${TPL.map((t,i)=>`<button data-t="${i}">+ ${t}</button>`).join('')}</div><section></section>`),grid=el.querySelector('section');
  const done=i=>{save();show(Math.max(0,Math.min(i,book.pages.length-1)));pages()};
  book.pages.forEach((p,i)=>{
    const d=document.createElement('div'),cv=document.createElement('canvas'),g=cv.getContext('2d');cv.width=pw()/4;cv.height=H/4;g.scale(.25,.25);render(g,p);
    d.className='thumb';d.innerHTML=`<p>Seite ${i+1}</p><button title="Nach vorn">◀</button><button title="Nach hinten">▶</button><button title="Duplizieren">⧉</button><button title="Lesezeichen">🔖</button>`;d.prepend(cv);
    cv.onclick=()=>{el.hidden=true;show(i)};
    const[l,r,du,m]=d.querySelectorAll('button'),P=book.pages,swap=j=>{if(P[j]){[P[i],P[j]]=[P[j],P[i]];done(j)}};
    l.onclick=()=>swap(i-1);r.onclick=()=>swap(i+1);du.onclick=()=>{P.splice(i+1,0,[...p]);done(i+1)};
    m.onclick=()=>{P[i]=p.some(s=>s.type==='mark')?p.filter(s=>s.type!=='mark'):[...p,{type:'mark',x:W-60,y:0,w:24,h:40}];done(i)};
    grid.append(d);
  });
  el.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{book.pages.splice(idx+1,0,[{type:'tpl',t:+b.dataset.t,bg:true,x:0,y:0,w:W,h:H}]);el.hidden=true;save();show(idx+1)});
}
$('#pages').onclick=pages;

/* Suche in Texten, Überschriften, Notizen, Stickern und Karteikarten */
async function search(){
  await flush();const books=(await all()).filter(b=>!b.kind),el=panel('Suchen','<input class="f" id="sq" placeholder="Suchbegriff"><div id="res"></div>'),res=el.querySelector('#res');
  el.querySelector('#sq').oninput=e=>{
    const q=e.target.value.trim().toLowerCase();res.textContent='';if(q.length<2)return;
    const add=(t,go)=>{if(!t.toLowerCase().includes(q))return;const b=document.createElement('button');b.className='hit';b.textContent=t.slice(0,90);b.onclick=()=>{el.hidden=true;go()};res.append(b)};
    for(const b of books){
      add(b.name,()=>openBook(b));
      b.cards?.forEach(k=>add(`${b.name}: ${k.q} / ${k.a}`,()=>openBook(b)));
      b.pages.forEach((p,i)=>p.forEach(s=>{const t=s.text||s.label||s.name;if(t)add(`${b.name}, Seite ${i+1}: ${t}`,()=>{openBook(b);show(i)})}));
    }
  };
}
$('#find').onclick=$('#find2').onclick=search;

/* Karteikarte aus Lasso-Auswahl */
$('#tocard').onclick=async()=>{
  if(!sel.length)return;const[x,y,x2,y2]=box(sel),cv=document.createElement('canvas'),full=document.createElement('canvas');full.width=pw();full.height=H;render(full.getContext('2d'),book.pages[idx]);
  cv.width=x2-x+16;cv.height=y2-y+16;cv.getContext('2d').drawImage(full,x-8,y-8,cv.width,cv.height,0,0,cv.width,cv.height);
  const img=cv.toDataURL('image/jpeg',.85),decks=(await all()).filter(b=>b.cards);
  const el=panel('Neue Karteikarte',`<img class="card" src="${img}"><select id="dk">${decks.map((d,i)=>`<option value="${i}">${esc(d.name)}</option>`).join('')}<option value="-1">Neuer Stapel</option></select><textarea class="f" id="ans" placeholder="Antwort"></textarea><button id="ok" class="primary">Speichern</button>`);
  el.querySelector('#ok').onclick=async()=>{const a=el.querySelector('#ans').value.trim();if(!a)return;const d=decks[+el.querySelector('#dk').value]||{id:uid(),name:book.name+' Karten',color:'#8c2f39',pages:[],cards:[]};d.cards.push({q:'Siehe Bild',img,a,box:0,due:0});await store(d);el.hidden=true};
};

/* Heftcover */
const PAT=['','repeating-linear-gradient(45deg,#fff3 0 8px,#0000 8px 18px)','radial-gradient(#fff6 3px,#0000 4px) 0 0/22px 22px','linear-gradient(#fff3 1px,#0000 1px) 0 0/100% 16px','linear-gradient(160deg,#fff5,#0000 45%,#0004)','conic-gradient(#fff2 25%,#0000 0 50%,#fff2 0 75%,#0000 0) 0 0/32px 32px'];
const paintCover=(el,b)=>{const k=b.cover||{};el.style.background=k.img?`url(${k.img}) center/cover`:PAT[k.p]?`${PAT[k.p]}, ${b.color}`:b.color};
function coverPanel(b){
  const el=panel('Cover gestalten',`<label>Farbe <input type="color" id="cc" value="${b.color}"></label> <label class="btn">Foto hochladen<input type="file" id="ci" accept="image/*" hidden></label><section></section>`);
  const set=async()=>{await store(b);el.hidden=true;home()};
  PAT.forEach((_,p)=>{const x=document.createElement('button');x.className='cover';paintCover(x,{...b,cover:{p}});x.onclick=()=>{b.cover={p};set()};el.querySelector('section').append(x)});
  el.querySelector('#cc').onchange=e=>{b.color=e.target.value;set()};
  el.querySelector('#ci').onchange=async e=>{const m=new Image();m.src=URL.createObjectURL(e.target.files[0]);try{await m.decode()}catch{return alert('Bild nicht lesbar.')}const q=Math.min(1,500/m.width),cv=document.createElement('canvas');cv.width=m.width*q;cv.height=m.height*q;cv.getContext('2d').drawImage(m,0,0,cv.width,cv.height);b.cover={img:cv.toDataURL('image/jpeg',.8)};set()};
}
const homeW=home;
home=async()=>{await homeW();const map=new Map((await all()).map(b=>[b.id,b]));
  for(const el of $('#shelf').querySelectorAll('[data-id]')){const b=map.get(el.dataset.id);if(!b)continue;paintCover(el.querySelector('.cover'),b);
    if(!el.querySelector('.cv')){const x=document.createElement('button');x.textContent='Cover';x.className='cv';x.onclick=()=>coverPanel(b);el.querySelector('.meta').append(x)}}};

/* Stiftdruck, Formerkennung (kurz halten), Wischen zum Blättern */
let hold,rest=[0,0],swipe;
function recognise(){
  if(pid===null||tool!=='pen'||!live||live.straight||live.pts.length<8)return;
  const p=live.pts,a=p[0],z=p.at(-1),len=p.reduce((n,q,i)=>n+(i?Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1]):0),0),gap=Math.hypot(z[0]-a[0],z[1]-a[1]);if(len<40)return;
  const xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),lo=[Math.min(...xs),Math.min(...ys)],hi=[Math.max(...xs),Math.max(...ys)];let pts;
  if(gap/len>.93)pts=[[a[0],a[1]],[z[0],z[1]]];
  else if(gap<len*.2){
    const cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2,rx=(hi[0]-lo[0])/2||1,ry=(hi[1]-lo[1])/2||1,err=p.reduce((n,q)=>n+Math.abs(((q[0]-cx)/rx)**2+((q[1]-cy)/ry)**2-1),0)/p.length;
    let area=0;p.forEach((q,i)=>{const r=p[(i+1)%p.length];area+=q[0]*r[1]-r[0]*q[1]});const fill=Math.abs(area/2)/(4*rx*ry);
    pts=shapePts(fill<.62?'tri':err<.22?'ellipse':'rect',lo,hi);
  }else return;
  const s={type:'pen',straight:true,color:live.color,size:live.size,pts};live=null;pid=null;change([...book.pages[idx],s]);
}
const moveW=stage.onpointermove,upW=stage.onpointerup,downW=stage.onpointerdown;
stage.onpointerdown=e=>{downW(e);if(e.pointerType==='touch'&&penSeen)swipe={x:e.clientX,y:e.clientY,t:Date.now()};if(live?.type==='pen'&&!live.straight&&e.pointerType==='pen')live.pts[0][2]=e.pressure};
stage.onpointermove=e=>{
  const n=live?.pts?.length;moveW(e);
  if(e.pointerId!==pid||!live?.pts||live.straight)return;
  if(e.pointerType==='pen'&&live.type==='pen'){const l=e.getCoalescedEvents?.(),ev=l?.length?l:[e];for(let i=n;i<live.pts.length;i++)live.pts[i][2]=ev[i-n]?.pressure??e.pressure;draw()}
  if(Math.hypot(e.clientX-rest[0],e.clientY-rest[1])>5){rest=[e.clientX,e.clientY];clearTimeout(hold);hold=setTimeout(recognise,600)}
};
stage.onpointerup=stage.onpointercancel=e=>{
  clearTimeout(hold);upW(e);
  if(swipe&&e.pointerType==='touch'){const dx=e.clientX-swipe.x;if(Math.abs(dx)>90&&Math.abs(e.clientY-swipe.y)<60&&Date.now()-swipe.t<400&&stage.scrollWidth<=stage.clientWidth+2){const i=idx+(dx<0?1:-1);if(book.pages[i])show(i)}swipe=null}
};

/* Zusätzliche Schriften */
const MORE={Inter:'inter',Nunito:'nunito',Lora:'lora',Merriweather:'merriweather','Playfair Display':'playfair-display',Oswald:'oswald','Roboto Mono':'roboto-mono','Comic Neue':'comic-neue','Patrick Hand':'patrick-hand',Kalam:'kalam','Indie Flower':'indie-flower','Shadows Into Light':'shadows-into-light','Architects Daughter':'architects-daughter','Dancing Script':'dancing-script','Great Vibes':'great-vibes','Permanent Marker':'permanent-marker'};
Promise.allSettled(Object.entries(MORE).map(async([n,f])=>{const x=new FontFace(n,`url(${f}.woff2)`);await x.load();document.fonts.add(x);if(!fontNames.includes(n))fontNames.push(n)})).then(()=>book&&rebuild());

/* Diagramme anpassen */
const COL=['#6c9bd2','#f2a7a0','#a8d5b8','#ffe08a','#c3aee0','#f6b77c','#8fd0d6','#d9d9d9'];
const CFG={0:{rows:['Zeilen',1,12,4],cols:['Spalten',1,8,3]},4:{n:['Balken',2,8,4]},5:{n:['Kreisstücke',2,8,3]},6:{n:['Äste',2,8,4]},7:{n:['Ereignisse',2,8,4]},8:{n:['Kreise',2,3,2]},9:{n:['Schritte',2,6,3]}};
const even=n=>Array.from({length:n},(_,i)=>Math.floor(100/n)+(i<100%n?1:0));
const initial=k=>{const o={};for(const[key,v]of Object.entries(CFG[k]))o[key]=v[3];if(k===4)o.v=[45,80,35,65,55,90,25,70];if(k===5)o.v=even(o.n);return o};
const configurable=s=>s?.type==='stamp'&&typeof s.k==='number'&&!!CFG[s.k];
const stampC=drawStamp;
drawStamp=function(g,s){
  if(!configurable(s)||!s.o)return stampC(g,s);
  const t=THEMES[s.d??0],ink=s.color||t[1],fill=t[2],o=s.o,n=o.n,k=s.k;
  g.save();g.translate(s.x,s.y);g.scale(s.w/200,s.h/150);if(t[3]){g.fillStyle=t[3];g.fillRect(0,0,200,150)}
  g.strokeStyle=ink;g.lineWidth=1.8;g.textAlign='center';g.textBaseline='middle';if(t[4])g.setLineDash(t[4]);
  const ln=(...p)=>path(g,p),shape=(c,f)=>{g.fillStyle=c;f();g.fill();g.stroke()},rect=(x,y,w,h,c=fill)=>shape(c,()=>{g.beginPath();g.rect(x,y,w,h)}),circle=(x,y,r,c=fill)=>shape(c,()=>{g.beginPath();g.arc(x,y,r,0,TAU)}),label=(v,x,y)=>{g.fillStyle=ink;g.font='700 9px system-ui';g.fillText(v,x,y)};
  if(k===0){g.fillStyle=fill;g.fillRect(5,5,190,140/o.rows);for(let i=0;i<=o.rows;i++)ln([5,5+i*140/o.rows],[195,5+i*140/o.rows]);for(let i=0;i<=o.cols;i++)ln([5+i*190/o.cols,5],[5+i*190/o.cols,145])}
  if(k===4){const w=170/n;for(let i=0;i<n;i++){const h=o.v[i]*1.15;rect(22+i*w+w*.15,135-h,w*.7,h,i%2?COL[i]:fill);label(o.v[i],22+i*w+w/2,135-h-7)}ln([20,8],[20,135],[195,135])}
  if(k===5){let a=-Math.PI/2;o.v.forEach((v,i)=>{const b=a+v/100*TAU,m=(a+b)/2;shape(COL[i],()=>{g.beginPath();g.moveTo(100,75);g.arc(100,75,70,a,b);g.closePath()});if(v>3){g.fillStyle='#18233f';g.font='700 10px system-ui';g.fillText(v+' %',100+46*Math.cos(m),75+46*Math.sin(m))}a=b})}
  if(k===6){for(let i=0;i<n;i++){const a=i*TAU/n-Math.PI/2+.4,x=100+72*Math.cos(a),y=75+55*Math.sin(a);ln([100,75],[x,y]);shape(COL[i],()=>{g.beginPath();g.ellipse(x,y,24,14,0,0,TAU)})}shape(fill,()=>{g.beginPath();g.ellipse(100,75,34,21,0,0,TAU)})}
  if(k===7){ln([5,75],[195,75],[188,70]);ln([195,75],[188,80]);const w=180/n;for(let i=0;i<n;i++){const x=10+w*i+w/2,u=i%2?1:-1;ln([x,75],[x,75+u*22]);rect(x-Math.min(22,w*.8),u>0?97:30,Math.min(44,w*1.6),23);circle(x,75,4)}}
  if(k===8){g.globalAlpha=.6;const p=n===2?[[75,75,55],[125,75,55]]:[[76,60,48],[124,60,48],[100,97,48]];p.forEach(([x,y,r],i)=>circle(x,y,r,COL[i]))}
  if(k===9){const h=146/(n*1.4-.4);for(let i=0;i<n;i++){const y=2+i*h*1.4;rect(55,y,90,h);if(i<n-1){const e=y+h*1.4;ln([100,y+h],[100,e]);ln([96,e-4],[100,e],[104,e-4])}}}
  g.restore();
};
function config(s,done){
  const v={...s,o:structuredClone(s.o||initial(s.k))},o=v.o;
  const el=panel(DIA[s.k]+' anpassen','<canvas id="pv" width="400" height="300" class="card"></canvas><div id="sl"></div><button id="ok" class="primary">Übernehmen</button>');
  const paint=()=>{const g=el.querySelector('#pv').getContext('2d');g.setTransform(2,0,0,2,0,0);g.fillStyle='#fff';g.fillRect(0,0,200,150);drawStamp(g,{...v,x:0,y:0,w:200,h:150})};
  const build=()=>{
    const box_=el.querySelector('#sl');box_.textContent='';
    const slider=(name,min,max,val,set,unit='')=>{const l=document.createElement('label');l.className='slide';l.innerHTML=`<span>${name}</span><input type="range" min="${min}" max="${max}" value="${val}"><b>${val}${unit}</b>`;const i=l.querySelector('input');i.oninput=()=>{l.querySelector('b').textContent=i.value+unit;set(+i.value);paint()};box_.append(l);return l};
    for(const[key,[name,min,max]]of Object.entries(CFG[s.k]))slider(name,min,max,o[key],x=>{o[key]=x;if(s.k===5)o.v=even(x)}).querySelector('input').onchange=build;
    if(s.k===4)for(let i=0;i<o.n;i++)slider('Balken '+(i+1),0,100,o.v[i],x=>o.v[i]=x);
    if(s.k===5){const rows=o.v.map((p,i)=>slider('Stück '+(i+1),0,100,p,x=>{
      const others=o.v.map((_,j)=>j).filter(j=>j!==i),sum=others.reduce((a,j)=>a+o.v[j],0);let left=100-x;o.v[i]=x;
      others.forEach((j,m)=>{const part=m===others.length-1?left:Math.min(left,Math.round(sum?o.v[j]/sum*(100-x):(100-x)/others.length));o.v[j]=part;left-=part});
      others.forEach(j=>{rows[j].querySelector('input').value=o.v[j];rows[j].querySelector('b').textContent=o.v[j]+' %'});
    },' %'))}
  };
  build();paint();el.querySelector('#ok').onclick=()=>{el.hidden=true;done(v)};
}
const placeC=place;
place=s=>configurable(s)?config(s,placeC):placeC(s);
$('#range').textContent='Anpassen';
$('#range').onclick=()=>{const s=sel[0];if(sel.length===1&&ranged(s))return askRange(s,n=>replace([n]));if(sel.length===1&&configurable(s))return config(s,n=>replace([n]));alert('Wähle mit dem Lasso genau ein Diagramm oder eine Tabelle aus.')};

/* Blättern durch Scrollen: erst am Seitenende geht es zur nächsten Seite */
let pull=0,lastWheel=0,locked=false,grab=null;
const atTop=()=>stage.scrollTop<=2,atBottom=()=>stage.scrollTop+stage.clientHeight>=stage.scrollHeight-2;
function flip(dir){
  if(!book||ta||!book.pages[idx+dir])return false;
  show(idx+dir);if(dir<0)stage.scrollTop=stage.scrollHeight;return true;
}
stage.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;
  const now=Date.now(),pause=now-lastWheel;lastWheel=now;
  if(pause>250){pull=0;locked=false}
  if(locked)return e.preventDefault();
  const dy=e.deltaY*(e.deltaMode===1?30:1);
  if(dy>0&&atBottom()||dy<0&&atTop()){pull+=dy;if(Math.abs(pull)>90&&flip(Math.sign(pull))){pull=0;locked=true;e.preventDefault()}}else pull=0;
},{passive:false});
/* Finger: ein Finger (nach Stiftnutzung), sonst zwei Finger nach oben/unten wischen */
const mid=()=>{const v=[...fingers.values()];return v.reduce((a,f)=>a+f.clientY,0)/v.length};
document.addEventListener('pointerdown',e=>{
  if(e.pointerType!=='touch'||!stage.contains(e.target))return;
  queueMicrotask(()=>{
    if(fingers.size===2)grab={two:true,y:mid(),end:mid(),d:spread(),z:zoom,top:atTop(),bottom:atBottom()};
    else if(fingers.size===1&&penSeen)grab={two:false,y:e.clientY,end:e.clientY,top:atTop(),bottom:atBottom()};
  });
},true);
document.addEventListener('pointermove',e=>{if(grab&&fingers.has(e.pointerId))queueMicrotask(()=>{if(grab&&fingers.size===(grab.two?2:1))grab.end=mid()})},true);
for(const t of['pointerup','pointercancel'])window.addEventListener(t,e=>{
  if(!grab||e.pointerType!=='touch')return;
  const g_=grab,dy=g_.end-g_.y;grab=null;
  if(g_.two&&Math.abs(zoom/g_.z-1)>.12)return;
  if(dy<-90&&g_.bottom)flip(1);else if(dy>90&&g_.top)flip(-1);
},true);

/* PDF: ganzes Heft, diese Seite oder eine Auswahl */
async function exportPages(list){
  await Promise.all(list.flatMap(i=>book.pages[i]).filter(s=>s.src).map(s=>pic(s.src).decode().catch(()=>{})));
  const full=book;let blob;
  try{book={...full,pages:list.map(i=>full.pages[i])};blob=makePDF()}finally{book=full}
  const part=list.length===full.pages.length?'':list.length===1?` - Seite ${list[0]+1}`:' - Auswahl';
  give(blob,clean(full.name)+part+'.pdf');
}
$('#pdf').onclick=()=>{
  select([]);
  const el=panel('Als PDF speichern',`<div class="rate"><button id="one" class="primary">Nur Seite ${idx+1}</button><button id="allp">Ganzes Heft</button></div><p>Oder Seiten auswählen:</p><div class="rate">${book.pages.map((_,i)=>`<label><input type="checkbox" value="${i}"> Seite ${i+1}</label>`).join('')}</div><div class="rate"><button id="some">Auswahl speichern</button></div>`);
  const run=list=>{if(!list.length)return alert('Bitte wähle mindestens eine Seite.');el.hidden=true;exportPages(list)};
  el.querySelector('#one').onclick=()=>run([idx]);
  el.querySelector('#allp').onclick=()=>run(book.pages.map((_,i)=>i));
  el.querySelector('#some').onclick=()=>run([...el.querySelectorAll('input:checked')].map(i=>+i.value));
};

/* Durchgehendes Scrollen: alle Seiten untereinander. #c ist die aktive Seite, die anderen sind Vorschauen. */
flip=()=>false;
const stash=new WeakMap();
const others=()=>[...stage.querySelectorAll('.pg')];
const sizes=()=>[c,...others()].forEach(x=>{x.style.width=pw()*zoom+'px';x.style.height=H*zoom+'px'});
async function paintPage(cv){
  const b=book,i=+cv.dataset.i,p=b.pages[i];cv.dataset.done=1;
  await Promise.all(p.filter(s=>s.src).map(s=>pic(s.src).decode().catch(()=>{})));
  if(book!==b||!cv.isConnected)return;
  const r=Math.min(devicePixelRatio*zoom,2),g=cv.getContext('2d');cv.width=pw()*r;cv.height=H*r;g.setTransform(r,0,0,r,0,0);render(g,p);
}
function lazy(){
  const top=stage.scrollTop,h=stage.clientHeight;
  for(const cv of others()){
    const near_=cv.offsetTop<top+h*2&&cv.offsetTop+cv.offsetHeight>top-h;
    if(near_&&!cv.dataset.done)paintPage(cv);
    else if(!near_&&cv.dataset.done){cv.width=cv.height=1;delete cv.dataset.done}
  }
}
function stack(){
  others().forEach(x=>x.remove());
  book.pages.forEach((_,i)=>{if(i===idx)return;const cv=document.createElement('canvas');cv.className='pg';cv.dataset.i=i;cv.width=cv.height=1;i<idx?stage.insertBefore(cv,c):stage.append(cv)});
  sizes();
}
const sizeS=size;size=()=>{sizeS();sizes();others().forEach(x=>delete x.dataset.done);lazy()};
const showS=show;
function go(i){
  stash.set(book.pages[idx],[hist,future]);showS(i);
  const old=stash.get(book.pages[i]);if(old){[hist,future]=old;ui()}
  stack();
}
show=i=>{go(i);stage.scrollTop=c.offsetTop-16;lazy()};
function activate(i){if(i===idx||!book.pages[i])return;const top=stage.scrollTop;go(i);stage.scrollTop=top;lazy()}
const busy_=()=>pid!==null||live||drag||pan||ta||sel.length||fingers.size;
function follow(){
  if(!book)return;lazy();
  if(busy_())return;
  const m=stage.scrollTop+stage.clientHeight/2,all_=[c,...others()];
  const hit=all_.find(x=>x.offsetTop<=m&&x.offsetTop+x.offsetHeight+18>m);
  if(hit&&hit!==c)activate(+hit.dataset.i);
}
let queued=false;
stage.addEventListener('scroll',()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;follow()})},{passive:true});
for(const t of['pointerup','pointercancel'])window.addEventListener(t,()=>setTimeout(follow,50));
document.addEventListener('pointermove',()=>pinch&&queueMicrotask(sizes),true);
/* Direkt auf einer anderen Seite losschreiben */
const downS=stage.onpointerdown;
stage.onpointerdown=e=>{
  const t=e.target;
  if(!t.classList.contains('pg')||e.pointerType==='touch'&&penSeen)return downS(e);
  if(sel.length)select([]);
  activate(+t.dataset.i);
  downS({target:c,pointerId:e.pointerId,pointerType:e.pointerType,clientX:e.clientX,clientY:e.clientY,button:e.button,pressure:e.pressure,preventDefault:()=>e.preventDefault()});
};
