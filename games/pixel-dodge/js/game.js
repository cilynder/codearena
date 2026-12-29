
const cv=document.getElementById('c'),g=cv.getContext('2d'),W=160,C=80;
const hpEl=document.getElementById('hp'),scEl=document.getElementById('sc'),msg=document.getElementById('msg');
let st='ready',p={x:77,y:77,s:6},atk=[],bul=[],hearts=[],heartCd=0,t=0,spawnT=0.5,hp=3,inv=0,best=0,last=0;
const keys={},vk={};
let bind={up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'},listen=null,paused=false;
try{const s=JSON.parse(localStorage.getItem('dodgeKeys')||'null');if(s&&['up','left','down','right'].every(d=>typeof s[d]==='string'))bind=s;}catch(e){}
const down=d=>keys[bind[d]]||vk[d];
const ARR={ArrowUp:'▲',ArrowLeft:'◀',ArrowDown:'▼',ArrowRight:'▶'};
const label=c=>ARR[c]||String(c).replace(/^Key|^Digit/,'').replace('Numpad','N').toUpperCase().slice(0,5);
const R=(x,y,w,h)=>({x,y,w,h}),rnd=(a,b)=>a+Math.random()*(b-a);
function reset(){grab=null;nextGrab=50;gUI(false);items=[];spdT=0;shieldT=0;starT=0;itemCd=6;bfEl.textContent='';p={x:77,y:77,s:6};atk=[];bul=[];hearts=[];heartCd=0;t=0;spawnT=0.5;hp=3;inv=0;st='play';msg.style.display='none';}
function spawn(){
  const lvl=Math.min(t/40,1),warn=0.9-0.3*lvl,dur=0.35;
  const pool=[0,1,2,3];if(t>4)pool.push(7);if(t>6)pool.push(4);if(t>3)pool.push(8);if(t>8)pool.push(9);if(t>10)pool.push(10);
  const k=pool[Math.floor(Math.random()*pool.length)];
  const A=(rs,x)=>atk.push(Object.assign({rs,a:0,warn,dur},x));
  const row=()=>R(0,Math.floor(Math.random()*13)*12,W,12),col=()=>R(Math.floor(Math.random()*13)*12,0,12,W);
  if(k==0)A([row()]);
  else if(k==1)A([col()]);
  else if(k==2){const s=32;A([R(Math.floor(rnd(0,W-s)),Math.floor(rnd(0,W-s)),s,s)]);}
  else if(k==3){const px=Math.round(p.x/4)*4-10,py=Math.round(p.y/4)*4-10;A([R(Math.max(0,Math.min(W-26,px)),Math.max(0,Math.min(W-26,py)),26,26)]);}
  else if(k==4){ // 십자 레이저
    const ry=Math.max(0,Math.min(148,Math.round((p.y-3)/12)*12)),cx=Math.max(0,Math.min(148,Math.round((p.x-3)/12)*12));
    A([R(0,ry,W,12),R(cx,0,12,W)]);}
  else if(k==5){ // 안전지대
    const h=30,hx=Math.floor(rnd(8,W-h-8)),hy=Math.floor(rnd(8,W-h-8));
    atk.push({rs:[R(0,0,W,hy),R(0,hy+h,W,W-hy-h),R(0,hy,hx,h),R(hx+h,hy,W-hx-h,h)],safe:R(hx,hy,h,h),a:0,warn:warn+0.35,dur:0.3});}
  else if(k==6){ // 회전 레이저
    atk.push({rot:1,a:0,warn:1.0,dur:2.6,ang:rnd(0,6.28),dir:Math.random()<.5?1:-1,spd:1.3+lvl*0.6});}
  else if(k==10){ // 대각선 레이저
    const cx=Math.max(10,Math.min(W-10,p.x+3+rnd(-30,30))),cy=Math.max(10,Math.min(W-10,p.y+3+rnd(-30,30))),rs=[];
    const ds=(t>20&&Math.random()<.5)?[1,-1]:[Math.random()<.5?1:-1];
    for(const d of ds)for(let i=-170;i<=170;i+=4){const x=Math.round(cx+i)-4,y=Math.round(cy+d*i)-4;if(x>-8&&x<W&&y>-8&&y<W)rs.push(R(x,y,8,8));}
    A(rs,{diag:1});}
  else if(k==8){ // 유도탄
    const side=Math.floor(Math.random()*4),u=rnd(20,W-20),sp=60;
    const o=[{x:u,y:2},{x:u,y:W-2},{x:2,y:u},{x:W-2,y:u}][side];
    const tx=Math.max(24,Math.min(W-24,p.x+3+rnd(-25,25))),ty=Math.max(24,Math.min(W-24,p.y+3+rnd(-25,25)));
    const d=Math.hypot(tx-o.x,ty-o.y);
    bul.push({x:o.x,y:o.y,vx:(tx-o.x)/d*34,vy:(ty-o.y)/d*34,homing:1,life:4,a:0,warn:0.7});}
  else if(k==9){ // 지뢰
    const rs=[],s=14;for(let i=0;i<6;i++){const mx=i<2?p.x+rnd(-25,25):rnd(0,W-s),my=i<2?p.y+rnd(-25,25):rnd(0,W-s);
      rs.push(R(Math.round(Math.max(0,Math.min(W-s,mx))),Math.round(Math.max(0,Math.min(W-s,my))),s,s));}A(rs,{mine:1});}
  else { // 탄막 발사
    const n=4+Math.floor(lvl*4),side=Math.floor(Math.random()*4),sp=50+lvl*30;
    for(let i=0;i<n;i++){const u=(i+0.5)*W/n;
      const b=[{x:u,y:2,vx:0,vy:sp},{x:u,y:W-2,vx:0,vy:-sp},{x:2,y:u,vx:sp,vy:0},{x:W-2,y:u,vx:-sp,vy:0}][side];
      bul.push(Object.assign({a:0,warn:0.7},b));}}
}
const hit=(a,b)=>a.x<b.x+b.w&&a.x+a.s>b.x&&a.y<b.y+b.h&&a.y+a.s>b.y;
function dmg(){if(shieldT>0){shieldT=0;inv=1;return}hp--;inv=1.2;if(hp<=0&&mp){killP();return}if(hp<=0){st='over';best=Math.max(best,t);
  finish(t);}}
function rotAng(a){return a.ang+a.dir*a.spd*Math.max(0,a.a-a.warn)}
function update(dt){
  if(st!=='play'||paused)return;
  if(mp){updateMulti(dt);return}
  t+=dt;
  if(!grab&&t>=nextGrab)startGrab();
  if(grab){updateGrab(dt);return}
  let dx=(down('right')?1:0)-(down('left')?1:0),dy=(down('down')?1:0)-(down('up')?1:0);
  if(dx&&dy){dx*=.7;dy*=.7}
  const mv=58*(spdT>0?1.7:1);p.x=Math.max(0,Math.min(W-p.s,p.x+dx*mv*dt));p.y=Math.max(0,Math.min(W-p.s,p.y+dy*mv*dt));
  spawnT-=dt;if(spawnT<=0){spawn();spawnT=Math.max(0.3,1.2-t*0.02)}
  if(inv>0)inv-=dt;if(spdT>0)spdT-=dt;if(shieldT>0)shieldT-=dt;if(starT>0)starT-=dt;heartCd-=dt;itemCd-=dt;
  if(false){spawnItem();itemCd=rnd(9,14);}
  for(const it of items){it.a+=dt;if(hit(p,R(it.x,it.y,7,7))){pickup(it.k);it.dead=1}}
  items=items.filter(it=>!it.dead&&it.a<9);
  if(hp===1&&!hearts.length&&heartCd<=0){for(let i=0;i<2;i++)hearts.push({x:Math.round(rnd(8,W-16)),y:Math.round(rnd(8,W-16)),a:0});heartCd=15;}
  for(const h of hearts){h.a+=dt;if(hit(p,R(h.x,h.y,7,6))){hp=Math.min(3,hp+1);h.dead=1}}
  hearts=hearts.filter(h=>!h.dead&&h.a<10);
  for(const a of atk){a.a+=dt;
    if(st!=='play'||inv>0||a.a<=a.warn||a.a>=a.warn+a.dur)continue;
    if(a.rot){const an=rotAng(a),c=Math.cos(an),s=Math.sin(an),ex=p.x+3-C,ey=p.y+3-C;
      const pr=Math.max(0,Math.min(120,ex*c+ey*s));if(Math.hypot(ex-pr*c,ey-pr*s)<5)dmg();}
    else if(a.rs.some(r=>hit(p,r)))dmg();}
  atk=atk.filter(a=>a.a<a.warn+a.dur);
  for(const b of bul){b.a+=dt;if(b.a>b.warn){if(b.homing){const ex=p.x+3-b.x,ey=p.y+3-b.y,l=Math.hypot(ex,ey)||1,k2=Math.min(1,2.2*dt);b.vx+=(ex/l*34-b.vx)*k2;b.vy+=(ey/l*34-b.vy)*k2;const v=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/v*34;b.vy=b.vy/v*34;b.life-=dt;if(b.life<=0){b.dead=1;continue;}}b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.split){b.rem-=Math.hypot(b.vx,b.vy)*dt;if(b.rem<=0){b.dead=1;for(let i=0;i<8;i++){const an=i*Math.PI/4+Math.PI/8;bul.push({x:b.tx,y:b.ty,vx:Math.cos(an)*55,vy:Math.sin(an)*55,a:1,warn:0});}continue;}}
    if(st==='play'&&inv<=0&&hit(p,R(b.x-2,b.y-2,4,4))){dmg();b.dead=1}}}
  bul=bul.filter(b=>!b.dead&&b.x>-8&&b.x<W+8&&b.y>-8&&b.y<W+8);
  hpEl.textContent='♥'.repeat(Math.max(hp,0))+'♡'.repeat(3-Math.max(hp,0));scEl.textContent=t.toFixed(1)+'s';bfEl.textContent=(spdT>0?'SPEED '+spdT.toFixed(1)+' ':'')+(shieldT>0?'SHIELD ':'')+(starT>0?'STAR '+starT.toFixed(1):'');
}
function drawRect(r,warning,a){
  if(warning){const on=Math.floor(a*10)%2===0;g.fillStyle=on?'#ff3b3b':'#7a1b1b';
    for(let y=r.y;y<r.y+r.h;y++)for(let x=r.x;x<r.x+r.w;x++)if((x+y)%4===0)g.fillRect(x,y,1,1);
    g.fillRect(r.x,r.y,r.w,1);g.fillRect(r.x,r.y+r.h-1,r.w,1);g.fillRect(r.x,r.y,1,r.h);g.fillRect(r.x+r.w-1,r.y,1,r.h);}
  else{g.fillStyle='#fff';g.fillRect(r.x,r.y,r.w,r.h);
    g.fillStyle='#ffd84a';for(let y=r.y;y<r.y+r.h;y+=2)for(let x=r.x+(y/2%2);x<r.x+r.w;x+=2)g.fillRect(x,y,1,1);}
}
function draw(){
  g.fillStyle='#0b0a14';g.fillRect(0,0,W,W);
  g.fillStyle='#1a1830';for(let y=0;y<W;y+=8)for(let x=(y/8%2)*8;x<W;x+=16)g.fillRect(x,y,8,8);
  for(const a of atk){const warning=a.a<a.warn;
    if(a.rot){const an=warning?a.ang:rotAng(a),c=Math.cos(an),s=Math.sin(an),on=Math.floor(a.a*10)%2===0;
      for(let i=6;i<120;i+=warning?3:1){const x=Math.round(C+c*i),y=Math.round(C+s*i);
        if(warning){g.fillStyle=on?'#ff3b3b':'#7a1b1b';g.fillRect(x,y,1,1)}
        else{g.fillStyle=i%2?'#fff':'#ffd84a';g.fillRect(x-2,y-2,4,4)}}
      g.fillStyle='#888';g.fillRect(C-4,C-4,8,8);g.fillStyle='#ff3b3b';g.fillRect(C-2,C-2,4,4);
    }else{
      for(const r of a.rs){if(a.diag&&warning){const on=Math.floor(a.a*10)%2===0;g.fillStyle=on?'#ff3b3b':'#7a1b1b';g.fillRect(r.x+1,r.y+1,6,6);continue;}if(a.mine&&warning){const on=Math.floor(a.a*10)%2===0;g.fillStyle=on?'#ff3b3b':'#7a1b1b';for(let i=0;i<r.w;i+=2){g.fillRect(r.x+i,r.y,1,1);g.fillRect(r.x+i,r.y+r.h-1,1,1);g.fillRect(r.x,r.y+i,1,1);g.fillRect(r.x+r.w-1,r.y+i,1,1);}const cx=r.x+4,cy=r.y+4;g.fillRect(cx+2,cy,1,5);g.fillRect(cx,cy+2,5,1);g.fillRect(cx+1,cy+1,3,3);continue;}if(a.shadow&&warning){const f=Math.min(1,a.a/a.warn),s=Math.max(2,Math.round(r.w*f)),o=Math.round((r.w-s)/2);g.fillStyle='#5a1020';g.fillRect(r.x+o,r.y+o,s,s);}drawRect(r,warning,a.a);}
      if(a.safe&&warning){g.fillStyle='#4aff7a';const r=a.safe;
        g.fillRect(r.x,r.y,r.w,1);g.fillRect(r.x,r.y+r.h-1,r.w,1);g.fillRect(r.x,r.y,1,r.h);g.fillRect(r.x+r.w-1,r.y,1,r.h);}}}
  for(const b of bul){
    if(b.split){const on=Math.floor(b.a*10)%2===0;g.fillStyle=on?'#ff3b3b':'#7a1b1b';if(b.a<b.warn){const l=Math.hypot(b.vx,b.vy);for(let i=0;i<b.rem;i+=4)g.fillRect(Math.round(b.x+b.vx/l*i)-1,Math.round(b.y+b.vy/l*i)-1,2,2);}for(const[q,w]of[[0,0],[4,0],[1,1],[3,1],[2,2],[1,3],[3,3],[0,4],[4,4]])g.fillRect(Math.round(b.tx)-2+q,Math.round(b.ty)-2+w,1,1);if(b.a>=b.warn){g.fillStyle='#ff9a2a';g.fillRect(Math.round(b.x)-3,Math.round(b.y)-3,6,6);g.fillStyle='#fff';g.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,2,2);}continue;}
    if(b.a<b.warn){const on=Math.floor(b.a*10)%2===0,l=Math.hypot(b.vx,b.vy);g.fillStyle=on?'#ff3b3b':'#7a1b1b';
      for(let i=0;i<60;i+=4)g.fillRect(Math.round(b.x+b.vx/l*i)-1,Math.round(b.y+b.vy/l*i)-1,2,2);
      g.fillRect(Math.round(b.x)-2,Math.round(b.y)-2,4,4);}
    else{g.fillStyle=b.homing?'#c04aff':'#ff9a2a';const z=b.homing?3:2;g.fillRect(Math.round(b.x)-z,Math.round(b.y)-z,z*2,z*2);g.fillStyle='#fff';g.fillRect(Math.round(b.x)-1,Math.round(b.y)-1,2,2);}}
  drawItems();if(grab)drawGrab();const HS=['.##.##.','#######','#######','.#####.','..###..','...#...'];
  for(const h of hearts){if(h.a>7&&Math.floor(h.a*8)%2)continue;for(let j=0;j<6;j++)for(let i=0;i<7;i++)if(HS[j][i]==='#'){g.fillStyle=(i==1&&j==1)?'#fff':'#ff4a7a';g.fillRect(h.x+i,h.y+j,1,1);}}
  if(mp){for(let i=0;i<PS.length;i++)if(PS[i].alive){sw(i);drawP(PCOL[i]);}}else drawP('#4af0ff');
}
function drawP(cl){ring();if(starT>0||!(inv>0&&Math.floor(inv*12)%2)){g.fillStyle=spdT>0?'#ffe45a':cl;g.fillRect(Math.round(p.x),Math.round(p.y),p.s,p.s);if(starT>0){const o=Math.floor(performance.now()/80);for(let j=0;j<p.s;j++){g.fillStyle=RB[(j+o)%7];g.fillRect(Math.round(p.x),Math.round(p.y)+j,p.s,1);}}
    g.fillStyle='#fff';g.fillRect(Math.round(p.x)+1,Math.round(p.y)+1,1,1);g.fillRect(Math.round(p.x)+4,Math.round(p.y)+1,1,1);}
}
function loop(ts){const dt=Math.min((ts-last)/1000,0.05);last=ts;update(dt);draw();lightPad();requestAnimationFrame(loop)}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'){if(e.key==='Enter'){if(e.target.id==='nick')regName();else if(e.target.id==='pw')adminLogin();}return}if(listen){e.preventDefault();if(e.code!=='Escape')setKey(listen,e.code);listen=null;renderSet();if(document.activeElement)document.activeElement.blur();return}if(!e.repeat)mash(e.code);keys[e.code]=true;
  if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
  if(e.key===' '||e.key==='Enter')act();});
