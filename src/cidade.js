/* ===================== CIDADE DORME · ROLÊ EDITION ===================== */
const CD_R={
 maf:{n:'Família',t:'Gângster da Família',d:'À noite, você e a Família escolhem uma vítima. De dia, finja inocência.'},
 det:{n:'Detetive',t:'Detetive Particular',d:'Toda noite, investigue alguém e descubra se é da Família.'},
 med:{n:'Doutor',t:'Doutor do Bairro',d:'Toda noite, proteja alguém do ataque. Não pode repetir a mesma pessoa em duas noites seguidas.'},
 cid:{n:'Cidadão',t:'Cidadão de Bem',d:'Descubra quem é da Família e convença a cidade a prendê-los.'},
 cor:{n:'Lunático',t:'O Lunático',d:'Você vence sozinho se a cidade te prender na votação. Pareça suspeito, mas sem exagero.'}};
const cdHat=(c,b,y=0)=>`<g transform="translate(0 ${y})"><path d="M44 74c28 10 84 10 112 0-6-9-20-12-28-14-3-24-12-34-28-34S75 36 72 60c-8 2-22 5-28 14z" fill="${c}"/><path d="M71 58c18 7 40 7 58 0l1 9c-19 7-41 7-60 0z" fill="${b}"/><path d="M88 30c6 6 18 6 24 0" stroke="#000" stroke-opacity=".3" stroke-width="3" fill="none"/></g>`;
const cdBust=(c)=>`<path d="M14 222c0-46 30-62 86-62s86 16 86 62z" fill="${c}"/>`;
const cdHead0=(sk)=>`<rect x="84" y="128" width="32" height="42" rx="12" fill="${sk}"/><path d="M84 146c10 8 22 8 32 0v8c-10 8-22 8-32 0z" fill="#000" opacity=".16"/><ellipse cx="65" cy="100" rx="8" ry="11" fill="${sk}"/><ellipse cx="135" cy="100" rx="8" ry="11" fill="${sk}"/><path d="M66 88c0-26 14-38 34-38s34 12 34 38c0 30-12 54-34 54S66 118 66 88z" fill="${sk}"/>`;
const CD_ART={
 maf:`${cdBust('#1c2233')}<g stroke="#46527a" stroke-width="1.500" opacity=".8">${[30,46,62,138,154,170].map(x=>`<path d="M${x} 222V${x<70?176-(x-30)*.3:164+(x-138)*.4}"/>`).join('')}</g><path d="M78 160l22 44 22-44-22 8z" fill="#f3ead4"/><path d="M94 168h12l5 34-11 20-11-20z" fill="#b3202c"/><path d="M78 158l-16 22 26 40 12-16zM122 158l16 22-26 40-12-16z" fill="#262e45"/><circle cx="146" cy="190" r="8" fill="#d7263d"/><circle cx="146" cy="190" r="3.500" fill="#8f1420"/>${cdHead0('#e0ae84')}<path d="M86 118c6-4 22-4 28 0-8 3-20 3-28 0z" fill="#1c1512"/><path d="M90 128q12 4 22-4" stroke="#5a2a20" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M110 126l22 8" stroke="#e8cf9a" stroke-width="2.500" stroke-linecap="round"/><path d="M64 72h72v28c-20 8-52 8-72 0z" fill="#0b0e18" opacity=".62"/><path d="M80 94l12 3M120 94l-12 3" stroke="#f3dc9a" stroke-width="3" stroke-linecap="round"/><path d="M99 98l-4 14h8" stroke="#a87650" stroke-width="2.500" fill="none"/>${cdHat('#141826','#b3202c')}`,
 det:`${cdBust('#a87a42')}<path d="M80 160l20 40 20-40-20 8z" fill="#f3ead4"/><path d="M95 168h10l4 30-9 16-9-16z" fill="#25324d"/><path d="M82 146l-34 12 18 44 34 18zM118 146l34 12-18 44-34 18z" fill="#c4965a"/><path d="M82 146l-34 12 18 44M118 146l34 12-18 44" stroke="#7d5628" stroke-width="2.500" fill="none"/>${cdHead0('#c98f62')}<path d="M80 92q6-5 13 0M107 92q6-5 13 0" stroke="#2a1a12" stroke-width="3" fill="none"/><circle cx="87" cy="97" r="3.500" fill="#1c1512"/><circle cx="113" cy="97" r="3.500" fill="#1c1512"/><path d="M100 98l-4 14h9" stroke="#94613c" stroke-width="2.500" fill="none"/><path d="M90 126h20" stroke="#5a2a20" stroke-width="3" stroke-linecap="round"/><g fill="#7a5236" opacity=".6">${[[80,124],[86,132],[94,136],[106,136],[114,132],[120,124]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.300"/>`).join('')}</g>${cdHat('#6b4a26','#25324d')}<g><path d="M60 130L30 176" stroke="#3a2614" stroke-width="10" stroke-linecap="round"/><circle cx="76" cy="104" r="27" fill="#dff3ff" opacity=".92"/><circle cx="76" cy="104" r="27" fill="none" stroke="#e5c26d" stroke-width="7"/><ellipse cx="78" cy="106" rx="16" ry="11" fill="#fff"/><circle cx="80" cy="106" r="8" fill="#3b6ea8"/><circle cx="80" cy="106" r="4" fill="#10131c"/><path d="M60 98q16-12 34 0" stroke="#2a1a12" stroke-width="4" fill="none"/></g>`,
 med:`${cdBust('#f1efe6')}<path d="M80 160l20 36 20-36-20 8z" fill="#9cc7dd"/><path d="M95 168h10l4 24-9 16-9-16z" fill="#2c6e74"/><path d="M80 158l-20 18 28 46 12-24zM120 158l20 18-28 46-12-24z" fill="#fffdf6"/><path d="M80 158l-20 18 28 46M120 158l20 18-28 46" stroke="#c9c5b4" stroke-width="2.500" fill="none"/><path d="M72 162c-4 36 8 44 22 46M128 162c4 26-2 36-8 42" stroke="#2b3142" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="118" cy="207" r="9" fill="#c9ced8" stroke="#2b3142" stroke-width="4"/><path d="M146 182v18M137 191h18" stroke="#c8102e" stroke-width="6" stroke-linecap="round"/>${cdHead0('#efc39a')}<path d="M66 92c-4-34 14-46 34-46s38 12 34 46c-4-16-10-24-34-24s-30 8-34 24z" fill="#b9bcc4"/><g fill="#dff3ff" fill-opacity=".55" stroke="#2b3142" stroke-width="3"><circle cx="86" cy="98" r="11"/><circle cx="114" cy="98" r="11"/></g><path d="M97 98h6" stroke="#2b3142" stroke-width="3"/><circle cx="86" cy="98" r="3.500" fill="#1c1512"/><circle cx="114" cy="98" r="3.500" fill="#1c1512"/><path d="M82 120c6-6 13-6 18-1 5-5 12-5 18 1-5 6-13 5-18 1-5 4-13 5-18-1z" fill="#b9bcc4"/><path d="M92 129q8 5 16 0" stroke="#8a4a36" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M66 74c20-10 48-10 68 0" stroke="#2b3142" stroke-width="6" fill="none"/><circle cx="100" cy="64" r="13" fill="#e6ebf2" stroke="#8f98a8" stroke-width="4"/><circle cx="100" cy="64" r="4" fill="#5f6b80"/>`,
 cid:`${cdBust('#e8dcc0')}<path d="M82 158l18 20 18-20" stroke="#bfae84" stroke-width="4" fill="none"/><path d="M54 168l10 54M146 168l-10 54" stroke="#8a3b22" stroke-width="11"/><path d="M100 180v42" stroke="#bfae84" stroke-width="2.500"/><circle cx="100" cy="194" r="2.500" fill="#8f8059"/><circle cx="100" cy="210" r="2.500" fill="#8f8059"/><path d="M92 168l8 6 8-6 4 12-12-4-12 4z" fill="#25324d"/>${cdHead0('#e9b98e')}<path d="M78 86l14-4M122 86l-14-4" stroke="#6b3d1c" stroke-width="4" stroke-linecap="round"/><circle cx="87" cy="97" r="6" fill="#fff"/><circle cx="113" cy="97" r="6" fill="#fff"/><circle cx="88" cy="98" r="3" fill="#1c1512"/><circle cx="112" cy="98" r="3" fill="#1c1512"/><path d="M100 100l-3 11h7" stroke="#b27d54" stroke-width="2.500" fill="none"/><g fill="#c07a4a"><circle cx="80" cy="110" r="1.500"/><circle cx="85" cy="113" r="1.500"/><circle cx="115" cy="113" r="1.500"/><circle cx="120" cy="110" r="1.500"/></g><path d="M91 127q9-5 18 0" stroke="#7a3a28" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M60 76c-4-30 18-42 44-42 22 0 38 14 36 36z" fill="#59705a"/><path d="M58 78c26-14 60-14 90 2-8 6-16 5-24 2-22-7-44-6-66 0z" fill="#3f5442"/><circle cx="103" cy="34" r="4" fill="#3f5442"/><path d="M88 38c-8 8-12 18-12 32M118 38c6 8 8 18 8 32" stroke="#3f5442" stroke-width="2" fill="none"/><g transform="translate(128 176) rotate(14)"><rect width="50" height="34" fill="#f3ead4"/><path d="M5 8h40M5 15h18M5 21h18M5 27h18M28 15h17v13H28z" stroke="#6a6250" stroke-width="2.500" fill="none"/></g>`,
 cor:`${cdBust('#4a2f7a')}<path d="M100 160v62M60 170l10 52M140 170l-10 52" stroke="#e5c26d" stroke-width="8" opacity=".9"/><path d="M50 164l16 26 16-24 18 28 18-28 16 24 16-26-26-14H76z" fill="#e5c26d"/><g fill="#d7263d"><circle cx="66" cy="192" r="6"/><circle cx="100" cy="196" r="6"/><circle cx="134" cy="192" r="6"/></g>${cdHead0('#f0c8a6')}<g fill="none" stroke="#1c1512" stroke-width="3" stroke-linecap="round"><path d="M86 97m-1 0a2 2 0 1 1 4 1a6 6 0 1 1-10-4a10 10 0 1 1 6 14"/><path d="M114 97m-1 0a2 2 0 1 1 4 1a6 6 0 1 1-10-4a10 10 0 1 1 6 14"/></g><path d="M78 116c12 4 32 4 44 0-2 16-10 22-22 22s-20-6-22-22z" fill="#7a1620"/><path d="M80 117c12 3 28 3 40 0l-2 6c-12 3-24 3-36 0z" fill="#fff"/><path d="M62 78C54 40 78 22 118 14c-14 10-16 22-6 30 12 4 24 14 26 34-20-10-56-10-76 0z" fill="#e5c26d"/><path d="M118 14c-14 10-16 22-6 30" stroke="#b8923f" stroke-width="3" fill="none"/><circle cx="120" cy="13" r="7" fill="#d7263d"/><path d="M62 78c20-10 56-10 76 0l1 9c-22-9-56-9-78 0z" fill="#4a2f7a"/><circle cx="90" cy="52" r="5" fill="#cda54c"/><circle cx="106" cy="60" r="3.500" fill="#cda54c"/>`};
