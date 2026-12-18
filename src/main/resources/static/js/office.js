const PEOPLE = {
    'diretoria/conselheiro':        {name:'Atlas',    role:'Assessor-chefe',        room:'diretoria'},
    'diretoria/planejador':         {name:'Orion',    role:'Planejador',            room:'diretoria'},
    'pesquisa/mercado':             {name:'Vega',     role:'Pesquisa de mercado',   room:'pesquisa'},
    'pesquisa/banca/cliente-cetico':{name:'Sísifo',   role:'Cliente cético',        room:'banca'},
    'pesquisa/banca/financeiro':    {name:'Midas',    role:'Financeiro',            room:'banca'},
    'pesquisa/banca/tecnico':       {name:'Hefesto',  role:'Técnico',               room:'banca'},
    'pesquisa/banca/concorrente':   {name:'Ares',     role:'Concorrente',           room:'banca'},
    'pesquisa/banca/mercado':       {name:'Hermes',   role:'Mercado',               room:'banca'},
    'pesquisa/banca/vendas':        {name:'Ícaro',    role:'Vendas',                room:'banca'},
    'pesquisa/banca/risco':         {name:'Cassandra',role:'Risco',                 room:'banca'},
    'pesquisa/banca/produto':       {name:'Atena',    role:'Produto',               room:'banca'},
    'pesquisa/banca/operacao':      {name:'Prometeu', role:'Operação',              room:'banca'},
    'pesquisa/banca/visionario':    {name:'Aurora',   role:'Visionária',            room:'banca'},
    'engenharia/hefesto':           {name:'Hefesto',  role:'Tech Lead',             room:'engenharia'},
    'engenharia/iris-backend':      {name:'Íris',     role:'Backend',               room:'engenharia'},
    'engenharia/helios-frontend':   {name:'Helios',   role:'Frontend',              room:'engenharia'},
    'engenharia/mnemosine-dados':   {name:'Mnemosine',role:'Dados',                 room:'engenharia'},
    'engenharia/eolo-devops':       {name:'Éolo',     role:'DevOps',                room:'engenharia'},
    'engenharia/argos-seguranca':   {name:'Argos',    role:'Segurança',             room:'engenharia'},
    'engenharia/temis-qa':          {name:'Têmis',    role:'QA',                    room:'engenharia'},
};
const esc = s => (s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function refresh(){
    let activity = {};
    try{ activity = await (await fetch('/api/activity')).json(); }catch{}
    const rooms = {diretoria:[], pesquisa:[], banca:[], engenharia:[]};
    let working = 0;
    Object.entries(PEOPLE).forEach(([id, p]) => {
        const a = activity[id] || {status:'IDLE', task:''};
        if(a.status === 'WORKING') working++;
        rooms[p.room].push(`
      <div class="desk ${a.status.toLowerCase()}">
        <span class="lamp"></span>
        <div class="avatar">${p.name[0]}</div>
        <b>${p.name}</b><small>${p.role}</small>
        <p class="task">${a.status==='IDLE' ? 'Ocioso' : esc(a.task)}</p>
      </div>`);
    });
    Object.entries(rooms).forEach(([room, desks]) => {
        document.getElementById('room-' + room).innerHTML = desks.join('');
    });
    document.getElementById('summary').textContent = working
        ? `${working} agente(s) trabalhando agora.`
        : 'Empresa em repouso. Dispare um comando no chat para ver o escritório acender.';
}
refresh();
setInterval(refresh, 3000);