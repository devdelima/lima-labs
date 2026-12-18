const PEOPLE = {
    'diretoria/conselheiro':        {name:'Atlas',    role:'Assessor-chefe',         group:'Diretoria'},
    'diretoria/planejador':         {name:'Orion',    role:'Planejador estratégico', group:'Diretoria'},
    'pesquisa/mercado':             {name:'Vega',     role:'Pesquisadora de mercado',group:'Pesquisa'},
    'pesquisa/banca/cliente-cetico':{name:'Sísifo',   role:'Cliente cético',         group:'Banca de validação'},
    'pesquisa/banca/financeiro':    {name:'Midas',    role:'Financeiro',             group:'Banca de validação'},
    'pesquisa/banca/tecnico':       {name:'Hefesto',  role:'Técnico',                group:'Banca de validação'},
    'pesquisa/banca/concorrente':   {name:'Ares',     role:'Concorrente',            group:'Banca de validação'},
    'pesquisa/banca/mercado':       {name:'Hermes',   role:'Mercado',                group:'Banca de validação'},
    'pesquisa/banca/vendas':        {name:'Ícaro',    role:'Vendas',                 group:'Banca de validação'},
    'pesquisa/banca/risco':         {name:'Cassandra',role:'Risco',                  group:'Banca de validação'},
    'pesquisa/banca/produto':       {name:'Atena',    role:'Produto',                group:'Banca de validação'},
    'pesquisa/banca/operacao':      {name:'Prometeu', role:'Operação',               group:'Banca de validação'},
    'pesquisa/banca/visionario':    {name:'Aurora',   role:'Visionária',             group:'Banca de validação'},
};
let current = 'diretoria/conselheiro';
const history = {};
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
async function loadAgents(){
    const agents = await (await fetch('/api/agents')).json();
    const groups = {};
    agents.forEach(a => {
        const p = PEOPLE[a] || {name:a, role:'Agente', group:'Outros'};
        (groups[p.group] ||= []).push({id:a, ...p});
    });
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
function select(id){
    current = id;
    const p = PEOPLE[id] || {name:id, role:'Agente'};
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
        return;
    }
    box.innerHTML = msgs.map(m => `
    <div class="msg ${m.from==='ceo' ? 'mine' : 'theirs'}">
      <p class="who">${m.from==='ceo' ? 'Você, CEO' : PEOPLE[current].name}</p>
      ${m.from==='ceo' ? `<p>${esc(m.text)}</p>` : md(m.text)}
    </div>`).join('');
    box.scrollTop = box.scrollHeight;
}
async function send(){
    const input = document.getElementById('input');
    const text = input.value.trim();
    if(!text) return;
    (history[current] ||= []).push({from:'ceo', text});
    input.value = ''; renderMessages();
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
    renderMessages();
    input.focus();
}
document.getElementById('composer').addEventListener('submit', e => {
    e.preventDefault();
    send();
});
document.getElementById('input').addEventListener('keydown', e => {
    if(e.key === 'Enter' && !e.shiftKey){
        e.preventDefault();
        send();
    }
});
loadAgents(); renderMessages();