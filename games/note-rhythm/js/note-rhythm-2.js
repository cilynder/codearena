{
const $=i=>document.getElementById(i), cv=$('cv'), g=cv.getContext('2d');
const DN=['쉬움','보통','어려움','지옥'], JN=['퍼펙트','그레이트','굿','미스'], JC=['#ffd84d','#5ab0ff','#8fd694','#ff6b6b'];
const FT='"Gothic A1","Malgun Gothic",sans-serif';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const load=(k,d)=>{try{return Object.assign(d,JSON.parse(localStorage.getItem(k)||'{}'))}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const K0={4:['KeyD','KeyF','KeyJ','KeyK'],5:['KeyD','KeyF','Space','KeyJ','KeyK'],6:['KeyS','KeyD','KeyF','KeyJ','KeyK','KeyL'],7:['KeyS','KeyD','KeyF','Space','KeyJ','KeyK','KeyL']};
const S=load('oksang-set',{speed:CFG.첫노트속도,offset:0,vol:8,hit:5,src:0,sid:'',rate:100,arr:0,nofail:false,auto:false,song:0,diff:1,k:4,keys:K0});
const best=load('oksang-best',{}),bid=(s,k,d,q=S.src)=>[s.id,k,d,...(s.mine&&q<2?['v'+q]:[])].join('-');
const LC={4:[0,1,1,0],5:[0,1,2,1,0],6:[0,1,0,0,1,0],7:[0,1,0,2,0,1,0]}, NC=['#ffffff','#5ab0ff','#ffd84d'];

/* ---------- 곡: "음:길이(16분음표 수)", 문자열 하나가 한 마디, r은 쉼 ---------- */
const MAJ=[0,2,4,5,7,9,11], MIN=[0,2,3,5,7,8,10], DOR=[0,2,3,5,7,9,10];
/* 드럼·베이스·반주: 16칸이 한 마디. 세기 1,2,3 */
const BEAT={
 lofi:{k:['x.......x.......','x......xx.......','x..x...xx.x.....'],s:['....x.......x...','....x.......x...','....x.......x..x'],h:['x...x...x...x...','x.x.x.x.x.x.x.x.','x.xxx.x.x.xxx.x.'],b:'0.....0.4...0...',p:'x.....x.........'},
 funk:{k:['x.......x.......','x..x..x...x.....','x..x..x...x..x..'],s:['....x.......x...','....x.......x...','....x..x.x..x...'],h:['x.x.x.x.x.x.x.x.','x.xxx.xxx.xxx.xx','xxxxxxxxxxxxxxxx'],b:'0..00.7...0.4.6.',p:'..x...x...x..x..'},
 rock:{k:['x.......x.......','x.....x.x.......','x.x...x.x.x...x.'],s:['....x.......x...','....x.......x...','....x.......x...'],h:['x...x...x...x...','x.x.x.x.x.x.x.x.','x.x.x.x.x.x.x.x.'],b:'0.0.0.0.0.0.0.0.',p:'x...............'},
 fast:{k:['x...x...x...x...','x.x...x.x.x...x.','x.x.x.x.x.x.x.x.'],s:['....x.......x...','....x.......x...','....x.......x.x.'],h:['x...x...x...x...','x.x.x.x.x.x.x.x.','x.x.x.x.x.x.x.x.'],b:'0.0.7.0.0.7.0.7.',p:'x...............'}
};
const SONGS=[
 {id:'laundry',name:'AI 음악 1',root:60,scale:MAJ,lead:'ep',beat:'lofi',form:'I A A B K B O',
  parts:{
   I:{d:1,ch:[3,2,1,0],m:['7:8 9:8','11:8 9:8','8:8 5:8','4:4 7:4 9:4 11:4']},
   A:{d:2,ch:[3,2,1,0,3,2,1,0],m:['12:3 11:1 9:4 r:2 7:2 9:4','11:6 9:2 8:8','10:3 9:1 8:4 r:2 5:2 8:4','9:4 7:4 4:8','12:3 11:1 9:4 r:2 11:2 12:4','14:6 13:2 11:8','12:2 10:2 8:4 10:2 9:2 8:4','7:12 r:4']},
   B:{d:3,ch:[3,4,2,5,3,4,0,0],m:['14:4 12:2 14:2 16:4 14:4','13:3 11:3 13:2 15:8','14:2 13:2 11:4 9:4 11:4','12:8 r:4 11:2 12:2','14:2 12:2 10:4 12:4 14:4','15:3 14:3 13:2 11:8','12:2 11:2 9:2 7:2 9:4 11:4','7:12 r:4']},
   K:{d:1,ch:[5,3,0,4],m:['12:2 r:2 12:2 r:2 14:4 12:4','10:2 r:2 10:2 r:2 12:4 10:4','9:4 11:4 14:8','13:4 11:4 8:2 8:2 11:4']},
   O:{d:1,ch:[3,0],m:['12:4 11:4 9:4 8:4','7:16']}}},
 {id:'cats',name:'AI 음악 2',root:62,scale:DOR,lead:'clav',beat:'funk',form:'I A A B K A B B O',
  parts:{
   I:{d:1,ch:[0,0,3,3],m:['7:2 r:2 7:2 r:2 9:4 r:4','7:2 r:2 7:2 r:2 6:4 r:4','10:2 r:2 10:2 r:2 12:4 r:4','11:3 10:3 9:2 7:4 r:4']},
   A:{d:2,ch:[0,0,3,3,0,0,3,0],m:['7:2 r:1 7:1 r:2 9:2 10:1 9:1 7:2 r:4','7:2 r:1 6:1 r:2 4:2 6:2 7:2 r:4','10:2 r:1 10:1 r:2 12:2 13:1 12:1 10:2 r:4','11:3 10:3 9:2 7:4 r:2 6:2','7:2 r:1 7:1 r:2 9:2 10:1 9:1 7:2 11:4','14:3 13:3 11:2 9:4 r:4','12:1 r:1 12:1 r:1 10:2 9:2 10:1 r:1 10:1 r:1 9:2 7:2','6:3 4:3 6:2 7:8']},
   B:{d:3,ch:[3,4,0,2,3,4,0,0],m:['14:4 12:2 10:2 12:6 10:2','13:3 11:3 8:2 11:8','11:2 9:2 7:2 9:2 11:3 13:3 14:2','13:4 11:4 9:8','14:3 14:3 12:2 14:3 16:3 14:2','15:3 13:3 11:2 13:4 15:4','14:2 11:2 9:2 7:2 14:2 11:2 9:2 7:2','7:8 r:8']},
   K:{d:1,ch:[0,3,0,4],m:['7:1 9:1 11:2 r:4 7:1 9:1 11:2 r:4','10:1 12:1 14:2 r:4 10:1 12:1 14:2 r:4','14:2 13:2 11:2 9:2 11:4 7:4','11:1 11:1 8:2 11:1 11:1 8:2 13:2 11:2 13:4']},
   O:{d:2,ch:[3,0],m:['12:2 r:2 12:2 r:2 10:2 9:2 7:4','7:16']}}},
 {id:'rocket',name:'AI 음악 3',root:57,scale:MAJ,lead:'gtr',beat:'rock',form:'I A A B K A B B O',
  parts:{
   I:{d:1,ch:[0,4,5,3],m:['7:4 11:4 9:4 7:4','8:4 11:4 13:8','12:4 11:4 9:4 7:4','10:4 9:4 7:2 7:2 7:2 7:2']},
   A:{d:2,ch:[0,4,5,3,0,4,5,3],m:['7:2 7:2 9:2 11:2 r:2 11:2 9:4','13:4 11:2 8:2 11:8','12:2 12:2 11:2 9:2 r:2 9:2 7:4','10:2 9:2 7:2 5:2 7:8','7:2 7:2 9:2 11:2 r:2 14:2 11:4','13:3 11:3 8:2 13:4 15:4','16:2 14:2 12:2 14:2 12:4 9:4','10:2 12:2 14:2 12:2 14:8']},
   B:{d:3,ch:[3,4,2,5,3,4,0,0],m:['14:3 16:3 14:2 17:4 16:4','15:6 13:2 15:8','16:2 15:2 13:2 11:2 13:4 11:4','12:6 14:2 16:8','17:2 16:2 14:2 12:2 17:2 16:2 14:2 12:2','18:3 17:3 15:2 13:4 15:4','16:3 14:3 11:2 14:2 16:2 18:4','14:12 r:4']},
   K:{d:1,ch:[5,3,0,4],m:['12:8 14:4 16:4','14:8 12:4 10:4','11:4 9:4 11:4 14:4','13:2 13:2 15:2 15:2 13:1 15:1 13:1 15:1 18:4']},
   O:{d:2,ch:[3,0],m:['17:2 16:2 14:2 12:2 14:4 16:4','14:16']}}},
 {id:'encore',name:'AI 음악 4',root:52,scale:MIN,lead:'syn',beat:'fast',form:'I A B K A B K B O',
  parts:{
   I:{d:1,ch:[0,0,5,6],m:['7:4 11:4 9:4 11:4','14:4 13:4 11:8','12:4 9:4 12:4 14:4','13:2 13:2 15:2 15:2 13:1 15:1 13:1 15:1 17:4']},
   A:{d:2,ch:[0,0,5,6,0,0,5,4],m:['7:2 11:2 9:2 11:2 7:2 11:2 9:2 8:2','7:2 11:2 9:2 11:2 14:4 13:4','12:2 9:2 7:2 9:2 12:2 14:2 12:2 9:2','13:2 10:2 8:2 10:2 13:4 15:4','14:1 11:1 9:1 11:1 14:2 11:2 16:4 14:4','14:1 11:1 9:1 11:1 14:2 16:2 18:4 16:4','16:2 14:2 12:2 14:2 12:2 9:2 12:4','11:1 13:1 15:1 13:1 11:2 13:2 15:2 13:2 11:2 8:2']},
   B:{d:3,ch:[5,6,0,0,5,6,2,4],m:['16:6 14:2 12:4 14:4','17:6 15:2 13:4 15:4','18:3 16:3 14:2 16:3 14:3 11:2','14:2 13:2 11:2 9:2 11:8','19:4 16:2 14:2 16:4 19:4','20:4 17:2 15:2 17:4 20:4','18:2 16:2 13:2 16:2 18:2 20:2 18:2 16:2','18:1 15:1 13:1 15:1 18:1 15:1 13:1 15:1 18:2 17:2 15:4']},
   K:{d:1,ch:[0,5,3,4],m:['7:1 9:1 11:1 14:1 16:1 14:1 11:1 9:1 7:1 9:1 11:1 14:1 18:4','7:1 9:1 12:1 14:1 16:1 14:1 12:1 9:1 7:1 9:1 12:1 14:1 19:4','10:1 12:1 14:1 17:1 19:1 17:1 14:1 12:1 10:1 12:1 14:1 17:1 19:4','18:2 15:2 18:2 15:2 18:1 15:1 18:1 15:1 18:1 15:1 18:1 15:1']},
   O:{d:3,ch:[5,0],m:['16:2 14:2 12:2 9:2 12:2 14:2 16:2 18:2','14:16']}}}
];
const rng=s=>()=>((s=Math.imul(s^s>>>15,2246822519)+0x9e3779b9|0)>>>0)/4294967296;

/* 곡 → 소리 하나하나의 목록. i: L 멜로디, k 킥, s 스네어, h 하이햇, t 탐, c 심벌, b 베이스, p 반주 */
function expand(s,idx){
  if(s.ev)return s.ev;
  if(s.mine){const q=s.grid;s.st=q?q.T/4:0;s.bars=[];if(q)for(let k=0,t;(t=cellT(q,k))<s.len;k+=4*q.div)s.bars.push(t);s.bpm=q?q.bpm:120;s.prev=Math.min(s.len*.35,60);s.loop=Math.min(16,s.len-s.prev-.1);return s.ev=[]}
  s.bpm=CFG.곡빠르기[idx];const st=s.st=60/s.bpm/4,B=BEAT[s.beat],ev=[];let bar=0;
  const note=d=>s.root+12*Math.floor(d/7)+s.scale[((d%7)+7)%7];
  const add=(i,k,o)=>ev.push({i,s:k,t:k*st,...o});
  const F=s.form.split(' ');s.prev=0;
  F.forEach((f,fi)=>{const p=s.parts[f];if(f=='B'&&!s.prev)s.prev=bar*16*st;
    p.m.forEach((line,q)=>{const at=bar*16,end=fi==F.length-1&&q==p.m.length-1,ch=p.ch[q],lastBar=q==p.m.length-1,v=p.d-1;let x=0;
      for(const tk of line.split(' ')){const[a,l]=tk.split(':');if(a!='r')add('L',at+x,{m:note(+a),deg:+a,l:+l,d:+l*st});x+=+l}
      if(x!=16)console.warn('마디 길이 오류',s.name,f,q,x);
      let br=note(ch)-24;if(br<33)br+=12;
      if(end){add('k',at);add('c',at);add('b',at,{m:br,d:12*st});add('p',at,{m:[0,2,4].map(z=>note(ch+z)),d:14*st});bar++;return}
      if(q==0&&p.d>1)add('c',at);
      for(let k=0;k<16;k++){const w=at+k,fill=lastBar&&p.d>1&&k>=12;
        if(B.k[v][k]=='x')add('k',w);
        if(fill)add('t',w,{m:[52,49,45,41][k-12]});else{if(B.s[v][k]=='x')add('s',w);if(B.h[v][k]=='x'&&!(q==0&&k==0&&p.d>1))add('h',w)}
        const bb=B.b[k];if(bb!='.'&&(p.d>1||k%8==0)){const n=+bb;add('b',w,{m:n==7?br+12:n==0?br:br+(n==4?7:10),d:st*(p.d>1?1.8:6)})}
        if(B.p[k]=='x'){const sh=ch>4?ch-7:ch;add('p',w,{m:[0,2,4].map(z=>note(sh+z)),d:s.beat=='funk'?st*1.2:s.beat=='lofi'?st*(k?9:5.5):st*15.5})}}
      bar++})});
  s.len=bar*16*st;s.bars=[...Array(bar).keys()].map(b=>b*16*st);s.loop=st*128;return s.ev=ev.sort((a,b)=>a.t-b.t);
}

/* ---------- 내 음악: 소리가 갑자기 커지는 곳을 찾고, BPM에 맞춰 노트로 만든다 ---------- */
function analyze(buf){
  const a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,H=512,n=Math.floor(a.length/H),sr=buf.sampleRate;
  const E=[0,1,2].map(()=>new Float32Array(n)),k1=1-Math.exp(-2*Math.PI*160/sr),k2=1-Math.exp(-2*Math.PI*2500/sr);let l1=0,l2=0;
  for(let i=0;i<n;i++){let x=0,y=0,z=0;
    for(let j=i*H,e=j+H;j<e;j++){const v=(a[j]+b[j])/2;l1+=k1*(v-l1);l2+=k2*(v-l2);const m=l2-l1,h=v-l2;x+=l1*l1;y+=m*m;z+=h*h}
    E[0][i]=Math.log(1e-3+x/H*60);E[1][i]=Math.log(1e-3+y/H*60);E[2][i]=Math.log(1e-3+z/H*200)}
  const F=new Float32Array(n),B=new Uint8Array(n);
  for(let i=2;i<n;i++){let m=0;for(let q=0;q<3;q++){const d=Math.max(0,E[q][i]-Math.min(E[q][i-1],E[q][i-2]));F[i]+=d;if(d>m){m=d;B[i]=q}}}
  const on=[];
  for(let i=4;i<n-4;i++){let pk=true;for(let j=-3;j<=3;j++)if(F[i+j]>F[i])pk=false;if(!pk)continue;
    let s=0,c=0;for(let j=Math.max(0,i-40);j<Math.min(n,i+40);j++){s+=F[j];c++}
    const v=F[i]-1.4*s/c;if(v>.12)on.push({t:i*H/sr-.002,v,b:B[i]})}
  return on;
}
function findGrid(on,len){       // 소리 시작점이 가장 고르게 떨어지는 박자 간격 찾기
  const os=on.slice().sort((a,b)=>b.v-a.v).slice(0,900);if(os.length<24)return null;
  const N=os.length,w=os.map(o=>Math.sqrt(o.v)*(o.b==0?1.6:1));
  let M=Math.min(N,360);const res=(f,h)=>{let x=0,y=0,sw=0;const k=2*Math.PI*f*h;for(let i=0;i<M;i++){sw+=w[i];const a=k*os[i].t;x+=w[i]*Math.cos(a);y+=w[i]*Math.sin(a)}return[Math.hypot(x,y)/sw,Math.atan2(y,x)]};
  let top=[0,0];const val=b=>{const f=b/60,p=Math.exp(-.5*(Math.log2(b/125)/.75)**2);const a=res(f,1)[0]+.8*res(f,2)[0];return p*(a+.45)<=top[0]*.98?0:p*(a+.45*Math.max(res(f,4)[0],res(f,3)[0]))};
  const step=clamp(3/len,.012,.1);
  for(let b=65;b<=205;b+=step){const v=val(b);if(v>top[0])top=[v,b]}
  M=N;top[0]=0;top[0]=val(top[1]);
  for(let q=step/2;q>.0008;q/=2)for(const b of[top[1]-q,top[1]+q]){const v=val(b);if(v>top[0])top=[v,b]}
  let bpm=top[1];if(Math.abs(bpm-Math.round(bpm))<Math.min(.15,1.2/len*4))if(val(Math.round(bpm))>top[0]*.985)bpm=Math.round(bpm);
  const f=bpm/60,T=1/f,r4=res(f,4),r3=res(f,3),div=r3[0]>r4[0]*1.25&&r3[0]>.2?3:4,r=div==3?r3:r4;
  let o=r[1]/(2*Math.PI*f*div);const u=T/div;
  const amp=j=>{let s=0;for(let i=0;i<N;i++){const x=(os[i].t-o)/u,k=Math.round(x);if(Math.abs(x-k)<.35&&((k-j)%div+div)%div==0)s+=os[i].v*(os[i].b==0?1.8:1)}return s};
  let bj=0,ba=-1;for(let j=0;j<div;j++){const a=amp(j);if(a>ba){ba=a;bj=j}}o+=bj*u;
  let q=0,qa=-1;for(let j=0;j<4;j++){let s=0;for(const e of os){const x=(e.t-o)/T,k=Math.round(x);if(e.b==0&&Math.abs(x-k)<.1&&((k-j)%4+4)%4==0)s+=e.v}if(s>qa){qa=s;q=j}}
  o+=q*T;o-=Math.floor(o/(4*T))*4*T;
  // 12초씩 나눠 박자가 밀리지 않는지 확인한다. 밀리면 빠르기가 변하는 곡으로 본다
  let all=0,off=0;for(let a=0;a<len;a+=12){let x=0,y=0,sw=0;for(let i=0;i<N;i++)if(os[i].t>=a&&os[i].t<a+12){const z=2*Math.PI*(os[i].t-o)/u;x+=w[i]*Math.cos(z);y+=w[i]*Math.sin(z);sw+=w[i]}
    if(sw<4)continue;all++;if(Math.hypot(x,y)/sw<.25||Math.abs(Math.atan2(y,x))>1)off++}
  return r[0]>=.35&&off<=all*.25?twice(on,{bpm,T,u,o,div}):null;
}
function twice(on,g){            // 칸 사이사이에도 소리가 또박또박 있으면 실제로는 두 배 빠른 곡이다
  if(g.bpm>130)return g;const C=[];       // 40초씩 따로 본다. 빠른 부분이 한 군데만 있어도 두 배로 센다
  for(const e of on){const p=cellK(g,e.t)*2,k=Math.round(p),w=Math.sqrt(e.v),c=C[e.t/40|0]??={x:0,y:0,o:0,a:0};c.a+=w;if(k%2){const a=2*Math.PI*(p-k);c.o+=w;c.x+=w*Math.cos(a);c.y+=w*Math.sin(a)}}
  if(!C.some(c=>c&&c.a>25&&c.o>c.a*.2&&Math.hypot(c.x,c.y)>c.o*.3&&Math.abs(Math.atan2(c.y,c.x))<.9))return g;
  if(!g.beats)return{...g,bpm:g.bpm*2,T:g.T/2,u:g.u/2};
  const b=[];g.beats.forEach((t,i)=>{b.push(t);if(i+1<g.beats.length)b.push((t+g.beats[i+1])/2)});return{...g,bpm:g.bpm*2,T:g.T/2,u:g.u/2,beats:b,q:g.q*2,lo:g.lo*2,hi:g.hi*2};
}
function followBeats(on,len){    // 빠르기가 변하는 곡: 그때그때의 빠르기를 따라가며 박자를 하나씩 찾는다
  const fps=100,n=Math.ceil(len*fps)+1,e=new Float32Array(n);if(on.length<24)return null;
  for(const o of on){const c=Math.round(o.t*fps),v=Math.sqrt(o.v)*(o.b==0?1.6:1);for(let j=-4;j<=4;j++)if(c+j>=0&&c+j<n)e[c+j]+=v*Math.exp(-j*j/5)}
  let sd=0;for(const v of e)sd+=v*v;sd=Math.sqrt(sd/n)||1;for(let i=0;i<n;i++)e[i]/=sd;
  const A=30,Z=95,LN=Z-A+1,W=500,sec=Math.max(1,Math.ceil(len)),sc=[],bk=[];      // 1초마다 앞뒤 5초를 보고 박자 간격 고르기
  for(let q=0;q<sec;q++){const c=q*fps,row=new Float32Array(LN),ac=l=>{let s=0;for(let i=Math.max(0,c-W);i<Math.min(n,c+W)-l;i++)s+=e[i]*e[i+l];return s/(2*W)};
    const m={},at=l=>m[l]??=ac(l);let mx=1e-6;
    for(let l=A;l<=Z;l++){row[l-A]=(at(l)+.6*at(2*l)+.3*at(4*l))*Math.exp(-.5*(Math.log2(6000/l/125)/.7)**2);mx=Math.max(mx,row[l-A])}
    for(let j=0;j<LN;j++)row[j]/=mx;
    if(q){const b=new Int16Array(LN),pr=sc[q-1];for(let j=0;j<LN;j++){let bs=-1e9;for(let k=0;k<LN;k++){const d=Math.log((j+A)/(k+A)),v=pr[k]-60*d*d;if(v>bs){bs=v;b[j]=k}}row[j]+=bs}bk.push(b)}
    sc.push(row)}
  const per=Array(sec);let j=sc[sec-1].indexOf(Math.max(...sc[sec-1]));for(let q=sec-1;q>=0;q--){per[q]=j+A;if(q)j=bk[q-1][j]}
  const C=new Float32Array(n),B=new Int32Array(n).fill(-1);
  for(let i=0;i<n;i++){const P=per[Math.min(sec-1,i/fps|0)];let bs=0;for(let d=Math.round(P*.6);d<=P*1.6&&d<=i;d++){const v=C[i-d]-90*Math.log(d/P)**2;if(v>bs){bs=v;B[i]=i-d}}C[i]=e[i]+bs}
  let i=n-1;for(let k=Math.max(0,n-per[sec-1]);k<n;k++)if(C[k]>C[i])i=k;
  const bt=[];for(;i>=0;i=B[i])bt.unshift(i/fps);if(bt.length<12)return null;
  while(bt[0]>.3&&bt[0]-(bt[1]-bt[0])>0)bt.unshift(bt[0]-(bt[1]-bt[0]));
  let q=0,qa=-1;for(let k=0;k<4;k++){let s=0;for(let z=k;z<bt.length;z+=4)for(const o of on)if(o.b==0&&Math.abs(o.t-bt[z])<.04)s+=o.v;if(s>qa){qa=s;q=k}}
  const g=per.slice().sort((a,b)=>a-b),T=g[g.length>>1]/fps;return twice(on,{bpm:60/T,T,u:T/4,o:0,div:4,beats:bt,q,lo:6000/g[g.length*.95|0],hi:6000/g[g.length*.05|0]});
}
const cellT=(g,k)=>{if(!g.beats)return g.o+k*g.u;const b=g.beats,x=k/4+g.q,i=clamp(Math.floor(x),0,b.length-2);return b[i]+(x-i)*(b[i+1]-b[i])};       // 칸 번호 → 시간
const cellK=(g,t)=>{if(!g.beats)return(t-g.o)/g.u;const b=g.beats;let a=0,z=b.length-2;while(a<z){const m=a+z+1>>1;b[m]<=t?a=m:z=m-1}return(a+(t-b[a])/(b[a+1]-b[a])-g.q)*4};   // 시간 → 칸 번호

/* 목소리 듣기: 가운데에서 나는 소리만 남기고, 드럼을 걸러 낸 뒤 음절이 시작되는 곳을 찾는다 */
async function hearVoice(buf,say,quick){     // quick: 짧게 끊어 들어 아주 빠른 말까지 잡는다
  const N=quick?1024:2048,HP=N/4,mq=quick?2:3,sr=buf.sampleRate,a=buf.getChannelData(0),b=buf.numberOfChannels>1?buf.getChannelData(1):a,n=Math.floor((a.length-N)/HP);
  const lo=Math.round(170*N/sr),K=Math.round(5000*N/sr)-lo,C=new Float32Array(n*K),win=new Float32Array(N),cs=new Float32Array(N/2),sn=new Float32Array(N/2),rev=new Uint16Array(N),re=new Float32Array(N),im=new Float32Array(N);
  for(let i=0;i<N;i++){win[i]=.5-.5*Math.cos(2*Math.PI*i/N);rev[i]=rev[i>>1]>>1|(i&1?N/2:0)}for(let i=0;i<N/2;i++){cs[i]=Math.cos(2*Math.PI*i/N);sn[i]=-Math.sin(2*Math.PI*i/N)}
  let ck=performance.now();const rest=async x=>{if(performance.now()-ck>30){say?.(x);await new Promise(r=>setTimeout(r));ck=performance.now()}};
  for(let t=0;t<n;t++){
    for(let i=0,o=t*HP;i<N;i++){const q=rev[i],l=a[o+i],r=b[o+i];re[q]=(l+r)*.5*win[i];im[q]=(l-r)*.5*win[i]}
    for(let h=1,st=N/2;h<N;h*=2,st/=2)for(let i=0;i<N;i+=2*h)for(let j=0,w=0;j<h;j++,w+=st){const p=i+j,q=p+h,x=re[q]*cs[w]-im[q]*sn[w],y=re[q]*sn[w]+im[q]*cs[w];re[q]=re[p]-x;im[q]=im[p]-y;re[p]+=x;im[p]+=y}
    for(let k=0;k<K;k++){const p=k+lo,q=N-p,mr=re[p]+re[q],mi=im[p]-im[q],xr=im[p]+im[q],xi=re[q]-re[p];C[t*K+k]=Math.max(0,Math.sqrt(mr*mr+mi*mi)-1.3*Math.sqrt(xr*xr+xi*xi))}
    if(t%32==0)await rest(t/n*.7)}
  const V=new Float32Array(n*K),m=new Float32Array(7),med=()=>{for(let i=1;i<7;i++){const v=m[i];let j=i-1;for(;j>=0&&m[j]>v;j--)m[j+1]=m[j];m[j+1]=v}return m[3]};
  for(let t=0;t<n;t++){for(let k=0;k<K;k++){const v=C[t*K+k];if(!v)continue;
      for(let q=0;q<7;q++)m[q]=C[clamp(t+(q-3)*mq,0,n-1)*K+k];const h=med();for(let q=0;q<7;q++)m[q]=C[t*K+clamp(k+(q-3)*3,0,K-1)];const p=med();V[t*K+k]=v*h*h/(h*h+p*p+1e-9)}
    if(t%64==0)await rest(.7+t/n*.25)}
  // 20개 음역으로 묶어 소리가 새로 커지는 정도(음절 시작)를 잰다
  const BN=20,ed=[...Array(BN+1)].map((_,i)=>Math.round(((200*(5000/200)**(i/BN))*N/sr)-lo)),X=new Float32Array(n*BN),L=new Float32Array(n),F=new Float32Array(n);
  for(let t=0;t<n;t++){let s=0;for(let i=0;i<BN;i++){let e=0;const k0=Math.max(0,ed[i]),k1=Math.max(k0+1,Math.min(K,ed[i+1]));for(let k=k0;k<k1;k++)e+=V[t*K+k]**2;X[t*BN+i]=e;s+=e}L[t]=Math.sqrt(s)}
  const ref=L.slice().sort()[Math.floor(n*.9)]||0;if(ref<1e-3)return[];
  for(let i=0;i<X.length;i++)X[i]=Math.log(1+60*Math.sqrt(X[i])/ref);
  for(let t=3;t<n;t++){let f=0;for(let i=0;i<BN;i++)f+=Math.max(0,X[t*BN+i]-X[(t-3)*BN+i]);F[t]=f/BN}
  if(quick){const o=[],G=new Float32Array(n);
    for(let t=4;t<n;t++){let f=0;for(let i=0;i<BN;i++)f+=Math.max(0,X[t*BN+i]-X[(t-4)*BN+i]);G[t]=f/BN}
    for(let t=1;t<n-1;t++)F[t]=(G[t-1]+G[t]+G[t+1])/3;
    for(let t=5;t<n-24;t++){let ok=true;for(let j=-4;j<=4;j++)if(F[t+j]>F[t])ok=false;if(!ok)continue;
      let s=0,c=0,pk=0;for(let j=Math.max(0,t-60);j<Math.min(n,t+60);j++){s+=F[j];c++}for(let j=0;j<24;j++)pk=Math.max(pk,L[t+j]);
      if(F[t]>s/c*1.1+.05&&pk>ref*.22)o.push({t:((t-2)*HP+N/2)/sr,v:F[t]*Math.sqrt(pk/ref)})}
    return o}
  const out=[],ht=HP/sr;let last=-99;
  for(let t=5;t<n-14;t++){let ok=true;for(let j=-5;j<=5;j++)if(F[t+j]>F[t])ok=false;if(!ok||t-last<8)continue;
    let s=0,c=0;for(let j=Math.max(0,t-45);j<Math.min(n,t+45);j++){s+=F[j];c++}
    let pk=0;for(let j=0;j<14;j++)pk=Math.max(pk,L[t+j]);
    if(F[t]<s/c*1.35+.12||pk<ref*.22)continue;
    let bp=0,bs=-1;for(let q=0;q<37;q++){const f=110*2**(q/12);let v=0;for(let h=1;h<=5;h++){const k=Math.round(f*h*N/sr)-lo;if(k>=0&&k<K)for(let j=3;j<11;j++)v+=V[(t+j)*K+k]*.8**h}if(v>bs){bs=v;bp=q}}
    out.push({t:((t-3.2)*HP+N/2)/sr,f:t,v:F[t]*Math.sqrt(pk/ref),p:bp,pk});last=t}
  out.forEach((o,i)=>{const e=Math.min(n,i+1<out.length?out[i+1].f:n);let q=o.f+6,lw=0;for(;q<e;q++){if(L[q]<o.pk*.4){if(++lw>4)break}else lw=0}o.d=(q-lw-o.f)*ht;delete o.f;delete o.pk});
  return out;
}
function findFast(s){            // 말이나 소리가 쏟아지는 구간 찾기. 16분음표 칸과 셋잇단음 칸을 둘 다 대 본다
  const g=s.grid;s.fast=[];if(!g||!s.quick?.length)return;const cell=g.T/g.div,T=60/(g.hi||g.bpm)/g.div;let c=.5;while(c*T<.065)c*=2;if(c*T>.135)return;
  const W=2.4,H=.4,n=Math.ceil(s.len/H),cs=[c,c*4/3].filter(x=>x*T<.135),sc=[];
  for(let i=0,a=0;i<n;i++){const t0=i*H-W/2;while(a<s.quick.length&&s.quick[a].t<t0)a++;
    sc.push(cs.map(c=>{let x=0,y=0,w=0;for(let j=a;j<s.quick.length&&s.quick[j].t<t0+W;j++){const e=s.quick[j],z=2*Math.PI*cellK(g,e.t)/c;x+=e.v*Math.cos(z);y+=e.v*Math.sin(z);w+=e.v}
      const m=Math.hypot(x,y);return m>w*.3?m/W*c*cell:0}))}
  const o=[];cs.forEach((c,q)=>{for(let i=0;i<n;i++)if(sc[i][q]>.21&&sc[i][q]>=Math.max(...sc[i])){let a=i,b=i;while(a>0&&sc[a-1][q]>.14)a--;while(b<n-1&&sc[b+1][q]>.14)b++;o.push([a*H-.6,b*H+.6,c]);i=b}});
  o.sort((a,b)=>a[0]-b[0]);const f=s.fast;
  for(const r of o){const l=f[f.length-1];if(l&&r[0]<l[1]+(r[2]==l[2]?2:0)){if(r[2]==l[2])l[1]=Math.max(l[1],r[1]);else if(r[1]>l[1]+1.5)f.push([l[1],r[1],r[2]])}else f.push(r)}
  s.fast=f.filter(f=>f[1]-f[0]>1.5);
}
const inFast=(s,t)=>s.fast?.some(f=>t>=f[0]&&t<f[1]);
function fastPicks(s,df,src){      // 빠른 구간: 말이 나오는 속도 그대로. 지옥은 전부, 어려움은 넷 중 셋, 그 아래는 더 성기게
  const g=s.grid,out=[];
  for(const f of s.fast||[]){const c=f[2],tri=c*3%1<.01&&c!=1&&c!=2&&c!=.5,m=(tri?[3,2,1,1]:[4,2,1,1])[df],N=tri?3:4,E=[];
    const put=(l,a)=>{for(const e of l){if(e.t<f[0]-.1||e.t>f[1]+.1)continue;const x=cellK(g,e.t)/c,k=Math.round(x);if(Math.abs(x-k)<.42)E[k]=Math.max(E[k]||0,e.v*a)}};
    if(src<2)put(s.quick,1);if(src!=1)put(s.on,.5);
    let grp=[];const end=()=>{if(grp.length==4&&df<3){let w=1;for(let i=2;i<4;i++)if(grp[i].v<grp[w].v)w=i;grp.splice(w,1)}out.push(...grp);grp=[]};
    for(let k=Math.ceil(cellK(g,f[0])/c/m)*m;;k+=m){const t=cellT(g,k*c);if(t>=f[1]||t>s.len-.1)break;if(k/m%N==0)end();
      const v=E[k]||(E[k-1]&&E[k+1]?.05:0);if(v&&t>.05)grp.push({t,v,beat:Math.abs(k*c/g.div-Math.round(k*c/g.div))<.01})}
    end()}
  return out;
}
function beatPicks(s,df,gap){       // 박자로 고르기
  const g=s.grid,pick=[];
  if(g){const A=[],D=g.div,n=Math.floor(cellK(g,s.len));
    for(const e of s.on){const x=cellK(g,e.t),k=Math.round(x);if(k>=0&&k<=n&&Math.abs(x-k)<.4&&(!A[k]||e.v>A[k]))A[k]=e.v}
    const lv=D==3?[1/3,1,2,4]:[.25,.5,1,2,4],T=60/(g.hi||g.bpm),st=Math.round((lv.find(b=>b*T>=gap)||4)*D);
    for(let k=0;k<=n;k+=st){const t=cellT(g,k),beat=k%D==0;let v=A[k];
      if(!v&&df>0&&beat&&A[k-D]&&A[k+D])v=.1;                                       // 앞뒤 박자에 소리가 있으면 빠진 정박을 채운다
      if(!v&&df==3&&k%(D==4?2:1)==0&&(A[k-1]||A[k+1])&&(A[k-2]||A[k+2]))v=.1;       // 지옥은 반 박자도 채운다
      if(v&&t>.05&&t<s.len-.1)pick.push({t,v:v*(beat?1.3:1),beat})}}
  else strong(s.on,gap,pick);
  return pick;
}
function strong(list,gap,pick){      // 센 소리부터, 서로 너무 붙지 않게 고른다
  for(const o of list.slice().sort((a,b)=>b.v-a.v)){let lo=0,hi=pick.length;while(lo<hi){const m=lo+hi>>1;pick[m].t<o.t?lo=m+1:hi=m}
    if((pick[lo]&&pick[lo].t-o.t<gap-.004)||(pick[lo-1]&&o.t-pick[lo-1].t<gap-.004))continue;pick.splice(lo,0,{...o})}
  return pick;
}
function voicePicks(s,df,gap){       // 목소리로 고르기: 음절마다 노트 하나, 길게 끄는 음은 롱노트
  const g=s.grid,l=s.voc.map(o=>{let t=o.t,v=o.v;if(g){const k=Math.round(cellK(g,t)),q=cellT(g,k);if(Math.abs(q-t)<.062)t=q;if(((k%g.div)+g.div)%g.div==0)v*=1.25}return{t,v,p:o.p,d:o.d}}).filter(o=>o.t>.05);
  const P=strong(l,gap,[]);P.forEach((o,i)=>{if(P[i+1])o.d=Math.min(o.d,P[i+1].t-o.t);for(const f of s.fast||[])if(f[0]>o.t)o.d=Math.min(o.d,f[0]-o.t)});return P;
}
function minePicks(s,df,r){
  const gap=[.42,.24,.14,.08][df],src=s.voc?.length>7?S.src:2,out=[];let deg=0,dir=1;   // 기준: 0 자동, 1 목소리, 2 박자
  const q=fastPicks(s,df,src),qs=q.map(p=>p.v).sort((a,b)=>b-a),qt=qs[qs.length*.5|0];
  for(const p of q){if(r()<.22)dir=-dir;deg+=dir;out.push({i:'L',t:p.t,deg,d:0,l:0});if(src!=1&&p.v>=qt&&df>2&&p.beat)out.push({i:'s',t:p.t})}
  const slow=o=>!inFast(s,o.t);
  const vo=src<2?voicePicks(s,df,Math.max(gap,.1)).filter(slow):[];
  for(const o of vo)out.push({i:'L',t:o.t,deg:Math.round(o.p/1.5),d:o.d>=.5?o.d:0,l:4});
  if(src==1)return out;
  const bt=beatPicks(s,df,gap).filter(slow),vs=bt.map(p=>p.v).sort((a,b)=>b-a),th=vs[Math.floor(vs.length*[0,.06,.18,.42][df])]??1e9;let i=0;
  for(const p of bt){while(i<vo.length&&vo[i].t<p.t-.004)i++;
    const a=vo[i-1],z=vo[i],before=a?p.t-a.t:9,after=z?z.t-p.t:9,near=Math.min(before-(a?.d||0),after)<.6;
    if(Math.min(before,after)<.03){if(df>1&&p.v>th)out.push({i:'s',t:p.t});continue}         // 목소리와 겹치는 센 박자는 동시치기
    if(Math.min(before,after)<gap-.004)continue;
    if(near){if(df>2||(df==2&&p.beat))out.push({i:'s',t:p.t});continue}                      // 노래하는 동안에는 목소리가 먼저
    if(r()<.3)dir=-dir;deg+=dir;out.push({i:'L',t:p.t,deg,d:0,l:0});if(df>0&&p.v>th)out.push({i:'s',t:p.t})}
  return out;
}

/* ---------- 채보: 어떤 소리를 노트로 만들지 고르고, 레인에 놓는다 ---------- */
const chartMemo={};
function chart(si,K,df){
  const id=SONGS[si].id+'-'+K+'-'+df+(SONGS[si].mine?'-'+S.src:'');if(chartMemo[id])return chartMemo[id];
  const s=SONGS[si],ev=expand(s,si),gap=CFG.최소간격[df],r=rng(si*31+K*7+df+3),E=.004;
  const lv=k=>k%16==0?0:k%8==0?1:k%4==0?2:k%2==0?3:4, picks=[];
  const near=(t,ok0)=>picks.some(p=>{const d=Math.abs(p.t-t);return d<gap-E&&!(ok0&&d<E)});
  for(const e of ev.filter(e=>e.i=='L').sort((a,b)=>lv(a.s)-lv(b.s)||a.t-b.t))if(!near(e.t))picks.push(e);
  if(s.mine)picks.push(...minePicks(s,df,r));
  const kinds=['','sk',s.bpm>170?'sct':'skct',s.bpm>170?'skct':'skcth'][df];                       // 난이도별로 직접 치는 드럼
  for(const kd of kinds)for(const e of ev)if(e.i==kd&&!near(e.t,df>1))picks.push(e);
  if(df==1)for(const e of ev)if(e.i=='c')picks.push(e);
  picks.sort((a,b)=>a.t-b.t||(a.i=='L'?-1:b.i=='L'?1:0));
  const jack=[.4,.24,.16,.125][df],lim=[1,2,2,3][df]+(K>5&&df>1?1:0),free=Array(K).fill(-9),used=Array(K).fill(-9),ns=[],mine=new Set();
  let pos=(K-1)/2|0,deg=null,dir=1;
  for(const e of picks){
    const now=ns.filter(n=>n.t>e.t-5&&(Math.abs(n.t-e.t)<E||n.t+n.h>e.t-E)).map(n=>n.l);if(now.length>=lim)continue;
    const c=[];for(let l=0;l<K;l++)if(free[l]<=e.t+E)c.push(l);if(!c.length)continue;
    let l;
    if(e.i=='L'){let w;
      if(deg==null||e.deg==deg)w=pos;else{const q=e.deg-deg;w=pos+Math.sign(q)*(Math.abs(q)>3&&K>4?2:1)}
      if(w<0)w=Math.min(K-1,-w+1);if(w>=K)w=Math.max(0,2*K-3-w);
      l=c.sort((a,b)=>Math.abs(a-w)-Math.abs(b-w)||r()-.5)[0];pos=l;deg=e.deg}
    else{const cost=q=>(now.length?-Math.min(...now.map(n=>Math.abs(n-q)))*.35:0)-Math.min(1.2,e.t-used[q])+(e.i=='k'?q/K*.25:e.i=='s'?-q/K*.25:0)+r()*.12;
      l=c.map(q=>[cost(q),q]).sort((a,b)=>a[0]-b[0])[0][1]}
    const h=e.i=='L'&&e.d>=.42&&e.l>=4?e.d-Math.max(s.st,.11):0;
    ns.push({t:e.t,l,h,e});mine.add(e);used[l]=e.t+h;free[l]=e.t+h+jack}
  return chartMemo[id]={ns,back:ev.filter(e=>!mine.has(e))};
}

/* ---------- 소리: 악기 음 하나하나를 미리 계산해 둔다 ---------- */
let ac,out,mg,rv;const bufs=new Map();
function audio(){
  if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    out=ac.createDynamicsCompressor();out.threshold.value=-12;out.ratio.value=5;out.attack.value=.002;mg=ac.createGain();out.connect(mg).connect(ac.destination);
    const n=ac.sampleRate*1.1|0,ir=ac.createBuffer(2,n,ac.sampleRate),R=rng(4);for(let q=0;q<2;q++){const d=ir.getChannelData(q);for(let i=0;i<n;i++)d[i]=(R()*2-1)*(1-i/n)**3.5}
    rv=ac.createConvolver();rv.buffer=ir;const w=ac.createGain();w.gain.value=.22;rv.connect(w).connect(out);vol()}
  if(ac.state!='running')ac.resume();
}
const vol=()=>{if(ac)mg.gain.value=(S.vol/10)**1.6*.9};
function synth(i,m,d){           // 파형을 숫자로 직접 만든다
  const sr=ac.sampleRate,TAU=Math.PI*2,rel=.07,DL={k:.3,s:.22,h:.06,c:1.3,t:.3,x:.03,y:.05},len=DL[i]||d+rel,n=Math.ceil(len*sr),b=ac.createBuffer(1,n,sr),o=b.getChannelData(0),R=rng(n+7);
  if(DL[i]){let p=0,lp=0,z=0;
    for(let q=0;q<n;q++){const t=q/sr,w=R()*2-1;let v=0;
      if(i=='k'){p+=TAU*(48+130*Math.exp(-t*32))/sr;v=Math.sin(p)*Math.exp(-t*11)*.6+w*Math.exp(-t*300)*.3}
      else if(i=='s'){lp+=.55*(w-lp);p+=TAU*(185+70*Math.exp(-t*60))/sr;v=(w-lp*.5)*Math.exp(-t*20)*.42+Math.sin(p)*Math.exp(-t*24)*.45}
      else if(i=='t'){p+=TAU*440*2**((m-69)/12)*(1+.7*Math.exp(-t*25))/sr;v=Math.sin(p)*Math.exp(-t*13)*.5+w*Math.exp(-t*120)*.15}
      else if(i=='y')v=(Math.sin(TAU*1500*t)*.5+w*.5)*Math.exp(-t*120)*.6;
      else if(i=='x')v=w*Math.exp(-t*230)*.1;
      else{lp+=.6*(w-lp);z=w-lp;v=z*(i=='h'?Math.exp(-t*75)*.26:Math.exp(-t*3.6)*.27)}
      o[q]=v*Math.min(1,(n-q)/200)}
    return b}
  const V=(m,amp,kind,det=0)=>{const f=440*2**((m-69+det/100)/12),dt=f/sr;let p=(det*7.3%1+1)%1,l1=0,l2=0;
    const blep=x=>x<dt?(x/=dt,x+x-x*x-1):x>1-dt?(x=(x-1)/dt,x*x+x+x+1):0,saw=x=>2*x-1-blep(x);
    for(let q=0;q<n;q++){const t=q/sr;let v,e=1,cut=.3;
      p+=dt*(kind=='gtr'&&t>.22?1+.006*Math.sin((t-.22)*36):1);if(p>=1)p-=1;
      if(kind=='ep'){v=Math.sin(TAU*p+1.5*Math.exp(-t*5)*Math.sin(TAU*p))+.18*Math.exp(-t*14)*Math.sin(TAU*p*7);e=Math.exp(-t*1.7);cut=1}
      else if(kind=='clav'){const y=(p+.28)%1;v=saw(p)-saw(y);e=Math.exp(-t*3.6);cut=.1+.45*Math.exp(-t*12)}
      else if(kind=='bass'){v=saw(p)*.6+Math.sin(TAU*p)*.9;e=Math.exp(-t*2.2);cut=.035+.14*Math.exp(-t*18)}
      else if(kind=='pad'){v=saw(p);cut=.055}
      else{v=saw(p);cut=kind=='gtr'?.32:.22+.25*Math.exp(-t*9);e=.75+.25*Math.exp(-t*6)}
      l1+=cut*(v-l1);l2+=cut*(l1-l2);
      o[q]+=(cut==1?v:l2)*e*amp*Math.min(1,t/(kind=='pad'?.03:.003),Math.max(0,(len-t)/rel))}};
  const s=SONGS[curS];
  if(i=='b')V(m,.4,'bass');
  else if(i=='p')m.forEach((x,q)=>s.beat=='lofi'?V(x-(x>66?12:0),.075,'ep'):s.beat=='funk'?V(x,.05,'clav'):(V(x,.07,'pad',q*5-6),V(x,.06,'pad',7-q*3)));
  else if(s.lead=='ep'){V(m,.34,'ep');V(m,.11,'ep',6)}
  else if(s.lead=='clav'){V(m,.3,'clav');V(m-12,.13,'clav',5)}
  else if(s.lead=='gtr'){V(m,1.5,'gtr');V(m-12,.7,'gtr',4);for(let q=0;q<n;q++)o[q]=Math.tanh(o[q])*.26}
  else for(const x of[-14,-5,4,13])V(m,.13,'syn',x);
  return b;
}
let curS=0;
const bufOf=(e,rt)=>{const d=e.d?Math.round(e.d/rt*1000)/1000:0,id=(e.d?SONGS[curS].id:'')+e.i+(e.m??'')+'/'+d;let b=bufs.get(id);if(!b)bufs.set(id,b=synth(e.i,e.m,d));return b};
function sound(e,when,bus,rt){
  const s=ac.createBufferSource(),v=ac.createGain();s.buffer=bufOf(e,rt);s.connect(v).connect(bus);if(e.i=='L'||e.i=='s')v.connect(bus.rv);
  s.start(when);s.onended=()=>v.disconnect();return v;
}
const TICK={i:'x'},HIT={i:'y'};
async function study(s,b){           // 곡을 자세히 듣는다. 한 번 들은 곡은 결과를 저장해 둔다
  if(s.v==3)return;
  return s.job||=(async()=>{const say=x=>{if(mode=='menu'&&SONGS[S.song]==s||adding)$('info').textContent=`${s.name}: 목소리 듣는 중 ${Math.round(x*100)}%`};say(0);
    s.grid=findGrid(s.on,s.len)||followBeats(s.on,s.len);s.voc=await hearVoice(b,x=>say(x*.45));s.quick=await hearVoice(b,x=>say(.45+x*.55),true);findFast(s);
    if(s.v){for(const k in best)if(k.startsWith(s.id+'-'))delete best[k];save('oksang-best',best)}s.v=3;      // 노트가 바뀌었으니 옛 기록은 지운다
    s.ev=null;expand(s);for(const k in chartMemo)if(k.startsWith(s.id+'-'))delete chartMemo[k];
    await keepSong(s).catch(()=>{});if(mode=='menu'&&!adding)list()})().finally(()=>s.job=null);
}
async function warm(si,rt){curS=si;const s=SONGS[si];
  if(s.mine){bufOf(TICK,1);bufOf(HIT,1);expand(s);for(const q of SONGS)if(q!=s)q.buf=null;if(!s.buf)s.buf=await ac.decodeAudioData(await s.blob.arrayBuffer());await study(s,s.buf);return}
  let c=performance.now();for(const e of expand(SONGS[si],si)){bufOf(e,rt);if(performance.now()-c>30){await new Promise(r=>setTimeout(r));c=performance.now()}}bufOf(TICK,1)}

/* 박자 맞춰 소리를 예약하는 재생기. 시간은 전부 '곡 시간'(초) */
let P=null;
function play(ev,at,rt,from=at,loop=0){
  stop();const bus=ac.createGain();bus.rv=ac.createGain();bus.connect(out);bus.rv.connect(rv);
  P={ev,rt,bus,i:0,loop,at,start:ac.currentTime+.1-at/rt};while(P.i<ev.length&&ev[P.i].t<from-.001)P.i++;
  const s=SONGS[curS];if(s.mine&&s.buf){const m=P.src=ac.createBufferSource(),v=P.mus=ac.createGain();m.buffer=s.buf;m.playbackRate.value=rt;m.connect(v).connect(mg);v.gain.value=.8;const a=Math.max(0,from);m.start(P.start+a/rt,a)}
  P.e=raw();P.p=performance.now();
}
function stop(){if(P){P.bus.disconnect();P.bus.rv.disconnect();if(P.src){try{P.src.stop()}catch{}P.mus.disconnect()}P=null}}
const raw=()=>(ac.currentTime-P.start-(ac.outputLatency||ac.baseLatency||0))*P.rt;
function tick(p){let e=P.e+(p-P.p)/1000*P.rt;const d=raw()-e;e+=Math.abs(d)>.06*P.rt?d:d*.04;P.e=e;P.p=p;
  const ah=(ac.currentTime-P.start)*P.rt+.22*P.rt;
  while(P.i<P.ev.length&&P.ev[P.i].t<ah){const x=P.ev[P.i++],w=P.start+x.t/P.rt;if(w>ac.currentTime-.08){sound(x,Math.max(w,ac.currentTime),P.bus,P.rt);}}
  if(P.loop&&e>P.at+P.loop){play(P.ev,P.at,P.rt,P.at,P.loop);return P.at}
  return e}
const at=ts=>P.e+((ts-P.p)/1000-S.offset/1000)*P.rt;

let W=0,H=0,dpr=1;

/* ---------- 게임 ---------- */
let mode='menu',G=null,busy=false;let down=[],beam=[];
function field(){const K=G.K,lw=Math.min({4:92,5:84,6:76,7:70}[K],(W-24)/K),w=lw*K;return{x:(W-w)/2,w,lw,jy:H-Math.max(92,H*.14)}}
async function start(){
  if(busy||adding)return;busy=true;audio();stop();$('go').disabled=true;$('go').textContent='준비 중';
  const rt=S.rate/100;try{await warm(S.song,rt)}finally{busy=false;$('go').disabled=false;$('go').textContent='시작'}
  const K=S.k,c=chart(S.song,K,S.diff);if(!c.ns.length){show('menu');$('info').textContent='이 음악에서는 박자를 찾지 못했어요';return}
  const map=[...Array(K).keys()];
  if(S.arr==1)map.reverse();if(S.arr==2)for(let i=K-1;i>0;i--){const j=Math.random()*(i+1)|0;[map[i],map[j]]=[map[j],map[i]]}
  const ns=c.ns.map(n=>({...n,l:map[n.l],j:-1,on:false,done:false})),per=map.map(()=>[]);ns.forEach(n=>per[n.l].push(n));
  G={s:SONGS[S.song],src:S.src,K,df:S.diff,rt,ns,per,back:c.back,auto:S.auto,nofail:S.nofail,total:ns.reduce((a,n)=>a+(n.h?2:1),0),pt:0,seen:0,cnt:[0,0,0,0],combo:0,max:0,hp:100,errs:[],fx:[],msg:null,last:Math.max(...ns.map(n=>n.t+n.h)),wait:0};
  down=Array(K).fill(0);beam=Array(K).fill(0);show('play');play(G.back,-2*rt,rt);hud();
}
function judge(j,l,err){
  G.pt+=[1,.7,.4,0][j];G.seen++;G.cnt[j]++;
  if(j==3){G.combo=0;G.hp-=CFG.미스체력[G.df]}if(j==3&&P?.mus){const v=P.mus.gain,t=ac.currentTime;v.cancelScheduledValues(t);v.setTargetAtTime(.3,t,.015);v.setTargetAtTime(.8,t+.16,.06)}   // 내 음악은 놓치면 잠깐 작아진다
  if(j<3){G.combo++;G.max=Math.max(G.max,G.combo);G.hp+=CFG.체력회복*[1,.5,0][j];G.fx.push({l,p:performance.now(),c:JC[j]})}
  G.hp=clamp(G.hp,0,100);G.msg={j,err,p:performance.now()};hud();
  if(G.hp<=0&&!G.nofail&&!G.auto)finish(true);
}
const hit=(n,l)=>{if(G.s.mine){sound(HIT,0,P.bus,1).gain.value=(S.hit/10)**1.5*1.5}else n.v=sound(n.e,0,P.bus,G.rt);beam[l]=1};
const cut=n=>{if(n.v){const t=ac.currentTime;n.v.gain.setValueAtTime(1,t);n.v.gain.linearRampToValueAtTime(0,t+.05)}};
function press(l,ts){
  if(mode!='play'||G.auto||!P)return;down[l]=1;beam[l]=1;
  const n=G.per[l].find(q=>q.j<0),d=n?(at(ts)-n.t)/G.rt*1000:1e9,a=Math.abs(d);
  if(a>CFG.굿){sound(TICK,0,P.bus,1);return}
  const j=a<=CFG.퍼펙트?0:a<=CFG.그레이트?1:2;n.j=j;hit(n,l);if(n.h)n.on=true;else n.done=true;G.errs.push(d);judge(j,l,d);
}
function release(l,ts){
  down[l]=0;if(mode!='play'||G.auto||!P)return;const n=G.per[l].find(q=>q.on);if(!n)return;n.on=false;n.done=true;
  const ok=at(ts)>=n.t+n.h-CFG.굿/1000*G.rt;if(!ok)cut(n);judge(ok?0:3,l,null);
}
function update(t){
  const late=CFG.굿/1000*G.rt;
  for(let l=0;l<G.K;l++)for(const n of G.per[l]){
    if(n.done)continue;if(n.t>t+.2)break;
    if(G.auto&&n.j<0&&t>=n.t){n.j=0;hit(n,l);if(n.h){n.on=true;down[l]=1}else n.done=true;judge(0,l,0)}
    else if(n.j<0&&t-n.t>late){n.j=3;n.done=true;if(n.h){G.seen++;G.cnt[3]++}judge(3,l,null)}
    else if(n.on&&t>=n.t+n.h){n.on=false;n.done=true;if(G.auto)down[l]=0;judge(0,l,null)}
    if(mode!='play')return;
  }
  if(t>(G.s.mine?Math.min(G.s.len,G.last+2.5):Math.max(G.last,G.s.len-G.s.st*4)+1))finish(false);
}
function hud(){$('score').textContent=Math.round(G.pt/G.total*1e6).toLocaleString();$('acc').textContent=(G.seen?G.pt/G.seen*100:100).toFixed(2)+'%'}
function pause(){if(mode!='play')return;G.wait=P.e;stop();down.fill(0);
  for(const n of G.ns)if(n.on){n.on=false;n.done=true;judge(0,n.l,null)}
  show('pause')}
function resume(){audio();show('play');play(G.back,G.wait-1.5*G.rt,G.rt,G.wait)}
function finish(dead){
  stop();const a=G.pt/G.total*100,sc=Math.round(a*1e4),rk=dead?'F':a>=97?'S':a>=92?'A':a>=84?'B':a>=72?'C':'D',id=bid(G.s,G.K,G.df,G.src);
  const why=G.auto?'자동 연주':G.nofail?'탈락 없음':G.rt<1?'느린 연습':'',old=best[id],rec=!why&&!dead&&(!old||sc>old.sc);
  if(rec){best[id]={sc,rk};save('oksang-best',best)}
  $('rank').textContent=rk;$('rank').style.color=dead?JC[3]:rk=='S'?JC[0]:'#fff';
  $('rt').textContent=`${G.s.name}, ${G.K}키 ${DN[G.df]}`+(G.rt!=1?` ${Math.round(G.rt*100)}%`:'');$('rs').textContent=sc.toLocaleString();
  $('rx').textContent=(dead?'중간에 멈췄어요. ':'')+`정확도 ${(G.pt/Math.max(1,G.seen)*100).toFixed(2)}%, 최대 콤보 ${G.max}`+(!dead&&!G.cnt[3]?', 풀 콤보!':'')+(rec?', 최고 기록!':'')+(why?` (${why}, 기록 제외)`:'');
  $('jt').innerHTML=JN.map((n,i)=>`<div>${n}<span class="num" style="color:${JC[i]}">${G.cnt[i]}</span></div>`).join('');
  const N=22,bin=Array(N).fill(0),R=CFG.굿;for(const e of G.errs)bin[clamp((e+R)/(2*R)*N|0,0,N-1)]++;const m=Math.max(1,...bin);
  $('hist').innerHTML=bin.map((v,i)=>{const e=Math.abs((i+.5)/N*2*R-R);return`<i style="height:${v/m*100}%;background:${JC[e<=CFG.퍼펙트?0:e<=CFG.그레이트?1:2]}"></i>`}).join('');
  $('hist').hidden=$('ends').hidden=!G.errs.length||G.auto;$('fixoff').hidden=true;
  const e=G.errs.sort((x,y)=>x-y),md=e.length?Math.round(e[e.length>>1]):0;$('tim').textContent=Math.abs(md)<6?'박자와 잘 맞음':`보통 ${Math.abs(md)}ms ${md<0?'빠름':'늦음'}`;
  if(e.length>=20&&Math.abs(md)>=8){const nv=clamp(S.offset+md,-300,300),b=$('fixoff');b.hidden=false;b.textContent=`판정 보정을 ${nv}ms로 맞추기`;b.onclick=()=>{S.offset=nv;keep();b.hidden=true;$('tim').textContent='맞췄어요'}}
  show('result');
}

/* ---------- 노트 판 ---------- */
function draw(t,p,dt,F){
  const{x,w,lw,jy}=F,K=G.K,ap=3.4/S.speed*G.rt,pps=jy/ap,nh=CFG.노트높이,lc=LC[K];
  g.fillStyle='#101012';g.fillRect(x,0,w,H);
  for(let l=0;l<K;l++){const X=x+l*lw;
    beam[l]=down[l]?1:Math.max(0,beam[l]-dt*6);
    if(beam[l]>0){const q=g.createLinearGradient(0,jy-H*.4,0,jy);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(1,`rgba(255,255,255,${.25*beam[l]})`);g.fillStyle=q;g.fillRect(X,jy-H*.4,lw,H*.4)}
    if(l){g.fillStyle='rgba(255,255,255,.12)';g.fillRect(X-.5,0,1,H)}}
  g.fillStyle='rgba(255,255,255,.16)';for(const b of G.s.bars)if(b>t-.1&&b<t+ap)g.fillRect(x,jy-(b-t)*pps,w,1);
  g.fillStyle='#fff';g.fillRect(x,jy-2,w,4);
  for(let l=0;l<K;l++){const X=x+l*lw+3,nw=lw-6,c=NC[lc[l]];
    for(const n of G.per[l]){if(n.done)continue;if(n.t>t+ap+.1)break;const y=n.on?jy:jy-(n.t-t)*pps;
      if(n.h){const y2=Math.min(y,jy-(n.t+n.h-t)*pps);g.globalAlpha=n.on?.9:.45;g.fillStyle=c;g.fillRect(X+nw*.16,y2,nw*.68,y-y2);g.globalAlpha=1;g.fillRect(X+nw*.16,y2,nw*.68,4)}
      g.fillStyle=c;g.beginPath();g.roundRect(X,y-nh/2,nw,nh,4);g.fill();}}
  for(let l=0;l<K;l++){g.fillStyle=down[l]?'#fff':'#8e8e93';g.font='700 22px '+FT;g.textAlign='center';g.textBaseline='middle';g.fillText(kn(S.keys[K][l]),x+(l+.5)*lw,jy+42)}
  G.fx=G.fx.filter(f=>p-f.p<280);
  for(const f of G.fx){g.globalAlpha=.55*(1-(p-f.p)/280);g.fillStyle=f.c;g.fillRect(x+f.l*lw+3,jy-nh/2-3,lw-6,nh+6);g.globalAlpha=1}
  const cx=x+w/2;g.textAlign='center';g.textBaseline='middle';
  if(G.combo>2){g.fillStyle='#fff';g.globalAlpha=.9;g.font='700 66px '+FT;g.fillText(G.combo,cx,H*.3);g.globalAlpha=1}
  if(G.msg&&p-G.msg.p<550){const a=p-G.msg.p,z=calm?1:1+Math.max(0,1-a/80)*.22;g.save();g.translate(cx,H*.43);g.scale(z,z);g.globalAlpha=a>400?1-(a-400)/150:1;g.fillStyle=JC[G.msg.j];g.font='700 36px '+FT;g.fillText(JN[G.msg.j],0,0);
    const e=G.msg.err;if(e!=null&&Math.abs(e)>CFG.퍼펙트*.55&&!G.auto){g.fillStyle='#fff';g.font='700 16px "Gothic A1",sans-serif';g.fillText((e<0?'빠름 ':'늦음 ')+Math.round(Math.abs(e)),0,29)}g.restore()}
  const hy=H*.2,hh=jy-hy;g.fillStyle='#333336';g.fillRect(x+w+8,hy,7,hh);g.fillStyle=G.hp<30?JC[3]:'#fff';g.fillRect(x+w+8,hy+hh*(1-G.hp/100),7,hh*G.hp/100);
  g.fillStyle='#fff';g.fillRect(x,0,w*clamp(t/G.last,0,1),4);
  if(t<0&&!G.wait){g.fillStyle='#fff';g.font='700 32px '+FT;g.fillText('준비',cx,H*.36)}
  else if(G.wait>t&&mode=='play'){g.fillStyle='#fff';g.font='700 90px '+FT;g.fillText(Math.ceil((G.wait-t)/G.rt*2),cx,H*.56)}
}
let lp=performance.now(),lastT=0;
function frame(){
  requestAnimationFrame(frame);
  const p=performance.now(),dt=Math.min(.05,(p-lp)/1000);lp=p;
  if(P&&!(mode=='play'&&!G)){const t=tick(p);lastT=t;
    if(mode=='play'){lastT=t-S.offset/1000*G.rt*(G.auto?0:1);update(lastT)}}
  g.setTransform(dpr,0,0,dpr,0,0);const F=G&&mode!='menu'?field():null;g.fillStyle='#1c1c1e';g.fillRect(0,0,W,H);if(F)draw(lastT,p,dt,F);
}
function size(){dpr=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*dpr;cv.height=H*dpr}
addEventListener('resize',size);size();

/* ---------- 화면과 조작 ---------- */
function show(m){mode=m;for(const[i,k]of[['menu','menu'],['hud','play'],['pause','pause'],['result','result']])$(i).hidden=m!=k;document.activeElement?.blur?.();if(m=='menu'){G=null;list();preview()}}
let pvN=0;
async function preview(){const n=++pvN;stop();if(!ac||mode!='menu')return;const si=S.song;try{await warm(si,1)}catch{return}if(n!=pvN||mode!='menu'||busy)return;const s=SONGS[si];play(s.ev,s.prev,1,s.prev,s.loop)}
const NM={Space:'␣',Semicolon:';',Comma:',',Period:'.',Slash:'/',Quote:"'",ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'};
const kn=c=>NM[c]||c.replace(/^Key|^Digit/,'').replace('Numpad','N').slice(0,4);
const keep=()=>{save('oksang-set',S);vol()};
const esc=s=>s.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
function list(){
  const me=SONGS[S.song];$('delm').hidden=!me.mine;$('delm').textContent='삭제';
  $('songs').innerHTML=SONGS.map((s,i)=>{const b=best[bid(s,S.k,S.diff)];return`<button data-i="${i}" aria-pressed="${i==S.song}"><span>${esc(s.name)}</span><small>${s.mine?(s.grid?(s.grid.beats?`${Math.round(s.grid.lo)}~${Math.round(s.grid.hi)}`:Math.round(s.grid.bpm))+' BPM':'내 음악'):CFG.곡빠르기[i]+' BPM'}${b?', '+b.rk:''}</small></button>`}).join('');
  $('songs').children[S.song]?.scrollIntoView({block:'nearest'});
  $('srcs').hidden=!me.mine;$('songs').style.setProperty('--u',me.mine?'437px':'375px');
  $('srcs').innerHTML=['자동','목소리','박자'].map((d,i)=>`<button data-v="${i}" aria-pressed="${i==S.src}">${d}</button>`).join('');
  $('kms').innerHTML=[4,5,6,7].map(k=>`<button data-v="${k}" aria-pressed="${k==S.k}">${k}키</button>`).join('');
  $('dfs').innerHTML=DN.map((d,i)=>`<button data-v="${i}" aria-pressed="${i==S.diff}">${d}</button>`).join('');
  const c=chart(S.song,S.k,S.diff).ns,L=SONGS[S.song].len,b=best[bid(me,S.k,S.diff)];
  $('info').textContent=`노트 ${c.length}개, 1초에 ${(c.length/L).toFixed(1)}개`+(me.mine&&me.v>1&&S.src<2&&me.voc.length<8?', 목소리를 못 찾아 박자로 만들었어요':'')+(b?`, 최고 ${b.sc.toLocaleString()}점`:'');
}
const choose=(k,v)=>{const ch=S[k]!=v;S[k]=v;S.sid=SONGS[S.song].id;keep();audio();list();if(k=='song'?ch||!P:!P)preview()};
const deleg=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b)f(b)};
deleg('songs',b=>choose('song',+b.dataset.i));deleg('srcs',b=>choose('src',+b.dataset.v));deleg('kms',b=>choose('k',+b.dataset.v));deleg('dfs',b=>choose('diff',+b.dataset.v));
$('go').onclick=start;$('pauseb').onclick=pause;$('resume').onclick=resume;$('retry1').onclick=$('retry2').onclick=start;$('quit1').onclick=$('quit2').onclick=()=>show('menu');
const ARR=['기본','좌우 반전','무작위'];
const SET=[['speed','노트 속도','연주 중에는 위아래 화살표로도 바꿔요',1,10,.5,''],['rate','곡 빠르기','느리게 연습하거나 더 빠르게 도전해요',50,150,10,'%'],['offset','판정 보정','늦게 쳐야 맞으면 +, 빨리 쳐야 맞으면 -',-300,300,5,'ms'],['vol','소리 크기','',0,10,1,''],['hit','타격음 크기','내 음악에서만 나요',0,10,1,''],['arr','노트 배치',''],['nofail','탈락 없음','체력이 0이어도 계속해요'],['auto','자동 연주','구경용']];
let wait=-1;
function sets(){
  $('sets').innerHTML=SET.map(([k,n,d,a,,,u])=>`<div>${n}${d?`<small>${d}</small>`:''}</div>`+(a==null?`<button data-t="${k}" aria-pressed="${!!S[k]}">${k=='arr'?ARR[S.arr]:S[k]?'켜짐':'꺼짐'}</button>`:`<div class="step"><button data-k="${k}" data-v="-1" aria-label="${n} 줄이기">−</button><span>${S[k]}${u}</span><button data-k="${k}" data-v="1" aria-label="${n} 늘리기">+</button></div>`)).join('');
  $('kt').textContent=S.k+'키 자리 바꾸기';$('keys').innerHTML=S.keys[S.k].map((k,i)=>`<button data-n="${i}" aria-pressed="${wait==i}">${wait==i?'?':kn(k).replace(/[<&]/g,'')}</button>`).join('')}