const cdIcon=(r,cls='')=>`<svg class="cdi ${cls}" viewBox="0 0 200 222" role="img" aria-label="${CD_R[r].t}">${CD_ART[r]}</svg>`;

/* ---- o cenário muda com a fase ---- */
const CD_PH=[['night','moon','Noite'],['dawn','news','Jornal'],['day','talk','Debate'],['vote','ballot','Votação'],['verd','bars','Veredito']];
function cdScene(ph){const nt=ph==='night'||ph==='roles',dw=ph==='dawn',C=nt?['#16203c','#0c1326','#e9c46a']:dw?['#c65b45','#3a1f33','#ffcf7a']:ph==='day'?['#d9b36a','#4b3a2e','#6b543f']:ph==='vote'?['#a8553a','#33202a','#ffcf7a']:['#3a2740','#150f1f','#e9c46a'];
 return `<svg class="cd-sky ${ph}" viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="${C[0]}"/>${dw?`<rect y="70" width="360" height="110" fill="#e88a55"/><rect y="110" width="360" height="70" fill="#f6b866"/>`:ph==='day'?`<rect y="80" width="360" height="100" fill="#e8c88a"/>`:''}${nt||ph==='verd'?`<g fill="#f3dc9a">${[[30,30],[70,50],[120,22],[158,44],[210,24],[330,70],[240,60],[20,72],[96,66]].map(([x,y],i)=>`<circle class="st st${i%3}" cx="${x}" cy="${y}" r="1.600"/>`).join('')}</g><g class="moon"><circle cx="292" cy="52" r="24" fill="#f3dc9a"/><circle cx="284" cy="45" r="4" fill="#e2c67c"/><circle cx="300" cy="58" r="5.500" fill="#e2c67c"/></g>`:`<circle class="sunr" cx="${dw?180:286}" cy="${dw?118:50}" r="${dw?34:24}" fill="${dw?'#ffe39a':'#fff0c2'}"/>`}
 ${skyline(C[1],C[2])}${ph==='vote'?`<g transform="translate(146 92)"><rect x="0" y="34" width="68" height="52" rx="3" fill="#e5c26d"/><rect x="-5" y="28" width="78" height="10" rx="2" fill="#b8923f"/><rect x="20" y="31" width="28" height="4" fill="#2a1a12"/><path class="bal" d="M22 4h24v28H22z" fill="#fffbe9"/><path class="bal" d="M27 14l4 5 9-10" stroke="#c8102e" stroke-width="3" fill="none"/></g>`:''}${ph==='verd'?`<g stroke="#0a0f1d" stroke-width="9">${[24,76,128,180,232,284,336].map(x=>`<path d="M${x} 0v180"/>`).join('')}</g><path d="M0 16h360" stroke="#0a0f1d" stroke-width="12"/>`:''}</svg>`}
