/* ===================== BRASILEIRÃO DE BOTÃO ===================== */
const BF={W:600,H:900,R:25,RB:12,RK:31,GW:180,AW:300,AH:130,FR:.9875,FRB:.9915,FRK:.975,E:.86,EW:.78,MAXV:1500,DT:1/120};
const BT_FORM=[[300,858],[150,705],[450,705],[300,615],[170,540],[430,540]];
const btTeamOf=i=>i<6?0:1;
const btMult=(g,i)=>{const t=btTeam(i<6?g.ta:g.tb);return(.9+t.r*.04)*(i%6===3?1.1:1)};
function btForm(g){const pc=[];for(let t=0;t<2;t++)for(const[x,y]of BT_FORM)pc.push(t?[BF.W-x,BF.H-y]:[x,y]);pc.push([300,450]);
 for(let i=0;i<12;i++)if(g.out[i])pc[i]=[-999,-999];g.pc=pc}
function btBodies(pc,out){return pc.map((p,i)=>({x:p[0],y:p[1],vx:0,vy:0,i,r:i===12?BF.RB:i%6===0?BF.RK:BF.R,m:i===12?.45:i%6===0?2.4:1,out:i<12&&!!out[i]}))}
function btStep(B,ev){const dt=BF.DT,W=BF.W,H=BF.H,L=W/2-BF.GW/2,Rr=W/2+BF.GW/2;
 for(const b of B){if(b.out)continue;b.x+=b.vx*dt;b.y+=b.vy*dt}
 for(let i=0;i<B.length;i++){const a=B[i];if(a.out)continue;for(let j=i+1;j<B.length;j++){const b=B[j];if(b.out)continue;
  const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r,d2=dx*dx+dy*dy;if(d2>=rr*rr||d2===0)continue;const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=rr-d,im=1/a.m+1/b.m;
  a.x-=nx*ov*(1/a.m)/im;a.y-=ny*ov*(1/a.m)/im;b.x+=nx*ov*(1/b.m)/im;b.y+=ny*ov*(1/b.m)/im;
  const vn=(b.vx-a.vx)*nx+(b.vy-a.vy)*ny;if(vn<0){if(ev.fxs&&vn<-50)ev.fxs.push([a.x+nx*a.r,a.y+ny*a.r,-vn]);const J=-(1+BF.E)*vn/im;a.vx-=J*nx/a.m;a.vy-=J*ny/a.m;b.vx+=J*nx/b.m;b.vy+=J*ny/b.m}
  if(ev.first==null&&(i===ev.s||j===ev.s)){const o=i===ev.s?j:i;if(o===12){ev.first='ball'}else if(btTeamOf(o)!==btTeamOf(ev.s)){ev.first='opp';ev.fx=(a.x+b.x)/2;ev.fy=(a.y+b.y)/2;ev.victim=o}}}}
 for(const b of B){if(b.out)continue;const ball=b.i===12;
  if(b.x<b.r){b.x=b.r;b.vx=-b.vx*BF.EW}if(b.x>W-b.r){b.x=W-b.r;b.vx=-b.vx*BF.EW}
  const mouth=ball&&b.x-b.r>=L&&b.x+b.r<=Rr;
  if(mouth){if(b.y+b.r<0&&!ev.goal)ev.goal=1;if(b.y-b.r>H&&!ev.goal)ev.goal=2;}
  else{if(b.y<b.r){b.y=b.r;b.vy=-b.vy*BF.EW}if(b.y>H-b.r){b.y=H-b.r;b.vy=-b.vy*BF.EW}}
  if(b.i===0||b.i===6){const x0=W/2-BF.AW/2+b.r,x1=W/2+BF.AW/2-b.r,y0=b.i===0?H-BF.AH+b.r:b.r,y1=b.i===0?H-b.r:BF.AH-b.r;
   if(b.x<x0){b.x=x0;b.vx=0}if(b.x>x1){b.x=x1;b.vx=0}if(b.y<y0){b.y=y0;b.vy=0}if(b.y>y1){b.y=y1;b.vy=0}}
  const f=ball?BF.FRB:b.i%6===0?BF.FRK:BF.FR;b.vx*=f;b.vy*=f;if(b.vx*b.vx+b.vy*b.vy<16){b.vx=0;b.vy=0}}
 return B.every(b=>b.out||(b.vx===0&&b.vy===0))}
const btQ=v=>Math.round(v*100)/100;
function btSim(pc,out,s,vx,vy){const B=btBodies(pc,out);B[s].vx=vx;B[s].vy=vy;const ev={s,first:null,goal:0};let n=0;while(n<4000){n++;if(btStep(B,ev)||ev.goal)break}
 return{pc:B.map(b=>b.out?[-999,-999]:[btQ(b.x),btQ(b.y)]),ev}}
function btInit(cfg,now){const g={ph:'play',ta:cfg.a,tb:cfg.b,fmt:cfg.fmt,gl:cfg.gl||3,sc:[0,0],pos:rnd(2),tc:0,n:0,fc:Array(12).fill(0),yc:Array(12).fill(0),out:Array(12).fill(0),st:[[0,0,0],[0,0,0]],shot:null,msg:null,end:cfg.fmt==='tempo'?now+cfg.min*60000:0};btForm(g);return g}
function btMsg(g,t,x){g.msg={n:(g.msg?g.msg.n:0)+1,t,x}}
function btShoot(g,s,vx,vy,now){if(g.ph!=='play'||g.out[s]||btTeamOf(s)!==g.pos)return false;const sp=Math.sqrt(vx*vx+vy*vy),mx=BF.MAXV*btMult(g,s)*1.001;if(!(sp>0))return false;if(sp>mx){vx*=mx/sp;vy*=mx/sp}
 const from=g.pc.map(p=>p.slice());vx=btQ(vx);vy=btQ(vy);const r=btSim(from,g.out,s,vx,vy);g.n++;g.shot={n:g.n,s,vx:btQ(vx),vy:btQ(vy),from};g.pc=r.pc;if(g.st)g.st[g.pos][0]++;const ev=r.ev,T=g.pos,O=1-T,tn=t=>btTeam(t?g.tb:g.ta).s;
 if(ev.goal){const sc=ev.goal===1?0:1;g.sc[sc]++;btMsg(g,'gol',`GOOOL ${btDo(tn(sc))}!`);btForm(g);g.pos=1-sc;g.tc=0;if(g.fmt==='gols'&&g.sc[sc]>=g.gl)g.ph='end';return true}
 if(ev.first==='opp'){g.fc[s]++;if(g.st)g.st[T][1]++;let txt='Falta!',t='falta';
  if(g.yc[s]>=1&&g.fc[s]>=3){g.out[s]=1;g.pc[s]=[-999,-999];txt='Cartão vermelho! Botão expulso.';t='verm';if(g.st)g.st[T][2]++}
  else if(g.yc[s]===0&&(g.fc[s]>=2||Math.random()<.3)){g.yc[s]=1;txt='Falta e cartão amarelo!';t='amar';if(g.st)g.st[T][2]++}
  const inOwn=T===0?ev.fy>BF.H-BF.AH&&Math.abs(ev.fx-300)<BF.AW/2:ev.fy<BF.AH&&Math.abs(ev.fx-300)<BF.AW/2;
  if(inOwn){const sy=T===0?BF.H-95:95,dir=T===0?-1:1;g.pc[12]=[300,sy];for(let i=0;i<12;i++){if(g.out[i]||i===(T===0?0:6))continue;const p=g.pc[i];if(Math.abs(p[0]-300)<BF.AW/2+BF.R&&(T===0?p[1]>BF.H-BF.AH-BF.R:p[1]<BF.AH+BF.R))p[1]=T===0?BF.H-BF.AH-BF.R-4:BF.AH+BF.R+4}
   const st=O===0?3:9;if(!g.out[st])g.pc[st]=[300,sy+dir*(-48)];txt='Pênalti! '+txt;t='pen'}
  g.pos=O;g.tc=0;btMsg(g,t,txt);return true}
 if(ev.first==='ball'){g.tc++;if(g.tc>=3){g.pos=O;g.tc=0;btMsg(g,'vez',`3 toques. Bola ${btDo(tn(O))}`)}else g.msg=g.msg&&{...g.msg,t:'',x:''}}
 else{g.pos=O;g.tc=0;btMsg(g,'vez',`Errou a bola. Vez ${btDo(tn(O))}`)}return true}