const step=(k,v)=>{const s=SET.find(x=>x[0]==k);S[k]=clamp(Math.round((S[k]+v*s[5])*10)/10,s[3],s[4]);keep()};
deleg('sets',b=>{const k=b.dataset.t;if(k){S[k]=k=='arr'?(S.arr+1)%3:!S[k];keep()}else step(b.dataset.k,+b.dataset.v);sets()});
deleg('keys',b=>{wait=+b.dataset.n;sets();document.activeElement.blur()});
$('openset').onclick=()=>{wait=-1;sets();$('setting').hidden=false};$('closeset').onclick=()=>{wait=-1;$('setting').hidden=true;list()};
addEventListener('keydown',e=>{
  if(!$('setting').hidden){
    if(wait>=0){e.preventDefault();const k=S.keys[S.k];if(e.code!='Escape'&&e.code){const o=k.indexOf(e.code);if(o>=0)k[o]=k[wait];k[wait]=e.code;keep()}wait=-1;sets()}
    else if(e.code=='Escape')$('closeset').click();return}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(mode=='play'){const l=S.keys[G.K].indexOf(e.code);
    if(l>=0){e.preventDefault();if(!e.repeat)press(l,e.timeStamp)}
    else if(e.code=='Escape'){e.preventDefault();pause()}
    else if(e.code=='ArrowUp'||e.code=='ArrowDown'){e.preventDefault();step('speed',e.code=='ArrowUp'?1:-1)}
    return}
  if(e.repeat)return;
  if(mode=='menu'){const d={ArrowLeft:['song',SONGS.length-1,SONGS.length],ArrowRight:['song',1,SONGS.length],ArrowUp:['diff',1,4],ArrowDown:['diff',3,4]}[e.code];
    if(d){e.preventDefault();choose(d[0],(S[d[0]]+d[1]+d[2])%d[2])}
    else if(e.code=='Enter'&&!document.activeElement?.closest('#openset,#go')){e.preventDefault();start()}
    return}
  if(e.code=='KeyR'){e.preventDefault();start()}else if(e.code=='KeyQ'){e.preventDefault();show('menu')}else if(e.code=='Escape'){e.preventDefault();mode=='pause'?resume():show('menu')}
});
addEventListener('keyup',e=>{if(!G)return;const l=S.keys[G.K].indexOf(e.code);if(l>=0){if(mode=='play')e.preventDefault();release(l,e.timeStamp)}});
const touch=new Map();
cv.addEventListener('pointerdown',e=>{if(mode!='play')return;const F=field(),l=Math.floor((e.clientX-F.x)/F.lw);if(l<0||l>=G.K)return;touch.set(e.pointerId,l);press(l,e.timeStamp)});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(touch.has(e.pointerId)){if(G)release(touch.get(e.pointerId),e.timeStamp);touch.delete(e.pointerId)}});
addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();if(mode=='menu')stop()}else if(mode=='menu')preview()});
/* ---------- 내 음악 파일: 이 브라우저 안에만 저장 ---------- */
const db=new Promise((ok,no)=>{try{const q=indexedDB.open('oksang',1);q.onupgradeneeded=()=>q.result.createObjectStore('m',{keyPath:'id'});q.onsuccess=()=>ok(q.result);q.onerror=no}catch(e){no(e)}});db.catch(()=>{});
const store=async(md,f)=>{const d=await db;return new Promise((ok,no)=>{const t=d.transaction('m',md),q=f(t.objectStore('m'));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=no})};
const keepSong=({id,name,mine,on,grid,len,blob,voc,quick,fast,v})=>store('readwrite',o=>o.put({id,name,mine,on,grid,len,blob,voc,quick,fast,v}));
let adding=false;
async function addFiles(fs){
  if(adding||mode!='menu'||busy)return;fs=[...fs];if(!fs.length)return;adding=true;audio();stop();pvN++;$('go').disabled=true;const bad=[];let kept=true,n=0;
  for(const f of fs){$('info').textContent=`박자를 찾는 중… (${++n}/${fs.length}) ${f.name}`;await new Promise(r=>setTimeout(r,40));
    try{const b=await ac.decodeAudioData(await f.arrayBuffer());if(b.duration>900||b.duration<5)throw 0;
      const on=analyze(b),m={id:'my'+Date.now()+n,name:f.name.normalize('NFC').replace(/\.[^.]+$/,''),mine:true,on,grid:findGrid(on,b.duration),len:b.duration,blob:new Blob([f],{type:f.type})};
      await study(m,b);try{await keepSong(m)}catch{kept=false}
      SONGS.forEach(q=>q.buf=null);m.buf=b;SONGS.push(m);S.song=SONGS.length-1;S.sid=m.id}
    catch{bad.push(f.name)}}
  adding=false;$('go').disabled=false;keep();list();preview();
  if(bad.length)$('info').textContent=`열 수 없어요: ${bad.join(', ')} (5초~15분짜리 mp3, wav 파일만 돼요)`;
  else if(!kept)$('info').textContent='이 브라우저에 저장하지 못했어요. 창을 닫으면 다시 넣어야 해요.';
}
$('addm').onclick=()=>$('file').click();
$('file').onchange=e=>{const f=[...e.target.files];e.target.value='';addFiles(f)};
addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();addFiles(e.dataTransfer.files)});
$('delm').onclick=()=>{const b=$('delm'),s=SONGS[S.song];if(!s.mine||adding)return;if(b.textContent=='삭제'){b.textContent='정말 삭제';return}
  store('readwrite',o=>o.delete(s.id)).catch(()=>{});for(const k in best)if(k.startsWith(s.id+'-'))delete best[k];save('oksang-best',best);SONGS.splice(S.song,1);S.song=0;S.sid=SONGS[0].id;keep();list();preview()};
{const i=SONGS.findIndex(s=>s.id==S.sid);S.song=i<0?0:i}const want=S.sid;
store('readonly',o=>o.getAll()).then(a=>{const cur=SONGS[S.song].id;SONGS.splice(4,0,...a);let i=-1;if(S.sid==want&&mode=='menu')i=SONGS.findIndex(s=>s.id==want);if(i<0)i=SONGS.findIndex(s=>s.id==cur);S.song=i;if(mode=='menu'&&!adding)list()}).catch(()=>{});
list();frame();
}