addEventListener('keyup',e=>{keys[e.code]=false});addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
let drag=null;
addEventListener('pointerdown',e=>{drag=st==='play'?{x:e.clientX,y:e.clientY}:null});
addEventListener('pointermove',e=>{if(!drag||st!=='play'||mp)return;const sc=W/cv.getBoundingClientRect().width;
  p.x=Math.max(0,Math.min(W-p.s,p.x+(e.clientX-drag.x)*sc*(spdT>0?1.7:1)));p.y=Math.max(0,Math.min(W-p.s,p.y+(e.clientY-drag.y)*sc*(spdT>0?1.7:1)));drag={x:e.clientX,y:e.clientY}});
addEventListener('pointerup',()=>drag=null);
document.querySelectorAll('#pad button').forEach(b=>{const k=b.dataset.d;
  b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();vk[k]=true;mash('pad'+k)});
  ['pointerup','pointerleave','pointercancel'].forEach(n=>b.addEventListener(n,()=>{vk[k]=false}));});
const wrapEl=document.getElementById('wrap'),hudEl=document.getElementById('hud');
const padBtns=[...document.querySelectorAll('#pad button')],setEl=document.getElementById('set'),rowsEl=document.getElementById('rows');
const DN=[['up','위'],['left','왼쪽'],['down','아래'],['right','오른쪽']];
function saveKeys(){try{localStorage.setItem('dodgeKeys',JSON.stringify(bind))}catch(e){}}
function setKey(d,c){const o=bind[d];for(const x in bind)if(x!==d&&bind[x]===c)bind[x]=o;bind[d]=c;saveKeys();}
function renderSet(){rowsEl.innerHTML=DN.map(([d,n])=>'<div class="row"><span>'+n+'</span><button data-d="'+d+'" class="'+(listen===d?'on':'')+'">'+(listen===d?'키를 누르세요':label(bind[d]))+'</button></div>').join('');}
function openSet(o){setEl.classList.toggle('open',o);paused=o;listen=null;if(o){renderSet();for(const k in keys)keys[k]=false;}}
function lightPad(){padBtns.forEach(b=>{const d=b.dataset.d;b.classList.toggle('on',!!down(d));const l=label(bind[d]);if(b.textContent!==l)b.textContent=l;});}
setEl.addEventListener('pointerdown',e=>e.stopPropagation());
rowsEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b){listen=b.dataset.d;renderSet();}});
const gearEl=document.getElementById('gear');
gearEl.addEventListener('pointerdown',e=>e.stopPropagation());
gearEl.addEventListener('click',()=>openSet(true));
document.getElementById('close').addEventListener('click',()=>openSet(false));
document.querySelectorAll('#set [data-p]').forEach(b=>b.addEventListener('click',()=>{bind=b.dataset.p==='wasd'?{up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD'}:{up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'};saveKeys();renderSet();}));
function fit(){const land=innerWidth>innerHeight&&innerHeight<620;document.body.classList.toggle('land',land);
  const q=id=>document.getElementById(id),h=e=>e.offsetHeight||0;
  const other=land?h(hudEl)+14:h(hudEl)+h(q('help'))+h(q('pad'))+h(q('gear'))+14*4;
  const a=Math.min(innerWidth*.94,innerHeight-other-24),raw=(a-8)/160,fl=Math.floor(raw),z=fl>=1&&fl>=raw*.85?fl*160+8:Math.max(120,Math.floor(a));
  wrapEl.style.width=hudEl.style.width=z+'px';}