function btCpu(g,lvl){const T=g.pos,ball=g.pc[12],gx=300,gy=T===0?-20:BF.H+20;let dx=gx-ball[0],dy=gy-ball[1],dl=Math.hypot(dx,dy);dx/=dl;dy/=dl;
 const cx=ball[0]-dx*(BF.R+BF.RB-2),cy=ball[1]-dy*(BF.R+BF.RB-2);let best=null,bc=1e9;
 for(let k=0;k<6;k++){const i=T*6+k;if(g.out[i])continue;const p=g.pc[i];const vx=cx-p[0],vy=cy-p[1],d=Math.hypot(vx,vy);if(d<1)continue;const al=(vx*dx+vy*dy)/d;const c=d+(1-al)*320+(k===0?260:0);if(c<bc){bc=c;best={i,vx,vy,d}}}
 if(!best){const i=T*6+[1,2,3,4,5,0].find(k=>!g.out[T*6+k]);return{i,vx:0,vy:T?400:-400}}
 const noise=[.16,.08,.035][lvl-1]||.08;const a=Math.atan2(best.vy,best.vx)+(Math.random()*2-1)*noise;const sp=Math.min(BF.MAXV*btMult(g,best.i),380+best.d*2.6)*(1+(Math.random()*2-1)*noise);
 return{i:best.i,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp}}

