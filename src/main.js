/* ===================== INÍCIO ===================== */
function readInvite(){const m=/^#sala-([A-Za-z]{4})$/.exec(location.hash||'');if(m){S.joinCode=m[1].toUpperCase();S.invite=S.joinCode;try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}return true}return false}
readInvite();
addEventListener('hashchange',()=>{if(readInvite()&&!Net.role)App.render()});
App.render();
// recarregou a página no meio da sala? volta sozinho
{const was=SS.get('in',null);if(was&&!S.invite){if(was.r==='h'){const r=SS.get('hostG',null);if(r&&GAMES[r.game])Net.host(r.game,r)}else if(ME.name){S.joinCode=was.c;Net.join(was.c)}}}
// botão voltar do Android: primeiro avisa, depois sai do jogo (não fecha a página)
{let armed=false;const arm=()=>{if(!armed&&S.scr!=='home'){try{history.pushState({mg:1},'')}catch(e){}armed=true}};const r=App.render;App.render=function(f){const v=r.call(App,f);arm();return v};arm();
 addEventListener('popstate',()=>{armed=false;if(S.scr==='home')return;if(S.help){ACT.helpx();arm();return}const out=S.scr==='local'?ACT.lquit():ACT.oquit();if(!out)arm()})}
// tela acesa durante o jogo
{let lock=null;const on=async()=>{try{if(navigator.wakeLock&&document.visibilityState==='visible'&&!(lock&&!lock.released))lock=await navigator.wakeLock.request('screen')}catch(e){}};document.addEventListener('click',on);document.addEventListener('visibilitychange',on)}
if('serviceWorker'in navigator&&document.querySelector('meta[name=mg-server]')&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