addEventListener('resize',fit);addEventListener('orientationchange',()=>setTimeout(fit,200));addEventListener('load',fit);fit();
const ADMIN_PW='thisisit',esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let db=null,sharedBoard=null,view='ready',me='',draft='',lastRes=null,grab=null,nextGrab=50,devM=null,mashSpeed=6,testMode=false,mp=false,PS=[],ai=-1,items=[],spdT=0,shieldT=0,starT=0,itemCd=6;const GB=4,NEED=100,bfEl=document.getElementById('bf');try{const v=parseFloat(localStorage.getItem('dodgeMash'));if(v>0)mashSpeed=v}catch(e){}
function hid(s){let a=0xdeadbeef,b=0x41c6ce57;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677);}a=Math.imul(a^(a>>>16),2246822507)^Math.imul(b^(b>>>13),3266489909);b=Math.imul(b^(b>>>16),2246822507)^Math.imul(a^(a>>>13),3266489909);return 'n'+(4294967296*(2097151&b)+(a>>>0)).toString(36);}
function localRank(){try{return JSON.parse(localStorage.getItem('dodgeRank')||'{}')||{}}catch(e){return{}}}
function getBoard(){return sharedBoard||Object.entries(localRank()).map(([name,time])=>({name,time})).sort((a,b)=>b.time-a.time);}
async function submit(name,tm){tm=Math.round(tm*10)/10;const L=localRank(),nb=!(L[name]>=tm);if(nb)L[name]=tm;try{localStorage.setItem('dodgeRank',JSON.stringify(L))}catch(e){}
  let shared=false,snb=null;if(db){try{const ref=db.doc('ranking/'+hid(name)),s=await ref.get(),old=s.exists?s.data().time:0;snb=tm>old;if(tm>old)await ref.set({name,time:tm,at:Date.now()});shared=true;}catch(e){}}
  return{shared,newBest:snb===null?nb:snb};}
