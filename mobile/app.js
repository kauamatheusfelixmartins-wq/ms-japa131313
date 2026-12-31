const $=s=>document.querySelector(s),KEY='ultro-mobile-config',MEM='ultro-mobile-memory';let devices=[];const demo=[{id:'light.living_room',name:'Luz da sala',kind:'light',state:'on',isOn:true,source:'Demo'},{id:'media_player.lounge_tv',name:'TV da sala',kind:'tv',state:'playing',isOn:true,source:'Demo'},{id:'switch.office_plug',name:'Tomada do escritório',kind:'plug',state:'off',isOn:false,source:'Demo'},{id:'media_player.xbox',name:'Xbox',kind:'tv',state:'idle',isOn:false,source:'Demo'}];const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const cfg=()=>JSON.parse(localStorage.getItem(KEY)||'{"demo":true,"url":"","token":""}');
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
voiceButton.title='Falar com a equipe ULTRON';
document.querySelector('header')?.appendChild(voiceButton);const voiceTestButton=document.createElement('button');
voiceTestButton.className='ghost';
voiceTestButton.textContent='🔊 Testar voz';
voiceTestButton.title='Testar a resposta em voz alta';
voiceTestButton.onclick=()=>say('A voz do ULTRON está funcionando.');
document.querySelector('header')?.appendChild(voiceTestButton);
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
let activeRecognizer=null;
function say(text){
  if(!('speechSynthesis' in window)){alert('A fala não está disponível neste navegador. Use o Google Chrome atualizado.');return}
  window.speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text);
  u.lang='pt-BR';
  u.volume=1;
  u.rate=.95;
  u.pitch=1;
  const voices=window.speechSynthesis.getVoices();
  const pt=voices.find(v=>/^pt(-|_)/i.test(v.lang))||voices.find(v=>/portuguese|brasil/i.test(v.name));
  if(pt)u.voice=pt;
  window.speechSynthesis.resume();
  window.speechSynthesis.speak(u);
}
window.speechSynthesis?.addEventListener?.('voiceschanged',()=>window.speechSynthesis.getVoices());
function voiceReply(text){say(text);const live=document.querySelector('#connection');if(live)live.textContent=text}
async function ensureMicrophonePermission(){
  if(!navigator.mediaDevices?.getUserMedia)return true;
  const stream=await navigator.mediaDevices.getUserMedia({audio:true});
  stream.getTracks().forEach(track=>track.stop());
  return true;
}
voiceButton.onclick=async()=>{
  if(!SpeechRecognition){voiceReply('O Chrome deste tablet não oferece reconhecimento de voz. Use o Google Chrome atualizado.');return}
  if(activeRecognizer){activeRecognizer.stop();activeRecognizer=null;voiceButton.textContent='🎙 Voz';return}
  const rec=new SpeechRecognition();
  activeRecognizer=rec;
  rec.lang='pt-BR';
  rec.interimResults=false;
  rec.maxAlternatives=1;
  rec.continuous=false;
  rec.onstart=()=>{voiceButton.textContent='🎙 Ouvindo...';voiceReply('Microfone ativo. Estou ouvindo.');};
  rec.onresult=async e=>{
    const text=(e.results?.[0]?.[0]?.transcript||'').toLowerCase().trim();
    voiceButton.textContent='🎙 Voz';
    activeRecognizer=null;
    if(!text){voiceReply('Não entendi. Fale novamente.');return}
    if(/(acende|ligue|liga).*(luz|luzes)/.test(text)){const d=devices.find(x=>x.kind==='light');if(d){if(!d.isOn)await command(d.id,'toggle');voiceReply('Luz ligada.')}else voiceReply('Não encontrei uma luz.')}
    else if(/(apaga|desligue|desliga).*(luz|luzes)/.test(text)){const d=devices.find(x=>x.kind==='light');if(d){if(d.isOn)await command(d.id,'toggle');voiceReply('Luz desligada.')}else voiceReply('Não encontrei uma luz.')}
    else if(text.includes('boa noite'))voiceReply('Rotina Boa noite ativada.');
    else voiceReply('Entendi: '+text);
  };
  rec.onerror=e=>{
    activeRecognizer=null;
    voiceButton.textContent='🎙 Voz';
    const messages={ 'not-allowed':'Permissão do microfone negada. No Chrome, toque no cadeado do endereço, permita Microfone e tente novamente.', 'service-not-allowed':'O serviço de voz foi bloqueado. Use o Chrome atualizado e deixe a internet ligada.', 'audio-capture':'Não encontrei o microfone do tablet.', 'no-speech':'Não ouvi sua voz. Fale mais perto e tente novamente.', 'network':'O reconhecimento de voz precisa de internet neste navegador.' };
    voiceReply(messages[e.error]||('Erro do microfone: '+e.error+'. Tente novamente.'));
  };
  rec.onend=()=>{activeRecognizer=null;if(voiceButton.textContent.includes('Ouvindo'))voiceButton.textContent='🎙 Voz'};
  try{
    await ensureMicrophonePermission();
    rec.start();
  }catch(error){
    activeRecognizer=null;
    voiceButton.textContent='🎙 Voz';
    voiceReply(error?.name==='NotAllowedError'?'Permissão do microfone negada. Libere o Microfone no Chrome.':'Não consegui iniciar o microfone. Feche outras chamadas de voz e tente novamente.');
  }
};

