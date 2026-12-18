const PEOPLE = {
    'diretoria/conselheiro':        {name:'Atlas',    role:'Assessor-chefe'},
    'diretoria/planejador':         {name:'Orion',    role:'Planejador estratégico'},
    'pesquisa/mercado':             {name:'Vega',     role:'Pesquisadora de mercado'},
    'pesquisa/banca/cliente-cetico':{name:'Sísifo',   role:'Cliente cético'},
    'pesquisa/banca/financeiro':    {name:'Midas',    role:'Financeiro'},
    'pesquisa/banca/tecnico':       {name:'Hefesto',  role:'Técnico'},
    'pesquisa/banca/concorrente':   {name:'Ares',     role:'Concorrente'},
    'pesquisa/banca/mercado':       {name:'Hermes',   role:'Mercado'},
    'pesquisa/banca/vendas':        {name:'Ícaro',    role:'Vendas'},
    'pesquisa/banca/risco':         {name:'Cassandra',role:'Risco'},
    'pesquisa/banca/produto':       {name:'Atena',    role:'Produto'},
    'pesquisa/banca/operacao':      {name:'Prometeu', role:'Operação'},
    'pesquisa/banca/visionario':    {name:'Aurora',   role:'Visionária'},
};
const PRESETS = {
    diretoria: ['diretoria/conselheiro','diretoria/planejador','pesquisa/mercado'],
    validacao: ['diretoria/conselheiro','pesquisa/banca/cliente-cetico','pesquisa/banca/financeiro',
        'pesquisa/banca/tecnico','pesquisa/banca/mercado','pesquisa/banca/risco'],
    geral: Object.keys(PEOPLE),
};
let meetingId = null, timer = null, countdown = null;
const esc = s => (s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function inline(s){
    return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');
}
function md(text){
    return (text||'').split('\n').filter(l=>l.trim())
        .map(l=>`<p>${inline(l)}</p>`).join('');
}
async function loadParticipants(){
    const agents = await (await fetch('/api/agents')).json();
    document.getElementById('participants').innerHTML = agents.map(a => {
        const p = PEOPLE[a] || {name:a, role:'Agente'};
        return `<label><input type="checkbox" value="${a}">
      <span><b>${p.name}</b><br><small>${p.role}</small></span></label>`;
    }).join('');
    applyPreset('diretoria');
}
function applyPreset(name){
    document.querySelectorAll('.preset').forEach(b =>
        b.classList.toggle('active', b.dataset.preset === name));
    document.querySelectorAll('#participants input').forEach(cb =>
        cb.checked = PRESETS[name].includes(cb.value));
}
document.querySelectorAll('.preset').forEach(b =>
    b.addEventListener('click', () => applyPreset(b.dataset.preset)));

function render(meeting){
    document.getElementById('transcript').innerHTML = meeting.transcript.map(s => {
        const isCeo = s.speaker === 'CEO';
        const p = isCeo ? {name:'Você', role:'CEO'} : (PEOPLE[s.speaker] || {name:s.speaker, role:''});
        return `<div class="speech ${isCeo?'ceo':''}">
      <div class="avatar">${p.name[0]}</div>
      <div><b>${p.name}</b><small>${p.role}</small>
      <div class="text">${md(s.text)}</div></div></div>`;
    }).join('');
    window.scrollTo(0, document.body.scrollHeight);
}
async function nextSpeech(){
    const meeting = await (await fetch(`/api/meetings/${meetingId}/next`, {method:'POST'})).json();
    render(meeting);
    scheduleNext();
}
function scheduleNext(){
    let seconds = 30;
    const label = document.getElementById('timer');
    clearInterval(countdown);
    countdown = setInterval(() => {
        label.textContent = `Próxima fala em ${seconds}s`;
        if(--seconds < 0) clearInterval(countdown);
    }, 1000);
    clearTimeout(timer);
    timer = setTimeout(nextSpeech, 30000);
}
document.getElementById('startBtn').addEventListener('click', async () => {
    const agenda = document.getElementById('agenda').value.trim();
    const participants = [...document.querySelectorAll('#participants input:checked')].map(cb=>cb.value);
    if(!agenda || !participants.length){ alert('Defina a pauta e escolha participantes.'); return; }
    const meeting = await (await fetch('/api/meetings', {method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({agenda, participants})})).json();
    meetingId = meeting.id;
    document.getElementById('setup').hidden = true;
    document.getElementById('room').hidden = false;
    document.getElementById('roomAgenda').textContent = agenda;
    render(meeting);
    scheduleNext();
});
async function speak(){
    const input = document.getElementById('input');
    const text = input.value.trim();
    if(!text) return;
    input.value = '';
    const meeting = await (await fetch(`/api/meetings/${meetingId}/speak`, {method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({message:text})})).json();
    render(meeting);
    clearTimeout(timer);
    timer = setTimeout(nextSpeech, 3000);
}
document.getElementById('composer').addEventListener('submit', e => { e.preventDefault(); speak(); });
document.getElementById('input').addEventListener('keydown', e => {
    if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); speak(); }
});
document.getElementById('endBtn').addEventListener('click', async () => {
    clearTimeout(timer); clearInterval(countdown);
    document.getElementById('timer').textContent = 'Atlas gerando a ata...';
    const meeting = await (await fetch(`/api/meetings/${meetingId}/end`, {method:'POST'})).json();
    render(meeting);
    document.getElementById('timer').textContent =
        'Reunião encerrada. Ata em PDF salva em memory/atas/ e na fila de aprovações.';
    document.getElementById('composer').hidden = true;
});
loadParticipants();