async function finish(tm){lastRes={time:tm,test:testMode,registered:false};renderMsg('over',lastRes);}
async function resetRank(){try{localStorage.removeItem('dodgeRank')}catch(e){}if(db){try{const s=await db.collection('ranking').get();await Promise.all(s.docs.map(d=>db.doc('ranking/'+hid(d.data().name)).delete()));}catch(e){return false}}sharedBoard=db?[]:null;return true;}
function boardHTML(n,hl){const b=getBoard().slice(0,n);return '<div class="lbl">'+(sharedBoard?'공유 랭킹':'이 기기 랭킹')+'</div>'+(b.length?b.map((x,i)=>'<div class="rk'+(x.name===hl?' me':'')+'"><span>'+(i+1)+'</span><span>'+esc(x.name)+'</span><span>'+Number(x.time).toFixed(1)+'s</span></div>').join(''):'<div class="lbl">아직 기록이 없어요</div>');}
function renderMsg(m,r){const n=document.getElementById('nick');if(n)draft=n.value;view=m;let h='';
  if(m==='ready')h='<h1>PIXEL DODGE</h1><div class="lbl">2P 모드: P1 WASD · P2 방향키</div><button id="start">1P START</button><button id="start2">2P START</button><div class="mini"><button id="rk">랭킹</button><button id="adm">관리자</button></div>';
  else if(m==='over'&&r.multi)h='<h1>2P RESULT</h1><div>'+(r.win?'P'+r.win+' 승리!':'무승부')+'</div><div class="lbl">P1 '+r.t0.toFixed(1)+'s · P2 '+r.t1.toFixed(1)+'s</div><button id="again">다시 도전</button>';
  else if(m==='over'&&r.test)h='<h1>TEST END</h1><div>기록 '+r.time.toFixed(1)+'s</div><button id="again">다시 도전</button>';
  else if(m==='over'&&!r.registered)h='<h1>GAME OVER</h1><div>기록 '+r.time.toFixed(1)+'s</div><input id="nick" maxlength="12" autocomplete="off" placeholder="닉네임 (학번 이름)" value="'+esc(draft)+'"><div class="red">만약 똑같은 분이 다시 플레이 하신다면 닉네임(학번 이름)을 똑같이 입력해주세요</div><button id="regbtn">기록 등록</button><button id="again">등록 안 하고 다시 하기</button>';
  else if(m==='over'){const b=getBoard(),i=b.findIndex(x=>x.name===r.name);h='<h1>GAME OVER</h1><div>'+esc(r.name)+'<br>기록 '+r.time.toFixed(1)+'s'+(r.newBest?' · 최고기록!':'')+(i>=0?'<br>현재 '+(i+1)+'위':'')+'</div><div class="lbl">'+(r.shared===null?'저장 중...':r.shared?'':'공유 랭킹에 저장하지 못해 이 기기에만 기록했어요')+'</div>'+boardHTML(5,r.name)+'<button id="again">다시 도전</button>';}
  else if(m==='rank')h='<h1>RANKING</h1>'+boardHTML(10,me)+'<button id="back">뒤로</button>';
  else if(m==='dev')h=devHTML();
  else{h='<h1>ADMIN</h1>';if(r&&r.in)h+='<div class="lbl">'+(r.done===true?'랭킹을 초기화했어요':r.done===false?'공유 랭킹 초기화에 실패했어요':'')+'</div><button id="reset">랭킹 초기화</button><button id="dev">개발자 탭</button>';else h+='<input id="pw" type="password" placeholder="비밀번호" autocomplete="off"><div class="red">'+(r&&r.bad?'비밀번호가 달라요':'')+'</div><button id="login">확인</button>';h+='<button id="back">뒤로</button>';}
  msg.innerHTML=h;msg.style.display='flex';if(m==='over'&&r&&!r.registered&&!r.test)setTimeout(()=>{const q=document.getElementById('nick');if(q)q.focus()},800);}
