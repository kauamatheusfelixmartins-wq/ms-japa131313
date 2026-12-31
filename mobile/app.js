const $=s=>document.querySelector(s),KEY='ultro-mobile-config',MEM='ultro-mobile-memory',REM='ultron-mobile-reminders-v1',NOTES='ultron-mobile-notes-v1';let devices=[];let currentAgentName='Coordenador';let lastResearchSources=[];const demo=[{id:'light.living_room',name:'Luz da sala',kind:'light',state:'on',isOn:true,source:'Demo'},{id:'media_player.lounge_tv',name:'TV da sala',kind:'tv',state:'playing',isOn:true,source:'Demo'},{id:'switch.office_plug',name:'Tomada do escritório',kind:'plug',state:'off',isOn:false,source:'Demo'},{id:'media_player.xbox',name:'Xbox',kind:'tv',state:'idle',isOn:false,source:'Demo'}];const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const cfg=()=>JSON.parse(localStorage.getItem(KEY)||'{"demo":true,"url":"","token":""}');
function map(e){const id=e.entity_id,d=id.split('.')[0],kind=d==='light'?'light':d==='switch'?'plug':d==='media_player'?'tv':null;if(!kind)return null;const on=['on','playing','paused','idle'].includes(e.state);return{id,name:e.attributes?.friendly_name||id,kind,state:e.state,isOn:on,source:'Home Assistant'}}
async function ha(path,opts={}){const c=cfg();if(!c.url||!c.token)throw Error('Configure o Home Assistant ou use o modo demonstração.');return fetch(c.url.replace(/\/$/,'')+path,{...opts,headers:{Authorization:'Bearer '+c.token,'Content-Type':'application/json',...(opts.headers||{})}})}
async function load(){const c=cfg();try{if(c.demo){devices=demo}else{const r=await ha('/api/states');if(!r.ok)throw Error('Home Assistant recusou a conexão.');devices=(await r.json()).map(map).filter(Boolean)}$('#connection').textContent=c.demo?'Modo demonstração':'Casa conectada';render();}catch(e){$('#connection').textContent='Verificar conexão';$('#grid').innerHTML=`<div class="empty">${esc(e.message)}<br><small>Em Home Assistant, permita o acesso CORS para o endereço desta PWA.</small></div>`}}
function render(){const icons={light:'✦',tv:'▣',plug:'⌁'};$('#active').textContent=devices.filter(x=>x.isOn).length;$('#grid').innerHTML=devices.map(d=>{const xbox=d.name.toLowerCase().includes('xbox'),k=xbox?'xbox':d.kind;const controls=d.kind==='tv'?'<button class="mini" data-c="volume_down">−</button><button class="mini" data-c="play_pause">▶ / ❚❚</button><button class="mini" data-c="volume_up">+</button>':d.kind==='light'?'<button class="mini" data-c="brightness" data-v="30">30%</button><button class="mini" data-c="brightness" data-v="70">70%</button><button class="mini" data-c="brightness" data-v="100">100%</button>':'';return `<article class="card" data-id="${esc(d.id)}"><div class="symbol ${k}">${xbox?'◉':icons[d.kind]||'⌁'}</div><h4>${esc(d.name)}</h4><div class="meta">${xbox?'Xbox':d.kind==='light'?'Luz':d.kind==='plug'?'Tomada':'TV / mídia'} · ${esc(d.source)}</div><div class="foot"><span class="status ${d.isOn?'on':''}">${d.isOn?'Ligado':'Desligado'}</span><label class="toggle"><input type="checkbox" ${d.isOn?'checked':''} data-t="${esc(d.id)}"><i></i></label></div>${controls?`<div class="controls">${controls}</div>`:''}</article>`}).join('');document.querySelectorAll('[data-t]').forEach(x=>x.onchange=()=>command(x.dataset.t,'toggle'));document.querySelectorAll('[data-c]').forEach(x=>x.onclick=()=>command(x.closest('.card').dataset.id,x.dataset.c,x.dataset.v))}
async function command(id,cmd,value){const c=cfg();if(c.demo){const d=devices.find(x=>x.id===id);if(d&&(cmd==='toggle'||cmd==='on'||cmd==='off')){d.isOn=cmd==='toggle'?!d.isOn:cmd==='on';d.state=d.isOn?'on':'off';render()}return}const domain=id.split('.')[0],service=cmd==='toggle'?'toggle':cmd==='on'?'turn_on':cmd==='off'?'turn_off':cmd==='brightness'?'turn_on':cmd==='volume_up'?'volume_up':cmd==='volume_down'?'volume_down':'media_play_pause';const body={entity_id:id};if(cmd==='brightness')body.brightness_pct=Number(value);try{const r=await ha('/api/services/'+(cmd==='toggle'?'homeassistant':domain)+'/'+service,{method:'POST',body:JSON.stringify(body)});if(!r.ok)throw Error('O dispositivo não aceitou o comando.');await load()}catch(e){alert(e.message)}}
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
const agents=[['⌂','Casa','Luzes, tomadas e aparelhos'],['◌','Memória','Lembra no celular'],['▣','Entretenimento','TV e Xbox'],['✦','Rotinas','Ações e horários'],['◆','Segurança','Privacidade e estado'],['🎙','Voz','Entende comandos falados'],['⌕','Pesquisa','Busca local no app'],['✎','Escrita','Notas e lembretes'],['◷','Agenda','Rotinas do dia'],['◈','Raciocinador Nemotron','Planos complexos e raciocínio opcional'],['◎','Coordenador','Encaminha pedidos ao agente certo']];const team=document.createElement('section');team.className='team';team.innerHTML='<div class="head"><div><small>NÚCLEO ULTRON · 11 AGENTES</small><h3>Uma equipe coordenada no celular</h3></div></div><div class="team-grid">'+agents.map(x=>`<div class="team-card"><span>${x[0]}</span><b>${x[1]}</b><small>${x[2]}</small><div class="team-status">● pronto no aparelho</div></div>`).join('')+'</div>';document.getElementById('automations').before(team);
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
  if(chatMessages)chatMessages.replaceChildren();
  if(chatTitle)chatTitle.textContent='Conversa nova · '+chatNumber;
  setChatStatus('Conversa pronta. Escreva uma mensagem ou toque em Voz para falar.');
  document.querySelector('#chat')?.scrollIntoView({behavior:'smooth',block:'center'});
  chatInput?.focus({preventScroll:true});
}
function say(text){
  return new Promise(resolve=>{
    if(!('speechSynthesis' in window)){
      setChatStatus('A fala não está disponível neste navegador. Use o Chrome atualizado e confira o volume de mídia.');
      resolve(false);
      return;
    }
    try{
      window.speechSynthesis.cancel();
      const utterance=new SpeechSynthesisUtterance(text);
      utterance.lang='pt-BR';
      utterance.volume=1;
      utterance.rate=.95;
      utterance.pitch=1;
      const voices=window.speechSynthesis.getVoices();
      const portuguese=voices.find(v=>/^pt[-_]/i.test(v.lang))||voices.find(v=>/portuguese|brasil/i.test(v.name));
      if(portuguese)utterance.voice=portuguese;
      utterance.onstart=()=>setChatStatus('ULTRON está respondendo em voz alta…');
      utterance.onend=()=>{setChatStatus('Resposta falada concluída. Pode continuar nesta conversa.');resolve(true)};
      utterance.onerror=event=>{setChatStatus('A fala falhou ('+(event.error||'erro do navegador')+'). Confira o volume de mídia e as vozes de texto para fala do Android.');resolve(false)};
      window.speechSynthesis.resume();
      window.speechSynthesis.speak(utterance);
      setTimeout(()=>resolve(true),8000);
    }catch(error){
      setChatStatus('Não consegui iniciar a fala neste navegador.');
      resolve(false);
    }
  });
}
voiceTestButton.onclick=()=>{if(!currentMessages.length)startFreshChat();addChatMessage('assistant','Teste de voz. Se você ouviu esta frase, a saída de áudio está funcionando.');void say('Teste de voz. Se você ouviu esta frase, a saída de áudio está funcionando.')};

