/* ===================== NÚCLEO ===================== */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rnd=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const uid=()=>Math.random().toString(36).slice(2,10);
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const clean=(s,n=18)=>String(s||'').replace(/[\u0000-\u001f<>]/g,'').trim().slice(0,n);
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function mkStore(get){return{get(k,d){try{const v=get().getItem('mg.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{get().setItem('mg.'+k,JSON.stringify(v))}catch(e){}},del(k){try{get().removeItem('mg.'+k)}catch(e){}}}}
const LS=mkStore(()=>localStorage),SS=mkStore(()=>sessionStorage);
const ME={id:SS.get('pid',null),name:LS.get('name',''),f:LS.get('face',null)};
if(ME.f==null){ME.f=Math.floor(Math.random()*1e6);LS.set('face',ME.f)}
let KEY=SS.get('key',null);if(!KEY){KEY=uid()+uid();SS.set('key',KEY)}
if(!ME.id){ME.id=uid();SS.set('pid',ME.id)}
const GAMES={};const GAME_ORDER=['cidade','naopode','quem','duvido','botao'];

/* cartas que a turma ainda não viu saem primeiro */
const seenC={};const seenMap=k=>seenC[k]||(seenC[k]=LS.get('seen_'+k,{}));
const fresh=(k,ids)=>{const m=seenMap(k);return shuffle(ids).sort((a,b)=>(m[a]||0)-(m[b]||0))};
const used=(k,i)=>{const m=seenMap(k);m[i]=(m[i]||0)+1;LS.set('seen_'+k,m)};

/* ---------- som e vibração ---------- */
const Snd={ctx:null,vol:LS.get('vol',0.8),
 unlock(){try{if(!this.ctx)this.ctx=new(window.AudioContext||window.webkitAudioContext)();if(this.ctx.state==='suspended')this.ctx.resume().catch(()=>{})}catch(e){}},
 tone(f,d=.12,type='sine',v=1,delay=0){const c=this.ctx;if(!c||!this.vol)return;const t=c.currentTime+delay,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.25*this.vol*v,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(c.destination);o.start(t);o.stop(t+d+.03)},
 beep(){this.tone(880,.09,'square',.5)},ok(){this.tone(660,.1);this.tone(990,.16,'sine',1,.09)},bad(){this.tone(170,.4,'sawtooth',.8)},
 alarm(){for(let i=0;i<4;i++)this.tone(i%2?440:620,.2,'square',.8,i*.22)},whistle(){this.tone(2300,.18,'sine',.7);this.tone(2300,.45,'sine',.7,.22)},
 gavel(){this.tone(120,.16,'square',1);this.tone(90,.2,'square',1,.24)},night(){[392,330,262,196].forEach((f,i)=>this.tone(f,.5,'sine',.8,i*.22))},morning(){[523,659,784].forEach((f,i)=>this.tone(f,.4,'triangle',.7,i*.16))},
 drum(n=9){for(let i=0;i<n;i++)this.tone(110+(i%2)*14,.07,'triangle',.7,i*.13)},tick(){this.tone(1200,.03,'square',.25)},paper(){[900,700,1100].forEach((f,i)=>this.tone(f,.04,'sawtooth',.18,i*.05))},crowd(){const c=this.ctx;if(!c||!this.vol)return;const d=1.6,b=c.createBuffer(1,c.sampleRate*d,c.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*Math.min(1,i/6000)*(1-i/a.length);const s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=900;f.Q.value=.6;g.gain.value=.35*this.vol;s.connect(f).connect(g).connect(c.destination);s.start()},
 goal(){[523,659,784,1046].forEach((f,i)=>this.tone(f,.22,'triangle',1,i*.12))},tap(){this.tone(520,.05,'triangle',.4)}};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
document.addEventListener('pointerdown',()=>Snd.unlock(),{capture:true});

/* ---------- transportes de rede ----------
   Todos falam a mesma língua: cada aparelho publica um objeto de "presença".
   Anfitrião: {r:'h', s: estado do jogo}. Jogador: {r:'c', a: últimas ações}. */
function roomT(room){let r=null,h={};
 return{kind:'room',label:'Sala ao vivo',
  async open(code,hd){h=hd;r=await room.join('mg-'+code.toLowerCase());
   r.onPeers(ch=>{const hs=[],cs=[];for(const p of ch.peers){if(p.sameTab)continue;const o=p.presence||{};if(o.r==='h')hs.push(o);else if(o.r==='c')cs.push(o)}h.peers(hs,cs)},e=>h.err&&h.err(e));
   r.onConnection(c=>h.conn&&h.conn(c))},
  set(o){if(r)r.presence(o).catch(e=>console.warn('presence',e&&e.code,e&&e.message))},
  close(){if(r)r.leave().catch(()=>{});r=null}}}
function peerT(){let peer=null,h={},conns=new Map(),last=null,hc=null,role='',code='',closed=false;const PFX='marcelogames-v1-';
 const emitC=()=>h.peers([],[...conns.values()]);
 function connect(){if(closed||!peer||peer.destroyed)return;hc=peer.connect(PFX+code,{reliable:true});
  hc.on('open',()=>{h.conn&&h.conn(true);if(last)hc.send(last)});hc.on('data',d=>{if(d&&d.r==='h')h.peers([d],[])});
  hc.on('close',()=>{h.peers([],[]);h.conn&&h.conn(false);setTimeout(connect,2000)})}
 return{kind:'peer',label:'Internet (P2P)',
  open(c,hd,rl){h=hd;role=rl;code=c;closed=false;return new Promise((res,rej)=>{let done=false;const fail=e=>{if(!done){done=true;try{peer&&peer.destroy()}catch(x){}rej(e)}};
   setTimeout(()=>fail(new Error('timeout')),9000);
   try{peer=rl==='host'?new Peer(PFX+c):new Peer()}catch(e){fail(e);return}
   peer.on('open',()=>{if(done)return;done=true;res();if(rl==='client')connect();else h.conn&&h.conn(true)});
   peer.on('error',e=>{console.warn('peer',e.type);if(!done)fail(e);else if(rl==='client'&&e.type==='peer-unavailable')setTimeout(connect,2500)});
   peer.on('connection',cn=>{cn.on('data',d=>{if(d&&d.r==='c'){conns.set(cn,d);emitC()}});cn.on('open',()=>{if(last)cn.send(last)});cn.on('close',()=>{conns.delete(cn);emitC()})});
   peer.on('disconnected',()=>{try{if(!closed)peer.reconnect()}catch(e){}})})},
  set(o){last=o;if(role==='host'){for(const cn of conns.keys())if(cn.open)try{cn.send(o)}catch(e){}}else if(hc&&hc.open)try{hc.send(o)}catch(e){}},
  close(){closed=true;try{peer&&peer.destroy()}catch(e){}conns.clear();peer=null}}}
function wsT(){let ws=null,h={},last=null,role='',code='',closed=false,ok=false,cs=new Map(),seen=0,iv=null,wait=600;
 const url=()=>(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws?room='+code+'&role='+(role==='host'?'h':'c')+'&id='+encodeURIComponent(ME.id)+'&k='+KEY;
 const say=o=>{if(ws&&ws.readyState===1)try{ws.send(JSON.stringify(o))}catch(e){}};
 return{kind:'ws',label:'Sala online',
  open(c,hd,rl){h=hd;role=rl;code=c;closed=false;ok=false;cs.clear();return new Promise((res,rej)=>{let done=false;const fail=t=>{if(done)return;done=true;closed=true;clearInterval(iv);try{ws&&ws.close()}catch(e){}rej(Object.assign(new Error(t),{type:t}))};
   setTimeout(()=>fail('timeout'),9000);
   const go=()=>{if(closed)return;const w=ws=new WebSocket(url());
    w.onopen=()=>{seen=Date.now()};
    w.onmessage=e=>{if(w!==ws)return;seen=Date.now();if(e.data==='q')return;let m;try{m=JSON.parse(e.data)}catch(x){return}
     if(m.e){if(m.e==='taken')fail('unavailable-id');return}
     if(m.ok){ok=true;wait=600;cs.clear();if(!done){done=true;res()}h.conn&&h.conn(true);if(last)say({p:last});return}
     if('h'in m)h.peers(m.h?[m.h]:[],[]);
     if(m.c){cs.set(m.id,m.c);h.peers([],[...cs.values()])}
     if(m.x){cs.delete(m.x);h.peers([],[...cs.values()])}};
    w.onclose=()=>{if(w!==ws||closed)return;if(ok){ok=false;h.conn&&h.conn(false)}setTimeout(go,wait);wait=Math.min(wait*1.7,5000)}};
   go();clearInterval(iv);iv=setInterval(()=>{if(closed)return;if(ws&&ws.readyState===1){if(Date.now()-seen>25000){try{ws.close()}catch(e){}const f=ws.onclose;ws.onclose=null;f&&f()}else ws.send('p')}},8000)})},
  set(o){last=o;say({p:o})},
  close(){closed=true;clearInterval(iv);say({bye:1});try{ws&&ws.close()}catch(e){}ws=null;cs.clear()}}}
function bcT(){let ch=null,h={},me=null,map=new Map(),iv=null;
 const emit=()=>{const now=Date.now();for(const[k,v]of map)if(now-v.at>5000)map.delete(k);const hs=[],cs=[];for(const v of map.values())(v.o.r==='h'?hs:cs).push(v.o);h.peers(hs,cs)};
 return{kind:'bc',label:'Modo teste (só este aparelho)',
  async open(code,hd){h=hd;ch=new BroadcastChannel('mg-'+code);ch.onmessage=e=>{const o=e.data;if(o&&o.id){map.set(o.r+o.id,{o,at:Date.now()});emit()}};iv=setInterval(()=>{if(me)ch.postMessage(me);emit()},1200);h.conn&&h.conn(true)},
  set(o){me=o;try{ch&&ch.postMessage(o)}catch(e){}},
  close(){clearInterval(iv);try{ch&&ch.close()}catch(e){}ch=null;me=null;map.clear()}}}
function loadScript(src){return new Promise(r=>{const s=document.createElement('script');s.src=src;s.onload=()=>r(true);s.onerror=()=>r(false);document.head.appendChild(s);setTimeout(()=>r(!!window.Peer),7000)})}
async function makeTransport(){const q=new URLSearchParams(location.search).get('net');
 if(q==='bc')return bcT();
 if(document.querySelector('meta[name=mg-server]')&&q!=='peer')return wsT();
 if(window.claude&&claude.use&&q!=='peer'){try{const room=await claude.use('room');if(room)return roomT(room)}catch(e){console.warn(e)}}
 if(window.RTCPeerConnection&&(window.Peer||await loadScript('https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js'))&&window.Peer)return peerT();
 return bcT()}
const enc=new TextEncoder();

/* ---------- sala online ---------- */
const Net={T:null,role:'',code:'',G:null,skew:0,acts:[],seq:0,last:{},ht:0,conn:false,lostAt:0,hostLost:false,iv:null,busy:false,
 now(){return Date.now()+this.skew},
 code4(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ';let s='';for(let i=0;i<4;i++)s+=A[rnd(A.length)];return s},
 async open(role){this.T=this.T||await makeTransport();const hd=role==='host'?{peers:(h,c)=>this.hostPeers(c),conn:c=>{this.conn=c;App.render()}}:{peers:h=>this.clientPeers(h),conn:c=>{this.conn=c;App.render()}};
  for(let tries=0;tries<3;tries++){try{await this.T.open(this.code,hd,role);return true}catch(e){console.warn('open',e);
   if(this.T.kind==='peer'&&e&&e.type==='unavailable-id'&&role==='host'){this.code=this.code4();if(this.G)this.G.code=this.code;continue}
   if(this.T.kind==='ws'){toast('Sem conexão com a sala. Confira a internet e tente de novo.');this.leave();return false}
   if(this.T.kind!=='bc'){this.T=bcT();toast('Sem conexão pela internet. Usando o modo teste, que só funciona entre abas deste aparelho.');continue}throw e}}},
 async host(gid,resume){if(this.busy)return;this.busy=true;try{this.leave(true);this.role='host';this.ht=Date.now();this.code=resume?resume.code:this.code4();
  this.G=resume||{v:0,t:0,code:this.code,host:ME.id,ph:'lobby',game:gid,cfg:GAMES[gid].cfg0(),players:[{id:ME.id,n:ME.name||'Anfitrião',f:ME.f,on:1}],g:null};
  this.last={};S.scr='lobby';App.render();if(await this.open('host')===false)return;this.G.code=this.code;this.publish();SS.set('in',{c:this.code,r:'h'});
  this.iv=setInterval(()=>this.hostTick(),400)}finally{this.busy=false}},
 async join(code){if(this.busy)return;this.busy=true;try{this.leave(true);this.role='client';this.code=code.toUpperCase();this.G=null;this.lostAt=Date.now();this.hostLost=false;
  S.scr='lobby';App.render();if(await this.open('client')===false)return;this.push();SS.set('in',{c:this.code,r:'c'});
  this.iv=setInterval(()=>{const l=!!(this.lostAt&&Date.now()-this.lostAt>6000);if(l!==this.hostLost){this.hostLost=l;App.render()}this.push()},3000)}finally{this.busy=false}},
 leave(silent){clearInterval(this.iv);this.iv=null;if(this.T)try{this.T.close()}catch(e){}this.T=null;if(this.role==='host'&&!silent)SS.del('hostG');if(!silent){SS.del('in');S.joinCode=''}this.role='';this.G=null;this.acts=[];this.skew=0;this.hostLost=false;if(!silent){S.scr='home';App.render()}},
 push(){if(this.T&&this.role==='client')this.T.set({r:'c',id:ME.id,n:ME.name||'Jogador',f:ME.f,code:this.code,a:this.acts})},
 send(a){if(this.role==='host'){this.handle(ME.id,a);this.publish();return}
  this.seq=Math.max(this.seq+1,Date.now());this.acts.push({q:this.seq,x:a});if(this.acts.length>8)this.acts.shift();this.push()},
 publish(){const G=this.G;if(!G||!this.T)return;G.v++;G.t=Date.now();let o={r:'h',id:ME.id,n:ME.name,code:this.code,ht:this.ht,s:JSON.parse(JSON.stringify(G))};
  const size=enc.encode(JSON.stringify(o)).length;if(size>4000)console.warn('estado grande',size);
  this.T.set(o);SS.set('hostG',G);App.onState()},
 uniq(n,id){const t=x=>this.G.players.some(p=>p.id!==id&&p.n.toLowerCase()===x.toLowerCase());if(!t(n))return n;for(let i=2;i<40;i++){const m=n.slice(0,15)+' '+i;if(!t(m))return m}return n},
 hostPeers(cs){const G=this.G;if(!G)return;let ch=false;const seen=new Set();
  for(const c of cs){if(!c||!c.id||c.code!==this.code||(G.kick||[]).includes(c.id))continue;seen.add(c.id);let p=G.players.find(x=>x.id===c.id);
   if(!p){if(G.players.length>=30)continue;p={id:String(c.id).slice(0,24),n:this.uniq(clean(c.n)||'Jogador',c.id),rn:clean(c.n),f:c.f|0,on:1};if(G.ph!=='lobby')p.spec=1;G.players.push(p);ch=true}
   if((c.f|0)!==p.f){p.f=c.f|0;ch=true}
   if(!p.on){p.on=1;ch=true}const n=clean(c.n);if(n&&n!==p.rn){p.rn=n;p.n=this.uniq(n,c.id);ch=true}
   for(const a of(Array.isArray(c.a)?c.a:[]))if(a&&a.q>(this.last[c.id]||0)){this.last[c.id]=a.q;try{this.handle(c.id,a.x)}catch(e){console.error(e)}ch=true}}
  for(const p of G.players)if(p.id!==ME.id&&p.on&&!seen.has(p.id)){p.on=0;ch=true}
  if(G.ph==='lobby'){const n=G.players.length;G.players=G.players.filter(p=>p.on||p.id===ME.id);if(n!==G.players.length)ch=true}
  if(ch)this.publish()},
 kicked(G){if((G.kick||[]).includes(ME.id)){this.leave();toast('O anfitrião tirou você da sala.');return true}return false},
 clientPeers(hs){const hp=hs.filter(p=>p.code===this.code&&p.s).sort((a,b)=>a.ht-b.ht)[0];
  if(!hp){if(!this.lostAt)this.lostAt=Date.now();return}this.lostAt=0;if(this.hostLost){this.hostLost=false}if(this.kicked(hp.s))return;
  const G=hp.s;if(this.G&&G.v===this.G.v&&G.t===this.G.t)return;this.skew=G.t-Date.now();this.G=G;App.onState()},
 handle(pid,a){const G=this.G;if(!a||typeof a!=='object')return;const H=pid===G.host;
  switch(a.k){
   case 'L.game':if(H&&G.ph==='lobby'&&GAMES[a.v]&&G.game!==a.v){G.game=a.v;G.cfg=GAMES[a.v].cfg0()}break;
   case 'L.cfg':if(H&&G.ph==='lobby'&&typeof a.f==='string')G.cfg[a.f]=a.v;break;
   case 'L.start':if(H&&G.ph==='lobby'&&GAMES[G.game].canStart(G)===true){G.gn=(G.gn||0)+1;for(const p of G.players)delete p.spec;G.g=GAMES[G.game].init(G);G.ph='game'}break;
   case 'L.lobby':if(H){G.ph='lobby';G.g=null;G.players=G.players.filter(p=>p.on||p.id===ME.id);for(const p of G.players)delete p.spec}break;
   case 'L.kick':if(H&&a.id!==ME.id&&G.ph==='lobby'){G.players=G.players.filter(p=>p.id!==a.id);(G.kick=G.kick||[]).push(a.id)}break;
   default:if(G.ph==='game'&&G.g)GAMES[G.game].act(G.g,pid,a,G)}},
 hostTick(){const G=this.G;if(!G||G.ph!=='game'||!G.g)return;const gm=GAMES[G.game];if(gm.tick&&gm.tick(G.g,Date.now(),G))this.publish()}};
const pname=(G,id)=>{const p=G&&G.players.find(x=>x.id===id);return p?p.n:'?'};

/* ---------- interface ---------- */
const S={scr:'home',open:null,gid:null,joinCode:'',L:null,show:{},toast:''};
const ACT={};
let toastT=0;function toast(m){S.toast=m;App.render();clearTimeout(toastT);toastT=setTimeout(()=>{S.toast='';App.render()},4200)}

function seg(f,opts,cur,on=true){return `<div class="seg" role="group">${opts.map(([v,l])=>`<button type="button" class="${JSON.stringify(v)===JSON.stringify(cur)?'on':''}" ${on?`data-a="cfg" data-f="${f}" data-v='${esc(JSON.stringify(v))}'`:'disabled'}>${esc(l)}</button>`).join('')}</div>`}
function chips(f,opts,cur,on=true){cur=cur||[];return `<div class="chips">${opts.map(([v,l])=>`<button type="button" class="chip ${cur.includes(v)?'on':''}" ${on?`data-a="cfga" data-f="${f}" data-v="${esc(v)}"`:'disabled'}>${CATI[v]?catIcon(v):''}${esc(l)}</button>`).join('')}</div>`}
const row=(l,c)=>`<div class="opt"><span class="ol">${l}</span>${c}</div>`;
function curCfg(){return S.scr==='lobby'?(Net.G&&Net.G.cfg):(S.L&&S.L.cfg)}
function setCfg(f,v){if(S.scr==='lobby'){if(Net.role==='host')Net.send({k:'L.cfg',f,v})}else if(S.L){S.L.cfg[f]=v;App.render()}}
ACT.cfg=(v,el)=>setCfg(el.dataset.f,JSON.parse(v));
ACT.cfga=(v,el)=>{const c=curCfg();if(!c)return;const f=el.dataset.f;let a=(c[f]||[]).slice();a=a.includes(v)?a.filter(x=>x!==v):a.concat([v]);if(!a.length&&(S.scr==='lobby'?Net.G.game:S.gid)==='quem')return toast('Escolha pelo menos uma categoria.');setCfg(f,a)};

const timer=(end,{beep=1,big=0,cls=''}={})=>`<span class="tm ${big?'big':''} ${cls}" data-end="${end}" data-beep="${beep}">${fmt(end-nowAny())}</span>`;
const ring=(end,tot,cls='')=>`<div class="ring ${cls}" data-end="${end}" data-tot="${tot}" style="--p:${Math.max(0,Math.min(1,(end-nowAny())/tot))}"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44"/><circle class="p" cx="50" cy="50" r="44" pathLength="1"/></svg>${timer(end)}</div>`;
const nowAny=()=>S.scr==='local'?Date.now():Net.now();
// relógio único: atualiza cronômetros, bipa nos 10 s finais, chama tick local
const beeped={};
setInterval(()=>{const now=nowAny();
 for(const el of document.querySelectorAll('.tm[data-end]')){const end=+el.dataset.end;if(!end)continue;const rem=end-now;el.textContent=fmt(rem);const s=Math.ceil(rem/1000);el.classList.toggle('hot',s<=10&&s>0);
  if(el.dataset.beep==='1'){const k=end+'';if(s<=10&&s>0&&beeped[k]!==s){beeped[k]=s;Snd.beep();if(s<=3)vib(60)}else if(s<=0&&beeped[k]!==0&&rem>-2500){beeped[k]=0;Snd.alarm();vib([200,80,200])}}}
 for(const el of document.querySelectorAll('.ring[data-end]')){const r=Math.max(0,Math.min(1,(+el.dataset.end-now)/+el.dataset.tot));el.style.setProperty('--p',r);el.classList.toggle('hot',+el.dataset.end-now<=10000)}
 if(S.scr==='local'&&S.gid&&GAMES[S.gid].ltick)GAMES[S.gid].ltick(now)},200);

const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="14" width="52" height="36" rx="18" fill="var(--acc)"/><circle cx="22" cy="32" r="7" fill="var(--bg)"/><rect x="19" y="24" width="6" height="16" rx="2" fill="var(--acc)"/><rect x="14" y="29" width="16" height="6" rx="2" fill="var(--acc)"/><circle cx="42" cy="28" r="3.5" fill="var(--bg)"/><circle cx="48" cy="35" r="3.5" fill="var(--bg)"/></svg>`;

/* Atualiza a tela sem recriar o que não mudou: mantém teclado aberto, foco, listas abertas e animações. */
const mkey=n=>n.dataset?(n.dataset.k||n.id||''):'';
function morph(a,b){const bs=[...b.childNodes];let x=a.firstChild;
 for(const y of bs){if(!x){a.appendChild(y);continue}
  if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||mkey(x)!==mkey(y)){const nx=x.nextSibling;a.replaceChild(y,x);x=nx;continue}
  if(x.nodeType===3){if(x.data!==y.data)x.data=y.data}
  else if(x.nodeType===1&&!x.hasAttribute('data-keep')){
   for(const at of[...x.attributes])if(!y.hasAttribute(at.name)&&!(x.nodeName==='DETAILS'&&at.name==='open'))x.removeAttribute(at.name);
   for(const at of y.attributes)if(x.getAttribute(at.name)!==at.value&&!(x.nodeName==='DETAILS'&&at.name==='open'))x.setAttribute(at.name,at.value);
   if(x.nodeName==='INPUT'){if(x!==document.activeElement||y.value==='')if(x.value!==y.value)x.value=y.value}
   else if(x.nodeName==='TEXTAREA'){if(x!==document.activeElement&&x.value!==y.value)x.value=y.value}
   else if(x.nodeName==='SELECT'){morph(x,y);const o=y.querySelector('option[selected]');x.value=o?o.value:y.value}
   else morph(x,y)}
  x=x.nextSibling}
 while(x){const nx=x.nextSibling;a.removeChild(x);x=nx}}

const App={
 view(){
  if(S.scr==='home')return homeView();
  if(S.scr==='local')return localShell();
  if(S.scr==='lobby')return onlineShell();
  return homeView()},
 render(force){const app=$('#app');if(!app)return;
  const g=S.scr==='local'?S.gid:(S.scr==='lobby'&&Net.G&&Net.G.ph==='game'?Net.G.game:'');document.body.dataset.g=g||'';
  const gm=g&&GAMES[g];const tw=$('#toast');if(tw){tw.textContent=S.toast;tw.className=S.toast?'toast':'toast off'}
  if(!force&&!S.help&&gm&&gm.live&&gm.live()){return}
  {const nm=(Net.G?Net.G.gn:0)+S.scr;if(this.newMatch!==nm){this.newMatch=nm;S.show={}}}
  let html;try{html=this.view()}catch(e){console.error(e);html=`<main class="band"><h2>Ops, algo deu errado</h2><p class="muted">${esc(e.message)}</p><button class="btn" data-a="home">Voltar ao início</button></main>`}
  const NG=Net.G,L=S.L;
  const key=S.scr+'|'+(S.scr==='lobby'?(NG?NG.ph+(NG.gn||0)+(NG.g?NG.g.ph+(NG.ph==='game'&&GAMES[NG.game].key?GAMES[NG.game].key(NG.g):''):''):'-'):'')+(S.scr==='local'&&L?S.gid+L.ph+(L.g?L.g.ph:'')+(L.peek??'')+(L.st??'')+(L.i??''):'');
  const t=document.createElement('template');t.innerHTML=html+helpSheet();const mk=t.content.querySelector('main');if(mk)mk.dataset.k=key;
  const swap=key!==this.lastKey;if(swap&&mk&&this.lastKey!==undefined)mk.classList.add('enter');
  morph(app,t.content);
  if(swap){const first=this.lastKey===undefined;this.lastKey=key;if(!first)window.scrollTo(0,0);if(app.querySelector('[data-win]'))setTimeout(confetti,250)}
  if(S.scr==='local'&&L&&L.ph!=='setup')LS.set('keep',{at:Date.now(),gid:S.gid,L});
  if(gm&&gm.after)gm.after()},
 onState(){const G=Net.G;if(G&&G.ph==='game'&&GAMES[G.game].onState)GAMES[G.game].onState(G);this.render()}};

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(!el||el.disabled)return;const f=ACT[el.dataset.a];if(f){e.preventDefault();try{f(el.dataset.v,el,e)}catch(err){console.error(err);toast('Erro: '+err.message)}}});
document.addEventListener('input',e=>{const el=e.target;const k=el.dataset&&el.dataset.inp;if(!k)return;
 if(k==='name'){ME.name=clean(el.value);LS.set('name',ME.name);if(Net.role==='client')Net.push()}
 else if(k==='join'){S.joinCode=el.value.toUpperCase().replace(/[^A-Za-z]/g,'').slice(0,4);el.value=S.joinCode}
 else S.show['inp_'+k]=el.value});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.dataset){const k=e.target.dataset.inp;if(k==='join')ACT.join();const sb=e.target.dataset.enter;if(sb&&ACT[sb])ACT[sb](e.target.value,e.target)}});