function adminLogin(){const v=document.getElementById('pw').value;renderMsg('admin',v===ADMIN_PW?{in:true}:{bad:true});}
async function doReset(b){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='정말 초기화? 한 번 더';return}b.disabled=true;const ok=await resetRank();renderMsg('admin',{in:true,done:ok});}
function tryStart(m2){if(st==='play'||paused)return;if(view!=='ready')return;draft='';mp=!!m2;reset();if(mp)initMulti();}
const MASHK=['KeyW','KeyA','KeyS','KeyD'];
function gUI(on){document.getElementById('grab').classList.toggle('on',on)}
function mash(c){if(!(c.startsWith('pad')||MASHK.includes(c)||Object.values(bind).includes(c)))return;if(devM&&(devM.phase==='wait'||devM.phase==='run')){if(c===devM.last)return;devM.last=c;devPress();return}if(grab&&grab.phase==='pull'){if(c===grab.last)return;grab.last=c;grab.n++;grab.buf=Math.min(GB,grab.buf+1);}}
function startGrab(){atk=[];bul=[];hearts=[];items=[];inv=0;const cx=p.x+3,cy=p.y+3,d=[cx,W-cx,cy,W-cy],m=Math.min(...d),i=d.indexOf(m);grab={phase:'warn',a:0,n:0,buf:GB,f:0,sx:p.x,sy:p.y,dir:[[-1,0],[1,0],[0,-1],[0,1]][i],dist:m+8};gUI(true);}
function endGrab(){grab=null;gUI(false);p.x=Math.max(0,Math.min(W-6,p.x));p.y=Math.max(0,Math.min(W-6,p.y));inv=1.5;nextGrab=t+35;spawnT=1;}
function updateGrab(dt){const G=grab,gt=document.getElementById('gt');G.a+=dt;scEl.textContent=t.toFixed(1)+'s';
  if(G.phase==='warn'){gt.className='warn';gt.textContent='WARNING! 손이 온다!';if(G.a>=0.7){G.phase='pull';G.a=0;}}
  else if(G.phase==='pull'){G.buf-=mashSpeed*(1.3+G.n/NEED*0.5)*dt;G.yt=(G.yt===undefined?2:G.yt)-dt;if(G.yt<=0){G.buf-=1.5;G.yt=rnd(1.5,2.5);}
    if(G.n>=NEED){G.phase='free';G.a=0;gt.className='';gt.textContent='탈출!';}
    else if(G.buf<=0){grab=null;gUI(false);shieldT=0;hp=1;dmg();return}
    else{gt.className='';gt.textContent='WASD 번갈아 연타! '+G.n+'/'+NEED+' · 필요 '+(mashSpeed*(1.3+G.n/NEED*0.5)).toFixed(1)+'/초';}
    G.f=1-Math.max(0,G.buf)/GB;p.x=G.sx+G.dir[0]*G.dist*G.f;p.y=G.sy+G.dir[1]*G.dist*G.f;}
  else{const k=Math.max(0,1-G.a/0.5);p.x=G.sx+G.dir[0]*G.dist*G.f*k;p.y=G.sy+G.dir[1]*G.dist*G.f*k;if(G.a>=0.5){endGrab();return}}
  document.getElementById('gb1').style.width=Math.min(100,G.n/NEED*100)+'%';document.getElementById('gb2').style.width=Math.max(0,G.buf/GB*100)+'%';}
