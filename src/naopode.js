/* ===================== NÃO PODE ===================== */
const NP_CATOPTS=Object.entries(NP_CATS).map(([k,o])=>[k,o.n]);
function npDeck(cfg){const cats=cfg.cats&&cfg.cats.length?cfg.cats:Object.keys(NP_CATS);const idx=[];NP_CARDS.forEach((c,i)=>{if(cats.includes(c.c)&&(!cfg.dif||c.d===cfg.dif))idx.push(i)});return fresh('np',idx.length?idx:NP_CARDS.map((c,i)=>i))}
function npDraw(g){if(g.di>=g.deck.length){g.deck=shuffle(g.deck);g.di=0}g.card=g.deck[g.di++];g.cid++;used('np',g.card)}
const npTeam=g=>g.turn%2;
const npGiver=g=>{const T=g.T[npTeam(g)];return T.ids.length?T.ids[T.gi%T.ids.length]:null};
function npInit(ids,cfg,names){const T=[{n:names?names[0]:'Laranja',ids:[],sc:0,gi:0},{n:names?names[1]:'Azul',ids:[],sc:0,gi:0}];shuffle(ids).forEach((id,i)=>T[i%2].ids.push(id));
 return{ph:'ready',T,turn:0,tot:(cfg.rounds||3)*2,deck:npDeck(cfg),di:0,card:null,cid:0,res:[],end:0,sk:0}}
function npAct(g,a,role,cfg,now){
 if(a.k==='start'&&g.ph==='ready'&&role.giver){g.ph='play';g.end=now+(cfg.time||60)*1000;g.res=[];g.sk=0;npDraw(g);return}
 if(g.ph==='play'&&a.c===g.cid&&now<g.end+800){const c=NP_CARDS[g.card];
  if(a.k==='hit'&&role.giver){g.T[npTeam(g)].sc++;g.res.push([g.card,1]);npDraw(g)}
  else if(a.k==='skip'&&role.giver){if(cfg.skips>=0&&g.sk>=cfg.skips)return;g.sk++;g.res.push([g.card,0]);npDraw(g)}
  else if(a.k==='tabu'&&(role.rival||role.giver||role.host)){g.T[1-npTeam(g)].sc++;g.res.push([g.card,-1]);g.tb=Date.now();npDraw(g)}
  return}
 if(a.k==='endturn'&&g.ph==='play'&&(role.host||role.giver)){g.end=now;g.ph='sum';return}
 if(a.k==='pula'&&g.ph==='ready'&&role.host){g.T[npTeam(g)].gi++;return}
 if(a.k==='shuf'&&g.ph==='ready'&&g.turn===0&&role.host){const ids=shuffle(g.T[0].ids.concat(g.T[1].ids));g.T[0].ids=[];g.T[1].ids=[];ids.forEach((id,i)=>g.T[i%2].ids.push(id));return}
 if(a.k==='next'&&g.ph==='sum'&&(role.host||role.giver)){g.T[npTeam(g)].gi++;g.turn++;g.ph=g.turn>=g.tot?'end':'ready';g.card=null}}
const NP_COL=['Laranja','Azul'];
function npScore(g,G,cfg){const t=(cfg&&cfg.time||60)*1000,side=(T,i)=>`<div class="np-t t${i} ${npTeam(g)===i&&g.ph!=='end'?'act':''}"><span>${esc(T.n)}</span><b data-k="s${T.sc}">${T.sc}</b>${G&&T.ids.length?`<small aria-label="${T.ids.map(id=>esc(pname(G,id))).join(', ')}">${T.ids.slice(0,6).map(id=>av(id,pname(G,id),'xs')).join('')}${T.ids.length>6?`<i>+${T.ids.length-6}</i>`:''}</small>`:''}</div>`;
 return `<div class="np-score">${side(g.T[0],0)}<div class="np-mid">${g.ph==='play'?ring(g.end,t):`<span class="np-vez"><small>Vez</small>${Math.min(g.turn+1,g.tot)}<small>de ${g.tot}</small></span>`}</div>${side(g.T[1],1)}</div>`}
