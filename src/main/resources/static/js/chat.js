const PEOPLE = {
    'diretoria/conselheiro':   {name:'Atlas',   role:'Assessor-chefe',          group:'Diretoria'},
    'diretoria/planejador':    {name:'Orion',   role:'Planejador estratégico',  group:'Diretoria'},
    'pesquisa/mercado':        {name:'Vega',    role:'Pesquisadora de mercado', group:'Lideranças'},
    'engenharia/hefesto':      {name:'Hefesto', role:'Tech Lead',               group:'Lideranças'},
};
let current = 'diretoria/conselheiro';
const history = JSON.parse(sessionStorage.getItem('lima-chat') || '{}');
const esc = s => (s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function inline(s){
    return esc(s).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g,'$1<em>$2</em>');
}
function md(text){
    let html='', list=null;
    const close=()=>{ if(list){html+=`</${list}>`;list=null;} };
    for(const raw of (text||'').split('\n')){
        const line=raw.trim(); if(!line){close();continue;}
        const num=line.match(/^\d+[.)]\s+(.*)$/), bul=line.match(/^[-*]\s+(.*)$/);
        if(num){ if(list!=='ol'){close();html+='<ol>';list='ol';} html+=`<li>${inline(num[1])}</li>`; continue; }
        if(bul){ if(list!=='ul'){close();html+='<ul>';list='ul';} html+=`<li>${inline(bul[1])}</li>`; continue; }
        close(); html+=`<p>${inline(line.replace(/^#{1,6}\s+/,''))}</p>`;
    }
    close(); return html;
}
function saveHistory(){
    sessionStorage.setItem('lima-chat', JSON.stringify(history));
}
function loadAgents(){
    const groups = {};
    Object.entries(PEOPLE).forEach(([id, p]) => (groups[p.group] ||= []).push({id, ...p}));
    document.getElementById('agentList').innerHTML = Object.entries(groups).map(([g, list]) => `
    <p class="group">${g}</p>
    ${list.map(p=>`
      <button class="agent-btn ${p.id===current?'active':''}" data-agent="${p.id}">
        <span class="avatar">${p.name[0]}</span>
        <span><b>${p.name}</b><small>${p.role}</small></span>
      </button>`).join('')}`).join('');
    document.querySelectorAll('[data-agent]').forEach(btn =>
        btn.addEventListener('click', () => select(btn.dataset.agent)));
}
function renderHistoryPanel(){
    const box = document.getElementById('historyList');
    const entries = Object.entries(history)
        .filter(([, msgs]) => msgs.length)
        .map(([id, msgs]) => ({id, msgs, last: msgs[msgs.length - 1]}));
    if(!entries.length){
        box.innerHTML = '<p class="hist-empty">Nenhuma conversa ainda. '
            + 'Suas conversas com a diretoria e as lideranças aparecem aqui.</p>';
        return;
    }
    box.innerHTML = entries.map(e => `
    <div class="hist-item" data-agent="${e.id}">
      <div class="hist-head">
        <b>${PEOPLE[e.id].name}</b>
        <button class="hist-delete" data-delete="${e.id}" title="Apagar conversa">Apagar</button>
      </div>
      <small>${PEOPLE[e.id].role} · ${e.msgs.length} mensagens</small>
      <p>${esc(e.last.text)}</p>
    </div>`).join('')
        + '<button class="hist-clear-all" id="clearAll">Apagar todas as conversas</button>';
    box.querySelectorAll('.hist-item').forEach(item =>
        item.addEventListener('click', () => select(item.dataset.agent)));
    box.querySelectorAll('[data-delete]').forEach(btn =>
        btn.addEventListener('click', e => {
            e.stopPropagation();
            if(confirm(`Apagar a conversa com ${PEOPLE[btn.dataset.delete].name}?`)){
                delete history[btn.dataset.delete];
                saveHistory(); renderMessages();
            }
        }));
    document.getElementById('clearAll').addEventListener('click', () => {
        if(confirm('Apagar todas as conversas?')){
            Object.keys(history).forEach(k => delete history[k]);
            saveHistory(); renderMessages();
        }
    });
}
function select(id){
    current = id;
    const p = PEOPLE[id];
    document.getElementById('agentName').textContent = p.name;
    document.getElementById('agentRole').textContent = p.role;
    document.getElementById('avatar').textContent = p.name[0];
    document.getElementById('input').placeholder = `Fale com ${p.name}... (Enter envia)`;
    loadAgents(); renderMessages();
}
function renderMessages(){
    const box = document.getElementById('messages');
    const msgs = history[current] || [];
    if(!msgs.length){
        const p = PEOPLE[current];
        box.innerHTML = `<div class="empty"><b>${p.name} está na sala.</b>
      ${p.role} da Lima Labs. Pergunte qualquer coisa — conhece a empresa,
      suas decisões recentes e a meta de R$ 10 mil/mês.</div>`;
    } else {
        box.innerHTML = msgs.map(m => `
      <div class="msg ${m.from==='ceo' ? 'mine' : 'theirs'}">
        <p class="who">${m.from==='ceo' ? 'Você, CEO' : PEOPLE[current].name}</p>
        ${m.from==='ceo' ? `<p>${esc(m.text)}</p>` : md(m.text)}
      </div>`).join('');
        box.scrollTop = box.scrollHeight;
    }
    renderHistoryPanel();
}
async function send(){
    const input = document.getElementById('input');
    const text = input.value.trim();
    if(!text) return;
    (history[current] ||= []).push({from:'ceo', text});
    input.value = ''; saveHistory(); renderMessages();
    const btn = document.querySelector('#composer button');
    btn.disabled = true; btn.textContent = 'Pensando...';
    try{
        const res = await (await fetch('/api/agents/chat', {method:'POST',
            headers:{'Content-Type':'application/json'},
            body: JSON.stringify({agent:current, message:text})})).json();
        history[current].push({from:'agent', text: res.answer || 'Não consegui responder agora. Tente de novo.'});
    }catch{
        history[current].push({from:'agent', text:'Falha de conexão com o provedor. Tente de novo em instantes.'});
    }
    btn.disabled = false; btn.textContent = 'Enviar';
    saveHistory(); renderMessages();
    input.focus();
}
document.getElementById('composer').addEventListener('submit', e => {
    e.preventDefault(); send();
});
document.getElementById('input').addEventListener('keydown', e => {
    if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); send(); }
});
loadAgents(); renderMessages();