function drawGrab(){const G=grab,[dx,dy]=G.dir,far=G.dist+30,f=G.phase==='warn'?Math.min(1,G.a/0.7):G.phase==='free'?1-Math.min(1,G.a/0.5):1;
  const x0=G.sx+3+dx*far,y0=G.sy+3+dy*far,x1=p.x+3+dx*2,y1=p.y+3+dy*2,hx=Math.round(x0+(x1-x0)*f),hy=Math.round(y0+(y1-y0)*f),bx=x0+dx*40,by=y0+dy*40,n=Math.ceil(Math.hypot(bx-hx,by-hy)/2);
  for(let pass=0;pass<2;pass++){g.fillStyle=pass?'#f0b98a':'#3a1d12';const s=pass?5:7;for(let i=0;i<=n;i++)g.fillRect(Math.round(hx+(bx-hx)*i/n-s/2),Math.round(hy+(by-hy)*i/n-s/2),s,s);}
  g.fillStyle='#3a1d12';g.fillRect(hx-7,hy-6,14,12);g.fillStyle='#f0b98a';g.fillRect(hx-6,hy-5,12,10);g.fillStyle='#3a1d12';for(const o of[-3,0,3])g.fillRect(hx+o,hy-5,1,5);}
function devHTML(){const D=devM||{phase:'idle'};let s='';
  if(D.phase==='idle')s='<button id="dstart">측정 시작</button>';
  else if(D.phase==='wait'||D.phase==='run')s='<div id="devout" class="red">WASD를 서로 다른 키로 번갈아 연타하세요! 첫 입력부터 5초 측정</div>';
  else s='<div>측정: '+D.speed.toFixed(1)+'회/초</div><button id="dsave">이 값으로 설정</button><button id="dstart">다시 측정</button>';
  return '<h1>DEV</h1><div>현재 필요 속도 '+mashSpeed.toFixed(1)+'회/초</div><div class="lbl">'+esc(D.msg||'')+'</div>'+s+'<button id="dtest">패턴 테스트</button><button id="dback">뒤로</button>';}
