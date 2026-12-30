/* ===================== QUEM SOU EU? ===================== */
const QS_OPTS=Object.entries(QS_CATS).map(([k,o])=>[k,o.n]);
const qsName=c=>String(c).split('|')[0];
function qsMatch(guess,card){const g=norm(guess);if(!g)return false;return String(card).split('|').some(a=>{const n=norm(a);if(g===n)return true;const tol=n.length>=10?2:n.length>=5?1:0;return lev(g,n)<=tol})}
function qsPool(cats){const c=cats&&cats.length?cats:['famosos','personagens'];return fresh('qs',[...new Set([].concat(...c.map(k=>(QS_CATS[k]||{c:[]}).c)))])}
const qsCat=card=>{for(const[k,o]of Object.entries(QS_CATS))if(o.c.includes(card))return o.n;return ''};
const qsKey=card=>{for(const[k,o]of Object.entries(QS_CATS))if(o.c.includes(card))return k;return 'objetos'};
const postit=(t,cls='')=>{const n=String(t).length;return `<span class="pi ${cls} ${n>16?'l3':n>9?'l2':n>5?'l1':''}">${esc(t)}</span>`};
const qsHead=(id,n,t,cls='')=>`<span class="qh ${cls}">${av(id,n,'')}${postit(t)}</span>`;
function qsNext(g,now,tt){const n=g.ord.length;for(let i=1;i<=n;i++){const j=(g.ti+i)%n;if(g.done[g.ord[j]]==null){g.ti=j;g.tend=tt?now+tt*1000:0;return}}g.ph='end'}
GAMES.quem={name:'Quem Sou Eu?',line:'Todo mundo sabe quem você é. Menos você.',ppl:'2 a 12 jogadores',
 localHint:'Celular na testa, a turma dá as dicas',onlineHint:'Cada um vê as cartas dos outros',
 rules:'Cada um recebe uma identidade secreta. O seu celular mostra a carta de todo mundo, menos a sua. Na sua vez, faça perguntas de sim ou não e tente acertar quem você é.',
 cfg0:()=>({cats:['famosos','personagens'],tt:0}),
 cfgUI(c,on){return row('Categorias',chips('cats',QS_OPTS,c.cats,on))+row('Tempo por vez',seg('tt',[[0,'Sem limite'],[45,'45 s'],[60,'1 min'],[90,'1:30']],c.tt,on))},
 canStart(G){return G.players.length>=2?true:'Precisa de pelo menos 2 pessoas.'},
 init(G){const ids=shuffle(G.players.map(p=>p.id));const pool=qsPool(G.cfg.cats);const C={};ids.forEach((id,i)=>{C[id]=pool[i%pool.length];used('qs',C[id])});
  return{ph:'play',ord:ids,C,ti:0,done:{},pl:0,tend:G.cfg.tt?Date.now()+G.cfg.tt*1000:0,last:null,tr:{},hn:{}}},
 act(g,pid,a,G){const now=Date.now(),cur=g.ord[g.ti];if(g.ph!=='play')return;
  if(a.k==='guess'&&pid===cur&&g.done[pid]==null){const s=clean(a.s,40);if(!s)return;g.tr[pid]=(g.tr[pid]||0)+1;const ok=qsMatch(s,g.C[pid]);g.last={id:pid,s,ok:ok?1:0,at:now};if(ok)g.done[pid]=++g.pl;qsNext(g,now,G.cfg.tt)}
  else if(a.k==='pass'&&(pid===cur||pid===G.host))qsNext(g,now,G.cfg.tt);
  else if(a.k==='conf'&&g.last&&!g.last.ok&&g.last.id===a.id&&pid!==a.id&&g.done[a.id]==null){g.last.ok=1;g.done[a.id]=++g.pl;if(g.ord[g.ti]===a.id)qsNext(g,now,G.cfg.tt);if(g.ord.every(id=>g.done[id]!=null))g.ph='end'}
  else if(a.k==='quit'&&g.done[pid]==null){g.done[pid]=0;if(pid===cur)qsNext(g,now,G.cfg.tt);else if(g.ord.every(id=>g.done[id]!=null))g.ph='end'}
  else if(a.k==='endg'&&pid===G.host)g.ph='end';
  else if(a.k==='hint'&&g.ord.includes(pid)&&g.done[pid]==null){g.hn=g.hn||{};g.hn[pid]=1}},
 tick(g,now,G){if(g.ph==='play'&&g.tend&&now>=g.tend){qsNext(g,now,G.cfg.tt);return true}return false},
 view(g,G,me){const cur=g.ord[g.ti];const mine=me===cur&&g.ph==='play';
  const st=id=>g.done[id]==null?'':g.done[id]===0?'<em class="qs-st">desistiu</em>':`<em class="qs-st ok">${g.done[id]}º a acertar</em>`;
  if(g.ph==='end'){const rk=g.ord.slice().sort((a,b)=>(g.done[a]||99)-(g.done[b]||99));
   const first=rk.find(id=>g.done[id]>0);return `<main class="qs">${winHead(first?`${esc(pname(G,first))} acertou primeiro!`:'Fim de jogo','Veja quem era quem.',first?`<span class="qs-win">${qsHead(first,pname(G,first),qsName(g.C[first]))}</span>`:'')}<ul class="qs-wall">${rk.map(id=>`<li class="${g.done[id]>0?'ok':''}">${qsHead(id,pname(G,id),qsName(g.C[id]))}<b>${esc(pname(G,id))}</b><small>${g.done[id]>0?`${g.done[id]}º lugar`:'não descobriu'} · ${g.tr[id]||0} chute${(g.tr[id]||0)===1?'':'s'}</small></li>`).join('')}</ul>${endBtns(G)}</main>`}
  let top='';const hint=g.hn&&g.hn[me]?`<p class="hintbox">${catIcon(qsKey(g.C[me]))}<span>Dica: sua carta é da categoria <b>${esc(qsCat(g.C[me]))}</b>.</span></p>`:'';
  if(g.ord.includes(me)&&g.done[me]!=null)top=`<section class="qs-me done" data-k="t-done">${qsHead(me,pname(G,me),qsName(g.C[me]),'big')}<h2>${g.done[me]?`${g.done[me]}º a descobrir!`:'Você desistiu'}</h2><p>${mine?'':`Agora ajude: é a vez de <b>${esc(pname(G,cur))}</b>.`}</p></section>`;
  else if(mine)top=`<section class="qs-me turn" data-k="t-me">${qsHead(me,pname(G,me),'?','big')}<h2>Sua vez. Quem é você?</h2><p>Faça perguntas de sim ou não. Quando tiver um palpite, chute.</p>${g.tend?ring(g.tend,G.cfg.tt*1000):''}
   <div class="addrow"><input id="qsg" data-inp="qsg" data-enter="qs.guess" maxlength="40" placeholder="Eu sou…" aria-label="Seu palpite" enterkeyhint="send" value="${esc(S.show.inp_qsg||'')}" autocomplete="off"><button class="btn" data-a="qs.guess">Chutar</button></div>
   <div class="row"><button class="btn ghost small" data-a="qs.pass">${IC('skip')}Passar a vez</button>${hint?'':`<button class="btn ghost small" data-a="qs.hint">${IC('bulb')}Pedir dica</button>`}<button class="btn ghost small" data-a="qs.quit">Desistir</button></div>${hint}</section>`;
  else top=`<section class="qs-turn" data-k="t-${esc(cur)}"><p>Vez de <b>${esc(pname(G,cur))}</b>. Responda só sim ou não:</p>${qsHead(cur,pname(G,cur),qsName(g.C[cur]),'big')}${g.tend?ring(g.tend,G.cfg.tt*1000):''}${me===G.host?`<button class="btn ghost small" data-a="qs.pass">${IC('skip')}Passar a vez dele</button>`:''}${hint}</section>`;
  let last='';if(g.last){const L=g.last;last=`<p class="qs-last ${L.ok?'ok':'no'}" data-k="l-${L.at}">${av(L.id,pname(G,L.id),'sm')}<span><b>${esc(pname(G,L.id))}</b> chutou “${esc(L.s)}” e ${L.ok?'acertou!':'errou.'}</span>${!L.ok&&L.id!==me&&g.done[L.id]==null?`<button class="mini" data-a="qs.conf" data-v="${esc(L.id)}">Vale, acertou!</button>`:''}</p>`}
  return `<main class="qs">${top}${last}<ul class="qs-wall">${g.ord.map(id=>{const hid=id===me&&g.done[me]==null;return `<li class="${id===cur?'cur':''} ${g.done[id]>0?'ok':''}" data-k="w-${esc(id)}">${qsHead(id,pname(G,id),hid?'?':qsName(g.C[id]))}<b>${esc(pname(G,id))}${id===me?' (você)':''}</b>${g.done[id]==null?'':`<small>${g.done[id]===0?'desistiu':g.done[id]+'º a acertar'}</small>`}</li>`}).join('')}</ul>
   ${fold('qs-notes','Minhas anotações',`<textarea id="qsn" data-inp="qsn" rows="4" aria-label="Minhas anotações" placeholder="É homem, é brasileiro, não é ator…">${esc(S.show.inp_qsn||'')}</textarea>`)}
   ${me===G.host?`<button class="btn ghost small" data-a="qs.endg">Encerrar partida</button>`:''}</main>`},
 onState(G){const L=G.g.last;if(L&&L.at!==this._la){this._la=L.at;if(L.ok){Snd.goal();fx('Acertou!','ok')}else{Snd.bad();fx('Errou!','bad',700)}}},
 key:g=>'',
 lnew:()=>({ph:'setup',cfg:{cats:['famosos','personagens'],time:60,ctl:'toque'},names:LS.get('qsNames',[]),pi:0,sc:{},deck:[],i:0,res:[],end:0}),
 lresume(L){if(L.ph==='count'||L.ph==='play'){L.ph='ready'}},
 lview(L){if(L.ph==='setup')return `<main class="qs setup">${cover('quem','Celular na testa, tela para a turma. Eles dão as dicas, você adivinha.')}
   ${nameBox('qsp','qs.addp','qs.delp',L.names,'Nome do jogador (opcional)')}
   ${row('Categorias',chips('cats',QS_OPTS,L.cfg.cats))}${row('Tempo',seg('time',[[45,'45 s'],[60,'1 min'],[90,'1:30'],[120,'2 min']],L.cfg.time))}
   ${row('Como responder',seg('ctl',[['toque','Tocar na tela'],['inclinar','Inclinar o celular']],L.cfg.ctl))}
   <p class="muted">${L.cfg.ctl==='inclinar'?'Tela para o chão: acertou. Tela para o teto: passou. Tocar também funciona.':'Lado direito: acertou. Lado esquerdo: passou.'}</p>
   <button class="btn huge" data-a="qs.lgo">${IC('play')}Começar</button></main>`;
  const who=L.names.length?L.names[L.pi%L.names.length]:'',wid='p'+(L.pi%Math.max(1,L.names.length));
  if(L.ph==='ready')return `<main class="qs"><section class="qs-me turn">${qsHead(wid,who||'Você','?','big')}<p>${who?'Vez de':'Prontos?'}</p><h2>${esc(who||'Celular na testa')}</h2><p>Coloque o celular deitado na testa, com a tela para a turma.</p><button class="btn huge" data-a="qs.lplay">${IC('play')}Começar</button></section>${this.lscore(L)}${L.names.length&&L.pi>=L.names.length?`<button class="btn ghost" data-a="qs.lend">${IC('trophy')}Encerrar e ver o pódio</button>`:''}</main>`;
  if(L.ph==='count')return `<div class="hu huc" data-k="hu-c"><div class="hu-c"><p>Celular na testa</p><b class="hu-n" id="hu-n">${Math.max(1,Math.ceil((L.end-Date.now())/1000))}</b></div></div>`;
  if(L.ph==='play'){const c=L.deck[L.i],n=qsName(c),hits=L.res.filter(r=>r[1]).length;return `<div class="hu" data-k="hu-p"><button class="hu-z no" data-a="qs.lres" data-v="0" aria-label="Passou">${IC('skip')}<span>Passou</span></button><div class="hu-c" data-k="hc${L.res.length}">${catIcon(qsKey(c))}<h2 class="${n.length>14?'long':''}">${esc(n)}</h2></div><button class="hu-z yes" data-a="qs.lres" data-v="1" aria-label="Acertou">${IC('check')}<span>Acertou</span></button><div class="hu-top">${ring(L.end,L.cfg.time*1000)}<span class="hu-hits">${IC('check')}${hits}</span></div></div>`}
  if(L.ph==='res'){const n=L.res.filter(r=>r[1]).length;return `<main class="qs"><section class="qs-me done">${who?av(wid,who,'xxl'):''}<p>${esc(who||'Você')} fez</p><h2>${n} ponto${n===1?'':'s'}</h2></section><ul class="np-res">${L.res.map(([c,r])=>`<li class="r${r}">${catIcon(qsKey(c))}<span>${esc(qsName(c))}</span><b>${IC(r?'check':'skip')}${r?'acertou':'passou'}</b></li>`).join('')||'<li>Nenhuma carta nesta vez.</li>'}</ul><button class="btn huge" data-a="qs.lnext">${L.names.length?'Próximo jogador':'Jogar de novo'}</button>${this.lscore(L)}</main>`}
  if(L.ph==='end'){const rk=ranked(L.names,n=>L.sc[n]||0,n=>n);const w=rk.filter(r=>r.pos===1);return `<main class="qs">${winHead(w.length>1?'Empate no topo!':`${esc(w[0].n)} venceu!`,'Mestre da adivinhação.')}${podium(rk)}${lEnd('qs.lgo')}</main>`}
  return ''},
 lscore(L){if(!L.names.length)return '';return `<ul class="sb">${ranked(L.names,n=>L.sc[n]||0,n=>n).map(r=>`<li>${av(r.id,r.n,'sm')}<span>${esc(r.n)}</span><b>${r.v}</b></li>`).join('')}</ul>`},
 ltick(now){const L=S.L;if(!L)return;
  if(L.ph==='count'){const n=Math.ceil((L.end-now)/1000),e=$('#hu-n');if(n<=0){L.ph='play';L.end=now+L.cfg.time*1000;Snd.whistle();App.render()}else if(e&&e.textContent!=n){e.textContent=n;Snd.beep()}}
  else if(L.ph==='play'&&now>=L.end){L.ph='res';if(L.names.length){const w=L.names[L.pi%L.names.length];L.sc[w]=(L.sc[w]||0)+L.res.filter(r=>r[1]).length}App.render()}}};
