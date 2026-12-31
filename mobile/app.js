const $=s=>document.querySelector(s),KEY='ultro-mobile-config',MEM='ultro-mobile-memory',REM='ultron-mobile-reminders-v1',NOTES='ultron-mobile-notes-v1';let devices=[];let currentAgentName='Coordenador';let lastResearchSources=[];const demo=[{id:'light.living_room',name:'Luz da sala',kind:'light',state:'on',isOn:true,source:'Demo'},{id:'media_player.lounge_tv',name:'TV da sala',kind:'tv',state:'playing',isOn:true,source:'Demo'},{id:'switch.office_plug',name:'Tomada do escritório',kind:'plug',state:'off',isOn:false,source:'Demo'},{id:'media_player.xbox',name:'Xbox',kind:'tv',state:'idle',isOn:false,source:'Demo'}];const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const cfg=()=>JSON.parse(localStorage.getItem(KEY)||'{"demo":true,"url":"","token":""}');
function map(e){const id=e.entity_id,d=id.split('.')[0],kind=d==='light'?'light':d==='switch'?'plug':d==='media_player'?'tv':null;if(!kind)return null;const on=['on','playing','paused','idle'].includes(e.state);return{id,name:e.attributes?.friendly_name||id,kind,state:e.state,isOn:on,source:'Home Assistant'}}
async function ha(path,opts={}){const c=cfg();if(!c.url||!c.token)throw Error('Configure o Home Assistant ou use o modo demonstração.');return fetch(c.url.replace(/\/$/,'')+path,{...opts,headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json',...(opts.headers||{})}})}
async function load(){const c=cfg();try{if(c.demo){devices=demo}else{const r=await ha('/api/states');if(!r.ok)throw Error('Home Assistant recusou a conexão.');devices=(await r.json()).map(map).filter(Boolean)}$('#connection').textContent=c.demo?'Modo demonstração':'Casa conectada';render();}catch(e){$('#connection').textContent='Verificar conexão';$('#grid').innerHTML=`<div class="empty">${esc(e.message)}<br><small>Em Home Assistant, permita o acesso CORS para o endereço desta PWA.</small></div>`}}
function render(){const icons={light:'✦',tv:'▣',plug:'⌁'};$('#active').textContent=devices.filter(x=>x.isOn).length;$('#grid').innerHTML=devices.map(d=>{const xbox=d.name.toLowerCase().includes('xbox'),k=xbox?'xbox':d.kind;const controls=d.kind==='tv'?'<button class="mini" data-c="volume_down">−</button><button class="mini" data-c="play_pause">▶ / ❚❚</button><button class="mini" data-c="volume_up">+</button>':d.kind==='light'?'<button class="mini" data-c="brightness" data-v="30">30%</button><button class="mini" data-c="brightness" data-v="70">70%</button><button class="mini" data-c="brightness" data-v="100">100%</button>':'';return `<article class="card" data-id="${esc(d.id)}"><div class="symbol ${k}">${xbox?'◉':icons[d.kind]||'⌁'}</div><h4>${esc(d.name)}</h4><div class="meta">${xbox?'Xbox':d.kind==='light'?'Luz':d.kind==='plug'?'Tomada':'TV / mídia'} · ${esc(d.source)}</div><div class="foot"><span class="status ${d.isOn?'on':''}">${d.isOn?'Ligado':'Desligado'}</span><label class="toggle"><input type="checkbox" ${d.isOn?'checked':''} data-t="${esc(d.id)}"><i></i></label></div>${controls?`<div class="controls">${controls}</div>`:''}</article>`}).join('');document.querySelectorAll('[data-t]').forEach(x=>x.onchange=()=>command(x.dataset.t,'toggle'));document.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>command(x.closest('.card').dataset.id,x.dataset.c,x.dataset.v))}
async function command(id,cmd,value){
  const c=cfg();
  if(c.demo){
    const d=devices.find(x=>x.id===id);
    if(d&&(cmd==='toggle'||cmd==='on'||cmd==='off')){
      d.isOn=cmd==='toggle'?!d.isOn:cmd==='on';d.state=d.isOn?'on':'off';render();return true;
    }
    return false;
  }
  const domain=id.split('.')[0],service=cmd==='toggle'?'toggle':cmd==='on'?'turn_on':cmd==='off'?'turn_off':cmd==='brightness'?'turn_on':cmd==='volume_up'?'volume_up':cmd==='volume_down'?'volume_down':'media_play_pause';
  const body={entity_id:id};if(cmd==='brightness')body.brightness_pct=Number(value);
  try{
    const r=await ha('/api/services/'+(cmd==='toggle'?'homeassistant':domain)+'/'+service,{method:'POST',body:JSON.stringify(body)});
    if(!r.ok)throw Error('O dispositivo não aceitou o comando.');
    await load();return true;
  }catch(e){alert(e.message);return false}
}
const modal=$('#modal');$('#setup').onclick=()=>{const c=cfg();$('#url').value=c.url;$('#token').value='';$('#demo').checked=c.demo;$('#error').textContent='';modal.classList.add('open')};$('#close').onclick=()=>modal.classList.remove('open');$('#cancel').onclick=()=>modal.classList.remove('open');$('#save').onclick=()=>{const demoMode=$('#demo').checked,url=$('#url').value.trim(),token=$('#token').value;if(!demoMode&&(!url||!token)){$('#error').textContent='Informe a URL e o token, ou use o modo demonstração.';return}localStorage.setItem(KEY,JSON.stringify({demo:demoMode,url,token}));modal.classList.remove('open');load()};$('#refresh').onclick=load;
let ultronInstallPrompt = null;
const ultronInstallButton = document.createElement('button');
ultronInstallButton.className = 'ghost';
ultronInstallButton.textContent = '＋ Instalar na tela';
ultronInstallButton.title = 'Fixar o ULTRON na tela inicial como um app';
document.querySelector('header')?.appendChild(ultronInstallButton);
const ultronStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
if (ultronStandalone) {
  ultronInstallButton.textContent = '✓ ULTRON instalado';
  ultronInstallButton.disabled = true;
  ultronInstallButton.style.opacity = '0.7';
}
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  ultronInstallPrompt = event;
});
ultronInstallButton.onclick = async () => {
  if (!ultronInstallPrompt) {
    alert('No Chrome do Android, abra o menu ⋮ e escolha “Adicionar à tela inicial” ou “Instalar app”.');
    return;
  }
  ultronInstallPrompt.prompt();
  const result = await ultronInstallPrompt.userChoice;
  if (result.outcome === 'accepted') ultronInstallButton.textContent = '✓ ULTRON instalado';
  ultronInstallPrompt = null;
};
const style=document.createElement('style');style.textContent='.team{margin:38px 0}.team-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.team-card,.memory-item{background:#121721cc;border:1px solid #273142;border-radius:13px;padding:14px}.team-card b,.memory-item span{display:block;margin:8px 0 4px}.team-card small,.memory-item small{display:block;letter-spacing:0;font-size:11px;color:#7e899d}.team-status{color:#75e0a2;font-size:10px;margin-top:10px}.memory{margin:38px 0}.memory-note{color:#7e899d;font-size:12px}.memory-list{display:grid;gap:8px}.memory-empty{color:#7e899d;border:1px dashed #3b475d;padding:18px;border-radius:12px}@media(max-width:900px){.team-grid{grid-template-columns:repeat(3,1fr)}}@media(max-width:650px){.team-grid{grid-template-columns:repeat(2,1fr)}}';document.head.appendChild(style);
const agents=[
  ['◎','Comandante','Encaminha cada pedido ao agente certo','active','Ativo local'],
  ['∑','Analista','Resolve contas com os números informados','active','Ativo local'],
  ['◷','Planejador','Salva lembretes e avisa com o app aberto','active','Ativo local'],
  ['⌕','Pesquisador','Pesquisa na Wikipédia e exibe fontes','limited','Requer internet'],
  ['◌','Memória','Salva e consulta dados neste aparelho','active','Ativo local'],
  ['🎙','Comunicador','Responde por texto e voz do navegador','limited','Voz depende do navegador'],
  ['⌂','Casa Inteligente','Luzes, tomadas, TV e mídia conectadas','limited','Requer Home Assistant'],
  ['⌘','Programador','Cria uma página HTML para baixar','active','Arquivo local simples'],
  ['✦','Criador','Cria uma arte vetorial SVG para baixar','active','Vetor simples; sem 3D'],
  ['R$','Financeiro','Soma valores e resolve contas','active','Ativo local'],
  ['◈','Nemotron 3 Ultra','Organiza um plano sem modelo conectado','offline','Modelo não conectado']
];
const team=document.createElement('section');
team.className='team';
team.innerHTML='<div class="head"><div><small>NÚCLEO ULTRON · 11 AGENTES</small><h3>Uma equipe coordenada no celular</h3></div></div><div class="team-grid">'+agents.map(x=>'<div class="team-card"><span>'+x[0]+'</span><b>'+x[1]+'</b><small>'+x[2]+'</small><div class="team-status '+x[3]+'">● '+x[4]+'</div></div>').join('')+'</div>';
document.getElementById('automations').before(team);
document.getElementById('automations').before(team);
const memory=document.createElement('section');memory.className='memory';memory.id='memory';memory.innerHTML='<div class="head"><div><small>MEMÓRIA DO ULTRO</small><h3>O que você quer que eu lembre?</h3></div><button class="ghost" id="addMemory">+ Adicionar</button></div><p class="memory-note">Memória gratuita no próprio celular.</p><div id="memoryList" class="memory-list"></div>';document.getElementById('automations').before(memory);function memoryLoad(){const a=JSON.parse(localStorage.getItem(MEM)||'[]');$('#memoryList').innerHTML=a.length?a.slice().reverse().map(x=>`<div class="memory-item">◌ <span>${esc(x.text)}<small>${new Date(x.date).toLocaleString('pt-BR')}</small></span></div>`).join(''):'<div class="memory-empty">Nenhuma memória salva ainda.</div>'}$('#addMemory').onclick=()=>{const t=prompt('O que você quer que o Ultro lembre?');if(!t)return;const a=JSON.parse(localStorage.getItem(MEM)||'[]');a.push({text:t,date:new Date().toISOString()});localStorage.setItem(MEM,JSON.stringify(a));memoryLoad()};
document.querySelectorAll('[data-scroll]').forEach(x=>x.onclick=()=>document.getElementById(x.dataset.scroll)?.scrollIntoView({behavior:'smooth'}));const manifest=document.createElement('link');manifest.rel='manifest';manifest.href='./manifest.json';document.head.appendChild(manifest);if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});memoryLoad();load();
let wakeLock=null;const wakeButton=document.createElement('button');wakeButton.className='ghost';wakeButton.textContent='☀ Tela ativa';wakeButton.title='Manter a tela ligada enquanto o Ultro estiver aberto';document.querySelector('header')?.appendChild(wakeButton);async function keepScreenOn(){try{if(!('wakeLock'in navigator)){alert('Este navegador não oferece bloqueio de tela.');return}if(wakeLock){await wakeLock.release();wakeLock=null;wakeButton.textContent='☀ Tela ativa';return}wakeLock=await navigator.wakeLock.request('screen');wakeButton.textContent='☀ Tela ativa: ligada';wakeLock.addEventListener('release',()=>{wakeLock=null;wakeButton.textContent='☀ Tela ativa'});}catch(e){alert('O sistema não permitiu manter a tela ativa. Tente novamente com o app aberto.')}}wakeButton.onclick=keepScreenOn;document.addEventListener('visibilitychange',async()=>{if(document.visibilityState==='visible'&&wakeLock===null&&wakeButton.textContent.includes('ligada')){try{wakeLock=await navigator.wakeLock.request('screen')}catch{}}});
const mobileManifest=document.createElement('link');mobileManifest.rel='manifest';mobileManifest.href='./manifest.json';document.head.appendChild(mobileManifest);if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const voiceButton=document.createElement('button');
voiceButton.className='ghost';
voiceButton.textContent='🎙 Voz';
voiceButton.title='Começar uma conversa nova com ULTRON';
document.querySelector('header')?.appendChild(voiceButton);
const voiceTestButton=document.createElement('button');
voiceTestButton.className='ghost';
voiceTestButton.textContent='🔊 Testar voz';
voiceTestButton.title='Testar a resposta em voz alta';
document.querySelector('header')?.appendChild(voiceTestButton);

