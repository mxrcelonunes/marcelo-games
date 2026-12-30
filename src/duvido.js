/* ===================== EU DUVIDO! ===================== */
const ED_OPTS=Object.entries(ED_CATS);
function edDeck(cats){const c=cats&&cats.length?cats:Object.keys(ED_CATS);const d=[];ED_FACTS.forEach((f,i)=>{if(c.includes(f[0]))d.push(i)});return fresh('ed',d.length?d:ED_FACTS.map((f,i)=>i))}
function edDraw(g){if(g.di>=g.deck.length){g.deck=shuffle(g.deck);g.di=0}g.card=g.deck[g.di++];used('ed',g.card)}
function edReveal(g){const tell=g.ord[g.ti],truth=ED_FACTS[g.card][1]===1;let fooled=0;const ok=[];
 for(const id of g.ord){if(id===tell)continue;const v=g.V[id];if(!v)continue;const sure=v===v.toUpperCase(),right=(v.toLowerCase()==='a')===truth;if(right){ok.push(id);g.sc[id]=(g.sc[id]||0)+(sure?2:1)}else{fooled++;if(sure)g.sc[id]=(g.sc[id]||0)-1}}
 g.sc[tell]=(g.sc[tell]||0)+fooled*(g.dbl?2:1);g.rv={ok,fooled};g.ph='rev'}
function edNext(g,rounds){g.ti++;if(g.ti>=g.ord.length){g.ti=0;g.rn++}if(g.rn>rounds){g.ph='end';return}g.V={};g.rv=null;g.sw=0;edDraw(g);g.ph='vote'}
function edFact(g,secret,who){const f=ED_FACTS[g.card];return `<article class="ed-card ${who?'say':''}" data-k="f${g.card}"><header>${catIcon(f[0])}<span>${ED_CATS[f[0]]}</span></header><p>${esc(f[2])}</p>${secret?`<span class="stamp ${f[1]?'v':'m'}">${f[1]?'É verdade':'É mentira'}</span>`:''}</article>${who?`<div class="ed-by">${av(who[0],who[1],'xl')}<b>${esc(who[1])}</b><small>${who[2]||'está contando'}</small></div>`:''}`}
/* suspense antes do carimbo */
const ED_WAIT=1500;const edRid=g=>g.card+'-'+g.ti+'-'+g.rn;
function edSus(g){const r=edRid(g);if(S.edr!==r){S.edr=r;S.edt=Date.now()+ED_WAIT;Snd.drum(10);setTimeout(()=>{if(S.edr!==r)return;ED_FACTS[g.card][1]?Snd.ok():Snd.bad();vib(120);App.render()},ED_WAIT+20)}return Date.now()<S.edt}
function edRevView(g,names,next){const f=ED_FACTS[g.card],tell=g.ord[g.ti];
 if(edSus(g))return `<section class="ed-sus" data-k="sus"><div class="ed-q" aria-hidden="true"><i>?</i></div><h2>E a resposta é</h2></section>`;
 const col=(x,t)=>{const ids=g.ord.filter(id=>id!==tell&&(g.V[id]||'').toLowerCase()===x),right=(x==='a')===!!f[1];return `<div class="${right?'ok':'no'}"><h3>${IC(right?'check':'x')}${t}</h3><ul>${ids.map(id=>{const sure=g.V[id]===g.V[id].toUpperCase();return `<li>${av(id,names(id),'lg')}<span>${esc(names(id))}</span><em>${right?(sure?'+2':'+1'):(sure?'−1':'0')}</em>${sure?`<small>${IC('star')}certeza</small>`:''}</li>`}).join('')||'<li class="nil">Ninguém</li>'}</ul></div>`};
 const nv=g.ord.filter(id=>id!==tell&&!g.V[id]);
 return `<section class="ed-rev" data-k="rv"><span class="stamp ${f[1]?'v':'m'} big">${f[1]?'Verdade':'Mentira'}</span>${edFact(g)}<p class="ed-why">${esc(f[3])}</p><div class="ed-cols">${col('a','Acreditou')}${col('d','Duvidou')}</div>${nv.length?`<p class="muted c">Não votou: ${nv.map(id=>esc(names(id))).join(', ')}.</p>`:''}
 <p class="ed-tell">${av(tell,names(tell),'sm')}<span>${g.rv.fooled?`<b>${esc(names(tell))}</b> enganou ${g.rv.fooled} pessoa${g.rv.fooled===1?'':'s'}`:`<b>${esc(names(tell))}</b> não enganou ninguém`}</span><em>+${g.rv.fooled}</em></p>${next}</section>`}