ACT['qs.guess']=()=>{const s=clean(S.show.inp_qsg,40);if(!s)return;S.show.inp_qsg='';const e=$('#qsg');if(e)e.value='';Net.send({k:'guess',s})};
ACT['qs.pass']=()=>Net.send({k:'pass'});ACT['qs.quit']=()=>{if(!S.qq){S.qq=1;toast('Toque de novo em Desistir para confirmar.');setTimeout(()=>S.qq=0,3000);return}S.qq=0;Net.send({k:'quit'})};
ACT['qs.conf']=v=>Net.send({k:'conf',id:v});ACT['qs.endg']=()=>{if(!S.qe){S.qe=1;toast('Toque de novo para encerrar a partida.');setTimeout(()=>S.qe=0,3000);return}S.qe=0;Net.send({k:'endg'})};
ACT['qs.hint']=()=>Net.send({k:'hint'});
ACT['qs.addp']=()=>addName('qsp','qsNames');
ACT['qs.delp']=v=>{S.L.names.splice(+v,1);LS.set('qsNames',S.L.names);App.render()};
ACT['qs.lgo']=()=>{const L=S.L;L.deck=qsPool(L.cfg.cats);L.i=0;L.pi=0;L.sc={};L.res=[];L.ph='ready';if(L.cfg.ctl==='inclinar')Tilt.ask();App.render()};
ACT['qs.lplay']=()=>{const L=S.L;L.res=[];L.end=Date.now()+3000;L.ph='count';Snd.beep();if(L.cfg.ctl==='inclinar')Tilt.ask();try{const d=document.documentElement;d.requestFullscreen&&d.requestFullscreen().then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})).catch(()=>{})}catch(e){}App.render()};
ACT['qs.lres']=v=>{const L=S.L;if(L.ph!=='play')return;const ok=v==='1';used('qs',L.deck[L.i]);ok?Snd.ok():Snd.tap();vib(ok?80:30);fx(ok?'Acertou!':'Passou',ok?'ok':'skip',450);L.res.push([L.deck[L.i],ok?1:0]);L.i++;if(L.i>=L.deck.length){L.deck=qsPool(L.cfg.cats);L.i=0}App.render()};
ACT['qs.lnext']=()=>{const L=S.L;L.pi++;L.ph='ready';try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}App.render()};
ACT['qs.lend']=()=>{S.L.ph='end';App.render()};
/* inclinar: tela para o chão = acertou, para o teto = passou; precisa voltar ao meio antes da próxima */
const Tilt={on:false,ready:true,ios:/iPad|iPhone|iPod/.test(navigator.userAgent),
 async ask(){if(this.on)return;try{if(window.DeviceMotionEvent&&DeviceMotionEvent.requestPermission){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')return toast('Sem permissão para o sensor. Use o toque na tela.')}}catch(e){return}
  this.on=true;addEventListener('devicemotion',e=>this.move(e))},
 move(e){const L=S.L;if(S.scr!=='local'||S.gid!=='quem'||!L||L.ph!=='play'||L.cfg.ctl!=='inclinar'){this.ready=false;return}const a=e.accelerationIncludingGravity;if(!a||a.z==null)return;const z=this.ios?-a.z:a.z;
  if(Math.abs(z)<4)this.ready=true;else if(this.ready&&Math.abs(z)>7){this.ready=false;ACT['qs.lres'](z<0?'1':'0')}}};