function npCard(g){const c=NP_CARDS[g.card];if(!c)return '';return `<div class="np-card deal" data-k="c${g.cid}"><header>${catIcon(c.c)}<span>${NP_CATS[c.c].n}</span><i class="pips" aria-label="Dificuldade ${c.d} de 3">${[1,2,3].map(n=>`<u class="${n<=c.d?'on':''}"></u>`).join('')}</i></header><h2 class="${c.w.length>14?'long':''}">${esc(c.w)}</h2><p class="np-no">${IC('ban')}Não pode falar</p><ul>${c.f.map(w=>`<li>${IC('x')}<span>${esc(w)}</span></li>`).join('')}</ul></div>`}
const npMouth=t=>`<svg class="np-mouth t${t}" viewBox="0 0 220 150" aria-hidden="true"><path d="M118 48L196 14v122l-78-34z" fill="var(--tc)"/><path d="M196 14c10 16 14 38 14 61s-4 45-14 61z" fill="#fff" opacity=".85"/><rect x="88" y="50" width="34" height="50" rx="8" fill="#fff4ea"/><path d="M96 100l6 34h18l-6-34z" fill="#fff4ea"/><g stroke="var(--tc)" stroke-width="7" stroke-linecap="round" class="waves"><path d="M70 75H34"/><path d="M72 52L42 34"/><path d="M72 98l-30 18"/></g></svg>`;
function npSum(g){return `<ul class="np-res">${g.res.map(([i,r])=>`<li class="r${r}">${catIcon(NP_CARDS[i].c)}<span>${esc(NP_CARDS[i].w)}</span><b>${IC(r===1?'check':r===-1?'ban':'skip')}${r===1?'acertou':r===-1?'proibida':'pulou'}</b></li>`).join('')||'<li>Nenhuma carta nesta vez.</li>'}</ul>`}
function npEnd(g){const [a,b]=g.T;return a.sc===b.sc?winHead('Empate!',`${a.sc} a ${b.sc}. Ninguém leva essa.`):winHead(`Time ${esc((a.sc>b.sc?a:b).n)} venceu!`,`${Math.max(a.sc,b.sc)} a ${Math.min(a.sc,b.sc)}`)}