const chatMessages=$('#chatMessages');
const chatStatus=$('#chatStatus');
const chatTitle=$('#chatTitle');
const chatForm=$('#chatForm');
const chatInput=$('#chatInput');
const newChatButton=$('#newChat');
const chatMic=$('#chatMic');
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let activeRecognizer=null;
let chatNumber=0;
let currentMessages=[];
let chatStarted=false;
let pendingArtifact=null;

function setChatStatus(text){if(chatStatus)chatStatus.textContent=text}
function addChatMessage(role,text){
  const item=document.createElement('div');
  item.className='chat-message '+(role==='user'?'from-user':'from-ultron');
  const who=document.createElement('b');
  who.textContent=role==='user'?'Você':'ULTRON · '+currentAgentName;
  const body=document.createElement('p');
  body.textContent=text;
  item.append(who,body);
  chatMessages?.appendChild(item);
  if(chatMessages)chatMessages.scrollTop=chatMessages.scrollHeight;
  currentMessages.push({role,text});
}
function startFreshChat(){
  if(activeRecognizer){try{activeRecognizer.abort()}catch{} activeRecognizer=null}
  window.speechSynthesis?.cancel();
  currentMessages=[];
  chatNumber++;
  chatStarted=true;
  if(chatMessages)chatMessages.replaceChildren();
  if(chatTitle)chatTitle.textContent='Conversa nova · '+chatNumber;
  setChatStatus('Conversa pronta. Escreva uma mensagem ou toque em Voz para falar.');
  document.querySelector('#chat')?.scrollIntoView({behavior:'smooth',block:'center'});
  chatInput?.focus({preventScroll:true});
}
function say(text){
  return new Promise(resolve=>{
    if(!('speechSynthesis'in window)){
      setChatStatus('A fala não está disponível neste navegador. Confira o volume de mídia e o mecanismo de texto para fala do Android.');
      resolve(false);return;
    }
    try{
      window.speechSynthesis.cancel();
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.lang='pt-BR';utterance.volume=1;utterance.rate=.95;utterance.pitch=1;
      const voices=window.speechSynthesis.getVoices();
      const portuguese=voices.find(v=>/^pt[-_]/i.test(v.lang))||voices.find(v=>/portuguese|brasil/i.test(v.name));
      if(portuguese)utterance.voice=portuguese;
      let finished=false;
      let timer;
      const finish=result=>{if(finished)return;finished=true;clearTimeout(timer);resolve(result)};
      timer=setTimeout(()=>{window.speechSynthesis.cancel();setChatStatus('A fala demorou para iniciar. Confira o volume de mídia e as vozes do Android.');finish(false)},30000);
      utterance.onstart=()=>setChatStatus('ULTRON está respondendo em voz alta…');
      utterance.onend=()=>{setChatStatus('Resposta falada concluída. Pode continuar nesta conversa.');finish(true)};
      utterance.onerror=event=>{setChatStatus('A fala falhou ('+(event.error||'erro do navegador')+'). Confira o volume e as vozes de texto para fala do Android.');finish(false)};
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
    }catch(error){setChatStatus('Não consegui iniciar a fala neste navegador.');resolve(false)}
  });
}
voiceTestButton.onclick=()=>{if(!currentMessages.length)startFreshChat();addChatMessage('assistant','Teste de voz. Se você ouviu esta frase, a saída de áudio está funcionando.');void say('Teste de voz. Se você ouviu esta frase, a saída de áudio está funcionando.')};