function safeMemoryRead(){
  try{const value=JSON.parse(localStorage.getItem(MEM)||'[]');return Array.isArray(value)?value:[]}catch{return[]}
}
function normalizeText(value){return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()}
function routeAgent(text){
  const t=normalizeText(text);
  if(/(pesquis|procura|pesquise|fontes|noticias|notícia|wikipedia|o que e|quem foi|quando aconteceu)/.test(t))return{id:'researcher',name:'Pesquisador'};
  if(/(lembre que|lembra que|guarde|o que voce lembra|o que guardei|minha memoria|esqueca da memoria)/.test(t))return{id:'memory',name:'Memória'};
  if(/(alarme|lembrete|me avise|me lembre|agenda|rotina|boa noite|comecar o dia|começar o dia)/.test(t))return{id:'planner',name:'Planejador'};
  if(/(quanto e|quanto é|calcule|calcula|vezes|dividido|multiplicado|mais|menos|raiz quadrada|\d+\s*[+*/-]\s*\d+)/.test(t))return{id:'analyst',name:'Analista'};
  if(/(luz|luzes|lampada|lâmpada|tomada|casa inteligente|ar condicionado|dispositivo|aparelho)/.test(t))return{id:'home',name:'Casa Inteligente'};
  if(/(tv|televisao|televisão|xbox|volume|pausar|play|musica|música|filme)/.test(t))return{id:'entertainment',name:'Entretenimento'};
  if(/(site|pagina|página|html|javascript|app|aplicativo|programar|codigo|código|bug|erro)/.test(t))return{id:'developer',name:'Programador'};
  if(/(imagem|desenho|3d|documento|projeto|crie|criar|arte)/.test(t))return{id:'creator',name:'Criador'};
  if(/(dinheiro|financa|finanças|orcamento|orçamento|preco|preço|gasto|investimento)/.test(t))return{id:'finance',name:'Financeiro'};
  if(/(nemotron|plano complexo|planeje|planejar|decisao|decisão|estrategia|estratégia|organize)/.test(t))return{id:'reasoner',name:'Raciocinador local'};
  if(/(privacidade|seguranca|segurança|permissao|permissão|conexao|conexão)/.test(t))return{id:'security',name:'Segurança'};
  if(/(nota|anote|escreva|escrever|rascunho|texto)/.test(t))return{id:'writer',name:'Escrita'};
  return{id:'communicator',name:'Comunicador'};
}
async function researchOnline(query){
  lastResearchSources=[];
  const url='https://pt.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&utf8=1&srlimit=4&srsearch='+encodeURIComponent(query);
  let response;
  try{response=await fetch(url,{headers:{Accept:'application/json'}})}catch{return 'Não consegui acessar a pesquisa agora. Confira a internet e tente novamente.'}
  if(!response.ok)return 'A pesquisa online respondeu com erro ('+response.status+'). Tente novamente.';
  let payload;
  try{payload=await response.json()}catch{return 'A pesquisa online enviou uma resposta inválida.'}
  const matches=payload?.query?.search;
  if(!Array.isArray(matches)||!matches.length)return 'Não encontrei resultados na Wikipédia em português. Tente palavras mais específicas.';
  lastResearchSources=matches.slice(0,4).map(item=>({title:String(item.title||'Resultado'),snippet:String(item.snippet||'').replace(/<[^>]*>/g,'').replace(/&quot;/g,'"').replace(/&#039;/g,"'").replace(/&amp;/g,'&'),url:'https://pt.wikipedia.org/wiki/'+encodeURIComponent(String(item.title||'').replace(/ /g,'_'))}));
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
async function answerLocally(rawText){
  const text=String(rawText||'').trim(),normalized=normalizeText(text);
  lastResearchSources=[];
  if(!text)return 'Não recebi uma mensagem. Escreva ou fale de novo.';
  const agent=routeAgent(text);currentAgentName=agent.name;
  if(agent.id==='researcher')return await researchOnline(text);
  if(agent.id==='analyst'||agent.id==='finance'){
    const result=mathAnswer(text);
    if(result)return (agent.id==='finance'?'Financeiro: ':'Analista: ')+result;
    if(agent.id==='finance')return 'Financeiro ativo. Posso somar gastos e comparar valores; envie os números, por exemplo: “quanto é 125 mais 80?”.';
    return 'Analista ativo. Envie uma conta com números, como “12 vezes 8” ou “120 dividido por 4”.';
  }
  if(agent.id==='memory'){
    const rememberMatch=text.match(/(?:lembre que|lembra que|guarde que|guarde|anote que)\s+(.+)/i);
    if(rememberMatch){const memories=safeMemoryRead();memories.push({text:rememberMatch[1].trim(),date:new Date().toISOString()});localStorage.setItem(MEM,JSON.stringify(memories));memoryLoad();return 'Guardei isso na memória deste aparelho.'}
    const memories=safeMemoryRead();
    return memories.length?'Você me pediu para lembrar: '+memories.slice(-5).map(x=>x.text).join('; ')+'.':'Ainda não há nada guardado. Diga “lembre que...” para salvar uma informação.';
  }
  if(agent.id==='home'){
    const light=devices.find(d=>d.kind==='light');
    const wantsOn=/(acende|acender|liga|ligar|ligue|acenda).*(luz|luzes|lampada)|(luz|luzes|lampada).*(acende|liga|acenda)/.test(normalized);
    const wantsOff=/(apaga|apagar|desliga|desligar|desligue).*(luz|luzes|lampada)|(luz|luzes|lampada).*(apaga|desliga)/.test(normalized);
    const plug=devices.find(d=>d.kind==='plug');
    const plugOn=/(liga|ligar|ligue|ative).*(tomada)|(tomada).*(liga|ligar|ative)/.test(normalized);
    const plugOff=/(desliga|desligar|desligue).*(tomada)|(tomada).*(desliga|desligar)/.test(normalized);
    if(wantsOn||wantsOff||plugOn||plugOff){
      const target=(plugOn||plugOff)?plug:light;
      if(!target)return 'Não encontrei esse aparelho. Conecte o Home Assistant em “Conectar minha casa”.';
      const shouldBeOn=wantsOn||plugOn;
      if(cfg().demo&&target.isOn!==shouldBeOn){await command(target.id,shouldBeOn?'on':'off');return 'Modo demonstração: alterei o estado de '+target.name+' na tela. Conecte o Home Assistant para controlar o aparelho real.'}
      if(!cfg().demo&&target.isOn!==shouldBeOn)await command(target.id,shouldBeOn?'on':'off');
      return 'Comando enviado para '+target.name+'. Confira o estado atualizado no cartão do aparelho.';
    }
    if(/(status|estado|quais|listar|mostra).*(dispositivo|aparelho|luz|tv|tomada)/.test(normalized)){
      if(!devices.length)return 'Ainda não encontrei aparelhos. Conecte o Home Assistant para controlar seus dispositivos.';
      return 'Estado informado pelo painel: '+devices.map(d=>d.name+' '+(d.isOn?'ligado':'desligado')).join('; ')+'.';
    }
    return 'Casa Inteligente pronta para comandos de luz e tomada. Para aparelhos reais, conecte o Home Assistant. O modo demonstração altera apenas o estado mostrado na tela.';
  }
  if(agent.id==='entertainment'){
    const target=devices.find(d=>normalizeText(d.name).includes('xbox')&&normalized.includes('xbox'))||devices.find(d=>d.kind==='tv');
    if(!target)return 'Não encontrei uma TV ou Xbox conectado. Conecte o Home Assistant primeiro.';
    if(/(liga|ligar|ligue|acenda).*(tv|televisao|xbox)|(tv|televisao|xbox).*(liga|ligar)/.test(normalized)||/(desliga|desligar|desligue).*(tv|televisao|xbox)/.test(normalized)){
      const on=!/(desliga|desligar|desligue)/.test(normalized);
      if(cfg().demo){if(target.isOn!==on)await command(target.id,on?'on':'off');return 'Modo demonstração: '+target.name+' ficou '+(on?'ligado':'desligado')+' na tela. Para controlar o aparelho real, conecte o Home Assistant.'}
      await command(target.id,on?'on':'off');return 'Comando enviado para '+target.name+'.';
    }
    if(cfg().demo)return 'Encontrei '+target.name+', mas controle de mídia real exige uma conexão com o Home Assistant.';
    const cmd=/volume.*(aument|mais|sobe)|aument.*volume/.test(normalized)?'volume_up':/volume.*(baix|menos|desce)|diminu.*volume/.test(normalized)?'volume_down':'play_pause';
    await command(target.id,cmd);return 'Comando de mídia enviado para '+target.name+'.';
  }
  if(agent.id==='planner'){
    if(/(quais|listar|mostra).*(lembrete|alarme)|meus lembretes/.test(normalized)){
      const list=(()=>{try{return JSON.parse(localStorage.getItem(REM)||'[]')}catch{return[]}})();
      const pending=list.filter(item=>!item.done);
      return pending.length?'Lembretes pendentes: '+pending.map(item=>item.text+' às '+new Date(item.due).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})).join('; ')+'.':'Você não tem lembretes pendentes.';
    }
    if(/(apagar|limpar|cancelar).*(lembrete|alarme)/.test(normalized)){localStorage.setItem(REM,'[]');return 'Apaguei os lembretes salvos neste navegador.'}
    const reminder=text.match(/(?:me lembre|me avise|lembre-me)\s+(?:de\s+)?(.+?)\s+(?:em|daqui a)\s+(\d+)\s*(minutos?|horas?)/i);
    if(reminder){
      const amount=Number(reminder[2]),mult=/hora/i.test(reminder[3])?3600000:60000;
      let list=[];try{list=JSON.parse(localStorage.getItem(REM)||'[]')}catch{}
      list.push({id:'rem-'+Date.now(),text:reminder[1].trim(),due:Date.now()+amount*mult,done:false});
      localStorage.setItem(REM,JSON.stringify(list));
      return 'Salvei o lembrete “'+reminder[1].trim()+'” para daqui a '+amount+' '+reminder[3]+'. Ele toca enquanto o ULTRON estiver aberto nesta página.';
    }
    if(/(boa noite|desligar tudo|rotina boa noite)/.test(normalized)){
      const active=devices.filter(d=>d.kind==='light'&&d.isOn||d.kind==='tv'&&d.isOn);
      if(!active.length)return 'A rotina Boa noite foi conferida: os aparelhos exibidos já estão desligados.';
      if(cfg().demo){active.forEach(d=>{d.isOn=false;d.state='off'});render();return 'Modo demonstração: desliguei os aparelhos apenas na tela. Conecte o Home Assistant para executar de verdade.'}
      for(const d of active)await command(d.id,'off');
      return 'Enviei o desligamento para '+active.map(d=>d.name).join(', ')+'.';
    }
    return 'Planejador ativo. Peça um lembrete como “me lembre de beber água em 10 minutos” ou pergunte pelos seus lembretes.';
  }
  if(agent.id==='writer'){
    const note=text.replace(/^(anote|escreva|escrever|salve uma nota|nota:)\s*/i,'').trim();
    if(note){saveNote(note);return 'Salvei sua nota neste aparelho: '+note}
    let notes=[];try{notes=JSON.parse(localStorage.getItem(NOTES)||'[]')}catch{}
    return notes.length?'Notas locais: '+notes.slice(-5).map(item=>item.text).join('; ')+'.':'Escrita pronta. Diga “anote” seguido do texto para salvar uma nota local.';
  }
  if(agent.id==='security'){
    const config=cfg();
    return 'Privacidade local: memória e notas ficam neste navegador. Casa inteligente: '+(config.demo?'modo demonstração, sem ação real':'Home Assistant configurado')+'. O microfone só inicia quando você toca em Voz.';
  }
  if(agent.id==='developer'){
    return 'Programador ativo. Posso ajudar com código e estrutura. Esta página ainda não conecta um modelo generativo para criar um site completo; descreva o erro ou peça um exemplo específico.';
  }
  if(agent.id==='creator'){
    return 'Criador ativo. Posso organizar ideias de projeto. Geração de imagem realista e modelo 3D ainda precisam de um serviço de criação conectado nesta página.';
  }
  if(agent.id==='reasoner'){
    return 'Raciocinador local: objetivo — '+text+'.'+String.fromCharCode(10)+'1. Definir o resultado esperado.'+String.fromCharCode(10)+'2. Dividir em etapas e identificar recursos necessários.'+String.fromCharCode(10)+'3. Executar uma etapa por vez e conferir o resultado.'+String.fromCharCode(10)+'Ainda não há um modelo Nemotron conectado; esta resposta usa um roteiro local.';
  }
  if(/(que horas|horas agora|data de hoje)/.test(normalized))return 'Agora são '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+' de '+new Date().toLocaleDateString('pt-BR')+'.';
  if(/^(oi|olá|ola|bom dia|boa tarde|boa noite)\b/.test(normalized))return 'Olá! Sou o ULTRON. Posso pesquisar na Wikipédia, guardar memórias, fazer contas, criar lembretes e controlar dispositivos pelo Home Assistant.';
  return 'Comunicador ativo. Posso ajudar por voz e texto. Peça uma pesquisa, conta, memória, lembrete ou comando para aparelhos conectados.';
}
async function sendChatMessage(text){
  const clean=String(text||'').trim();
  if(!clean)return;
  if(!currentMessages.length){chatNumber++;if(chatTitle)chatTitle.textContent='Conversa '+chatNumber}
  addChatMessage('user',clean);
  setChatStatus('A equipe está preparando uma resposta…');
  if(chatInput)chatInput.value='';
  if(chatSend)chatSend.disabled=true;
  try{
    const answer=await answerLocally(clean);
    addChatMessage('assistant',answer);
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