/* ---- botões dos times ---- */
const btStars=n=>`<span class="stars" aria-label="${n} estrelas">${[1,2,3,4,5].map(k=>`<i class="${k<=n?'on':''}"></i>`).join('')}</span>`;
const btPatSvg=t=>t.p==='v'?[-14,0,14].map(x=>`<rect x="${x-3.5}" y="-24" width="7" height="48" fill="${t.c2}"/>`).join(''):t.p==='h'?[-14,0,14].map(y=>`<rect x="-24" y="${y-3.5}" width="48" height="7" fill="${t.c2}"/>`).join(''):t.p==='d'?`<path d="M-24 -10L10 -24h14L-10 24h-14z" fill="${t.c2}"/>`:'';
const btDisc=(t,cls='')=>`<svg class="disc ${cls}" viewBox="-34 -34 68 70" aria-hidden="true"><ellipse cx="1.500" cy="4" rx="30" ry="29" fill="#000" opacity=".3"/><circle r="30" fill="${t.c2}"/><circle r="30" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="1.500"/><clipPath id="ck-${t.id}"><circle r="23"/></clipPath><g clip-path="url(#ck-${t.id})"><circle r="23" fill="${t.c1}"/>${btPatSvg(t)}<rect x="-23" y="-8.500" width="46" height="17" fill="${t.c1}"/></g><circle r="23" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="1.500"/><text y="5" text-anchor="middle" font-family="Bungee" font-size="14" fill="${t.tx}">${t.s}</text><path d="M-20 -12a24 24 0 0 1 24 -11" stroke="#fff" stroke-opacity=".6" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
function btPick(c,on){const copa=c.mode==='copa',slot=copa?'a':(S.show.btSlot||'a');
 const sl=f=>{const t=btTeam(c[f]);return `<button class="slot ${on&&slot===f?'on':''}" data-a="bt.slot" data-v="${f}" ${on&&!copa?'':'disabled'} aria-pressed="${slot===f}">${btDisc(t)}<b>${esc(t.n)}</b>${btStars(t.r)}</button>`};
 return `<div class="slots ${copa?'one':''}">${sl('a')}${copa?'':`<span class="vs">×</span>${sl('b')}`}</div>${on?`<div class="teams" role="group" aria-label="Escolher time">${BT_TEAMS.map(t=>`<button data-a="bt.team" data-v="${t.id}" class="${c[slot]===t.id?'on':''} ${!copa&&c[slot==='a'?'b':'a']===t.id?'other':''}" aria-label="${esc(t.n)}, ${t.r} estrelas" title="${esc(t.n)}">${btDisc(t)}</button>`).join('')}</div>`:''}`}
ACT['bt.slot']=v=>{S.show.btSlot=v;App.render()};
ACT['bt.team']=v=>{const c=curCfg();if(!c)return;const f=c.mode==='copa'?'a':(S.show.btSlot||'a'),o=f==='a'?'b':'a';Snd.tap();if(c.mode!=='copa'&&c[o]===v)return toast('Esse time já está do outro lado.');if(f==='a')S.show.btSlot='b';setCfg(f,v)};

/* ---- desenho e controle ---- */
const BV={cv:null,ctx:null,anim:null,shown:0,flip:false,drag:null,raf:0,scale:1,ox:0,oy:0,msgN:0,msgUntil:0,cpuT:0,hold:0,hp:null,tw:null,trail:[],sparks:[],shake:0,bg:null,spr:{}};
function btReset(){Object.assign(BV,{shown:0,anim:null,msgN:0,msgUntil:0,cpuT:0,hold:0,hp:null,tw:null,trail:[],sparks:[],drag:null,shake:0})}
function btG(){return S.scr==='local'?S.L&&S.gid==='botao'&&S.L.g:Net.G&&Net.G.ph==='game'&&Net.G.game==='botao'&&Net.G.g}
const btBusy=()=>!!(BV.anim||BV.hold||BV.tw);
function btMySide(){if(S.scr==='local'){const L=S.L;if(L.cfg.cpu)return 0;return btBusy()||!L.g?-2:L.g.pos}const G=Net.G;return G&&G.g&&G.g.side?G.g.side.indexOf(ME.id):-1}
function btCanShoot(){const g=btG();if(!g||g.ph!=='play'||btBusy())return false;const s=btMySide();return s===g.pos||(S.scr==='local'&&!S.L.cfg.cpu)}
const btDo=n=>(n==='Chapecoense'?'da ':'do ')+n;
function btRoot(g){return `<div id="bt-root" class="bt"><div class="bt-hud" id="bt-hud" data-keep></div><div class="bt-wrap" id="bt-wrap" data-keep><canvas id="bt-cv" aria-label="Campo de futebol de botão"></canvas><div class="bt-msg" id="bt-msg" aria-live="polite"></div></div><p class="bt-tip" id="bt-tip" data-keep>Puxe um botão para trás e solte. A mira mostra o que ele vai acertar.</p></div>`}
function btMount(){const cv=$('#bt-cv');if(!cv||cv===BV.cv)return;BV.cv=cv;BV.ctx=cv.getContext('2d');
 new ResizeObserver(()=>btResize()).observe($('#bt-wrap'));btResize();
 cv.addEventListener('pointerdown',btDown);cv.addEventListener('pointermove',btMove);cv.addEventListener('pointerup',btUp);cv.addEventListener('pointercancel',()=>{BV.drag=null});
 if(!BV.raf){const loop=()=>{BV.raf=requestAnimationFrame(loop);try{btFrame()}catch(e){console.error(e)}};loop()}}
function btResize(){const w=$('#bt-wrap');if(!w||!BV.cv||!w.contains(BV.cv))return;const cw=w.clientWidth,ch=w.clientHeight;if(!cw||!ch)return;const sc=Math.min(cw/(BF.W+48),ch/(BF.H+112));const dpr=Math.min(3,window.devicePixelRatio||1);
 BV.cv.width=cw*dpr;BV.cv.height=ch*dpr;BV.cv.style.width=cw+'px';BV.cv.style.height=ch+'px';BV.scale=sc;BV.dpr=dpr;BV.ox=(cw-BF.W*sc)/2;BV.oy=(ch-BF.H*sc)/2;BV.bg=null;BV.spr={}}
function btToScreen(x,y){if(BV.flip){x=BF.W-x;y=BF.H-y}return[BV.ox+x*BV.scale,BV.oy+y*BV.scale]}
function btToField(px,py){let x=(px-BV.ox)/BV.scale,y=(py-BV.oy)/BV.scale;if(BV.flip){x=BF.W-x;y=BF.H-y}return[x,y]}
function btPt(e){const r=BV.cv.getBoundingClientRect();return btToField(e.clientX-r.left,e.clientY-r.top)}
function btDown(e){if(!btCanShoot())return;const g=btG(),[x,y]=btPt(e);let best=-1,bd=1e9;for(let k=0;k<6;k++){const i=g.pos*6+k;if(g.out[i])continue;const p=g.pc[i],d=Math.hypot(p[0]-x,p[1]-y);if(d<bd){bd=d;best=i}}
 if(best>=0&&bd<BF.RK+34){BV.drag={i:best,x0:x,y0:y,x,y};try{BV.cv.setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()}}
function btMove(e){if(!BV.drag)return;const[x,y]=btPt(e);BV.drag.x=x;BV.drag.y=y}
function btVec(d){d=d||BV.drag;if(!d)return null;const g=btG();let dx=d.x0-d.x,dy=d.y0-d.y;const l=Math.hypot(dx,dy);if(l<1)return null;const pw=Math.min(l/170,1);const sp=pw*BF.MAXV*btMult(g,d.i);return{vx:dx/l*sp,vy:dy/l*sp,pw}}
function btUp(){const d=BV.drag;BV.drag=null;if(!d||!btCanShoot())return;const v=btVec(d);if(!v||v.pw<.06)return;btFire(d.i,v.vx,v.vy)}
function btFire(i,vx,vy){const g=btG();Snd.tone(140,.08,'triangle',1);Snd.tone(320,.05,'square',.4,.01);vib(25);if(S.scr==='local'){btShoot(g,i,vx,vy,Date.now());btPlay(g)}else Net.send({k:'shot',i,vx,vy,n:g.n})}
function btPlay(g){if(!g.shot||g.shot.n===BV.shown)return;BV.shown=g.shot.n;BV.hold=0;BV.tw=null;BV.trail=[];const B=btBodies(g.shot.from,g.shot.from.map(p=>p[0]<-900?1:0));B[g.shot.s].vx=g.shot.vx;B[g.shot.s].vy=g.shot.vy;BV.anim={B,ev:{s:g.shot.s,first:null,goal:0,fxs:[]},steps:0}}
const btPos=B=>B.map(b=>b.out?[-999,-999]:[b.x,b.y]);
/* mira: até onde vai e no que encosta primeiro */
function btAim(g,i,v){const p=g.pc[i],sp=Math.hypot(v.vx,v.vy),ux=v.vx/sp,uy=v.vy/sp,r=i%6===0?BF.RK:BF.R;let D=Math.min(sp*.667,520),hit=null;
 for(let j=0;j<13;j++){if(j===i||(j<12&&g.out[j]))continue;const q=g.pc[j],R=r+(j===12?BF.RB:j%6===0?BF.RK:BF.R),dx=q[0]-p[0],dy=q[1]-p[1],al=dx*ux+dy*uy;if(al<=0)continue;const d2=dx*dx+dy*dy-al*al;if(d2>=R*R)continue;const t=al-Math.sqrt(R*R-d2);if(t<D){D=Math.max(0,t);hit=j}}
 for(const[c,u,lo,hi]of[[p[0],ux,r,BF.W-r],[p[1],uy,r,BF.H-r]]){if(u>0&&(hi-c)/u<D){D=(hi-c)/u;hit=null}if(u<0&&(lo-c)/u<D){D=(lo-c)/u;hit=null}}
 return{x:p[0]+ux*D,y:p[1]+uy*D,hit,r}}
function btFrame(){const ctx=BV.ctx,cv=BV.cv;if(!ctx||!document.body.contains(cv))return;const g=btG();if(!g||!g.pc)return;const now=Date.now();let pc=g.pc;
 if(BV.anim){const A=BV.anim;let done=false;for(let k=0;k<2;k++){A.steps++;if(btStep(A.B,A.ev)||A.ev.goal||A.steps>4000){done=true;break}}
  pc=btPos(A.B);const b=A.B[12];BV.trail.push([b.x,b.y]);if(BV.trail.length>16)BV.trail.shift();
  for(const[x,y,f]of A.ev.fxs.splice(0)){if(BV.sparks.length<30)BV.sparks.push({x,y,t:now,f:Math.min(1,f/700)});if(!A.sn||now-A.sn>45){A.sn=now;Snd.tone(260+Math.min(500,f*.4),.05,'triangle',Math.min(1,f/600))}}
  if(done){BV.anim=null;BV.hp=pc;if(A.ev.goal){BV.hold=now+1700;BV.shake=now+500;Snd.goal();Snd.crowd();vib([100,50,100,50,300]);if(!matchMedia('(prefers-reduced-motion: reduce)').matches)confetti()}else btTween(pc,g.pc,now);btHud()}}
 else if(BV.hold){pc=BV.hp||g.pc;if(now>BV.hold){BV.hold=0;BV.trail=[];btTween(pc,g.pc,now);btHud()}}
 else if(BV.tw){const k=Math.min(1,(now-BV.tw.t)/420),e=1-Math.pow(1-k,3);pc=g.pc.map((q,i)=>{const f=BV.tw.f[i];return q[0]<-900||f[0]<-900?q:[f[0]+(q[0]-f[0])*e,f[1]+(q[1]-f[1])*e]});if(k>=1){BV.tw=null;BV.trail=[];btHud()}}
 if(g.msg&&g.msg.n!==BV.msgN&&!BV.anim){BV.msgN=g.msg.n;if(g.msg.x){BV.msgUntil=now+(g.msg.t==='gol'?1900:g.msg.t==='vez'?1100:2000);const m=$('#bt-msg');if(m){m.textContent=g.msg.x;m.className='bt-msg on t-'+g.msg.t}if(['falta','amar','verm','pen','fim'].includes(g.msg.t))Snd.whistle()}}
 if(BV.msgUntil&&now>BV.msgUntil){BV.msgUntil=0;const m=$('#bt-msg');if(m)m.className='bt-msg'}
 if(S.scr==='local'&&S.L.cfg.cpu&&g.ph==='play'&&g.pos===1&&!btBusy()&&!BV.msgUntil){if(!BV.cpuT)BV.cpuT=now+650;else if(now>BV.cpuT){BV.cpuT=0;const c=btCpu(g,S.L.cfg.cpu);btShoot(g,c.i,c.vx,c.vy,now);btPlay(g)}}
 if(g.ph==='end'&&!btPending(g)){if(!$('#bt-end'))App.render(true);return}
 btDraw(ctx,g,pc,now)}
const btPending=g=>!!(btBusy()||BV.msgUntil||(g.msg&&g.msg.x&&g.msg.n!==BV.msgN)||(g.shot&&g.shot.n!==BV.shown));
function btTween(a,b,now){if(a.some((p,i)=>p[0]>-900&&b[i][0]>-900&&Math.hypot(p[0]-b[i][0],p[1]-b[i][1])>3))BV.tw={f:a,t:now};else BV.trail=[]}
/* mesa, torcida e gramado ficam prontos numa imagem só */
function btBack(){const cw=BV.cv.width/BV.dpr,ch=BV.cv.height/BV.dpr,o=document.createElement('canvas');o.width=BV.cv.width;o.height=BV.cv.height;const c=o.getContext('2d');c.scale(BV.dpr,BV.dpr);const s=BV.scale,X=BV.ox,Y=BV.oy,W=BF.W*s,H=BF.H*s;let r=7;const rn=()=>(r=(r*16807)%2147483647)/2147483647;
 c.fillStyle='#10251a';c.fillRect(0,0,cw,ch);const cols=['#c8102e','#f2c14e','#1f58b5','#f2f2f2','#0f7a4a','#f28c28','#7a1f5c'];for(let y=4;y<ch;y+=9)for(let x=(y%18?0:5);x<cw;x+=10){c.globalAlpha=.25+rn()*.35;c.fillStyle=cols[Math.floor(rn()*7)];c.beginPath();c.arc(x,y+rn()*2,3,0,7);c.fill()}c.globalAlpha=1;
 const f=20*s,e=48*s;c.fillStyle='rgba(0,0,0,.45)';c.beginPath();c.roundRect(X-f+3,Y-e+6,W+2*f,H+2*e,12*s);c.fill();c.fillStyle='#7a4a22';c.beginPath();c.roundRect(X-f,Y-e,W+2*f,H+2*e,12*s);c.fill();c.strokeStyle='rgba(0,0,0,.16)';c.lineWidth=1;for(let k=0;k<26;k++){const y=Y-e+rn()*(H+2*e);c.beginPath();c.moveTo(X-f,y);c.bezierCurveTo(X+W*.3,y+rn()*8-4,X+W*.6,y+rn()*8-4,X+W+f,y);c.stroke()}c.strokeStyle='#a3682f';c.lineWidth=2;c.beginPath();c.roundRect(X-f+2,Y-e+2,W+2*f-4,H+2*e-4,10*s);c.stroke();
 for(let k=0;k<12;k++){c.fillStyle=k%2?'#2f8a4a':'#389a53';c.fillRect(X,Y+k*H/12,W,H/12+.6)}for(let k=0;k<700;k++){c.fillStyle=k%2?'rgba(255,255,255,.05)':'rgba(0,0,0,.06)';c.fillRect(X+rn()*W,Y+rn()*H,1.200,3)}
 const P=(x,y)=>[X+x*s,Y+y*s],ln=pts=>{c.beginPath();pts.forEach(([x,y],i)=>{const[a,b]=P(x,y);i?c.lineTo(a,b):c.moveTo(a,b)});c.stroke()},arc=(x,y,q,a,b)=>{const[u,v]=P(x,y);c.beginPath();c.arc(u,v,q*s,a,b);c.stroke()},dot=(x,y)=>{const[u,v]=P(x,y);c.beginPath();c.arc(u,v,Math.max(2,4*s),0,7);c.fill()};
 c.strokeStyle=c.fillStyle='rgba(244,252,240,.9)';c.lineWidth=Math.max(1.500,4*s);const m=5;ln([[m,m],[600-m,m],[600-m,900-m],[m,900-m],[m,m]]);ln([[m,450],[600-m,450]]);arc(300,450,72,0,7);dot(300,450);
 for(const t of[0,1]){const y=t?900-m:m,d=t?-1:1;ln([[150,y],[150,y+d*(130-m)],[450,y+d*(130-m)],[450,y]]);ln([[225,y],[225,y+d*52],[375,y+d*52],[375,y]]);dot(300,t?805:95);arc(300,t?805:95,62,t?Math.PI*1.200:Math.PI*.2,t?Math.PI*1.800:Math.PI*.8);arc(m,y,18,t?-Math.PI/2:0,t?0:Math.PI/2);arc(600-m,y,18,t?Math.PI:Math.PI/2,t?Math.PI*1.500:Math.PI)}
 for(const t of[0,1]){const y=t?900:0,d=t?38:-38,[a,b]=P(210,Math.min(y,y+d)),w=180*s,h=38*s;c.fillStyle='rgba(8,20,12,.75)';c.fillRect(a,b,w,h);c.strokeStyle='rgba(255,255,255,.32)';c.lineWidth=1;for(let k=1;k<15;k++){c.beginPath();c.moveTo(a+k*w/15,b);c.lineTo(a+k*w/15,b+h);c.stroke()}for(let k=1;k<4;k++){c.beginPath();c.moveTo(a,b+k*h/4);c.lineTo(a+w,b+k*h/4);c.stroke()}c.strokeStyle='#fdfdf8';c.lineWidth=Math.max(3,7*s);ln([[210,y],[210,y+d],[390,y+d],[390,y]]);
  for(const q of[0,1]){const x=q?404:-8,[u,v]=P(x,t?906:-34),bw=204*s,bh=28*s;c.fillStyle=(q+t)%2?'#ffb547':'#1d1712';c.beginPath();c.roundRect(u,v,bw,bh,4*s);c.fill();c.fillStyle=(q+t)%2?'#1d1712':'#ffb547';c.font=`${Math.max(7,17*s)}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText('MARCELO GAMES',u+bw/2,v+bh/2+1)}}
 return o}
