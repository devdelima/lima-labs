let approvals = [], activeFilter = 'ALL';
const esc = s => (s||'').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

function inline(s){
    return esc(s)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>');
}
function md(text){
    const lines = (text||'').split('\n');
    let html = '', list = null;
    const closeList = () => { if(list){ html += `</${list}>`; list = null; } };
    for(const raw of lines){
        const line = raw.trim();
        if(!line){ closeList(); continue; }
        const verdict = line.match(/^\**VEREDITO:?\**\s*(SIM|NÃO|NAO|TALVEZ)\s*[—-]?\s*(.*)$/i);
        if(verdict){
            closeList();
            const v = verdict[1].toUpperCase().replace('NAO','NÃO');
            const cls = v==='SIM'?'yes':v==='NÃO'?'no':'maybe';
            html += `<div class="verdict ${cls}"><b>Veredito: ${v}</b>${verdict[2]?' — '+inline(verdict[2]):''}</div>`;
            continue;
        }
        if(/^\**NOTA:?\**\s*\d+\s*\/\s*10/i.test(line)) continue;
        const numbered = line.match(/^\d+[.)]\s+(.*)$/);
        const bullet = line.match(/^[-*]\s+(.*)$/);
        if(numbered){
            if(list!=='ol'){ closeList(); html += '<ol>'; list='ol'; }
            html += `<li>${inline(numbered[1])}</li>`; continue;
        }
        if(bullet){
            if(list!=='ul'){ closeList(); html += '<ul>'; list='ul'; }
            html += `<li>${inline(bullet[1])}</li>`; continue;
        }
        closeList();
        html += `<p>${inline(line.replace(/^#{1,6}\s+/,''))}</p>`;
    }
    closeList();
    return html;
}
function renderIdeas(description){
    const parts = description.split(/(?=IDEIA\s+\d+\s*:)/i).filter(p=>p.trim());
    if(parts.length < 2) return `<div class="md">${md(description)}</div>`;
    return parts.map(part => {
        const lines = part.trim().split('\n');
        const title = lines[0].replace(/^IDEIA\s+\d+\s*:\s*/i,'');
        const num = (lines[0].match(/IDEIA\s+(\d+)/i)||[])[1] || '';
        const fields = lines.slice(1).filter(l=>l.trim()).map(l => {
            const m = l.match(/^([^:]{2,40}):\s*(.*)$/);
            return m ? `<div class="field"><b>${esc(m[1])}</b><span>${inline(m[2])}</span></div>`
                : `<div class="field"><b></b><span>${inline(l)}</span></div>`;
        }).join('');
        return `<div class="idea"><h4>Ideia ${num} — ${esc(title)}</h4>${fields}</div>`;
    }).join('');
}
function parseBoard(description){
    const parts = description.split(/^## /m).slice(1);
    return parts.map(p => {
        const name = p.split('\n')[0].replace('pesquisa/banca/','').replaceAll('-',' ');
        const score = (p.match(/NOTA:?\**\s*(\d+)\s*\/\s*10/i)||[])[1];
        const verdict = (p.match(/VEREDITO:?\**\s*(SIM|NÃO|NAO|TALVEZ)/i)||[])[1];
        return {name, score, verdict: verdict ? verdict.toUpperCase().replace('NAO','NÃO') : null,
            body: p.slice(p.indexOf('\n')+1).trim()};
    });
}
function age(iso){
    const mins = Math.max(1, Math.round((Date.now()-new Date(iso))/60000));
    if (mins < 60) return `há ${mins} min`;
    const h = Math.round(mins/60);
    return h < 24 ? `há ${h} h` : `há ${Math.round(h/24)} d`;
}
function renderFilters(){
    const types = ['ALL', ...new Set(approvals.map(a=>a.type))];
    document.getElementById('filters').innerHTML = types.map(t =>
        `<button class="filter ${t===activeFilter?'active':''}" data-filter="${t}">
       ${t==='ALL'?'Todas':t} (${t==='ALL'?approvals.length:approvals.filter(a=>a.type===t).length})
     </button>`).join('');
    document.querySelectorAll('[data-filter]').forEach(btn =>
        btn.addEventListener('click', () => { activeFilter = btn.dataset.filter; render(); }));
}
function render(){
    document.getElementById('count').textContent = approvals.length;
    renderFilters();
    const list = approvals.filter(a => activeFilter==='ALL' || a.type===activeFilter);
    const box = document.getElementById('approvals');
    if(!list.length){
        box.innerHTML = `<div class="empty"><b>Pauta limpa, CEO.</b>
      Nenhuma decisão esperando. Dispare o pipeline ou fale com um agente.</div>`;
        return;
    }
    box.innerHTML = list.map(a => {
        const board = a.type==='IDEA' ? parseBoard(a.description) : [];
        const yes = board.filter(b=>b.verdict==='SIM').length;
        const no = board.filter(b=>b.verdict==='NÃO').length;
        const maybe = board.filter(b=>b.verdict==='TALVEZ').length;
        const scores = board.filter(b=>b.score).map(b=>Number(b.score));
        const avg = scores.length ? (scores.reduce((x,y)=>x+y,0)/scores.length).toFixed(1) : null;
        let content;
        if(board.length){
            content = `
      <p class="tally">Banca: ${yes} sim · ${no} não · ${maybe} talvez${avg?` · nota média ${avg}/10`:''}</p>
      <div class="scoreboard">${board.map(b=>`
        <span class="score ${b.verdict==='SIM'?'yes':b.verdict==='NÃO'?'no':'maybe'}">
          ${esc(b.name)} <b>${b.score?b.score+'/10':'—'}</b> ${b.verdict||'sem voto'}
        </span>`).join('')}</div>
      ${board.map(b=>`<details><summary>${esc(b.name)}${b.verdict?' — '+b.verdict:''}${b.score?' · '+b.score+'/10':''}</summary>
        <div class="md">${md(b.body)}</div></details>`).join('')}`;
        } else if(a.type==='IDEAS'){
            content = renderIdeas(a.description);
        } else {
            content = `<div class="md">${md(a.description)}</div>`;
        }
        return `<article class="dossier">
      <aside class="rail">
        <span class="type ${a.type.toLowerCase()}">${a.type}</span><br>
        Pedido por<br><strong>${esc(a.requestedBy)}</strong><br>${age(a.createdAt)}
      </aside>
      <div>
        <h3>${esc(a.title)}</h3>
        ${content}
        <div class="decision">
          <input id="reason-${a.id}" placeholder="Motivo da decisão (fica registrado)">
          <button class="approve" data-decide="${a.id}" data-approved="true">Aprovar</button>
          <button class="reject" data-decide="${a.id}" data-approved="false">Negar</button>
        </div>
      </div>
    </article>`;
    }).join('');
    document.querySelectorAll('[data-decide]').forEach(btn =>
        btn.addEventListener('click', () => decide(btn.dataset.decide, btn.dataset.approved === 'true')));
}
async function loadApprovals(){
    approvals = await (await fetch('/api/approvals/pending')).json();
    render();
}
async function decide(id, approved){
    const reason = document.getElementById('reason-'+id).value;
    await fetch(`/api/approvals/${id}/decide`, {method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({approved:String(approved), reason})});
    loadApprovals();
}
async function loadAgents(){
    const agents = await (await fetch('/api/agents')).json();
    document.getElementById('agent').innerHTML = agents.map(a=>`<option>${a}</option>`).join('');
}
async function chat(){
    const box = document.getElementById('answer');
    box.hidden = false; box.innerHTML = '<p>Agente pensando...</p>';
    const res = await (await fetch('/api/agents/chat', {method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({agent:document.getElementById('agent').value,
            message:document.getElementById('message').value})})).json();
    box.innerHTML = res.answer ? md(res.answer) : '<p>O agente não respondeu. Tente de novo em instantes.</p>';
}
async function pipeline(){
    const res = await (await fetch('/api/agents/pipeline', {method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({focus:document.getElementById('focus').value})})).json();
    document.getElementById('pipelineStatus').textContent =
        res.status + ' Atualize a página em ~2 minutos.';
}
document.getElementById('chatBtn').addEventListener('click', chat);
document.getElementById('pipelineBtn').addEventListener('click', pipeline);
loadAgents(); loadApprovals();

document.getElementById('cleanupBtn').addEventListener('click', async () => {
    if (!confirm('Limpar toda a fila de aprovações? As decisões já registradas na memória ficam.')) return;
    await fetch('/api/approvals/cleanup', {method: 'DELETE'});
    loadApprovals();
});