GAMES.naopode={name:'Não Pode',line:'Faça seu time adivinhar sem falar as palavras proibidas.',ppl:'4 ou mais, em dois times',
 localHint:'Passa entre quem dá a dica',onlineHint:'O time rival fiscaliza pelo celular',
 rules:'Quem dá a dica vê a palavra e as 5 proibidas. O time rival vê a mesma carta e aperta PROIBIDA se escapar alguma. Acerto é ponto do time; proibida é ponto do rival.',
 key:g=>'',
 cfg0:()=>({time:60,rounds:3,cats:[],dif:0,skips:-1}),
 cfgUI(c,on){return row('Tempo por vez',seg('time',[[30,'30 s'],[60,'1 min'],[90,'1:30'],[120,'2 min']],c.time,on))+row('Vezes por time',seg('rounds',[[2,'2'],[3,'3'],[4,'4'],[6,'6']],c.rounds,on))+
  row('Dificuldade',seg('dif',[[0,'Todas'],[1,'Fácil'],[2,'Média'],[3,'Difícil']],c.dif,on))+row('Pular carta',seg('skips',[[-1,'À vontade'],[3,'Até 3'],[1,'Só 1'],[0,'Não pode']],c.skips,on))+
  row('Categorias <small>(nenhuma marcada = todas)</small>',chips('cats',NP_CATOPTS,c.cats,on))},
 canStart(G){return G.players.length>=4?true:`Precisa de pelo menos 4 pessoas para formar dois times (agora: ${G.players.length}).`},
 init(G){return npInit(G.players.map(p=>p.id),G.cfg)},
 role(g,pid,G){const t=g.T.findIndex(T=>T.ids.includes(pid));return{giver:pid===npGiver(g),team:t,rival:t>=0&&t!==npTeam(g),mate:t===npTeam(g)&&pid!==npGiver(g),host:pid===G.host}},
 act(g,pid,a,G){npAct(g,a,this.role(g,pid,G),G.cfg,Date.now())},
 tick(g,now){if(g.ph==='play'&&now>=g.end){g.ph='sum';return true}return false},
 view(g,G,me){const r=this.role(g,me,G),gv=npGiver(g),T=g.T[npTeam(g)],R=g.T[1-npTeam(g)];let b='';
  const tm=npTeam(g);
  if(g.ph==='ready')b=r.giver?`<section class="np-call t${tm}">${npMouth(tm)}<p>Sua vez de dar as dicas</p><h2>Time ${esc(T.n)}</h2><p class="muted">O time ${esc(R.n)} vai ver a carta e fiscalizar.</p><button class="btn huge" data-a="np.start">${IC('play')}Começar</button></section>`
   :`<section class="np-call t${tm}">${av(gv,pname(G,gv),'xxl')}<p>Quem dá as dicas agora</p><h2>${esc(pname(G,gv))}</h2><p class="tag">${r.mate?'Você adivinha':r.rival?`${IC('eye')}Você fiscaliza as proibidas`:'Você assiste'}</p></section>`;
  if(g.ph==='ready'&&r.host&&!r.giver&&T.ids.length>1)b+=`<button class="btn ghost small" data-a="np.pula">${IC('skip')}Passar para outra pessoa do time</button>`;
  if(g.ph==='ready'&&g.turn===0&&r.host)b+=`<button class="btn ghost small" data-a="np.shuf">${IC('shuf')}Sortear os times de novo</button>`;
  if(g.ph==='play'){const hits=g.res.filter(x=>x[1]===1).length;
   if(r.giver)b=`${npCard(g)}<div class="np-btns"><button class="btn ok huge" data-a="np.hit">${IC('check')}Acertou</button><button class="btn ghost" data-a="np.skip" ${G.cfg.skips>=0&&g.sk>=G.cfg.skips?'disabled':''}>${IC('skip')}Pular</button></div>`;
   else if(r.rival)b=`<p class="np-role">${IC('eye')}Falou uma proibida? Aperte.</p>${npCard(g)}<button class="btn buzz" data-a="np.tabu">PROIBIDA!</button>`;
   else b=`<section class="np-call t${tm}">${av(gv,pname(G,gv),'xxl')}<p>${esc(pname(G,gv))} está dando a dica</p><h2>${r.mate?'Adivinhe!':'Assistindo'}</h2><p class="np-big" data-k="h${hits}">${hits}</p><p>acerto${hits===1?'':'s'} nesta vez</p></section>`;
   if(r.host&&!r.giver)b+=`<button class="btn ghost small" data-a="np.endturn">Encerrar esta vez</button>`}
  if(g.ph==='sum')b=`<section class="np-call t${npTeam(g)} fim"><p>Fim da vez</p><h2>Time ${esc(T.n)}</h2></section>${npSum(g)}${(r.giver||r.host)?`<button class="btn huge" data-a="np.next">${g.turn+1>=g.tot?'Ver resultado':'Próxima vez'}</button>`:''}`;
  if(g.ph==='end')b=npEnd(g)+endBtns(G);
  return `<main class="np">${npScore(g,G,G.cfg)}${b}</main>`},
 onState(G){const g=G.g;if(g.tb&&g.tb!==this._tb){this._tb=g.tb;Snd.bad();vib(300);fx('PROIBIDA!','bad')}const h=g.turn+':'+g.res.filter(x=>x[1]===1).length;if(h!==this._h){if(this._h&&g.ph==='play'&&+h.split(':')[1]>0){Snd.ok();fx('+1','ok',700)}this._h=h}if(g.ph==='play'&&this._p==='ready')Snd.whistle();this._p=g.ph},
 lnew:()=>({ph:'setup',cfg:{time:60,rounds:3,cats:[],dif:0,skips:-1},names:['Laranja','Azul'],g:null}),
 lview(L){if(L.ph==='setup')return `<main class="np setup">${cover('naopode','Dois times. Quem dá a dica segura o celular e um rival fica de olho na carta.')}
   <div class="two"><label>Time 1<input id="npa" data-inp="npa" maxlength="14" value="${esc(S.show.inp_npa??L.names[0])}"></label><label>Time 2<input id="npb" data-inp="npb" maxlength="14" value="${esc(S.show.inp_npb??L.names[1])}"></label></div>
   ${this.cfgUI(L.cfg,true)}<button class="btn huge" data-a="np.lgo">Começar</button></main>`;
  const g=L.g,T=g.T[npTeam(g)];let b='';
  if(g.ph==='ready')b=`<section class="np-call t${npTeam(g)}">${npMouth(npTeam(g))}<p>Vez do time</p><h2>${esc(T.n)}</h2><p>Entregue o celular para quem vai dar a dica.</p><button class="btn huge" data-a="np.lstart">${IC('play')}Começar</button></section>`;
  if(g.ph==='play')b=`${npCard(g)}<div class="np-btns three"><button class="btn ok huge" data-a="np.lhit">${IC('check')}Acertou</button><button class="btn buzz" data-a="np.ltabu">${IC('ban')}Proibida</button><button class="btn ghost" data-a="np.lskip" ${L.cfg.skips>=0&&g.sk>=L.cfg.skips?'disabled':''}>${IC('skip')}Pular</button></div>`;
  if(g.ph==='sum')b=`<section class="np-call t${npTeam(g)} fim"><p>Fim da vez</p><h2>${esc(T.n)}</h2></section>${npSum(g)}<button class="btn huge" data-a="np.lnext">${g.turn+1>=g.tot?'Ver resultado':'Próxima vez'}</button>`;
  if(g.ph==='end')b=npEnd(g)+`${lEnd('np.lgo')}`;
  return `<main class="np">${npScore(g,null,L.cfg)}${b}</main>`},
 ltick(now){const g=S.L&&S.L.g;if(g&&g.ph==='play'&&now>=g.end){g.ph='sum';App.render()}}};