function cdAssign(ids,cfg){const n=ids.length;let m=cfg.maf>0?cfg.maf:(n<=6?1:n<=9?2:3);m=Math.max(1,Math.min(m,Math.floor((n-1)/2)));
 let r=[];for(let i=0;i<m;i++)r.push('maf');if(cfg.det)r.push('det');if(cfg.med)r.push('med');if(cfg.cor&&n>=6)r.push('cor');r=r.slice(0,n);while(r.length<n)r.push('cid');
 r=shuffle(r);const P={};ids.forEach((id,i)=>P[id]={r:r[i],al:1,ok:0});return P}
const cdAlive=g=>g.ord.filter(id=>g.P[id].al);
const cdOf=(g,r)=>g.ord.filter(id=>g.P[id].r===r);
function cdWin(g){const al=cdAlive(g),m=al.filter(id=>g.P[id].r==='maf').length;if(!m)return 'cid';if(m>=al.length-m)return 'maf';return null}
function cdCheck(g){if(!g.win)g.win=cdWin(g);if(g.win){g.ph='end';return true}return false}
function cdNight(g){g.n={};g.rd={};g.mt=null;g.night++;g.ph='night'}
function cdMafTarget(g){if(g.mt&&g.P[g.mt]&&g.P[g.mt].al)return g.mt;const c={};for(const id of cdOf(g,'maf'))if(g.P[id].al&&g.n[id])c[g.n[id]]=(c[g.n[id]]||0)+1;
 const ks=Object.keys(c);if(!ks.length)return null;const mx=Math.max(...ks.map(k=>c[k]));const top=ks.filter(k=>c[k]===mx).sort();return top[seedOf(g.night+top.join())%top.length]}
function cdResolve(g){const t=cdMafTarget(g);const med=cdOf(g,'med').find(id=>g.P[id].al);const mt=med?g.n[med]||null:null;
 let k=null,sv=0;if(t){if(t===mt)sv=1;else{k=t;g.P[t].al=0}}g.ev={k,sv};g.lastMed=mt;g.day++;(g.lg=g.lg||[]).push({t:'n',d:g.night,k,sv,a:t||0});if(g.lg.length>14)g.lg.shift()}
function cdVerdict(g){const c={};for(const id of cdAlive(g)){const v=g.V[id];if(v)c[v]=(c[v]||0)+1}const ks=Object.keys(c);let o=null;
 if(ks.length){const mx=Math.max(...ks.map(k=>c[k]));const top=ks.filter(k=>c[k]===mx);if(top.length===1&&top[0]!=='0')o=top[0]}
 if(o){g.P[o].al=0;if(g.P[o].r==='cor')g.win='cor'}g.vr={o,c};(g.lg=g.lg||[]).push({t:'v',d:g.day,o:o||0});if(g.lg.length>14)g.lg.shift()}
function cdAdvance(g,cfg,now){switch(g.ph){
 case 'roles':cdNight(g);break;
 case 'night':cdResolve(g);g.ph='dawn';g.at=now+9000;break;
 case 'dawn':if(cdCheck(g))break;g.ph='day';g.end=now+(cfg.talk||120)*1000;break;
 case 'day':g.ph='vote';g.V={};g.end=0;break;
 case 'vote':cdVerdict(g);g.ph='verd';g.at=now+9000;break;
 case 'verd':if(cdCheck(g))break;cdNight(g);break}}
const cdNightDone=(g,id)=>!!g.rd[id];