function devPress(){const D=devM;if(D.phase==='wait'){D.phase='run';D.t0=performance.now();D.n=0;D.timer=setInterval(devTick,100);}if(performance.now()-D.t0>=5000){devTick();return}D.n++;devTick();}
function devTick(){const D=devM;if(!D||D.phase!=='run')return;const el=performance.now()-D.t0;if(el>=5000){clearInterval(D.timer);D.phase='done';D.speed=D.n/5;renderMsg('dev');return}const o=document.getElementById('devout');if(o)o.textContent=D.n+'회 · 남은 '+((5000-el)/1000).toFixed(1)+'초';}
async function saveMash(v){mashSpeed=v;try{localStorage.setItem('dodgeMash',String(v))}catch(e){}let ok=false;if(db){try{await db.doc('config/mash').set({speed:v});ok=true}catch(e){}}return ok;}
const RB=['#ff3b3b','#ff9a2a','#ffd84a','#4aff7a','#4af0ff','#4a7aff','#c04aff'];
const SPR={S:['.#####.','#CCCCC#','#CCYCC#','#CYYCC#','#CCYYC#','#CCCYC#','.#####.'],H:['#######','#BBBBB#','#BBBBB#','#BBBBB#','.#BBB#.','..#B#..','...#...'],B:['....Y..','...Y...','..###..','.#KKK#.','#KKKKK#','#KKKKK#','.#####.'],T:['...Y...','...Y...','YYYYYYY','.YYYYY.','..YYY..','.YY.YY.','YY...YY']},PAL={'#':'#fff',C:'#4af0ff',Y:'#ffd84a',B:'#4a7aff',K:'#555'};
function drawItems(){for(const it of items){if(it.a>7&&Math.floor(it.a*8)%2)continue;const s=SPR[it.k];for(let j=0;j<7;j++)for(let i=0;i<7;i++){const c=s[j][i];if(c!=='.'){g.fillStyle=PAL[c];g.fillRect(it.x+i,it.y+j,1,1);}}}}
function ring(){if(shieldT>0){g.fillStyle='#4a7aff';const x=Math.round(p.x)-2,y=Math.round(p.y)-2;g.fillRect(x,y,10,1);g.fillRect(x,y+9,10,1);g.fillRect(x,y,1,10);g.fillRect(x+9,y,1,10);}}
function spawnItem(){const r=Math.random(),k=r<.35?'S':r<.6?'H':r<.8?'B':'T';items.push({x:Math.round(rnd(8,W-16)),y:Math.round(rnd(8,W-16)),k,a:0});}
function pickup(k){if(k==='S')spdT=5;else if(k==='H')shieldT=12;else if(k==='B'){atk=[];bul=[];}else{starT=4;inv=Math.max(inv,4);}}
const PCOL=['#4af0ff','#ff6ad5'],hs=n=>'♥'.repeat(Math.max(n,0))+'♡'.repeat(3-Math.max(n,0));
function mk(x,y,c){return{p:{x,y,s:6},hp:3,inv:0,spdT:0,shieldT:0,starT:0,alive:true,died:0,ctrl:c}}
function sv(){if(ai<0)return;const o=PS[ai];o.p=p;o.hp=hp;o.inv=inv;o.spdT=spdT;o.shieldT=shieldT;o.starT=starT;}
function sw(i){sv();const n=PS[i];p=n.p;hp=n.hp;inv=n.inv;spdT=n.spdT;shieldT=n.shieldT;starT=n.starT;ai=i;}
function initMulti(){nextGrab=1e9;PS=[mk(50,77,{up:'KeyW',left:'KeyA',down:'KeyS',right:'KeyD'}),mk(104,77,{up:'ArrowUp',left:'ArrowLeft',down:'ArrowDown',right:'ArrowRight'})];ai=-1;sw(0);}
function killP(){PS[ai].alive=false;PS[ai].died=t;hp=0;if(!PS.some(o=>o.alive))endMulti();}
function endMulti(){sv();st='over';const d=[PS[0].died,PS[1].died],r={multi:true,t0:d[0],t1:d[1],win:d[0]>d[1]?1:d[1]>d[0]?2:0};lastRes=r;renderMsg('over',r);}
function pStep(dt,i){const c=PS[i].ctrl;let dx=(keys[c.right]?1:0)-(keys[c.left]?1:0),dy=(keys[c.down]?1:0)-(keys[c.up]?1:0);if(dx&&dy){dx*=.7;dy*=.7}
  const mv=58*(spdT>0?1.7:1);p.x=Math.max(0,Math.min(W-p.s,p.x+dx*mv*dt));p.y=Math.max(0,Math.min(W-p.s,p.y+dy*mv*dt));
  if(inv>0)inv-=dt;if(spdT>0)spdT-=dt;if(shieldT>0)shieldT-=dt;if(starT>0)starT-=dt;
  for(const it of items)if(!it.dead&&hit(p,R(it.x,it.y,7,7))){pickup(it.k);it.dead=1}
  for(const h of hearts)if(!h.dead&&hit(p,R(h.x,h.y,7,6))){hp=Math.min(3,hp+1);h.dead=1}
  for(const a of atk){if(inv>0)break;if(a.a>a.warn&&a.a<a.warn+a.dur&&a.rs&&a.rs.some(r=>hit(p,r))){dmg();if(st!=='play'||hp<=0)return}}
  for(const b of bul){if(inv>0)break;if(b.a>b.warn&&!b.dead&&hit(p,R(b.x-2,b.y-2,4,4))){b.dead=1;dmg();if(hp<=0)return}}}