const npSend=k=>()=>{const g=Net.G&&Net.G.g;if(!g)return;if(k==='tabu'){vib(200)}else Snd.tap();Net.send({k,c:g.cid})};
ACT['np.start']=npSend('start');ACT['np.hit']=npSend('hit');ACT['np.skip']=npSend('skip');ACT['np.tabu']=npSend('tabu');ACT['np.next']=npSend('next');ACT['np.endturn']=npSend('endturn');
const LR={giver:1,host:1};
ACT['np.lgo']=()=>{const L=S.L;const n=[clean(S.show.inp_npa??L.names[0],14)||'Time 1',clean(S.show.inp_npb??L.names[1],14)||'Time 2'];L.names=n;L.g=npInit(['a','b'],L.cfg,n);L.g.T.forEach(t=>t.ids=[]);L.ph='game';App.render()};
ACT['np.lstart']=()=>{Snd.whistle();npAct(S.L.g,{k:'start'},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lhit']=()=>{Snd.ok();fx('+1','ok',600);const g=S.L.g;npAct(g,{k:'hit',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.ltabu']=()=>{Snd.bad();vib(250);fx('PROIBIDA!','bad',800);const g=S.L.g;npAct(g,{k:'tabu',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lskip']=()=>{const g=S.L.g;npAct(g,{k:'skip',c:g.cid},LR,S.L.cfg,Date.now());App.render()};
ACT['np.lnext']=()=>{npAct(S.L.g,{k:'next'},LR,S.L.cfg,Date.now());App.render()};

ACT['np.shuf']=()=>Net.send({k:'shuf'});ACT['np.pula']=()=>Net.send({k:'pula'});