GAMES.cidade={key:g=>'',name:'Cidade Dorme',line:'Rolê Edition. Nova York, 1939. A Família ataca à noite.',ppl:'4 a 16 jogadores',
 localHint:'Um narrador conduz com o celular',onlineHint:'Deus controla tudo do celular dele',
 rules:'Cada um recebe um papel secreto no próprio celular. À noite, a Família, o Detetive e o Doutor agem pelo celular; de dia, todo mundo debate e vota.',
 cfg0:()=>({narr:'deus',maf:0,det:1,med:1,cor:0,reveal:1,talk:120}),
 cfgUI(c,on,G){return row('Narrador',seg('narr',[['deus','Deus (o anfitrião)'],['auto','Automático']],c.narr,on))+
  row('Família',seg('maf',[[0,'Automático'],[1,'1'],[2,'2'],[3,'3']],c.maf,on))+
  row('Papéis especiais',seg('det',[[1,'Com Detetive'],[0,'Sem']],c.det,on)+seg('med',[[1,'Com Doutor'],[0,'Sem']],c.med,on)+seg('cor',[[0,'Sem Lunático'],[1,'Com Lunático']],c.cor,on))+
  row('Ao ser eliminado',seg('reveal',[[1,'Revela o papel'],[0,'Papel em segredo']],c.reveal,on))+
  row('Tempo de debate',seg('talk',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']],c.talk,on))+
  (c.narr==='deus'?`<p class="muted">No modo Deus, o anfitrião não joga: ele vê os papéis e as escolhas de todos em tempo real e avança as fases.</p>`:`<p class="muted">No modo automático, o anfitrião também joga e o jogo avança sozinho quando todos agem.</p>`)},
 players(G){return G.players.filter(p=>!(G.cfg.narr==='deus'&&p.id===G.host))},
 canStart(G){const n=this.players(G).length;return n>=4?true:`Precisa de pelo menos 4 jogadores${G.cfg.narr==='deus'?' além do Deus':''} (agora: ${n}).`},
 init(G){const ids=shuffle(this.players(G).map(p=>p.id));return{ph:'roles',night:0,day:0,P:cdAssign(ids,G.cfg),ord:ids,n:{},rd:{},dr:{},V:{},mt:null,lastMed:null,ev:null,vr:null,end:0,at:0,win:null}},
 act(g,pid,a,G){const P=g.P,me=P[pid],ctl=pid===G.host,now=Date.now();
  switch(a.k){
   case 'ok':if(g.ph==='roles'&&me)me.ok=1;break;
   case 'nt':{if(g.ph!=='night'||!me||!me.al||g.rd[pid])return;const t=a.t;if(!P[t]||!P[t].al)return;
    if(me.r==='maf'){if(P[t].r==='maf')return;g.n[pid]=t}
    else if(me.r==='det'){if(g.n[pid]||t===pid)return;g.n[pid]=t;(g.dr[pid]=g.dr[pid]||[]).push([t,P[t].r==='maf'?1:0])}
    else if(me.r==='med'){if(t===g.lastMed)return;g.n[pid]=t}
    else{if(t===pid)return;g.n[pid]=t}break}
   case 'rd':if(g.ph==='night'&&me&&me.al&&g.n[pid])g.rd[pid]=1;break;
   case 'vote':if(g.ph==='vote'&&me&&me.al&&(a.t==='0'||(P[a.t]&&P[a.t].al&&a.t!==pid)))g.V[pid]=a.t;break;
   case 'go':if(ctl&&g.ph!=='end')cdAdvance(g,G.cfg,now);break;
   case 'mt':if(ctl&&G.cfg.narr==='deus'&&g.ph==='night')g.mt=g.mt===a.t?null:a.t;break;
   case 'kill':if(ctl&&P[a.t]&&G.cfg.narr==='deus'){P[a.t].al=0;if(g.ph!=='night')cdCheck(g)}break;
   case 'rev':if(ctl&&P[a.t]&&G.cfg.narr==='deus')P[a.t].al=1;break;
   case 'add':if(ctl&&g.end)g.end=Math.max(now,g.end)+(a.s|0)*1000;break;
   case 'stop':if(ctl&&g.ph==='day')g.end=now;break}},
 tick(g,now,G){if(G.cfg.narr!=='auto'){return false}const al=cdAlive(g);
  if((g.ph==='roles'&&g.ord.every(id=>g.P[id].ok))||(g.ph==='night'&&al.every(id=>g.rd[id]))||((g.ph==='dawn'||g.ph==='verd')&&now>=g.at)||(g.ph==='day'&&now>=g.end)||(g.ph==='vote'&&al.every(id=>g.V[id]))){cdAdvance(g,G.cfg,now);return true}return false},
 view(g,G,me){if(G.cfg.narr==='deus'&&me===G.host)return cdDeus(g,G);const p=g.P[me];
  const hdr=cdHead(g);if(g.ph==='end')return `<main class="cd">${hdr}${cdEnd(g,G)}${endBtns(G)}</main>`;
  if(!p)return `<main class="cd">${hdr}<p class="lead">Você está assistindo esta partida.</p>${cdPublic(g,G)}</main>`;
  if(!p.al)return `<main class="cd">${hdr}<div class="cd-ghost">${av(me,pname(G,me),'xxl')}<h2>Você virou fantasma</h2><p>Agora você vê tudo, mas não pode contar nada para os vivos.</p></div>${cdTable(g,G,false)}${cdAutoCtl(g,G,me)}</main>`;
  let b='';
  if(g.ph==='roles')b=cdRoleCard(g,G,me,()=>p.ok?`<p class="wait">Esperando todos verem seus papéis…</p>`:`<button class="btn deco" data-a="cd.ok">Entendi, estou pronto</button>`);
  else if(g.ph==='night')b=cdNightView(g,G,me);
  else if(g.ph==='dawn')b=cdPaper(g,G);
  else if(g.ph==='day')b=`<section class="cd-day">${g.end?ring(g.end,(G.cfg.talk||120)*1000,'xl'):''}<p>Quem é da Família? Defendam-se, acusem, desconfiem.</p></section>${cdPublic(g,G)}`;
  else if(g.ph==='vote')b=cdVote(g,G,me);
  else if(g.ph==='verd')b=cdVerdView(g,G);
  return `<main class="cd">${hdr}${b}${cdMyRole(g,me)}${cdAutoCtl(g,G,me)}</main>`},
 onState(G){const g=G.g,k=g.ph+g.night+g.day;if(k!==this._k){if(this._k!==undefined&&g.ph!=='roles')({night:()=>Snd.night(),dawn:()=>Snd.morning(),vote:()=>Snd.beep(),verd:()=>Snd.gavel()}[g.ph]||(()=>{}))();this._k=k;S.show.cdcard=false}},
 lnew:()=>({ph:'setup',cfg:{maf:0,det:1,med:1,cor:0,reveal:1,talk:120},names:LS.get('cdNames',[]),i:0,g:null,st:0}),
 lview:cdLocal,
 ltick(now){const L=S.L;if(L&&L.g&&L.ph==='day'&&L.g.end&&now>=L.g.end&&!L.dayDone){L.dayDone=1;App.render()}}};

function cdHead(g){const t={roles:'Papéis secretos',night:'Noite '+g.night,dawn:'Amanhecer',day:'Dia '+g.day,vote:'Votação',verd:'Veredito',end:'Fim de jogo'}[g.ph];if(g.ph==='end')return '';
 return `<header class="cd-stage" data-k="st-${g.ph}">${cdScene(g.ph)}<h2>${t}</h2>${g.ph==='roles'?'':`<ol class="cd-steps" aria-label="Fases">${CD_PH.map(([k,ic,n])=>`<li class="${k===g.ph?'on':''}" ${k===g.ph?'aria-current="step"':''}>${IC(ic)}<span>${n}</span></li>`).join('')}</ol>`}</header>`}
function cdMyRole(g,me){const p=g.P[me];if(!p)return '';const k='cdr';return fold('myrole','Meu papel',`<div>${cdIcon(p.r)}<p><b>${CD_R[p.r].t}</b><span>${CD_R[p.r].d}</span></p></div>`)}
const skyMini=`<svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="60" cy="60" r="47" fill="none" stroke="currentColor" stroke-width="1"/><path d="M22 88V62h10V48h10v14h6V30l12-16 12 16v32h6V48h10v14h10v26z" fill="currentColor"/><path d="M84 26a11 11 0 1 0 8 17 9 9 0 0 1-8-17z" fill="currentColor"/></svg>`;
function cdRoleCard(g,G,me,foot){const p=g.P[me];const shown=S.show.cdcard;const mates=p.r==='maf'?cdOf(g,'maf').filter(x=>x!==me).map(x=>pname(G,x)):[];
 return `<button class="cd-card ${shown?'up':''}" data-a="cd.flip" aria-label="Mostrar ou esconder seu papel">${shown?`<span class="sun"></span>${cdIcon(p.r)}<span class="cd-rt">${CD_R[p.r].t}</span><span class="cd-rd">${CD_R[p.r].d}</span>${mates.length?`<span class="cd-rd">Sua Família: <b>${mates.map(esc).join(', ')}</b></span>`:''}<span class="cd-hint">Toque para esconder</span>`:`<span class="cd-deck">${skyMini}</span><span class="cd-rt">Seu papel</span><span class="cd-hint">Toque para ver, sem ninguém olhando</span>`}</button>${foot?foot():''}`}
ACT['cd.flip']=()=>{S.show.cdcard=!S.show.cdcard;App.render()};
ACT['cd.ok']=()=>{S.show.cdcard=false;Net.send({k:'ok'})};
function cdGrid(g,G,ids,cur,act,dis={},who={}){return `<div class="cd-grid">${ids.map(id=>`<button class="cd-p ${cur===id?'on':''}" data-k="p-${esc(id)}" data-a="${act}" data-v="${esc(id)}" aria-pressed="${cur===id}" ${dis[id]?'disabled':''}>${av(id,pname(G,id),'xl')}<span>${esc(pname(G,id))}</span>${who[id]&&who[id].length?`<small class="who">${who[id].map(w=>av(w,pname(G,w),'xs')).join('')}<i>${who[id].length}</i></small>`:''}${dis[id]?`<small>${dis[id]}</small>`:''}</button>`).join('')}</div>`}
function cdNightView(g,G,me){const p=g.P[me];const al=cdAlive(g);
 if(g.rd[me])return `<section class="sleep"><div class="zz" aria-hidden="true"><i>Z</i><i>z</i><i>z</i></div><div class="bed">${av(me,pname(G,me),'xxl')}</div><h2>Você está dormindo</h2><p>Aguarde o amanhecer. Deixe o celular quietinho.</p><p class="muted">${cdAlive(g).filter(id=>g.rd[id]).length} de ${cdAlive(g).length} já dormiram.</p></section>`;
 const cur=g.n[me];let h='',sub='';
 if(p.r==='maf'){const mates=cdOf(g,'maf');const tags={};for(const m of mates)if(g.n[m]&&g.P[m].al)(tags[g.n[m]]=tags[g.n[m]]||[]).push(m);
  h='Família, escolham a vítima';sub='Combinem baixinho. Vale a escolha da maioria.';return `<section class="cd-act r-maf"><h3>${h}</h3><p>${sub}</p>${cdGrid(g,G,al.filter(id=>g.P[id].r!=='maf'),cur,'cd.nt',{},tags)}${cdSleepBtn(cur)}</section>`}
 if(p.r==='det'){const res=(g.dr[me]||[]);const last=cur&&res[res.length-1];
  const hist=res.length?`<ul class="det">${res.map(([t,m],i)=>`<li>Noite ${i+1}: <b>${esc(pname(G,t))}</b> ${m?'<span class="bad">é da Família</span>':'é inocente'}</li>`).join('')}</ul>`:'';
  if(cur)return `<section class="cd-act"><h3>Resultado da investigação</h3><div class="verdict ${last[1]?'bad':''}">${av(last[0],pname(G,last[0]),'xl')}<p>${esc(pname(G,last[0]))} <b>${last[1]?'é da Família':'é inocente'}</b></p></div>${hist}${cdSleepBtn(cur)}</section>`;
  return `<section class="cd-act"><h3>Detetive, quem você investiga?</h3><p>Só uma pessoa por noite.</p>${cdGrid(g,G,al.filter(id=>id!==me),cur,'cd.nt')}${hist}</section>`}
 if(p.r==='med'){const dis={};if(g.lastMed&&g.P[g.lastMed]&&g.P[g.lastMed].al)dis[g.lastMed]='protegido ontem';
  return `<section class="cd-act"><h3>Doutor, quem você protege?</h3><p>Pode ser você mesmo.</p>${cdGrid(g,G,al,cur,'cd.nt',dis)}${cdSleepBtn(cur)}</section>`}
 return `<section class="cd-act"><h3>Em quem você desconfia?</h3><p>Todo mundo mexe no celular à noite, assim ninguém se entrega.</p>${cdGrid(g,G,al.filter(id=>id!==me),cur,'cd.nt')}${cdSleepBtn(cur)}</section>`}
const cdSleepBtn=cur=>`<button class="btn deco" data-a="cd.rd" ${cur?'':'disabled'}>Confirmar e dormir</button>`;
ACT['cd.nt']=v=>{Snd.tap();Net.send({k:'nt',t:v})};
ACT['cd.rd']=()=>Net.send({k:'rd'});
const cdPhoto=(id,G,k)=>`<figure class="ph ${k}"><div>${id?av(id,pname(G,id),''):k==='calm'?`<svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="180" fill="#d8cba8"/><circle cx="280" cy="50" r="26" fill="#f3ead4"/>${skyline('#5d5340','#d8cba8')}</svg>`:''}${k==='jail'?'<span class="grade"></span>':k==='saved'?cdIcon('med'):''}</div></figure>`;
function cdPaper(g,G,cfg){cfg=cfg||G.cfg;const e=g.ev||{};let hl,sub,ph;const last=(g.lg||[]).filter(x=>x.t==='n').pop()||{};
 if(e.k){hl=`${esc(pname(G,e.k))} é encontrado sem vida`;sub=cfg.reveal?`A polícia confirma: era ${CD_R[g.P[e.k].r].t}.`:'A identidade da vítima segue um mistério.';ph=cdPhoto(e.k,G,'dead')}
 else if(e.sv){hl='Atentado frustrado!';sub='A Família atacou, mas o Doutor chegou a tempo.';ph=cdPhoto(null,G,'saved')}
 else{hl='Noite tranquila na cidade';sub='Ninguém se machucou. Até agora.';ph=cdPhoto(null,G,'calm')}
 return `<article class="paper" data-k="pp-${g.day}"><div class="mast">Diário da Noite<small>Nova York · Edição ${g.day} · 5 centavos</small></div><h2>${hl}</h2>${ph}<p>${sub}</p><div class="cols" aria-hidden="true"><i></i><i></i></div></article>`}
function cdVote(g,G,me){const al=cdAlive(g);const c={},who={};for(const id of al){const v=g.V[id];if(v){c[v]=(c[v]||0)+1;(who[v]=who[v]||[]).push(id)}}
 return `<section class="cd-act"><h3>Quem vai preso?</h3><p>${Object.keys(g.V).length} de ${al.length} votaram. Dá para mudar o voto até o fim.</p>${cdGrid(g,G,al.filter(id=>id!==me),g.V[me],'cd.vote',{},who)}
 <button class="btn ghost ${g.V[me]==='0'?'on':''}" data-a="cd.vote" data-v="0">Ninguém, pular a votação${who['0']?` (${who['0'].length})`:''}</button></section>`}
ACT['cd.vote']=v=>{Snd.tap();Net.send({k:'vote',t:v})};
function cdVerdView(g,G,cfg){cfg=cfg||G.cfg;const o=g.vr&&g.vr.o;return `<article class="paper" data-k="pv-${g.day}"><div class="mast">Edição Extra<small>Nova York · Dia ${g.day}</small></div>${o?`<h2>${esc(pname(G,o))} vai para a cadeia</h2>${cdPhoto(o,G,'jail')}<p>${cfg.reveal?`Era ${CD_R[g.P[o].r].t}.`:'O papel continua em segredo.'}${g.P[o].r==='cor'?' E era exatamente isso que ele queria!':''}</p>`:`<h2>Empate na votação</h2>${cdPhoto(null,G,'calm')}<p>Ninguém foi preso hoje.</p>`}</article>`}
function cdPublic(g,G){return `<ul class="cd-pub">${g.ord.map(id=>`<li class="${g.P[id].al?'':'dead'}" data-k="u-${esc(id)}">${av(id,pname(G,id),'lg')}<span>${esc(pname(G,id))}</span>${g.P[id].al?'':'<small>fora</small>'}</li>`).join('')}</ul>`}
function cdTable(g,G,ctl){const nt=id=>{const t=g.n[id];return t?esc(pname(G,t)):'—'};
 return `<div class="scroll"><table class="cd-t"><thead><tr><th>Jogador</th><th>Papel</th><th>${g.ph==='vote'?'Voto':'Noite'}</th>${ctl?'<th></th>':''}</tr></thead><tbody>${g.ord.map(id=>{const p=g.P[id];
  const col=g.ph==='vote'?(g.V[id]?(g.V[id]==='0'?'pular':esc(pname(G,g.V[id]))):'—'):g.ph==='night'?`${nt(id)}${g.rd[id]?' ✓':''}`:g.ph==='roles'?(p.ok?'pronto':'vendo…'):'';
  return `<tr class="${p.al?'':'dead'}"><td><span class="tdn">${av(id,pname(G,id),'sm')}${esc(pname(G,id))}</span></td><td><span class="rb r-${p.r}">${CD_R[p.r].n}</span></td><td>${col}</td>${ctl?`<td>${p.al?`<button class="mini" data-a="cd.kill" data-v="${esc(id)}">eliminar</button>`:`<button class="mini" data-a="cd.rev" data-v="${esc(id)}">reviver</button>`}</td>`:''}</tr>`}).join('')}</tbody></table></div>`}
ACT['cd.kill']=v=>Net.send({k:'kill',t:v});ACT['cd.rev']=v=>Net.send({k:'rev',t:v});
function cdAutoCtl(g,G,me){if(G.cfg.narr!=='auto'||me!==G.host||g.ph==='end')return '';return fold('hostctl','Controles do anfitrião',`<p class="muted">O jogo avança sozinho. Use só se alguém travar.</p><button class="btn ghost" data-a="cd.go">Forçar próxima fase</button>`)}
ACT['cd.go']=()=>Net.send({k:'go'});
const CD_SCRIPT={roles:'Todos estão vendo seus papéis no celular. Quando todos estiverem prontos, comece a noite.',
 night:'“A cidade dorme… Família, Detetive e Doutor: façam suas escolhas no celular.” Todo mundo mexe no celular, então ninguém se entrega.',
 dawn:'“A cidade acorda…” Leia a manchete do jornal em voz alta.',day:'Debate aberto. Controle o tempo e abra a votação quando quiser.',
 vote:'Votação aberta nos celulares. Encerre quando todos votarem.',verd:'Leia o veredito. Depois, a cidade dorme de novo.'};
function cdDeus(g,G){const al=cdAlive(g);const next={roles:'Começar a noite',night:'Amanhecer',dawn:'Abrir o debate',day:'Abrir a votação',vote:'Encerrar votação',verd:'Cair a noite'}[g.ph];
 let mid='';
 if(g.ph==='roles')mid=`<p class="lead">${g.ord.filter(id=>g.P[id].ok).length} de ${g.ord.length} prontos.</p>`;
 if(g.ph==='night'){const t=cdMafTarget(g);const med=cdOf(g,'med').find(id=>g.P[id].al);const det=cdOf(g,'det').find(id=>g.P[id].al);
  const sus={};for(const id of al)if(['cid','cor'].includes(g.P[id].r)&&g.n[id])sus[g.n[id]]=(sus[g.n[id]]||0)+1;
  const tg=al.filter(id=>g.P[id].r!=='maf');
  mid=`<div class="deus-n"><div><span class="rb r-maf">Família</span> ${cdOf(g,'maf').filter(id=>g.P[id].al).map(id=>`${esc(pname(G,id))} → ${g.n[id]?esc(pname(G,g.n[id])):'…'}`).join(' · ')}<p>Alvo: <b>${t?esc(pname(G,t)):'ninguém ainda'}</b>${g.mt?' (definido por você)':''}</p>
   ${fold('mtsel','Definir o alvo você mesmo',cdGrid(g,G,tg,g.mt,'cd.mt'))}</div>
   ${med?`<div><span class="rb r-med">Doutor</span> protege <b>${g.n[med]?esc(pname(G,g.n[med])):'…'}</b></div>`:''}
   ${det?`<div><span class="rb r-det">Detetive</span> investiga <b>${g.n[det]?esc(pname(G,g.n[det]))+' — '+(g.P[g.n[det]].r==='maf'?'é da Família':'inocente'):'…'}</b></div>`:''}
   ${Object.keys(sus).length?`<div><span class="rb r-cid">Suspeitas</span> ${Object.entries(sus).map(([k,v])=>`${esc(pname(G,k))} (${v})`).join(' · ')}</div>`:''}
   <p class="muted">${al.filter(id=>g.rd[id]).length} de ${al.length} já dormiram.</p></div>`}
 if(g.ph==='dawn')mid=cdPaper(g,G);
 if(g.ph==='day')mid=`<div class="deus-tm">${g.end?ring(g.end,(G.cfg.talk||120)*1000,'xl'):''}<div class="row"><button class="btn ghost" data-a="cd.time" data-v="30">+30 s</button><button class="btn ghost" data-a="cd.time" data-v="60">+1 min</button><button class="btn ghost" data-a="cd.stop">Zerar</button></div></div>`;
 if(g.ph==='vote')mid=`<p class="lead">${Object.keys(g.V).length} de ${al.length} votaram.</p>`;
 if(g.ph==='verd')mid=cdVerdView(g,G);
 if(g.ph==='end')return `<main class="cd">${cdHead(g)}${cdEnd(g,G)}${endBtns(G)}</main>`;
 return `<main class="cd deus">${cdHead(g)}<section class="deus-top"><div class="deus-hd"><span class="tag gold">${IC('eye')}Você é Deus</span>${sayBtn(CD_SAY[g.ph]||CD_SCRIPT[g.ph])}</div><p class="script">${CD_SCRIPT[g.ph]}</p>${mid}<button class="btn deco big" data-a="cd.go">${next}</button></section>${cdTable(g,G,true)}${cdLog(g,G)}</main>`}
ACT['cd.mt']=v=>Net.send({k:'mt',t:v});ACT['cd.time']=v=>Net.send({k:'add',s:+v});ACT['cd.stop']=()=>Net.send({k:'stop'});
function cdEnd(g,G){const w={maf:['A Família venceu','A cidade caiu nas mãos da Família.'],cid:['A cidade venceu','Toda a Família está atrás das grades.'],cor:['O Lunático venceu','A cidade prendeu exatamente quem queria ser preso.']}[g.win]||['Fim de jogo',''];
 const won=id=>g.win==='cor'?g.P[id].r==='cor':g.win==='maf'?g.P[id].r==='maf':g.win==='cid'?!['maf','cor'].includes(g.P[id].r):false;
 return `${winHead(w[0],w[1],g.win?`<span class="cd-win">${cdIcon(g.win==='cid'?'det':g.win)}</span>`:'')}<ul class="cd-cast">${g.ord.slice().sort((a,b)=>won(b)-won(a)).map(id=>`<li class="${g.P[id].al?'':'dead'} ${won(id)?'won':''}">${cdIcon(g.P[id].r)}<span>${av(id,pname(G,id),'sm')}${esc(pname(G,id))}</span><small>${CD_R[g.P[id].r].n}${g.P[id].al?'':' · fora'}</small></li>`).join('')}</ul>${cdLog(g,G)}`}

/* ---- Cidade Dorme num celular só: o narrador conduz ---- */
function cdLG(L){return{players:L.names.map((n,i)=>({id:'p'+i,n}))}}
function cdLocal(L){const G=cdLG(L),g=L.g;
 if(L.ph==='setup')return `<main class="cd setup">${cover('cidade','Uma pessoa narra e fica com o celular. As outras jogam.')}
  ${nameBox('cdn','cd.addn','cd.deln',L.names)}
  ${row('Família',seg('maf',[[0,'Automático'],[1,'1'],[2,'2'],[3,'3']],L.cfg.maf))}${row('Papéis especiais',seg('det',[[1,'Com Detetive'],[0,'Sem']],L.cfg.det)+seg('med',[[1,'Com Doutor'],[0,'Sem']],L.cfg.med)+seg('cor',[[0,'Sem Lunático'],[1,'Com Lunático']],L.cfg.cor))}
  ${row('Ao ser eliminado',seg('reveal',[[1,'Revela o papel'],[0,'Em segredo']],L.cfg.reveal))}${row('Debate',seg('talk',[[60,'1 min'],[120,'2 min'],[180,'3 min'],[300,'5 min']],L.cfg.talk))}
  <button class="btn deco big" data-a="cd.lstart" ${L.names.length>=4?'':'disabled'}>Distribuir papéis</button>${L.names.length<4?'<p class="muted c">Mínimo de 4 jogadores.</p>':''}</main>`;
 const hdr=cdHead(g);
 if(L.ph==='reveal'){const id=g.ord[L.i];const p=g.P[id];
  if(!L.peek)return `<main class="cd">${hdr}<section class="pass"><p>Passe o celular para</p>${av(id,pname(G,id),'xxl')}<h2>${esc(pname(G,id))}</h2><button class="btn deco big" data-a="cd.peek">Sou eu. Ver meu papel</button></section><p class="muted c">${L.i+1} de ${g.ord.length}</p></main>`;
  return `<main class="cd">${hdr}<div class="cd-card up"><span class="sun"></span>${cdIcon(p.r)}<span class="cd-rt">${CD_R[p.r].t}</span><span class="cd-rd">${CD_R[p.r].d}</span></div><button class="btn deco big" data-a="cd.hide">Esconder e passar</button></main>`}
 if(L.ph==='night'){const st=L.steps[L.st];const al=cdAlive(g);
  const alive=r=>cdOf(g,r).some(id=>g.P[id].al);let body='';
  const hd=L.steps.includes('det'),hm=L.steps.includes('med');
  const SAYL={sleep:'A cidade dorme. Todos fecham os olhos.',maf:'Família, acordem. Apontem quem vai morrer esta noite.',det:'Família, durmam. Detetive, acorde. Aponte quem você quer investigar.',med:(hd?'Detetive, durma.':'Família, durmam.')+' Doutor, acorde. Aponte quem você quer proteger.',wake:(hm?'Doutor, durma.':hd?'Detetive, durma.':'Família, durmam.')+' A cidade acorda!'};
  if(st==='sleep')body=`<p class="script big">“A cidade dorme. Todos fecham os olhos.”</p>`;
  if(st==='maf')body=`<p class="script big">“Família, acordem. Apontem quem vai morrer esta noite.”</p>${alive('maf')?cdGrid(g,G,al.filter(id=>g.P[id].r!=='maf'),L.mt,'cd.lpick'):''}<p class="script">Depois: “Família, durmam.”</p>`;
  if(st==='det'){const r=L.dt&&g.P[L.dt];body=`<p class="script big">“Detetive, acorde. Aponte quem você quer investigar.”</p>${alive('det')?cdGrid(g,G,al.filter(id=>g.P[id].r!=='det'),L.dt,'cd.lpick')+(r?`<div class="verdict ${r.r==='maf'?'bad':''}">${av(L.dt,pname(G,L.dt),'xl')}<p>${esc(pname(G,L.dt))} <b>${r.r==='maf'?'é da Família':'é inocente'}</b></p></div><p class="muted c">Faça o sinal combinado para o Detetive: polegar para cima se for da Família.</p>`:''):'<p class="muted">O Detetive já saiu do jogo. Chame mesmo assim e espere alguns segundos, para ninguém perceber.</p>'}<p class="script">Depois: “Detetive, durma.”</p>`}
  if(st==='med'){const dis={};if(g.lastMed&&g.P[g.lastMed].al)dis[g.lastMed]='ontem';body=`<p class="script big">“Doutor, acorde. Aponte quem você quer proteger.”</p>${alive('med')?cdGrid(g,G,al,L.md,'cd.lpick',dis):'<p class="muted">O Doutor já saiu do jogo. Chame mesmo assim e espere alguns segundos.</p>'}<p class="script">Depois: “Doutor, durma.”</p>`}
  if(st==='wake')body=`<p class="script big">“A cidade acorda!”</p>`;
  return `<main class="cd deus">${hdr}<div class="deus-hd"><span class="tag gold">${IC('eye')}Narrador</span>${sayBtn(SAYL[st])}</div>${body}<button class="btn deco big" data-a="cd.lnext">${st==='wake'?'Ver o jornal':'Próximo'}</button>${cdTable(g,G,false)}</main>`}
 if(L.ph==='dawn')return `<main class="cd">${hdr}<div class="deus-hd"><span></span>${sayBtn(cdPaperText(g,G,L.cfg))}</div>${cdPaper(g,G,L.cfg)}<button class="btn deco big" data-a="cd.lday">Abrir o debate</button></main>`;
 if(L.ph==='day')return `<main class="cd">${hdr}<section class="cd-day">${ring(g.end,L.cfg.talk*1000,'xl')}<p>Quem é da Família? Defendam-se, acusem, desconfiem.</p><div class="row"><button class="btn ghost" data-a="cd.ladd">+30 s</button></div></section><button class="btn deco big" data-a="cd.lvote">Ir para a votação</button>${cdPublic(g,G)}</main>`;
 if(L.ph==='vote')return `<main class="cd">${hdr}<section class="cd-act"><h3>Contem os votos na mão</h3><p>Toque em quem a cidade decidiu prender.</p>${cdGrid(g,G,cdAlive(g),null,'cd.lout')}<button class="btn ghost" data-a="cd.lout" data-v="0">Empate: ninguém vai preso</button></section></main>`;
 if(L.ph==='verd')return `<main class="cd">${hdr}${cdVerdView(g,G,L.cfg)}<button class="btn deco big" data-a="cd.lnight">${g.win||cdWin(g)?'Ver o resultado':'Cair a noite'}</button></main>`;
 if(L.ph==='end')return `<main class="cd">${hdr}${cdEnd(g,G)}${lEnd('cd.lagain')}</main>`;
 return ''}
ACT['cd.addn']=()=>addName('cdn','cdNames');
ACT['cd.deln']=v=>{S.L.names.splice(+v,1);LS.set('cdNames',S.L.names);App.render()};
ACT['cd.lstart']=()=>{const L=S.L;const ids=shuffle(L.names.map((n,i)=>'p'+i));L.g={ph:'roles',night:0,day:0,P:cdAssign(ids,L.cfg),ord:ids,n:{},rd:{},dr:{},V:{},mt:null,lastMed:null,ev:null,vr:null,end:0,win:null};L.ph='reveal';L.i=0;L.peek=0;App.render()};
ACT['cd.peek']=()=>{S.L.peek=1;App.render()};
ACT['cd.hide']=()=>{const L=S.L;L.peek=0;L.i++;if(L.i>=L.g.ord.length)cdLNight(L);App.render()};
function cdLNight(L){const g=L.g;cdNight(g);L.ph='night';L.steps=['sleep','maf'];if(L.cfg.det&&cdOf(g,'det').length)L.steps.push('det');if(L.cfg.med&&cdOf(g,'med').length)L.steps.push('med');L.steps.push('wake');L.st=0;L.mt=L.dt=L.md=null;Snd.night()}
ACT['cd.lpick']=v=>{const L=S.L,st=L.steps[L.st];if(st==='maf')L.mt=v;if(st==='det')L.dt=v;if(st==='md'||st==='med')L.md=v;Snd.tap();App.render()};
ACT['cd.lnext']=()=>{const L=S.L,g=L.g,st=L.steps[L.st];
 if(st==='maf'&&cdOf(g,'maf').some(id=>g.P[id].al)&&!L.mt)return toast('Escolha a vítima da Família.');
 if(st==='wake'){Snd.morning();g.mt=L.mt;const med=cdOf(g,'med').find(id=>g.P[id].al);if(med)g.n[med]=L.md;cdResolve(g);g.ph='dawn';L.ph='dawn';App.render();return}
 L.st++;App.render()};
ACT['cd.lday']=()=>{const L=S.L;if(cdCheck(L.g)){L.ph='end';return App.render()}L.ph='day';L.dayDone=0;L.g.ph='day';L.g.end=Date.now()+L.cfg.talk*1000;App.render()};
ACT['cd.ladd']=()=>{S.L.g.end=Math.max(Date.now(),S.L.g.end)+30000;App.render()};
ACT['cd.lvote']=()=>{S.L.ph='vote';S.L.g.ph='vote';App.render()};
ACT['cd.lout']=v=>{const L=S.L,g=L.g;let o=v==='0'?null:v;if(o){g.P[o].al=0;if(g.P[o].r==='cor')g.win='cor'}g.vr={o};(g.lg=g.lg||[]).push({t:'v',d:g.day,o:o||0});L.ph='verd';g.ph='verd';Snd.gavel();App.render()};
ACT['cd.lnight']=()=>{const L=S.L;if(cdCheck(L.g)){L.ph='end';return App.render()}cdLNight(L);App.render()};
ACT['cd.lagain']=()=>{S.L.g=null;ACT['cd.lstart']()};

const CD_SAY={roles:'Olhem seus papéis no celular, sem deixar ninguém ver.',night:'A cidade dorme. Família, Detetive e Doutor: façam suas escolhas no celular. Todos mexam no celular.',dawn:'A cidade acorda.',day:'Debate aberto. Quem é da Família?',vote:'Hora de votar. Quem vai para a cadeia?',verd:'A cidade decidiu.'};
function cdPaperText(g,G,cfg){const e=g.ev||{};if(e.k)return `A cidade acorda. ${pname(G,e.k)} foi encontrado sem vida.`+(cfg.reveal?` Era ${CD_R[g.P[e.k].r].t}.`:'');if(e.sv)return 'A cidade acorda. A Família atacou, mas o Doutor chegou a tempo. Ninguém morreu.';return 'A cidade acorda. Foi uma noite tranquila.'}
function cdLog(g,G){const lg=g.lg||[];if(!lg.length)return '';return fold('cd-log'+(g.ph==='end'?' e':''),'Diário da partida',`<ol>${lg.map(e=>e.t==='n'?`<li><b>Noite ${e.d}</b> — ${e.k?`${esc(pname(G,e.k))} foi morto pela Família`:e.sv?`a Família atacou ${esc(pname(G,e.a))}, mas o Doutor salvou`:'ninguém foi atacado'}.</li>`:`<li><b>Dia ${e.d}</b> — ${e.o?`${esc(pname(G,e.o))} foi preso (${CD_R[g.P[e.o].r].n})`:'empate, ninguém foi preso'}.</li>`).join('')}</ol>`,g.ph==='end')}