function edRank(g,names){return `<ul class="sb">${ranked(g.ord,id=>g.sc[id]||0,names).map(r=>`<li data-k="r-${esc(r.id)}">${av(r.id,r.n,'sm')}<span>${esc(r.n)}</span><b>${r.v}</b></li>`).join('')}</ul>`}
const edTurn=(g,rounds,names)=>`<p class="ed-turn">Rodada ${g.rn} de ${rounds}<span class="dots" aria-hidden="true">${g.ord.map((id,i)=>`<i class="${i<g.ti?'d':i===g.ti?'on':''}"></i>`).join('')}</span></p>`;
GAMES.duvido={name:'Eu Duvido!',line:'Conte com convicção. A turma decide: verdade ou mentira?',ppl:'3 a 16 jogadores',
 localHint:'O contador vê o segredo e passa adiante',onlineHint:'Cada um vota no próprio celular',
 rules:'Na sua vez, você recebe um fato e descobre, só você, se ele é verdade ou mentira. Defenda o fato como se fosse verdade. A turma vota: Acredito ou Eu duvido. Quem acerta ganha 1 ponto; você ganha 1 ponto por pessoa enganada.',
 cfg0:()=>({rounds:2,cats:[]}),
 cfgUI(c,on){return row('Rodadas (cada um conta)',seg('rounds',[[1,'1 vez'],[2,'2 vezes'],[3,'3 vezes']],c.rounds,on))+row('Categorias <small>(nenhuma = todas)</small>',chips('cats',ED_OPTS,c.cats,on))},
 canStart(G){return G.players.length>=3?true:'Precisa de pelo menos 3 pessoas.'},
 init(G){const g={ph:'vote',ord:shuffle(G.players.map(p=>p.id)),ti:0,rn:1,deck:edDeck(G.cfg.cats),di:0,card:0,V:{},sc:{},rv:null,sw:0};edDraw(g);return g},
 act(g,pid,a,G){const tell=g.ord[g.ti],H=pid===G.host;
  if(a.k==='v'&&g.ph==='vote'&&pid!==tell&&g.ord.includes(pid)&&['a','d','A','D'].includes(a.x))g.V[pid]=a.x;
  else if(a.k==='swap'&&g.ph==='vote'&&pid===tell&&!Object.keys(g.V).length&&g.sw<2){g.sw++;edDraw(g)}
  else if(a.k==='reveal'&&g.ph==='vote'&&(pid===tell||H))edReveal(g);
  else if(a.k==='next'&&g.ph==='rev'&&(pid===tell||H))edNext(g,G.cfg.rounds)},
 key:g=>g.rn+'.'+g.ti,
 view(g,G,me){const tell=g.ord[g.ti],names=id=>pname(G,id);
  if(g.ph==='end')return `<main class="ed">${edWin(g,names)}${podium(ranked(g.ord,id=>g.sc[id]||0,names))}${endBtns(G)}</main>`;
  const head=edTurn(g,G.cfg.rounds,names);
  if(g.ph==='rev')return `<main class="ed">${head}${edRevView(g,names,me===tell||me===G.host?'<button class="btn huge" data-a="ed.next">Próximo contador</button>':'')}${Date.now()<S.edt?'':edRank(g,names)}</main>`;
  const voters=g.ord.filter(id=>id!==tell),nv=voters.filter(id=>g.V[id]).length;
  const who=`<ul class="ed-who">${voters.map(id=>`<li class="${g.V[id]?'ok':''}" data-k="v-${esc(id)}">${av(id,names(id),'lg')}<span>${esc(names(id))}</span></li>`).join('')}</ul>`;
  if(me===tell)return `<main class="ed">${head}<h2 class="ed-h">Sua vez de contar</h2>${edFact(g,true)}<p class="ed-tip">Leia em voz alta e defenda como se fosse verdade. Só você sabe a resposta.</p>${who}
   <button class="btn huge" data-a="ed.reveal">Revelar (${nv} de ${voters.length} votaram)</button>${!nv&&g.sw<2?`<button class="btn ghost small" data-a="ed.swap">${IC('shuf')}Trocar este fato</button>`:''}</main>`;
  if(S.edc!==g.card+'|'+g.rn+'|'+g.ti){S.edc=g.card+'|'+g.rn+'|'+g.ti;S.show.edc=false}
  const my=(g.V[me]||'').toLowerCase(),sure=g.V[me]?g.V[me]===g.V[me].toUpperCase():!!S.show.edc;
  return `<main class="ed">${head}${edFact(g,false,[tell,names(tell)])}
   ${g.ord.includes(me)?`<div class="ed-btns"><button class="btn ed-a ${my==='a'?'on':''}" aria-pressed="${my==='a'}" data-a="ed.v" data-v="a">${IC('up')}Acredito</button><button class="btn ed-d ${my==='d'?'on':''}" aria-pressed="${my==='d'}" data-a="ed.v" data-v="d">${IC('brow')}Eu duvido!</button></div><button class="sure ${sure?'on':''}" data-a="ed.sure" aria-pressed="${sure}"><span class="box">${sure?IC('check'):''}</span><span><b>Tenho certeza</b><small>Vale 2 pontos se acertar, mas perde 1 se errar.</small></span></button><p class="muted c">${my?'Voto registrado. Dá para mudar até a revelação.':'Escolha antes da revelação.'}</p>`:'<p class="muted c">Você está assistindo esta partida.</p>'}
   ${who}${me===G.host?`<button class="btn ghost small" data-a="ed.reveal">Revelar agora (${nv} de ${voters.length} votaram)</button>`:''}</main>`},
 lnew:()=>({ph:'setup',cfg:{rounds:2,cats:[]},names:LS.get('edNames',[]),g:null,peek:0}),
 lview(L){if(L.ph==='setup')return `<main class="ed setup">${cover('duvido','Quem conta vê o segredo. Depois a turma vota e você marca aqui.')}
   ${nameBox('edp','ed.addp','ed.delp',L.names)}${this.cfgUI(L.cfg,true)}<button class="btn huge" data-a="ed.lgo" ${L.names.length>=3?'':'disabled'}>${IC('play')}Começar</button>${L.names.length<3?'<p class="muted c">Mínimo de 3 jogadores.</p>':''}</main>`;
  const g=L.g,names=id=>L.names[+id.slice(1)]||'?',tell=g.ord[g.ti];
  const head=edTurn(g,L.cfg.rounds,names);
  if(g.ph==='end')return `<main class="ed">${edWin(g,names)}${podium(ranked(g.ord,id=>g.sc[id]||0,names))}${lEnd('ed.lgo')}</main>`;
  if(g.ph==='rev')return `<main class="ed">${head}${edRevView(g,names,'<button class="btn huge" data-a="ed.lnext">Próximo contador</button>')}${Date.now()<S.edt?'':edRank(g,names)}</main>`;
  if(L.peek===0)return `<main class="ed">${head}<section class="pass"><p>Passe o celular para</p>${av(tell,names(tell),'xxl')}<h2>${esc(names(tell))}</h2><button class="btn huge" data-a="ed.lpeek">Sou eu. Ver o fato</button></section></main>`;
  if(L.peek===1)return `<main class="ed">${head}<h2 class="ed-h">Só você pode ver</h2>${edFact(g,true)}<p class="ed-tip">Decore a resposta, esconda e conte o fato como se fosse verdade.</p><button class="btn huge" data-a="ed.lshow">Esconder a resposta</button>${g.sw<2?`<button class="btn ghost small" data-a="ed.lswap">${IC('shuf')}Trocar este fato</button>`:''}</main>`;
  const vs=g.ord.filter(id=>id!==tell),nv=vs.filter(id=>g.V[id]).length;
  return `<main class="ed">${head}${edFact(g,false,[tell,names(tell)])}<p class="ed-tip">Cada um diz o voto em voz alta. Marque aqui:</p><ul class="ed-pick">${vs.map(id=>{const v=g.V[id]||'',l=v.toLowerCase(),c=v&&v===v.toUpperCase();return `<li data-k="k-${id}">${av(id,names(id),'lg')}<span>${esc(names(id))}</span><div><button class="ed-a ${l==='a'?'on':''}" aria-pressed="${l==='a'}" data-a="ed.lv" data-v="${id}:a">Acredita</button><button class="ed-d ${l==='d'?'on':''}" aria-pressed="${l==='d'}" data-a="ed.lv" data-v="${id}:d">Duvida</button><button class="ed-s ${c?'on':''}" aria-pressed="${!!c}" data-a="ed.lc" data-v="${id}" aria-label="${esc(names(id))} tem certeza">${IC('star')}</button></div></li>`}).join('')}</ul><p class="muted c">A estrela marca quem tem certeza: vale 2 pontos, mas perde 1 se errar.</p><button class="btn huge" data-a="ed.lrev" ${nv?'':'disabled'}>Revelar (${nv} de ${vs.length})</button></main>`}};