function safeMemoryRead(){
  try{const value=JSON.parse(localStorage.getItem(MEM)||'[]');return Array.isArray(value)?value:[]}catch{return[]}
}
function normalizeText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function routeAgent(text){
  const t=normalizeText(text);
  if(/(luz|luzes|lampada|tomada|casa inteligente|ar condicionado|televisao|tv|xbox|volume|pausar|play|dispositivo|aparelho)/.test(t))return{id:'home',name:'Casa Inteligente'};
  if(/(pesquis|procura|busca|fontes|noticias|o que e|quem foi|quando aconteceu|explique sobre)/.test(t))return{id:'researcher',name:'Pesquisador'};
  if(/(lembre que|lembra que|guarde|o que voce lembra|o que guardei|minha memoria|esqueca|anote|nota:|escreva uma nota)/.test(t))return{id:'memory',name:'Memória'};
  if(/(alarme|lembrete|me avise|me lembre|me lembra|agenda|rotina|boa noite|comecar o dia|começar o dia)/.test(t))return{id:'planner',name:'Planejador'};
  if(/(orcamento|financa|gasto|gastos|dinheiro|preco|somar|some|total de|quanto gastei|investimento)/.test(t))return{id:'finance',name:'Financeiro'};
  if(/(quanto e|calcule|calcula|vezes|dividido|multiplicado|raiz quadrada|mais|menos|[0-9]+\s*[+*/-]\s*[0-9]+)/.test(t))return{id:'analyst',name:'Analista'};
  if(/(site|pagina|html|javascript|aplicativo|programar|codigo|bug|erro|crie um app)/.test(t))return{id:'developer',name:'Programador'};
  if(/(imagem|desenho|ilustracao|arte|svg|3d|modelo visual)/.test(t))return{id:'creator',name:'Criador'};
  if(/(nemotron|plano complexo|planeje|planejar|decisao|estrategia|organize|roteiro|etapas para)/.test(t))return{id:'reasoner',name:'Nemotron 3 Ultra'};
  if(/(privacidade|seguranca|permissao|conexao|token)/.test(t))return{id:'security',name:'Segurança'};
  if(/(que horas|hora agora|data de hoje|ola|oi|bom dia|boa tarde|boa noite|obrigado|obrigada|quem e voce)/.test(t))return{id:'communicator',name:'Comunicador'};
  return{id:'coordinator',name:'Comandante'};
}
async function researchOnline(text){
  lastResearchSources=[];
  const query=text.replace(/^\s*(?:ultron\s+)?(?:pesquise|pesquisar|pesquisa|procure|procurar|busque|buscar|investigue|explique)\s*(?:sobre\s*)?/i,'').replace(/[?]+$/,'').trim()||text;
  const url='https://pt.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&utf8=1&srlimit=4&srsearch='+encodeURIComponent(query);
  let response;
  try{response=await fetch(url,{headers:{Accept:'application/json'}})}catch{return 'Não consegui acessar a pesquisa agora. Confira a internet e tente novamente.'}
  if(!response.ok)return 'A pesquisa online respondeu com erro ('+response.status+'). Tente novamente.';
  let payload;
  try{payload=await response.json()}catch{return 'A pesquisa online enviou uma resposta inválida.'}
  const matches=payload?.query?.search;
  if(!Array.isArray(matches)||!matches.length)return 'Não encontrei resultados na Wikipédia em português. Tente palavras mais específicas.';
  lastResearchSources=matches.slice(0,4).map(item=>({title:String(item.title||'Resultado'),snippet:String(item.snippet||'').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&#039;/g,"'").replace(/&amp;/g,'&').slice(0,180),url:'https://pt.wikipedia.org/wiki/'+encodeURIComponent(String(item.title||'').replace(/ /g,'_'))}));
  return 'Pesquisei na Wikipédia em português para “'+query+'”. '+lastResearchSources.slice(0,3).map((item,i)=>(i+1)+'. '+item.title+(item.snippet?': '+item.snippet+'.':'')).join(' ');
}
function addResearchSources(){
  if(!lastResearchSources.length||!chatMessages)return;
  const latest=chatMessages.lastElementChild;
  if(!latest)return;
  const list=document.createElement('div');list.className='research-sources';
  const label=document.createElement('b');label.textContent='Fontes consultadas';list.appendChild(label);
  lastResearchSources.forEach(source=>{
    const link=document.createElement('a');link.href=source.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent=source.title;list.appendChild(link);
  });
  latest.appendChild(list);
}
function addArtifactDownload(container,artifact){
  if(!container||!artifact)return;
  const link=document.createElement('a');
  const blob=new Blob([artifact.content],{type:artifact.mime});
  const url=URL.createObjectURL(blob);
  link.href=url;link.download=artifact.filename;link.className='artifact-download';link.textContent='Baixar '+artifact.filename;
  container.appendChild(link);
  link.addEventListener('click',()=>setTimeout(()=>URL.revokeObjectURL(url),60000),{once:true});
}
function mathAnswer(text){
  const t=normalizeText(text);
  const match=t.match(/(-?\d+(?:[.,]\d+)?)\s*(multiplicado por|vezes|dividido por|dividido|mais|menos|x|\*|\/|\+|-)\s*(-?\d+(?:[.,]\d+)?)/);
  if(!match)return null;
  const a=Number(match[1].replace(',','.')),b=Number(match[3].replace(',','.'));
  const op=match[2];let result;
  if(op==='vezes'||op==='multiplicado por'||op==='x'||op==='*')result=a*b;
  else if(op==='dividido'||op==='dividido por'||op==='/'){if(b===0)return 'Não dá para dividir por zero.';result=a/b}
  else if(op==='mais'||op==='+')result=a+b;
  else result=a-b;
  return 'O resultado é '+new Intl.NumberFormat('pt-BR',{maximumFractionDigits:8}).format(result)+'.';
}
function saveNote(text){
  let notes=[];try{const parsed=JSON.parse(localStorage.getItem(NOTES)||'[]');if(Array.isArray(parsed))notes=parsed}catch{}
  notes.push({text,date:new Date().toISOString()});localStorage.setItem(NOTES,JSON.stringify(notes));
}
function buildWebsiteArtifact(promptText){
  const title=esc(promptText.replace(/^(crie|criar|faca|fazer|monte|desenvolva)\s+(um\s+)?(site|pagina|p[aá]gina)\s*(sobre|para|de)?\s*/i,'').trim().slice(0,90)||'Meu site');
  const content='<!doctype html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n<title>'+title+'</title>\n<style>body{margin:0;font:16px system-ui;background:#0b1020;color:#f5f7ff}main{min-height:100vh;display:grid;place-content:center;text-align:center;padding:24px}h1{font-size:clamp(2rem,8vw,4rem);margin:0;color:#9cecff}p{max-width:40rem;color:#bdc8d8;line-height:1.7}a{display:inline-block;margin:10px;padding:12px 20px;border-radius:999px;background:#9cecff;color:#07111b;text-decoration:none;font-weight:700}</style>\n</head>\n<body><main><h1>'+title+'</h1><p>Esta é a primeira página criada pelo Programador local do ULTRON. Edite o arquivo para incluir mais conteúdo e recursos.</p><a href="#sobre">Saiba mais</a><section id="sobre"><h2>Sobre</h2><p>'+title+'</p></section></main></body></html>';
  pendingArtifact={filename:'site-ultron.html',mime:'text/html;charset=utf-8',content};
}
function buildSvgArtifact(promptText){
  const label=esc(promptText.slice(0,100)||'Criação do ULTRON');
  const content='<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800"><defs><radialGradient id="bg"><stop stop-color="#203955"/><stop offset="1" stop-color="#080d17"/></radialGradient><radialGradient id="core" cx="35%" cy="28%"><stop stop-color="#e8ffff"/><stop offset=".38" stop-color="#56d9ef"/><stop offset="1" stop-color="#164768"/></radialGradient><filter id="glow"><feGaussianBlur stdDeviation="16" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><rect width="1200" height="800" rx="48" fill="url(#bg)"/><g fill="none" stroke="#75dff5" opacity=".55"><ellipse cx="600" cy="360" rx="300" ry="110" transform="rotate(-20 600 360)"/><ellipse cx="600" cy="360" rx="245" ry="155" transform="rotate(32 600 360)"/></g><circle cx="600" cy="360" r="92" fill="url(#core)" filter="url(#glow)"/><circle cx="320" cy="462" r="18" fill="#d9ed70"/><circle cx="790" cy="223" r="14" fill="#9b84ff"/><circle cx="835" cy="476" r="20" fill="#75e0a2"/><text x="600" y="635" text-anchor="middle" fill="#f4f7ff" font-family="system-ui,sans-serif" font-size="32">'+label+'</text><text x="600" y="690" text-anchor="middle" fill="#8da4ba" font-family="system-ui,sans-serif" font-size="18">Arte vetorial original gerada no aparelho</text></svg>';
  pendingArtifact={filename:'arte-ultron.svg',mime:'image/svg+xml;charset=utf-8',content};
}
async function answerLocally(rawText){
  const text=String(rawText||'').trim(),normalized=normalizeText(text);
  lastResearchSources=[];pendingArtifact=null;
  if(!text)return 'Não recebi uma mensagem. Escreva ou fale de novo.';
  const agent=routeAgent(text);currentAgentName=agent.name;
  setChatStatus('Comandante → '+agent.name+' → Comunicador');
  if(agent.id==='researcher')return await researchOnline(text);
  if(agent.id==='analyst'||agent.id==='finance'){
    if(agent.id==='finance'&&/(some|somar|total|gasto|gastos|quanto gastei)/.test(normalized)){
      const matches=[...text.matchAll(/(?:r\$\s*)?(\d{1,3}(?:\.\d{3})*(?:,\d{1,2})?|\d+(?:,\d{1,2})?)/gi)];
      const values=matches.map(m=>Number(m[1].replace(/\./g,'').replace(',','.'))).filter(Number.isFinite);
      if(values.length>1)return 'A soma dos valores informados é R$ '+new Intl.NumberFormat('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2}).format(values.reduce((a,b)=>a+b,0))+'.';
    }
    const result=mathAnswer(text);
    if(result)return (agent.id==='finance'?'Financeiro: ':'Analista: ')+result;
    return agent.id==='finance'?'Financeiro local: diga os valores e peça a soma, por exemplo “some 25,50 e 18”.':'Analista local: envie uma conta com números, como “12 vezes 8” ou “120 dividido por 4”.';
  }
  if(agent.id==='memory'){
    if(/(apague|esqueca|esquecer).*(memoria|notas)|limpe a memoria/.test(normalized)){
      localStorage.setItem(MEM,'[]');localStorage.setItem(NOTES,'[]');memoryLoad();return 'Apaguei as lembranças e notas salvas neste navegador.';
    }
    const rememberMatch=text.match(/(?:lembre que|lembra que|guarde que|guarde|salve na memoria que|anote que)\s+(.+)/i);
    if(rememberMatch){const memories=safeMemoryRead();memories.push({text:rememberMatch[1].trim(),date:new Date().toISOString()});localStorage.setItem(MEM,JSON.stringify(memories));memoryLoad();return 'Guardei isso na memória deste aparelho.'}
    if(/(anote|nota:|escreva uma nota|salve uma nota)/.test(normalized)){
      const note=text.replace(/^(anote|nota:|escreva uma nota|salve uma nota)\s*/i,'').trim();
      if(note){saveNote(note);return 'Salvei sua nota neste aparelho.'}
    }
    if(/(nota|notas)/.test(normalized)){let notes=[];try{notes=JSON.parse(localStorage.getItem(NOTES)||'[]')}catch{}return notes.length?'Notas neste aparelho: '+notes.slice(-5).map(x=>x.text).join('; ')+'.':'Ainda não há notas salvas neste aparelho.'}
    const memories=safeMemoryRead();
    return memories.length?'Memórias salvas neste aparelho: '+memories.slice(-5).map(x=>x.text).join('; ')+'.':'Ainda não há nada guardado. Diga “lembre que...” para salvar uma informação.';
  }
  if(agent.id==='home'){
    const targetName=devices.find(d=>normalized.includes(normalizeText(d.name)));
    const isPlug=/(tomada)/.test(normalized);
    const isMedia=/(tv|televisao|xbox|volume|play|pausar|midia)/.test(normalized);
    const target=targetName||(isPlug?devices.find(d=>d.kind==='plug'):isMedia?devices.find(d=>d.kind==='tv'):devices.find(d=>d.kind==='light'));
    if(!target)return 'Não encontrei esse aparelho. Conecte o Home Assistant e confira se o dispositivo aparece no painel.';
    const wantsOn=/(acende|acender|liga|ligar|ligue|acenda|ative|ativar).*(luz|luzes|lampada|tomada|tv|televisao|xbox)|(luz|luzes|lampada|tomada|tv|televisao|xbox).*(acende|liga|ligar|ative)/.test(normalized);
    const wantsOff=/(apaga|apagar|desliga|desligar|desligue).*(luz|luzes|lampada|tomada|tv|televisao|xbox)|(luz|luzes|lampada|tomada|tv|televisao|xbox).*(apaga|desliga)/.test(normalized);
    const volumeUp=/(aumenta|aumentar|sobe|mais).*(volume)|volume.*(mais|aumenta|sobe)/.test(normalized);
    const volumeDown=/(diminui|diminuir|baixa|menos).*(volume)|volume.*(menos|baixa|diminui)/.test(normalized);
    const playPause=/(pausa|pause|pausar|continua|continue|play|reproduz)/.test(normalized);
    if(wantsOn||wantsOff){
      const desired=wantsOn;
      if(cfg().demo){
        if(target.isOn!==desired)await command(target.id,desired?'on':'off');
        return 'Modo demonstração: '+target.name+' ficou '+(desired?'ligado':'desligado')+' só na tela. Para agir no aparelho real, conecte o Home Assistant.';
      }
      if(target.isOn===desired)return target.name+' já aparece '+(desired?'ligado':'desligado')+' no painel.';
      const ok=await command(target.id,desired?'on':'off');
      return ok?'Comando enviado para '+target.name+'. Confira o estado atualizado no painel.':'Não consegui confirmar o comando para '+target.name+'. Confira a conexão do Home Assistant.';
    }
    if(volumeUp||volumeDown||playPause){
      if(cfg().demo)return 'Os comandos de mídia estão em demonstração. Conecte o Home Assistant para controlar a TV ou o Xbox real.';
      const ok=await command(target.id,volumeUp?'volume_up':volumeDown?'volume_down':'play_pause');
      return ok?'Comando de mídia enviado para '+target.name+'.':'Não consegui confirmar o comando de mídia para '+target.name+'.';
    }
    return 'Casa Inteligente: encontrei '+target.name+'. Posso ligar, desligar ou consultar o estado. TV e Xbox também aceitam volume e pausa quando o Home Assistant oferece esses comandos.';
  }
  if(agent.id==='planner'){
    if(/(quais|listar|mostra|meus).*(lembrete|alarme)|meus lembretes/.test(normalized)){
      const list=(()=>{try{const a=JSON.parse(localStorage.getItem(REM)||'[]');return Array.isArray(a)?a:[]}catch{return[]}})();
      const pending=list.filter(item=>!item.done);
      return pending.length?'Lembretes pendentes: '+pending.map(item=>item.text+' às '+new Date(item.due).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})).join('; ')+'.':'Você não tem lembretes pendentes.';
    }
    if(/(apagar|limpar|cancelar).*(lembrete|alarme)/.test(normalized)){localStorage.setItem(REM,'[]');return 'Apaguei os lembretes salvos neste navegador.'}
    const reminder=text.match(/(?:me lembre|me lembra|lembre-me|me avise|me lembrar|me lembrar de)\s+(?:de\s+)?(.+?)\s+(?:em|daqui a)\s+(\d+|um|uma|dois|duas|tres|quatro|cinco|dez)\s*(minuto|minutos|hora|horas)/i);
    if(reminder){
      const words={um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,dez:10};
      const amount=Number(reminder[2])||words[normalizeText(reminder[2])]||0;
      const due=Date.now()+amount*(/hora/i.test(reminder[3])?3600000:60000);
      if(amount<1)return 'Não entendi o tempo. Diga, por exemplo: “me lembre de beber água em 10 minutos”.';
      let list=[];try{const a=JSON.parse(localStorage.getItem(REM)||'[]');if(Array.isArray(a))list=a}catch{}
      list.push({id:'rem-'+Date.now(),text:reminder[1].trim(),due,done:false});
      localStorage.setItem(REM,JSON.stringify(list));
      return 'Salvei o lembrete “'+reminder[1].trim()+'”. Ele vai avisar enquanto a página estiver aberta.';
    }
    if(/(boa noite|desligar tudo|rotina boa noite)/.test(normalized)){
      const active=devices.filter(d=>d.isOn&&(d.kind==='light'||d.kind==='plug'||d.kind==='tv'));
      if(cfg().demo){active.forEach(d=>{d.isOn=false;d.state='off'});render();return active.length?'Modo demonstração: os aparelhos ficaram desligados só na tela. Conecte Home Assistant para executar de verdade.':'Os aparelhos exibidos já aparecem desligados.'}
      for(const d of active){const ok=await command(d.id,'off');if(!ok)return 'A rotina parou ao falhar o comando para '+d.name+'.'}
      return active.length?'Enviei o desligamento para '+active.map(d=>d.name).join(', ')+'.':'Não encontrei aparelhos ligados para desligar.';
    }
    return 'Planejador local: peça um lembrete como “me lembre de beber água em 10 minutos” ou pergunte pelos lembretes salvos.';
  }
  if(agent.id==='developer'){
    buildWebsiteArtifact(text);
    return 'Preparei uma página HTML inicial com o assunto que você pediu. Toque no botão abaixo para baixar e abrir o arquivo; recursos avançados ainda exigem edição ou um modelo conectado.';
  }
  if(agent.id==='creator'){
    buildSvgArtifact(text);
    return 'Preparei uma arte vetorial SVG simples com o seu pedido. Toque no botão para baixar. Esta versão não gera fotografia realista nem modelo 3D.';
  }
  if(agent.id==='reasoner'){
    return 'Roteiro local para: '+text+'.\n1. Definir o resultado esperado.\n2. Dividir o trabalho em etapas pequenas.\n3. Verificar os recursos e dependências.\n4. Conferir cada etapa antes de concluir.\nO modelo Nemotron 3 Ultra ainda não está conectado; este roteiro foi montado pelo agente local.';
  }
  if(agent.id==='security'){
    const config=cfg();
    return 'Privacidade: memórias e notas ficam neste navegador. Casa inteligente: '+(config.demo?'modo demonstração, sem ação real':'Home Assistant configurado')+'. O microfone só começa quando você toca em Voz.';
  }
  if(agent.id==='communicator'){
    if(/(que horas|hora agora|data de hoje)/.test(normalized))return 'Agora são '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' de '+new Date().toLocaleDateString('pt-BR')+'.';
    if(/^(oi|olá|ola|bom dia|boa tarde|boa noite)\b/.test(normalized))return 'Olá! Sou o ULTRON. Posso pesquisar na Wikipédia, guardar memórias, fazer contas, criar lembretes e responder em voz alta.';
    if(/(quem e voce|seu nome)/.test(normalized))return 'Eu sou o ULTRON. O Comandante encaminha pedidos aos agentes locais e eu respondo em texto e, quando o navegador permite, em voz.';
  }
  return 'Comandante ativo. Posso encaminhar contas, pesquisa, memória, lembretes, arquivos HTML e SVG, ou controle residencial conectado.';
}
async function sendChatMessage(text){
  const clean=String(text||'').trim();
  if(!clean)return;
  if(!chatStarted){chatNumber++;chatStarted=true;if(chatTitle)chatTitle.textContent='Conversa '+chatNumber}
  addChatMessage('user',clean);
  setChatStatus('Comandante analisando o pedido…');
  if(chatInput)chatInput.value='';
  if(chatSend)chatSend.disabled=true;
  pendingArtifact=null;
  try{
    const answer=await answerLocally(clean);
    addChatMessage('assistant',answer);
    const latest=chatMessages?.lastElementChild;
    if(lastResearchSources.length)addResearchSources();
    if(pendingArtifact)addArtifactDownload(latest,pendingArtifact);
    pendingArtifact=null;
    await say(answer);
  }catch(error){
    const answer='Não consegui concluir esse pedido: '+(error?.message||'falha local');
    addChatMessage('assistant',answer);
    setChatStatus(answer);
    await say(answer);
  }finally{if(chatSend)chatSend.disabled=false}
}
const chatSend=$('#chatSend');
chatForm?.addEventListener('submit',event=>{event.preventDefault();void sendChatMessage(chatInput?.value||'')});
newChatButton?.addEventListener('click',startFreshChat);

async function ensureMicrophonePermission(){
  if(!navigator.mediaDevices?.getUserMedia)return true;
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  stream.getTracks().forEach(track=>track.stop());
  return true;
}
async function startVoiceConversation(){
  startFreshChat();
  if(!SpeechRecognition){
    const message='O reconhecimento de voz não está disponível neste navegador. Abra a página no Google Chrome atualizado.';
    setChatStatus(message);addChatMessage('assistant',message);await say(message);return;
  }
  if(!window.isSecureContext){
    const message='O microfone precisa de uma conexão segura. Abra o ULTRON pelo endereço HTTPS do GitHub Pages.';
    setChatStatus(message);addChatMessage('assistant',message);await say(message);return;
  }
  const rec=new SpeechRecognition();
  activeRecognizer=rec;
  rec.lang='pt-BR';rec.interimResults=false;rec.maxAlternatives=1;rec.continuous=false;
  voiceButton.disabled=true;if(chatMic)chatMic.disabled=true;
  rec.onstart=()=>setChatStatus('Ouvindo agora. Fale seu pedido.');
  rec.onresult=event=>{
    const heard=(event.results?.[0]?.[0]?.transcript||'').trim();
    voiceButton.textContent='🎙 Voz';voiceButton.disabled=false;
    if(chatMic){chatMic.textContent='🎙 Nova conversa';chatMic.disabled=false}
    activeRecognizer=null;
    if(!heard){setChatStatus('Não entendi a fala. Tente de novo.');return}
    void sendChatMessage(heard);
  };
  rec.onerror=event=>{
    activeRecognizer=null;voiceButton.textContent='🎙 Voz';voiceButton.disabled=false;
    if(chatMic){chatMic.textContent='🎙 Nova conversa';chatMic.disabled=false}
    const errors={'not-allowed':'O Chrome bloqueou o microfone. Libere Microfone nas permissões deste site.','service-not-allowed':'O serviço de reconhecimento de voz está bloqueado. Use o Chrome e confira a internet.','audio-capture':'O tablet não encontrou um microfone disponível.','no-speech':'Não ouvi fala. Fale mais perto e tente novamente.','network':'O reconhecimento de voz precisa de internet no navegador.'};
    const message=errors[event.error]||'Erro no microfone: '+event.error+'.';
    setChatStatus(message);addChatMessage('assistant',message);
  };
  rec.onend=()=>{
    activeRecognizer=null;voiceButton.textContent='🎙 Voz';voiceButton.disabled=false;
    if(chatMic){chatMic.textContent='🎙 Nova conversa';chatMic.disabled=false}
  };
  setChatStatus('Pedindo acesso ao microfone…');
  try{
    await ensureMicrophonePermission();
    setChatStatus('Microfone liberado. Ouvindo…');
    voiceButton.textContent='🎙 Ouvindo…';if(chatMic)chatMic.textContent='🎙 Ouvindo…';
    rec.start();
  }catch(error){
    activeRecognizer=null;voiceButton.disabled=false;if(chatMic)chatMic.disabled=false;
    const message=error?.name==='NotAllowedError'?'A permissão do microfone foi negada. No Chrome, abra o cadeado ao lado do endereço, escolha Permissões do site e permita Microfone.':'Não consegui abrir o microfone. Confira se outro app está usando o microfone e tente novamente.';
    setChatStatus(message);addChatMessage('assistant',message);await say(message);
  }
}
voiceButton.onclick=startVoiceConversation;
chatMic?.addEventListener('click',startVoiceConversation);

const ROUTINE_KEY='ultro-mobile-routines-v1';
function readRoutineState(){
  try{const value=JSON.parse(localStorage.getItem(ROUTINE_KEY)||'{"night":true,"morning":false,"lastRun":{}}');return{night:!!value.night,morning:!!value.morning,lastRun:value.lastRun||{}}}
  catch{return{night:true,morning:false,lastRun:{}}}
}
function saveRoutineState(value){localStorage.setItem(ROUTINE_KEY,JSON.stringify(value))}
function bindRoutineControls(){
  const state=readRoutineState(),toggles=document.querySelectorAll('#automations .routine input[type=checkbox]');
  if(toggles[0]){toggles[0].checked=state.night;toggles[0].onchange=()=>{const next=readRoutineState();next.night=toggles[0].checked;saveRoutineState(next)}}
  if(toggles[1]){toggles[1].checked=state.morning;toggles[1].onchange=()=>{const next=readRoutineState();next.morning=toggles[1].checked;saveRoutineState(next)}}
}
async function runRoutine(id){
  currentAgentName='Planejador';
  const name=id==='night'?'Boa noite':'Começar o dia';
  if(cfg().demo){
    const targets=id==='night'?devices.filter(d=>d.isOn):[devices.find(d=>d.kind==='light'&&/cozinha|kitchen/i.test(d.name))||devices.find(d=>d.kind==='light')].filter(Boolean);
    targets.forEach(d=>{d.isOn=id==='morning';d.state=d.isOn?'on':'off'});render();
    const message=targets.length?'Modo demonstração: a rotina '+name+' alterou só os cartões na tela.':'Não encontrei luz ou aparelho para esta rotina.';
    addChatMessage('assistant',message);setChatStatus(message);return;
  }
  const targets=id==='night'?devices.filter(d=>d.isOn):[devices.find(d=>d.kind==='light'&&/cozinha|kitchen/i.test(d.name))||devices.find(d=>d.kind==='light')].filter(Boolean);
  if(!targets.length){const message='A rotina '+name+' não encontrou aparelhos compatíveis.';addChatMessage('assistant',message);setChatStatus(message);return}
  for(const d of targets){const ok=await command(d.id,id==='night'?'off':'on');if(!ok){const message='A rotina '+name+' falhou ao controlar '+d.name+'.';addChatMessage('assistant',message);setChatStatus(message);return}}
  const message='Rotina '+name+' executada para '+targets.map(d=>d.name).join(', ')+'.';addChatMessage('assistant',message);setChatStatus(message);
}
function checkDueWork(){
  const now=new Date(),today=now.toISOString().slice(0,10);
  let reminders=[];try{const value=JSON.parse(localStorage.getItem(REM)||'[]');if(Array.isArray(value))reminders=value}catch{}
  let changed=false;
  for(const item of reminders){
    if(!item.done&&Number(item.due)<=Date.now()){
      item.done=true;changed=true;currentAgentName='Planejador';
      const message='Lembrete: '+item.text+'.';
      if(!chatStarted){chatNumber++;chatStarted=true;if(chatTitle)chatTitle.textContent='Conversa '+chatNumber}
      addChatMessage('assistant',message);setChatStatus(message);
      try{if(typeof Notification!=='undefined'&&Notification.permission==='granted')new Notification('Lembrete do ULTRON',{body:item.text})}catch{}
      try{if('speechSynthesis'in window){const utterance=new SpeechSynthesisUtterance(message);utterance.lang='pt-BR';window.speechSynthesis.speak(utterance)}}catch{}
    }
  }
  if(changed)localStorage.setItem(REM,JSON.stringify(reminders));
  const state=readRoutineState(),minute=now.getHours()*60+now.getMinutes();
  for(const item of [{id:'night',enabled:state.night,at:23*60},{id:'morning',enabled:state.morning,at:7*60}]){
    if(!item.enabled||state.lastRun[item.id]===today||minute<item.at||minute-item.at>10)continue;
    state.lastRun[item.id]=today;saveRoutineState(state);void runRoutine(item.id);
  }
}
bindRoutineControls();
setInterval(checkDueWork,5000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkDueWork()});