function updateMulti(dt){t+=dt;sv();const al=[];PS.forEach((o,i)=>{if(o.alive)al.push(i)});
  spawnT-=dt;if(spawnT<=0){sw(al[Math.floor(Math.random()*al.length)]);spawn();spawnT=Math.max(0.3,1.2-t*0.02);}
  itemCd-=dt;heartCd-=dt;
  if(false){spawnItem();itemCd=rnd(7,11);}
  if(!hearts.length&&heartCd<=0&&al.some(i=>PS[i].hp===1)){for(let k=0;k<2;k++)hearts.push({x:Math.round(rnd(8,W-16)),y:Math.round(rnd(8,W-16)),a:0});heartCd=15;}
  for(const a of atk)a.a+=dt;
  for(const b of bul){b.a+=dt;if(b.a>b.warn){if(b.homing){let q=PS[al[0]].p;for(const i of al)if(Math.hypot(PS[i].p.x-b.x,PS[i].p.y-b.y)<Math.hypot(q.x-b.x,q.y-b.y))q=PS[i].p;const ex=q.x+3-b.x,ey=q.y+3-b.y,l=Math.hypot(ex,ey)||1,k2=Math.min(1,2.2*dt);b.vx+=(ex/l*34-b.vx)*k2;b.vy+=(ey/l*34-b.vy)*k2;const v=Math.hypot(b.vx,b.vy)||1;b.vx=b.vx/v*34;b.vy=b.vy/v*34;b.life-=dt;if(b.life<=0)b.dead=1;}b.x+=b.vx*dt;b.y+=b.vy*dt;}}
  for(const i of al){sw(i);pStep(dt,i);if(st!=='play')return;}
  atk=atk.filter(a=>a.a<a.warn+a.dur);
  bul=bul.filter(b=>!b.dead&&b.x>-8&&b.x<W+8&&b.y>-8&&b.y<W+8);
  for(const h of hearts)h.a+=dt;hearts=hearts.filter(h=>!h.dead&&h.a<10);
  for(const it of items)it.a+=dt;items=items.filter(it=>!it.dead&&it.a<9);
  sv();hpEl.textContent='P1 '+hs(PS[0].hp)+'  P2 '+hs(PS[1].hp);scEl.textContent=t.toFixed(1)+'s';
  bfEl.textContent=PS.map((o,i)=>o.alive&&(o.spdT>0||o.shieldT>0||o.starT>0)?'P'+(i+1)+':'+(o.spdT>0?'S':'')+(o.shieldT>0?'H':'')+(o.starT>0?'T':''):'').join(' ');}
async function regName(){const n=document.getElementById('nick');if(!n||!lastRes||lastRes.registered||lastRes.test)return;const v=n.value.trim().replace(/\s+/g,' ');if(!v){n.focus();n.placeholder='닉네임을 입력하세요!';return}const r=lastRes;r.name=v;r.registered=true;r.shared=null;renderMsg('over',r);const x=await submit(v,r.time);r.shared=x.shared;r.newBest=x.newBest;if(view==='over'&&lastRes===r)renderMsg('over',r);}
function goReady(){me='';draft='';testMode=false;mp=false;st='ready';renderMsg('ready');}
function act(){if(paused||st==='play')return;if(st==='over'){if(lastRes&&(lastRes.registered||lastRes.test||lastRes.multi))goReady();return}tryStart();}
msg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.id;if(id==='start')tryStart();else if(id==='start2')tryStart(true);else if(id==='again')goReady();else if(id==='regbtn')regName();else if(id==='rk')renderMsg('rank');else if(id==='adm')renderMsg('admin');else if(id==='back')renderMsg('ready');else if(id==='login')adminLogin();else if(id==='reset')doReset(b);
  else if(id==='dev'){devM=null;renderMsg('dev');}
  else if(id==='dstart'){if(devM&&devM.timer)clearInterval(devM.timer);devM={phase:'wait',n:0};renderMsg('dev');}
  else if(id==='dsave'){const v=Math.round(devM.speed*10)/10;saveMash(v).then(ok=>{devM={phase:'idle',msg:ok?'설정 완료! 모든 플레이어에게 적용돼요':'이 기기에만 저장됐어요 (공유 저장 실패)'};if(view==='dev')renderMsg('dev');});}
  else if(id==='dtest'){if(devM&&devM.timer)clearInterval(devM.timer);devM=null;testMode=true;me='(테스트)';reset();nextGrab=3;}
  else if(id==='dback'){if(devM&&devM.timer)clearInterval(devM.timer);devM=null;renderMsg('admin',{in:true});}});
(async()=>{try{if(typeof claude==='undefined')return;db=await claude.use('db');if(!db)return;db.doc('config/mash').onSnapshot(s=>{if(s.exists&&typeof s.data().speed==='number'&&s.data().speed>0)mashSpeed=s.data().speed;},()=>{});db.collection('ranking').orderBy('time','desc').limit(50).onSnapshot(s=>{sharedBoard=s.docs.map(d=>d.data());if(view==='rank')renderMsg('rank');else if(view==='over'&&lastRes&&lastRes.registered)renderMsg('over',lastRes);},()=>{sharedBoard=null;});}catch(e){db=null;}})();
renderMsg('ready');
requestAnimationFrame(loop);