function btSprite(t,r,lb){const k=t.id+r.toFixed(1)+lb;if(BV.spr[k])return BV.spr[k];const z=BV.dpr,S2=Math.ceil((r*2+12)*z),o=document.createElement('canvas');o.width=o.height=S2;const c=o.getContext('2d');c.scale(z,z);const m=S2/z/2;c.translate(m,m);
 c.fillStyle='rgba(0,0,0,.32)';c.beginPath();c.ellipse(2.500,4,r,r*.96,0,0,7);c.fill();c.fillStyle=t.c2;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1.200;c.beginPath();c.arc(0,0,r-.8,0,7);c.stroke();
 const q=r*.77;c.save();c.beginPath();c.arc(0,0,q,0,7);c.clip();c.fillStyle=t.c1;c.fillRect(-r,-r,2*r,2*r);c.fillStyle=t.c2;const w=r*.23;if(t.p==='v')for(const x of[-.46,0,.46])c.fillRect(x*r-w/2,-r,w,2*r);if(t.p==='h')for(const y of[-.46,0,.46])c.fillRect(-r,y*r-w/2,2*r,w);if(t.p==='d'){c.beginPath();c.moveTo(-r,-r*.35);c.lineTo(r*.35,-r);c.lineTo(r*.8,-r);c.lineTo(-r*.35,r);c.lineTo(-r,r);c.closePath();c.fill()}
 if(t.p){c.fillStyle=t.c1;c.beginPath();c.arc(0,0,r*.4,0,7);c.fill()}c.restore();c.strokeStyle='rgba(0,0,0,.28)';c.lineWidth=1.200;c.beginPath();c.arc(0,0,q,0,7);c.stroke();
 c.fillStyle=t.tx;if(lb==='*'){c.beginPath();for(let k2=0;k2<10;k2++){const a=-Math.PI/2+k2*Math.PI/5,u=k2%2?r*.17:r*.39;c.lineTo(Math.cos(a)*u,Math.sin(a)*u)}c.closePath();c.fill()}else{c.font=`${r*.62}px Bungee, sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(lb,0,r*.05)}
 c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=r*.1;c.lineCap='round';c.beginPath();c.arc(0,0,r*.84,Math.PI*1.080,Math.PI*1.480);c.stroke();return BV.spr[k]={o,m}}
function btDraw(c,g,pc,now){const s=BV.scale,d=BV.dpr;if(!BV.bg)BV.bg=btBack();c.setTransform(1,0,0,1,0,0);let sx=0,sy=0;if(BV.shake>now){const k=(BV.shake-now)/500*7*d;sx=(Math.random()-.5)*k;sy=(Math.random()-.5)*k}c.drawImage(BV.bg,sx,sy);c.setTransform(d,0,0,d,sx,sy);const P=btToScreen;
 const TA=btTeam(g.ta),TB=btTeam(g.tb),can=btCanShoot(),pul=.5+.5*Math.sin(now/260);
 const w=BV.trail.length;BV.trail.forEach(([x,y],i)=>{const[a,b]=P(x,y);c.fillStyle=`rgba(255,255,255,${i/w*.3})`;c.beginPath();c.arc(a,b,BF.RB*s*(i/w),0,7);c.fill()});
 let aim=null,v=null;if(BV.drag&&(v=btVec()))aim=btAim(g,BV.drag.i,v);
 for(let i=0;i<12;i++){if(!pc[i]||pc[i][0]<-900)continue;const T=i<6?TA:TB,r=(i%6===0?BF.RK:BF.R)*s;const[x,y]=P(pc[i][0],pc[i][1]);
  if(can&&!BV.drag&&btTeamOf(i)===g.pos){c.strokeStyle=`rgba(255,236,150,${.45+pul*.5})`;c.lineWidth=3;c.beginPath();c.arc(x,y,r+4+pul*2,0,7);c.stroke()}
  const q=btSprite(T,r,i%6===0?'G':i%6===3?'*':String(i%6===5?11:[0,2,4,0,7][i%6]));c.drawImage(q.o,x-q.m,y-q.m,q.m*2,q.m*2);
  if(g.yc[i]){c.fillStyle='#ffd400';c.strokeStyle='rgba(0,0,0,.4)';c.lineWidth=1;c.fillRect(x+r*.55,y-r-3,r*.42,r*.6);c.strokeRect(x+r*.55,y-r-3,r*.42,r*.6)}}
 {const[x,y]=P(pc[12][0],pc[12][1]),r=BF.RB*s;c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.arc(x+2,y+3,r,0,7);c.fill();c.fillStyle='#fdfdf8';c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=1;c.stroke();const rot=(pc[12][0]+pc[12][1])/26;c.fillStyle='#22262e';for(let k=0;k<5;k++){const a=rot+k*Math.PI*.4;c.beginPath();c.arc(x+Math.cos(a)*r*.68,y+Math.sin(a)*r*.68,r*.2,0,7);c.fill()}c.beginPath();c.arc(x,y,r*.3,0,7);c.fill()}
 if(aim){const p=pc[BV.drag.i],[x,y]=P(p[0],p[1]),[a,b]=P(aim.x,aim.y),foul=aim.hit!=null&&aim.hit<12&&btTeamOf(aim.hit)!==g.pos,ball=aim.hit===12,col=foul?'#ff5a4a':ball?'#fff27a':'rgba(255,255,255,.9)',r=aim.r*s;
  c.setLineDash([3,9]);c.lineCap='round';c.strokeStyle=col;c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke();c.setLineDash([]);c.lineWidth=2;c.beginPath();c.arc(a,b,r,0,7);c.stroke();
  if(ball){const[u,z]=P(pc[12][0],pc[12][1]),l=Math.hypot(u-a,z-b)||1,k=46*(.4+v.pw);c.lineWidth=4;c.beginPath();c.moveTo(u,z);c.lineTo(u+(u-a)/l*k,z+(z-b)/l*k);c.stroke()}
  if(foul){c.fillStyle='#ff5a4a';c.font='700 13px Figtree, sans-serif';c.textAlign='center';c.fillText('Falta!',a,b-r-8)}
  c.strokeStyle='rgba(0,0,0,.45)';c.lineWidth=8;c.beginPath();c.arc(x,y,r+10,0,7);c.stroke();c.strokeStyle=v.pw>.85?'#ff5a4a':v.pw>.5?'#ffb547':'#7bd389';c.lineWidth=6;c.beginPath();c.arc(x,y,r+10,-Math.PI/2,-Math.PI/2+v.pw*Math.PI*2);c.stroke()}
 BV.sparks=BV.sparks.filter(q=>now-q.t<260);for(const q of BV.sparks){const k=(now-q.t)/260,[x,y]=P(q.x,q.y);c.strokeStyle=`rgba(255,244,190,${1-k})`;c.lineWidth=2;for(let n=0;n<6;n++){const a=n*Math.PI/3+.3,r0=(5+k*16)*(.5+q.f),r1=r0+5;c.beginPath();c.moveTo(x+Math.cos(a)*r0,y+Math.sin(a)*r0);c.lineTo(x+Math.cos(a)*r1,y+Math.sin(a)*r1);c.stroke()}}}
function btHud(){const h=$('#bt-hud');const g=btG();if(!h||!g||!g.sc)return;if((BV.anim||(g.shot&&g.shot.n!==BV.shown))&&h.innerHTML)return;const TA=btTeam(g.ta),TB=btTeam(g.tb),me=btMySide(),T=g.pos?TB:TA;
 const loc=S.scr==='local',who=loc?(S.L.cfg.cpu?(g.pos===0?'Sua vez':'Vez da máquina'):`Vez ${btDo(T.n)}`):(me===g.pos?'Sua vez!':`Vez ${btDo(T.n)}`);
 const L=BV.flip?[TB,1]:[TA,0],R=BV.flip?[TA,0]:[TB,1],mine=loc?(!S.L.cfg.cpu||g.pos===0):me===g.pos;
 h.innerHTML=`<div class="led"><span class="${g.pos===L[1]?'on':''}">${btDisc(L[0])}<i>${L[0].s}</i></span><b>${g.sc[L[1]]}</b><u>×</u><b>${g.sc[R[1]]}</b><span class="r ${g.pos===R[1]?'on':''}"><i>${R[0].s}</i>${btDisc(R[0])}</span></div><div class="bt-st"><span class="bt-who ${mine?'me':''}">${esc(who)}</span><span class="tq" aria-label="Toque ${Math.min(g.tc+1,3)} de 3">${[0,1,2].map(i=>`<i class="${i<g.tc?'':'on'}"></i>`).join('')}toques</span>${g.end?timer(g.end,{beep:1}):`<span>Até ${g.gl} gols</span>`}</div>`;
 const tip=$('#bt-tip');if(tip){const t=mine?'Puxe um botão para trás e solte. A mira mostra o que ele vai acertar.':loc?'A máquina está pensando na jogada.':me===0||me===1?'Espere a sua vez.':'Você está na torcida.';if(tip.textContent!==t)tip.textContent=t}}
GAMES.botao={name:'Brasileirão de Botão',line:'Os 20 times da Série A 2026. Juiz, cartão e pênalti.',ppl:'2 jogadores (ou contra a máquina)',
 localHint:'Dois no mesmo celular ou contra a máquina',onlineHint:'Cada técnico no seu celular, a turma assiste',
 rules:'Cada técnico escolhe um time. Puxe o botão como um estilingue e chute. Acertou a bola, joga de novo (até 3 toques). Acertar o adversário antes da bola é falta, e o juiz pode dar cartão. Falta na própria área é pênalti.',
 cfg0:()=>({a:'flamengo',b:'palmeiras',fmt:'tempo',min:5,gl:3}),
 cfgUI(c,on){return btPick(c,on)+row('Partida',seg('fmt',[['tempo','Por tempo'],['gols','Por gols']],c.fmt,on))+
  (c.fmt==='tempo'?row('Duração',seg('min',[[3,'3 min'],[5,'5 min'],[8,'8 min'],[12,'12 min']],c.min,on)):row('Vence quem fizer',seg('gl',[[2,'2 gols'],[3,'3 gols'],[5,'5 gols']],c.gl,on)))},
 canStart(G){if(G.cfg.a===G.cfg.b)return 'Escolha dois times diferentes.';return G.players.length>=2?true:'Precisa de 2 pessoas para jogar online.'},
 init(G){return{ph:'pick',side:[null,null],ta:G.cfg.a,tb:G.cfg.b}},
 act(g,pid,a,G){const now=Date.now();
  if(a.k==='side'&&g.ph==='pick'&&(a.s===0||a.s===1)){if(g.side[a.s]&&g.side[a.s]!==pid)return;if(g.side[1-a.s]===pid)g.side[1-a.s]=null;g.side[a.s]=g.side[a.s]===pid?null:pid;
   if(g.side[0]&&g.side[1]){const side=g.side;Object.assign(g,btInit(G.cfg,now),{side})}return}
  if(a.k==='shot'&&g.ph==='play'&&g.side[g.pos]===pid&&a.n===g.n&&a.i>=0&&a.i<12)btShoot(g,a.i|0,+a.vx||0,+a.vy||0,now);
  if(a.k==='endg'&&pid===G.host&&g.ph==='play')g.ph='end'},
 tick(g,now){if(g.ph==='play'&&g.end&&now>=g.end){g.ph='end';btMsg(g,'fim','Fim de jogo!');return true}return false},
 live(){const g=btG();if(!g||!$('#bt-root'))return false;if(g.ph==='play'||(g.ph==='end'&&btPending(g))){btHud();return true}return false},
 onState(G){const g=G.g;if(g.ph==='play'||g.ph==='end'){if(this._m!==G.gn){this._m=G.gn;btReset()}if(g.shot&&g.shot.n!==BV.shown){if($('#bt-root'))btPlay(g);else BV.shown=g.shot.n}}},
 after(){if($('#bt-root')){const g=btG();const f=!!(S.scr!=='local'&&g&&g.side&&g.side[1]===ME.id);if(f!==BV.flip){BV.flip=f;BV.bg=null}btMount();btHud()}if($('#pen-cv'))penMount()},
 view(g,G,me){if(g.ph==='pick'){const TA=btTeam(g.ta),TB=btTeam(g.tb);return `<main class="btp"><h2 class="ttl">Quem é o técnico?</h2><p class="lead">Dois jogadores escolhem um lado. O resto da turma assiste no próprio celular.</p>
   <div class="btp-g">${[TA,TB].map((t,i)=>`<button class="btp-t ${g.side[i]?'on':''}" data-a="bt.side" data-v="${i}">${btDisc(t)}<b>${esc(t.n)}</b>${btStars(t.r)}<em>${g.side[i]?av(g.side[i],pname(G,g.side[i]),'sm')+esc(pname(G,g.side[i]))+(g.side[i]===me?' (você)':''):'Toque para jogar'}</em></button>`).join('')}</div></main>`}
  if(g.ph==='end'&&!($('#bt-root')&&btPending(g)))return btEnd(g,G);
  return btRoot(g)+(me===G.host?`<p class="c bt-x"><button class="btn ghost small" data-a="bt.endg">Encerrar partida</button></p>`:'')},
 lnew:()=>({ph:'setup',cfg:Object.assign({a:'flamengo',b:'palmeiras',fmt:'tempo',min:5,gl:3,cpu:2,mode:'amistoso'},LS.get('btCfg',{})),g:null,copa:null}),
 lresume(L){btReset();if(L.g&&L.g.shot)BV.shown=L.g.shot.n;if(L.g&&L.g.msg)BV.msgN=L.g.msg.n;if(L.pen)L.pen.an=null},
 lview(L){if(L.ph==='setup'){const copa=L.cfg.mode==='copa',c=L.cfg;return `<main class="btp setup">${cover('botao','Mais estrelas, chute mais forte. O botão com estrela é o craque.')}${row('Modo',seg('mode',[['amistoso','Amistoso'],['copa','Copa mata-mata']],c.mode))}${copa?`<p class="muted">Escolha o seu time. São quartas, semifinal e final contra a máquina, que melhora a cada fase.</p>`:row('Adversário',seg('cpu',[[0,'Um amigo'],[c.cpu||2,'A máquina']],c.cpu))+(c.cpu?row('Nível da máquina',seg('cpu',[[1,'Fácil'],[2,'Médio'],[3,'Difícil']],c.cpu)):'')}${this.cfgUI(c,true)}<button class="btn huge" data-a="bt.lgo" ${!copa&&c.a===c.b?'disabled':''}>${IC('play')}${copa?'Montar a Copa':'Bola rolando'}</button></main>`}
  if(L.ph==='copa')return btCopaView(L);if(L.ph==='pen')return penView(L);
  if(L.g.ph==='end'&&!($('#bt-root')&&btPending(L.g)))return btEnd(L.g);return btRoot(L.g)},
 ltick(now){const g=S.L&&S.L.g;if(g&&S.L.ph==='game'&&g.ph==='play'&&g.end&&now>=g.end&&!btBusy()){g.ph='end';btMsg(g,'fim','Fim de jogo!');Snd.crowd()}}};
function btStats(g){if(!g.st)return '';const r=(n,a,b)=>{const t=a+b,p=x=>t?Math.max(.03,x/t):.5;return `<li><b>${a}</b><span>${n}<i class="${t?'':'nil'}"><u style="flex-grow:${p(a)}"></u><u style="flex-grow:${p(b)}"></u></i></span><b>${b}</b></li>`};return `<ul class="bt-stats">${r('Chutes',g.st[0][0],g.st[1][0])}${r('Faltas',g.st[0][1],g.st[1][1])}${r('Cartões',g.st[0][2],g.st[1][2])}</ul>`}
function btEnd(g,G){const TA=btTeam(g.ta),TB=btTeam(g.tb),L=!G&&S.L,tie=g.sc[0]===g.sc[1],pen=L&&L.pen&&L.pen.w!=null?L.pen:null,wi=pen?pen.w:tie?-1:g.sc[0]>g.sc[1]?0:1;const copa=L&&L.copa,lost=L&&L.cfg.cpu&&wi===1;
 const t=wi<0?'Empate!':`${esc((wi?TB:TA).n)} venceu!`;
 return `<main class="btp" id="bt-end">${wi>=0&&!lost?winHead(t,pen?'Nos pênaltis!':'Fim de jogo',`<span class="bt-win">${btDisc(wi?TB:TA)}</span>`):`<h2 class="ttl c">${t}</h2>`}<div class="bt-final"><span>${btDisc(TA)}${esc(TA.n)}</span><b>${g.sc[0]} × ${g.sc[1]}</b><span>${btDisc(TB)}${esc(TB.n)}</span></div>${pen?`<p class="lead c">Pênaltis: ${penGoals(pen,0)} × ${penGoals(pen,1)}</p>`:''}${btStats(g)}
 ${G?endBtns(G):tie&&!pen?`<button class="btn huge" data-a="bt.pen">${IC('ball')}Decidir nos pênaltis</button>${copa?'':`<div class="row ends"><button class="btn ghost" data-a="bt.lgo">Revanche</button><button class="btn ghost" data-a="bt.lset">Trocar times</button></div>`}`:copa?`<button class="btn huge" data-a="bt.cnext">Continuar na Copa</button>`:`<div class="row ends"><button class="btn" data-a="bt.lgo">${IC('play')}Revanche</button><button class="btn ghost" data-a="bt.lset">Trocar times</button></div>`}</main>`}
ACT['bt.side']=v=>Net.send({k:'side',s:+v});ACT['bt.endg']=()=>{if(!S.be){S.be=1;toast('Toque de novo para encerrar a partida.');setTimeout(()=>S.be=0,3000);return}S.be=0;Net.send({k:'endg'})};
ACT['bt.lgo']=()=>{const L=S.L;LS.set('btCfg',{a:L.cfg.a,b:L.cfg.b,fmt:L.cfg.fmt,min:L.cfg.min,gl:L.cfg.gl,mode:L.cfg.mode,...(L.cfg.mode==='copa'?{}:{cpu:L.cfg.cpu})});if(L.cfg.mode==='copa'&&(!L.copa||L.copa.done)){L.copa=btCopaNew(L.cfg.a);L.ph='copa';L.g=null;L.pen=null;return App.render()}btKick(L,L.cfg)};
function btKick(L,cfg){L.g=btInit(cfg,Date.now());if(L.cfg.cpu)L.g.pos=0;L.pen=null;L.ph='game';btReset();Snd.whistle();App.render()}
ACT['bt.lset']=()=>{S.L.ph='setup';S.L.g=null;S.L.copa=null;S.L.pen=null;const o=LS.get('btCfg',{});if(o.b)S.L.cfg.b=o.b;if(o.cpu!=null)S.L.cfg.cpu=o.cpu;if(S.L.cfg.a===S.L.cfg.b)S.L.cfg.b=S.L.cfg.a==='palmeiras'?'flamengo':'palmeiras';App.render()};

/* ---- disputa de pênaltis: mira e goleiro em movimento, vale o tempo do toque ---- */
const PV={cv:null,raf:0};const penGoals=(p,t)=>p.k[t].filter(x=>x).length;
function penNew(){return{k:[[],[]],t:0,w:null,an:null,s:Date.now()}}
function penCheck(p){const a=penGoals(p,0),b=penGoals(p,1),na=p.k[0].length,nb=p.k[1].length;if(na<=5&&nb<=5){const ra=5-na,rb=5-nb;if(a>b+rb)return 0;if(b>a+ra)return 1;if(na===5&&nb===5&&a!==b)return a>b?0:1;return null}if(na===nb&&a!==b)return a>b?0:1;return null}
function penView(L){const p=L.pen,TA=btTeam(L.g.ta),TB=btTeam(L.g.tb),cpu=L.cfg.cpu,n=Math.max(5,p.k[0].length,p.k[1].length);const line=(T,i)=>`<div class="${p.t===i&&p.w==null?'on':''}">${btDisc(T)}<b>${T.s}</b><span>${Array.from({length:n},(_,k)=>`<i class="${p.k[i][k]===undefined?'':p.k[i][k]?'g':'x'}">${p.k[i][k]===undefined?'':IC(p.k[i][k]?'check':'x')}</i>`).join('')}</span><em>${penGoals(p,i)}</em></div>`;
 const def=cpu&&p.t===1,T=p.t?TB:TA;return `<main class="btp pen"><h2 class="ttl c">Pênaltis</h2><div class="pen-sc">${line(TA,0)}${line(TB,1)}</div><div class="pen-w" data-keep><canvas id="pen-cv" width="720" height="560" aria-label="Cobrança de pênalti"></canvas></div>
 ${p.w==null?`<button class="btn huge ${def?'alt':''}" data-a="pen.go" ${p.an?'disabled':''}>${def?`${IC('hand')}Defender`:`${IC('ball')}Chutar`}</button><p class="muted c">${def?'A máquina vai bater. Toque na hora em que o goleiro estiver no lugar certo.':`${esc(T.n)}: toque quando a mira estiver longe do goleiro.`}</p>`:`<button class="btn huge" data-a="pen.end">${esc((p.w?TB:TA).n)} venceu. Continuar</button>`}</main>`}
ACT['bt.pen']=()=>{const L=S.L;L.pen=penNew();L.ph='pen';Snd.whistle();App.render()};
ACT['pen.end']=()=>{S.L.ph='game';App.render(true)};
const penK=(p,now)=>360+150*Math.sin((now-p.s)/430),penA=(p,now)=>360+262*Math.sin((now-p.s)/610+1.2);
ACT['pen.go']=()=>{const L=S.L,p=L.pen,now=Date.now();if(!p||p.w!=null)return;if(L.cfg.cpu&&p.t===1){if(p.an&&p.an.cpu&&p.an.kx==null&&now<p.an.t+620){p.an.kx=penK(p,now);Snd.tap()}return}
 if(p.an)return;const x=penA(p,now),kx=penK(p,now),dv=[26,18,32,46][L.cfg.cpu||0],to=kx+Math.max(-dv,Math.min(dv,x-kx));penShoot(p,x,kx,to,now);App.render()};
function penShoot(p,x,kx,to,now){p.an={t:now,x,kx,to,hit:0};Snd.tone(140,.1,'triangle',1);vib(30)}
function penMount(){const cv=$('#pen-cv');if(!cv||cv===PV.cv)return;PV.cv=cv;const f=()=>{if(!document.body.contains(cv)){PV.cv=null;return}requestAnimationFrame(f);penFrame(cv.getContext('2d'))};f()}
function penFrame(c){const L=S.L;if(!L||!L.pen||!L.g)return;const p=L.pen,now=Date.now(),W=720,H=560,GX=130,GW=460,GY=92,GH=210;const KT=btTeam(p.t?L.g.tb:L.g.ta),GT=btTeam(p.t?L.g.ta:L.g.tb),cpuK=L.cfg.cpu&&p.t===1;
 if(p.w==null&&cpuK&&!p.an){if(!p.cw)p.cw=now+1100+Math.random()*1300;else if(now>p.cw){p.cw=0;const miss=Math.random()<.1,x=miss?(Math.random()<.5?96:624):175+Math.random()*370;p.an={t:now,x,kx:null,cpu:1};Snd.tone(140,.1,'triangle',1)}}
 const a=p.an,k=a?Math.min(1,(now-a.t)/650):0;let kx=a?(a.cpu?(a.kx==null?penK(p,now):a.kx+Math.max(-40,Math.min(40,a.x-a.kx))*Math.min(1,k*1.300)):a.kx+(a.to-a.kx)*Math.min(1,k*1.400)):penK(p,now);
 if(a&&k>=1&&!a.r){const inG=a.x>GX+14&&a.x<GX+GW-14,sv=Math.abs(a.x-kx)<52;a.fk=kx;a.r=!inG?'fora':sv?'pegou':'gol';a.e=now+1250;p.k[p.t].push(a.r==='gol'?1:0);if(a.r==='gol'){Snd.goal();Snd.crowd();fx('Gol!','ok',900)}else{Snd.bad();fx(a.r==='fora'?'Para fora!':'Defendeu!','bad',900)}vib(80);App.render()}
 if(a&&a.r){kx=a.fk;if(now>a.e){p.an=null;p.w=penCheck(p);if(p.w==null)p.t=1-p.t;p.s=now-Math.random()*3000;p.cw=0;App.render();return}}
 c.clearRect(0,0,W,H);c.fillStyle='#10251a';c.fillRect(0,0,W,300);const cols=['#c8102e','#f2c14e','#1f58b5','#f2f2f2','#f28c28'];for(let y=8;y<300;y+=20)for(let x=(y/20|0)%2*11;x<W;x+=22){const h=(x*7+y*13)%5;c.globalAlpha=.35;c.fillStyle=cols[h];c.beginPath();c.arc(x,y+(a&&a.r==='gol'?Math.sin(now/70+x)*4:0),7,0,7);c.fill()}c.globalAlpha=1;
 c.fillStyle='#2f8a4a';c.fillRect(0,300,W,260);c.fillStyle='#389a53';for(let i=0;i<4;i+=2)c.fillRect(0,300+i*65,W,65);
 c.fillStyle='rgba(8,20,12,.6)';c.fillRect(GX,GY,GW,GH);c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=2;for(let i=1;i<16;i++){c.beginPath();c.moveTo(GX+i*GW/16,GY);c.lineTo(GX+i*GW/16,GY+GH);c.stroke()}for(let i=1;i<8;i++){c.beginPath();c.moveTo(GX,GY+i*GH/8);c.lineTo(GX+GW,GY+i*GH/8);c.stroke()}
 c.strokeStyle='#fdfdf8';c.lineWidth=14;c.lineJoin='round';c.beginPath();c.moveTo(GX,GY+GH);c.lineTo(GX,GY);c.lineTo(GX+GW,GY);c.lineTo(GX+GW,GY+GH);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(0,GY+GH);c.lineTo(W,GY+GH);c.stroke();
 const z=BV.dpr;BV.dpr=1;const G2=btSprite(GT,54,'G'),K2=btSprite(KT,40,'*');BV.dpr=z;c.drawImage(G2.o,kx-G2.m,238-G2.m);
 if(!a&&!cpuK&&p.w==null){const x=penA(p,now),y=190;c.strokeStyle='#fff27a';c.lineWidth=6;c.beginPath();c.arc(x,y,26,0,7);c.stroke();c.beginPath();c.moveTo(x-40,y);c.lineTo(x-14,y);c.moveTo(x+14,y);c.lineTo(x+40,y);c.moveTo(x,y-40);c.lineTo(x,y-14);c.moveTo(x,y+14);c.lineTo(x,y+40);c.stroke()}
 const e=1-Math.pow(1-k,2),bx=360+((a?a.x:360)-360)*e,by=470+(200-470)*e,br=26-9*e;const py=a?Math.min(486,520-Math.min(1,k*5)*34):520;c.drawImage(K2.o,300-K2.m+(a?Math.min(1,k*5)*34:0),py-K2.m+14);
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(bx+4,Math.max(by,by+8),br,br*.8,0,0,7);c.fill();c.fillStyle='#fdfdf8';c.beginPath();c.arc(bx,by,br,0,7);c.fill();c.fillStyle='#22262e';const rt=k*14;c.beginPath();c.arc(bx,by,br*.3,0,7);c.fill();for(let i=0;i<5;i++){const q=rt+i*Math.PI*.4;c.beginPath();c.arc(bx+Math.cos(q)*br*.7,by+Math.sin(q)*br*.7,br*.19,0,7);c.fill()}}

/* ---- Copa: mata-mata de 8 times contra a máquina ---- */
const COPA_R=['Quartas de final','Semifinal','Final'];
function btCopaNew(my){const others=shuffle(BT_TEAMS.map(t=>t.id).filter(id=>id!==my)).slice(0,7);const T=[my,...others];const P=[];for(let i=0;i<8;i+=2)P.push({a:T[i],b:T[i+1],sa:null,sb:null,w:null,pen:''});return{R:[P],r:0,my,done:0,out:0,champ:0}}
function btSimMatch(m){const ra=btTeam(m.a).r,rb=btTeam(m.b).r;const ga=Math.max(0,Math.round(Math.random()*2+(ra-rb)*.4)),gb=Math.max(0,Math.round(Math.random()*2+(rb-ra)*.4));m.sa=ga;m.sb=gb;
 if(ga===gb){const pa=Math.random()<.5+(ra-rb)*.06;m.w=pa?m.a:m.b;m.pen=pa?'(pên.)':'';m.pb=pa?'':'(pên.)'}else m.w=ga>gb?m.a:m.b}
function btCopaView(L){const C=L.copa;const cur=C.R[C.r];const mine=cur&&cur.find(m=>m.a===C.my||m.b===C.my);
 const team=id=>{const t=btTeam(id);return `${btDisc(t)}<span class="tn">${esc(t.n)}</span>`};
 const head=C.champ?winHead(`${esc(btTeam(C.my).n)} campeão!`,'A taça é sua. Que campanha!',`<span class="bt-win">${btDisc(btTeam(C.my))}<span class="trophy">${IC('trophy')}</span></span>`):C.out?`<section class="winner lose"><h2>Fim da linha</h2><p>${esc(btTeam(C.my).n)} caiu ${['nas quartas','na semifinal','na final'][C.r]}.</p></section>`:`<h2 class="ttl c">${COPA_R[C.r]}</h2><div class="duel"><span>${btDisc(btTeam(C.my))}<b>${esc(btTeam(C.my).n)}</b></span><i>×</i><span>${btDisc(btTeam(mine.a===C.my?mine.b:mine.a))}<b>${esc(btTeam(mine.a===C.my?mine.b:mine.a).n)}</b></span></div><p class="muted c">Máquina no nível ${['fácil','médio','difícil'][Math.min(2,C.r)]}.</p>`;
 return `<main class="btp">${head}<div class="bracket">${C.R.map((P,r)=>`<section><h3>${COPA_R[r]}</h3>${P.map(m=>`<div class="mt ${m.a===C.my||m.b===C.my?'me':''}"><div class="${m.w===m.a?'w':''}">${team(m.a)}<b>${m.sa??''} ${m.pen||''}</b></div><div class="${m.w===m.b?'w':''}">${team(m.b)}<b>${m.sb??''} ${m.pb||''}</b></div></div>`).join('')}</section>`).join('')}</div>
 ${C.champ||C.out?`<div class="row"><button class="btn" data-a="bt.lgo">${IC('play')}Nova Copa</button><button class="btn ghost" data-a="bt.lset">Mudar de time</button></div>`:`<button class="btn huge" data-a="bt.cplay">${IC('play')}Jogar ${['as quartas','a semifinal','a final'][C.r]}</button>`}</main>`}
ACT['bt.cplay']=()=>{const L=S.L,C=L.copa,m=C.R[C.r].find(m=>m.a===C.my||m.b===C.my);L.cfg.cpu=Math.min(3,C.r+1);btKick(L,{...L.cfg,a:C.my,b:m.a===C.my?m.b:m.a})};
ACT['bt.cnext']=()=>{const L=S.L,C=L.copa,g=L.g,P=C.R[C.r];const m=P.find(m=>m.a===C.my||m.b===C.my);const meA=m.a===C.my,op=meA?m.b:m.a;
 m.sa=meA?g.sc[0]:g.sc[1];m.sb=meA?g.sc[1]:g.sc[0];if(g.sc[0]===g.sc[1]){m.w=L.pen&&L.pen.w===0?C.my:op;if(m.w===m.a)m.pen='(pên.)';else m.pb='(pên.)'}else m.w=g.sc[0]>g.sc[1]?C.my:op;L.pen=null;
 for(const x of P)if(x!==m)btSimMatch(x);
 if(m.w!==C.my){C.out=1;C.done=1}else if(C.r===2){C.champ=1;C.done=1}else{const W=P.map(x=>x.w);const N=[];for(let i=0;i<W.length;i+=2)N.push({a:W[i],b:W[i+1],sa:null,sb:null,w:null,pen:''});C.R.push(N);C.r++}
 L.g=null;L.ph='copa';App.render()};