ACT['ed.v']=v=>{Snd.tap();Net.send({k:'v',x:S.show.edc?v.toUpperCase():v})};
ACT['ed.sure']=()=>{const g=Net.G.g,cur=g.V[ME.id];S.show.edc=cur?!(cur===cur.toUpperCase()):!S.show.edc;if(cur)Net.send({k:'v',x:S.show.edc?cur.toUpperCase():cur.toLowerCase()});else App.render()};ACT['ed.reveal']=()=>Net.send({k:'reveal'});ACT['ed.next']=()=>Net.send({k:'next'});ACT['ed.swap']=()=>Net.send({k:'swap'});
ACT['ed.addp']=()=>addName('edp','edNames');
ACT['ed.delp']=v=>{S.L.names.splice(+v,1);LS.set('edNames',S.L.names);App.render()};
ACT['ed.lgo']=()=>{const L=S.L;const g={ph:'vote',ord:shuffle(L.names.map((n,i)=>'p'+i)),ti:0,rn:1,deck:edDeck(L.cfg.cats),di:0,card:0,V:{},sc:{},rv:null,sw:0};edDraw(g);L.g=g;L.peek=0;L.ph='game';App.render()};
ACT['ed.lpeek']=()=>{S.L.peek=1;App.render()};ACT['ed.lshow']=()=>{S.L.peek=2;App.render()};ACT['ed.lswap']=()=>{S.L.g.sw++;edDraw(S.L.g);App.render()};
ACT['ed.lv']=v=>{const [id,x]=v.split(':');const g=S.L.g;const cur=g.V[id]||'';const sure=cur&&cur===cur.toUpperCase();if(cur.toLowerCase()===x)delete g.V[id];else g.V[id]=sure?x.toUpperCase():x;App.render()};
ACT['ed.lc']=id=>{const g=S.L.g;const v=g.V[id];if(!v)return toast('Marque Acredita ou Duvida primeiro.');g.V[id]=v===v.toUpperCase()?v.toLowerCase():v.toUpperCase();App.render()};
ACT['ed.lrev']=()=>{const g=S.L.g;edReveal(g);S.edr='';App.render()};
ACT['ed.lnext']=()=>{edNext(S.L.g,S.L.cfg.rounds);S.L.peek=0;App.render()};

function edWin(g,names){const top=g.ord.slice().sort((a,b)=>(g.sc[b]||0)-(g.sc[a]||0));const best=g.sc[top[0]]||0;const ws=top.filter(id=>(g.sc[id]||0)===best);return winHead(ws.length>1?'Empate no topo!':`${esc(names(ws[0]))} venceu!`,ws.length>1?ws.map(id=>esc(names(id))).join(', ').replace(/, ([^,]*)$/,' e $1')+`, com ${best} ponto${best===1?'':'s'}.`:`${best} ponto${best===1?'':'s'}. Mestre do blefe.`)}

