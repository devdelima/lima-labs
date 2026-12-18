const PEOPLE = {
    'diretoria/conselheiro': {
        name: 'Atlas',
        role: 'Assessor-chefe',
        room: 'diretoria',
        chat: true,
        group: 'Diretoria'
    },
    'diretoria/planejador': {
        name: 'Orion',
        role: 'Planejador estratégico',
        room: 'diretoria',
        chat: true,
        group: 'Diretoria'
    },
    'pesquisa/mercado': {
        name: 'Vega',
        role: 'Pesquisadora de mercado',
        room: 'pesquisa',
        chat: true,
        group: 'Lideranças'
    },
    'engenharia/hefesto': {
        name: 'Hefesto',
        role: 'Tech Lead',
        room: 'engenharia',
        chat: true,
        group: 'Lideranças'
    },

    'pesquisa/banca/cliente-cetico': {
        name: 'Sísifo',
        role: 'Cliente cético',
        room: 'banca'
    },
    'pesquisa/banca/financeiro': {
        name: 'Midas',
        role: 'Financeiro',
        room: 'banca'
    },
    'pesquisa/banca/tecnico': {
        name: 'Hefesto',
        role: 'Técnico da banca',
        room: 'banca'
    },
    'pesquisa/banca/concorrente': {
        name: 'Ares',
        role: 'Concorrente',
        room: 'banca'
    },
    'pesquisa/banca/mercado': {
        name: 'Hermes',
        role: 'Mercado',
        room: 'banca'
    },
    'pesquisa/banca/vendas': {
        name: 'Ícaro',
        role: 'Vendas',
        room: 'banca'
    },
    'pesquisa/banca/risco': {
        name: 'Cassandra',
        role: 'Risco',
        room: 'banca'
    },
    'pesquisa/banca/produto': {
        name: 'Atena',
        role: 'Produto',
        room: 'banca'
    },
    'pesquisa/banca/operacao': {
        name: 'Prometeu',
        role: 'Operação',
        room: 'banca'
    },
    'pesquisa/banca/visionario': {
        name: 'Aurora',
        role: 'Visionária',
        room: 'banca'
    },

    'engenharia/iris-backend': {
        name: 'Íris',
        role: 'Backend',
        room: 'engenharia'
    },
    'engenharia/helios-frontend': {
        name: 'Helios',
        role: 'Frontend',
        room: 'engenharia'
    },
    'engenharia/mnemosine-dados': {
        name: 'Mnemosine',
        role: 'Dados',
        room: 'engenharia'
    },
    'engenharia/eolo-devops': {
        name: 'Éolo',
        role: 'DevOps',
        room: 'engenharia'
    },
    'engenharia/argos-seguranca': {
        name: 'Argos',
        role: 'Segurança',
        room: 'engenharia'
    },
    'engenharia/temis-qa': {
        name: 'Têmis',
        role: 'QA',
        room: 'engenharia'
    }
};

const PAGE = {
    mesa: {
        eyebrow: 'Comando',
        title: 'Mesa do CEO',
        subtitle: 'Decisões, ideias e próximos passos.'
    },
    office: {
        eyebrow: 'Operação ao vivo',
        title: 'Escritório',
        subtitle: 'Quem está trabalhando, onde e em quê.'
    },
    chat: {
        eyebrow: 'Diretoria e lideranças',
        title: 'Conversas',
        subtitle: 'Atlas é seu canal principal. Comandos executam ações reais.'
    },
    meeting: {
        eyebrow: 'Deliberação',
        title: 'Sala de Reunião',
        subtitle: 'Atlas preside, a palavra circula e a ata sai em PDF.'
    }
};

const PRESETS = {
    diretoria: [
        'diretoria/conselheiro',
        'diretoria/planejador',
        'pesquisa/mercado'
    ],
    validacao: [
        'diretoria/conselheiro',
        'pesquisa/banca/cliente-cetico',
        'pesquisa/banca/financeiro',
        'pesquisa/banca/tecnico',
        'pesquisa/banca/mercado',
        'pesquisa/banca/risco'
    ],
    engenharia: [
        'diretoria/conselheiro',
        'engenharia/hefesto',
        'engenharia/iris-backend',
        'engenharia/helios-frontend',
        'engenharia/mnemosine-dados',
        'engenharia/eolo-devops',
        'engenharia/argos-seguranca',
        'engenharia/temis-qa'
    ],
    geral: Object.keys(PEOPLE)
};

const view = document.getElementById('view');

let currentView = 'mesa';
let timers = [];

let approvals = [];
let approvalFilter = 'ALL';
const selectedIdeas = new Map();
const approvalReasons = new Map();

let currentAgent = 'diretoria/conselheiro';
let chatHistory = loadChatHistory();

let meetingId = null;
let meetingPreset = 'diretoria';
let selectedParticipants = new Set(PRESETS.diretoria);
let meetingTimer = null;
let meetingCountdown = null;

/* Utilidades */

function loadChatHistory() {
    try {
        return JSON.parse(localStorage.getItem('lima-labs-chat') || '{}');
    } catch {
        return {};
    }
}

function saveChatHistory() {
    localStorage.setItem('lima-labs-chat', JSON.stringify(chatHistory));
}

function esc(value) {
    return String(value ?? '').replace(/[&<>"]/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;'
    }[char]));
}

function inline(value) {
    return esc(value)
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
}

function md(text) {
    let html = '';
    let list = null;
    let inCode = false;
    let code = [];

    const closeList = () => {
        if (list) {
            html += `</${list}>`;
            list = null;
        }
    };

    for (const rawLine of String(text || '').split('\n')) {
        const line = rawLine.trim();

        if (line.startsWith('```')) {
            if (inCode) {
                html += `<pre>${esc(code.join('\n'))}</pre>`;
                code = [];
                inCode = false;
            } else {
                closeList();
                inCode = true;
            }
            continue;
        }

        if (inCode) {
            code.push(rawLine);
            continue;
        }

        if (!line) {
            closeList();
            continue;
        }

        const numbered = line.match(/^\d+[.)]\s+(.*)$/);
        const bullet = line.match(/^[-*]\s+(.*)$/);
        const heading = line.match(/^#{1,6}\s+(.*)$/);
        const verdict = line.match(
            /^(?:\*\*)?VEREDITO:?\s*(SIM|NÃO|NAO|TALVEZ)\b[—\-:]?\s*(.*)$/i
        );

        if (numbered) {
            if (list !== 'ol') {
                closeList();
                html += '<ol>';
                list = 'ol';
            }
            html += `<li>${inline(numbered[1])}</li>`;
            continue;
        }

        if (bullet) {
            if (list !== 'ul') {
                closeList();
                html += '<ul>';
                list = 'ul';
            }
            html += `<li>${inline(bullet[1])}</li>`;
            continue;
        }

        if (verdict) {
            closeList();
            const vote = verdict[1].toUpperCase();
            const css = vote === 'SIM' ? 'yes' : vote === 'TALVEZ' ? 'maybe' : 'no';
            const reason = verdict[2].replace(/\*\*/g, '').trim();

            html += `
        <div class="verdict ${css}">
          <b>Veredito: ${vote}</b>${reason ? ` — ${inline(reason)}` : ''}
        </div>
      `;
            continue;
        }

        if (/^NOTA:/i.test(line)) {
            continue;
        }

        closeList();

        if (heading) {
            html += `<h3>${inline(heading[1])}</h3>`;
        } else {
            html += `<p>${inline(line)}</p>`;
        }
    }

    if (inCode) {
        html += `<pre>${esc(code.join('\n'))}</pre>`;
    }

    closeList();
    return html;
}

async function api(path, options = {}) {
    const response = await fetch(path, options);
    const text = await response.text();

    let data = null;
    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        throw new Error(`${path} respondeu ${response.status}`);
    }

    return data;
}

function every(milliseconds, fn) {
    fn();
    timers.push(setInterval(fn, milliseconds));
}

function clearViewTimers() {
    timers.forEach(clearInterval);
    timers = [];
    clearTimeout(meetingTimer);
    clearInterval(meetingCountdown);
}

function personName(id) {
    return PEOPLE[id]?.name || id || 'Sistema';
}

function age(isoDate) {
    if (!isoDate) return '';

    const minutes = Math.max(
        1,
        Math.round((Date.now() - new Date(isoDate).getTime()) / 60000)
    );

    if (minutes < 60) return `há ${minutes} min`;
    if (minutes < 1440) return `há ${Math.round(minutes / 60)} h`;
    return `há ${Math.round(minutes / 1440)} d`;
}

async function refreshCompanyStatus() {
    try {
        const activity = await api('/api/activity');
        const working = Object.values(activity || {})
            .filter(item => item.status === 'WORKING')
            .length;

        document.getElementById('statusDot').className =
            `status-dot${working ? ' on' : ''}`;

        document.getElementById('statusText').textContent = working
            ? `${working} agente(s) trabalhando`
            : 'Empresa em repouso';
    } catch {
        document.getElementById('statusText').textContent =
            'Status indisponível';
    }
}

/* Navegação */

function go(name) {
    currentView = name;
    clearViewTimers();

    document.querySelectorAll('.nav button').forEach(button => {
        button.classList.toggle('active', button.dataset.view === name);
    });

    document.getElementById('pageEyebrow').textContent = PAGE[name].eyebrow;
    document.getElementById('pageTitle').textContent = PAGE[name].title;
    document.getElementById('pageSubtitle').textContent = PAGE[name].subtitle;

    if (name === 'mesa') showMesa();
    if (name === 'office') showOffice();
    if (name === 'chat') showChat();
    if (name === 'meeting') showMeeting();
}

document.querySelectorAll('.nav button').forEach(button => {
    button.addEventListener('click', () => go(button.dataset.view));
});

/* Mesa do CEO */

function showMesa() {
    view.className = 'view';
    view.innerHTML = `
    <section class="metrics">
      <article class="metric">
        <small>Decisões pendentes</small>
        <strong id="metricPending">–</strong>
        <span>aguardando o CEO</span>
      </article>

      <article class="metric">
        <small>Trabalhando agora</small>
        <strong id="metricWorking">–</strong>
        <span>agentes em atividade</span>
      </article>

      <article class="metric">
        <small>Equipe</small>
        <strong>${Object.keys(PEOPLE).length}</strong>
        <span>agentes cadastrados</span>
      </article>

      <article class="metric">
        <small>Meta inicial</small>
        <strong>R$ 10k</strong>
        <span>receita mensal</span>
      </article>
    </section>

    <section class="action-grid">
      <article class="panel">
        <h2>Pipeline de ideias</h2>
        <p>
          Vega pesquisa cinco oportunidades. A banca julga a primeira
          e o resultado cai na sua fila.
        </p>

        <input id="pipelineFocus" placeholder="Foco opcional: ex. clínicas, oficinas, pet shops">

        <button class="btn btn-primary" id="pipelineBtn" type="button">
          Pesquisar e validar
        </button>

        <p class="status-text" id="pipelineStatus"></p>
      </article>

      <article class="panel">
        <h2>Comando rápido</h2>
        <p>
          Veja a operação, fale com Atlas ou convoque a equipe
          para deliberar.
        </p>

        <div class="quick-actions">
          <button class="btn btn-primary" data-go="office" type="button">
            Ver escritório
          </button>
          <button class="btn btn-ghost" data-go="chat" type="button">
            Falar com Atlas
          </button>
          <button class="btn btn-ghost" data-go="meeting" type="button">
            Reunião
          </button>
        </div>
      </article>
    </section>

    <section>
      <div class="queue-head">
        <h2>Fila de aprovações</h2>
        <div class="filters" id="approvalFilters"></div>
        <button class="btn btn-ghost" id="cleanupBtn" type="button">
          Limpar fila
        </button>
      </div>

      <div id="approvals">
        <div class="empty">
          <b>Carregando pauta</b>
          Buscando decisões pendentes...
        </div>
      </div>
    </section>
  `;

    view.querySelectorAll('[data-go]').forEach(button => {
        button.addEventListener('click', () => go(button.dataset.go));
    });

    document.getElementById('pipelineBtn')
        .addEventListener('click', startPipeline);

    document.getElementById('cleanupBtn')
        .addEventListener('click', cleanupApprovals);

    loadMesa();
    every(15000, () => {
        const editing = document.activeElement?.matches(
            '#approvals input, #approvals textarea'
        );

        if (!editing) loadMesa();
    });
}

async function startPipeline() {
    const button = document.getElementById('pipelineBtn');
    const status = document.getElementById('pipelineStatus');
    const focus = document.getElementById('pipelineFocus').value.trim();

    button.disabled = true;
    status.textContent = 'Disparando Vega e a banca...';

    try {
        await api('/api/agents/pipeline', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(focus ? { focus } : {})
        });

        status.textContent =
            'Pipeline em andamento. Ideias e veredito aparecerão na fila.';
        refreshCompanyStatus();
    } catch (error) {
        status.textContent = `Não consegui disparar: ${error.message}`;
    } finally {
        button.disabled = false;
    }
}

async function cleanupApprovals() {
    if (!confirm('Limpar toda a fila de aprovações?')) return;

    try {
        await api('/api/approvals/cleanup', { method: 'DELETE' });
        await loadMesa();
    } catch (error) {
        alert(`Não consegui limpar a fila: ${error.message}`);
    }
}

async function loadMesa() {
    if (currentView !== 'mesa') return;

    try {
        const [pending, activity] = await Promise.all([
            api('/api/approvals/pending'),
            api('/api/activity').catch(() => ({}))
        ]);

        approvals = Array.isArray(pending) ? pending : [];

        const working = Object.values(activity || {})
            .filter(item => item.status === 'WORKING')
            .length;

        const pendingMetric = document.getElementById('metricPending');
        const workingMetric = document.getElementById('metricWorking');

        if (pendingMetric) pendingMetric.textContent = approvals.length;
        if (workingMetric) workingMetric.textContent = working;

        renderApprovalFilters();
        renderApprovals();
    } catch (error) {
        const box = document.getElementById('approvals');
        if (box) {
            box.innerHTML = `
        <div class="empty">
          <b>Fila indisponível</b>
          ${esc(error.message)}
        </div>
      `;
        }
    }
}

function renderApprovalFilters() {
    const box = document.getElementById('approvalFilters');
    if (!box) return;

    const types = ['ALL', ...new Set(approvals.map(item => item.type))];

    box.innerHTML = types.map(type => {
        const count = type === 'ALL'
            ? approvals.length
            : approvals.filter(item => item.type === type).length;

        return `
      <button
        type="button"
        class="filter ${approvalFilter === type ? 'active' : ''}"
        data-filter="${esc(type)}"
      >
        ${type === 'ALL' ? 'Todas' : esc(type)} (${count})
      </button>
    `;
    }).join('');

    box.querySelectorAll('[data-filter]').forEach(button => {
        button.addEventListener('click', () => {
            approvalFilter = button.dataset.filter;
            renderApprovalFilters();
            renderApprovals();
        });
    });
}

function findBoardPerson(heading) {
    const normalized = heading.trim().toLowerCase();

    return Object.entries(PEOPLE).find(([id, person]) =>
        id.toLowerCase() === normalized ||
        person.name.toLowerCase() === normalized ||
        normalized.endsWith(person.name.toLowerCase())
    )?.[0];
}

function boardInfo(description) {
    const votes = [];
    const regex = /##\s*([^\n]+)\n([\s\S]*?)(?=\n##\s|$)/g;
    let match;

    while ((match = regex.exec(description || ''))) {
        const heading = match[1].trim();
        const body = match[2];
        const agentId = findBoardPerson(heading);
        const isBoard = agentId?.startsWith('pesquisa/banca/');

        const score = body.match(/NOTA:\s*(\d+)\s*\/\s*10/i);
        const verdict = body.match(/VEREDITO:?\s*(SIM|NÃO|NAO|TALVEZ)/i);

        if (isBoard && (score || verdict)) {
            votes.push({
                agentId,
                score: score ? Number(score[1]) : null,
                vote: verdict ? verdict[1].toUpperCase() : null,
                body
            });
        }
    }

    return votes;
}

function ideasInfo(description) {
    const parts = String(description || '')
        .split(/\n(?=IDEIA\s+\d+)/i)
        .filter(part => /IDEIA\s+\d+/i.test(part));

    if (parts.length < 2) return null;

    return parts.map(part => {
        const title =
            part.match(/IDEIA\s+\d+\s*[—\-:]?\s*(.+)/i)?.[1] || 'Ideia';

        const definitions = [
            ['Cliente', /Cliente:\s*(.+)/i],
            ['Dor', /Dor:\s*(.+)/i],
            ['Preço e conta', /Preço[^:]*:\s*(.+)/i],
            ['MVP', /MVP[^:]*:\s*(.+)/i],
            ['Primeiros 10 clientes', /Primeiros[^:]*:\s*(.+)/i]
        ];

        const fields = definitions
            .map(([label, regex]) => [label, part.match(regex)?.[1]])
            .filter(([, value]) => value);

        return { title, fields, raw: part.trim() };
    });
}

function approvalBody(approval) {
    const votes = boardInfo(approval.description);
    const ideas = ideasInfo(approval.description);

    if (votes.length) {
        const yes = votes.filter(vote => vote.vote === 'SIM').length;
        const no = votes.filter(vote =>
            vote.vote === 'NÃO' || vote.vote === 'NAO'
        ).length;
        const maybe = votes.filter(vote => vote.vote === 'TALVEZ').length;
        const scored = votes.filter(vote => vote.score !== null);

        const average = scored.length
            ? (scored.reduce((sum, vote) => sum + vote.score, 0) / scored.length)
                .toFixed(1)
            : '–';

        return `
      <div class="scoreboard">
        ${votes.map(vote => {
            const css = vote.vote === 'SIM'
                ? 'yes'
                : vote.vote === 'TALVEZ'
                    ? 'maybe'
                    : 'no';

            return `
            <span class="score ${css}">
              ${esc(personName(vote.agentId))}
              <b>${vote.score ?? '–'}</b>
              ${esc(vote.vote || '')}
            </span>
          `;
        }).join('')}
      </div>

      <p class="tally">
        ${yes} sim · ${no} não · ${maybe} talvez — média ${average}/10
      </p>

      ${votes.map(vote => `
        <details>
          <summary>${esc(personName(vote.agentId))}</summary>
          <div class="md">${md(vote.body)}</div>
        </details>
      `).join('')}
    `;
    }

    if (ideas) {
        const selected = selectedIdeasFor(approval.id);

        return ideas.map((idea, index) => `
      <article
        class="idea selectable ${selected.has(index) ? 'selected' : ''}"
        data-select-idea="${index}"
        data-approval-id="${esc(approval.id)}"
        role="button"
        tabindex="0"
        aria-pressed="${selected.has(index)}"
        title="Clique para selecionar ou remover"
      >
        <div class="idea-head">
          <h4>${esc(idea.title)}</h4>
          <span class="idea-check">✓</span>
        </div>
        ${idea.fields.map(([label, value]) => `
          <div class="idea-field">
            <b>${esc(label)}</b>
            <span>${inline(value)}</span>
          </div>
        `).join('')}
      </article>
    `).join('');
    }

    return `<div class="md">${md(approval.description)}</div>`;
}

function selectedIdeasFor(approvalId) {
    if (!selectedIdeas.has(approvalId)) {
        selectedIdeas.set(approvalId, new Set());
    }
    return selectedIdeas.get(approvalId);
}

function approvalReasonInput(approval, placeholder) {
    return `
          <input
            id="reason-${esc(approval.id)}"
            data-reason-for="${esc(approval.id)}"
            value="${esc(approvalReasons.get(approval.id) || '')}"
            placeholder="${esc(placeholder)}"
          >`;
}

function decisionFooter(approval) {
    const ideas = ideasInfo(approval.description);

    if (approval.type === 'IDEAS' && ideas) {
        const selected = selectedIdeasFor(approval.id);

        return `
        <div class="idea-selection">
          <div class="idea-selection-copy">
            <strong>${selected.size} de 2 ideias selecionadas</strong>
            <span>Clique em 1 ou 2 cards. Elas serão aprovadas e enviadas para a banca.</span>
          </div>
          ${approvalReasonInput(approval, 'Motivo da escolha (opcional)')}
          <button
            class="btn btn-primary"
            type="button"
            data-approve-selected="${esc(approval.id)}"
            ${selected.size ? '' : 'disabled'}
          >
            Aprovar e enviar à banca
          </button>
          <button
            class="btn btn-danger"
            type="button"
            data-discard-ideas="${esc(approval.id)}"
          >
            Descartar lista
          </button>
        </div>`;
    }

    return `
        <div class="decision">
          ${approvalReasonInput(approval, 'Motivo da decisão — a empresa aprende com ele')}
          ${approval.type === 'IDEA' ? `
          <button
            class="btn btn-primary"
            type="button"
            data-produce="${esc(approval.id)}"
          >
            Aprovar e produzir
          </button>` : ''}
          <button
            class="btn ${approval.type === 'IDEA' ? 'btn-ghost' : 'btn-primary'}"
            type="button"
            data-decide="true"
            data-id="${esc(approval.id)}"
          >
            Aprovar
          </button>
          <button
            class="btn btn-danger"
            type="button"
            data-decide="false"
            data-id="${esc(approval.id)}"
          >
            Negar
          </button>
        </div>`;
}

async function decideApproval(id, approved, reason) {
    await api(`/api/approvals/${id}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved, reason })
    });
    selectedIdeas.delete(id);
    approvalReasons.delete(id);
}

async function approveSelectedIdeas(approval, button) {
    const ideas = ideasInfo(approval.description) || [];
    const selected = [...selectedIdeasFor(approval.id)]
        .sort((a, b) => a - b)
        .map(index => ideas[index])
        .filter(Boolean);

    if (!selected.length) return;

    const reason = approvalReasons.get(approval.id)?.trim();
    button.disabled = true;
    button.textContent = 'Enviando para a banca...';

    try {
        for (const idea of selected) {
            await api('/api/agents/board', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ idea: idea.raw })
            });
        }

        const titles = selected.map(idea => idea.title).join('; ');
        await decideApproval(
            approval.id,
            true,
            `Ideias selecionadas pelo CEO: ${titles}` +
            (reason ? `. Motivo: ${reason}` : '')
        );

        await loadMesa();
        refreshCompanyStatus();
        alert(
            selected.length === 1
                ? 'Ideia aprovada e enviada para a banca.'
                : 'As 2 ideias foram aprovadas. A banca julga uma de cada vez.'
        );
    } catch (error) {
        alert(`Não consegui enviar para a banca: ${error.message}`);
        button.disabled = false;
        button.textContent = 'Aprovar e enviar à banca';
    }
}

function extractBoardIdea(description) {
    const raw = String(description || '')
        .match(/Ideia avaliada:\s*([\s\S]*?)(?=\n##\s|$)/i)?.[1]
        ?.trim() || '';

    const firstLine = raw.split('\n')[0] || 'Ideia aprovada';
    const title = firstLine
        .replace(/^IDEIA\s+\d+\s*[—\-:]?\s*/i, '')
        .trim();

    return {
        title: title || 'Ideia aprovada',
        description: raw || title
    };
}

async function approveAndProduce(approval, button) {
    const idea = extractBoardIdea(approval.description);
    const reason = approvalReasons.get(approval.id)?.trim();

    button.disabled = true;
    button.textContent = 'Iniciando produção...';

    try {
        await api('/api/production', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(idea)
        });

        await decideApproval(
            approval.id,
            true,
            reason || `Aprovado pelo CEO para produção: ${idea.title}`
        );

        await loadMesa();
        refreshCompanyStatus();
        alert('Produção iniciada. Hefesto e o time já estão trabalhando.');
    } catch (error) {
        alert(`Não consegui iniciar a produção: ${error.message}`);
        button.disabled = false;
        button.textContent = 'Aprovar e produzir';
    }
}

function renderApprovals() {
    const box = document.getElementById('approvals');
    if (!box) return;

    const list = approvals.filter(item =>
        approvalFilter === 'ALL' || item.type === approvalFilter
    );

    if (!list.length) {
        box.innerHTML = `
      <div class="empty">
        <b>Pauta limpa</b>
        Nenhuma decisão esperando você.
      </div>
    `;
        return;
    }

    box.innerHTML = list.map(approval => `
    <article class="dossier">
      <aside class="dossier-meta">
        <span class="badge ${esc(String(approval.type).toLowerCase())}">
          ${esc(approval.type)}
        </span>
        <div>Pedido por</div>
        <strong>${esc(personName(approval.requestedBy))}</strong>
        <div>${esc(age(approval.createdAt))}</div>
      </aside>

      <div>
        <h3>${esc(approval.title)}</h3>
        ${approvalBody(approval)}
        ${decisionFooter(approval)}
      </div>
    </article>
  `).join('');

    box.querySelectorAll('[data-reason-for]').forEach(input => {
        input.addEventListener('input', () => {
            approvalReasons.set(input.dataset.reasonFor, input.value);
        });
    });

    box.querySelectorAll('[data-select-idea]').forEach(card => {
        const toggle = () => {
            const approvalId = card.dataset.approvalId;
            const index = Number(card.dataset.selectIdea);
            const selected = selectedIdeasFor(approvalId);

            if (selected.has(index)) {
                selected.delete(index);
            } else if (selected.size >= 2) {
                alert('Você pode aprovar no máximo 2 ideias desta lista.');
                return;
            } else {
                selected.add(index);
            }

            renderApprovals();
        };

        card.addEventListener('click', toggle);
        card.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggle();
            }
        });
    });

    box.querySelectorAll('[data-approve-selected]').forEach(button => {
        button.addEventListener('click', () => {
            const approval = approvals.find(
                item => item.id === button.dataset.approveSelected
            );
            if (approval) approveSelectedIdeas(approval, button);
        });
    });

    box.querySelectorAll('[data-discard-ideas]').forEach(button => {
        button.addEventListener('click', async () => {
            const id = button.dataset.discardIdeas;
            if (!confirm('Descartar todas as ideias desta lista?')) return;

            button.disabled = true;
            try {
                await decideApproval(
                    id,
                    false,
                    approvalReasons.get(id)?.trim() ||
                    'Lista descartada pelo CEO'
                );
                await loadMesa();
            } catch (error) {
                alert(`Não consegui descartar a lista: ${error.message}`);
                button.disabled = false;
            }
        });
    });

    box.querySelectorAll('[data-produce]').forEach(button => {
        button.addEventListener('click', () => {
            const approval = approvals.find(
                item => item.id === button.dataset.produce
            );
            if (approval) approveAndProduce(approval, button);
        });
    });

    box.querySelectorAll('[data-decide]').forEach(button => {
        button.addEventListener('click', async () => {
            const id = button.dataset.id;
            const reason = approvalReasons.get(id) || '';

            button.disabled = true;

            try {
                await decideApproval(
                    id,
                    button.dataset.decide === 'true',
                    reason
                );
                await loadMesa();
            } catch (error) {
                alert(`Não consegui registrar a decisão: ${error.message}`);
                button.disabled = false;
            }
        });
    });
}

/* Escritório */

function showOffice() {
    view.className = 'view fill';
    view.innerHTML = `
    <section class="office-grid">
      <article class="room diretoria">
        <div class="room-head">
          <h2>Diretoria</h2>
          <span>decisão</span>
        </div>
        <div class="desks" id="room-diretoria"></div>
      </article>

      <article class="room pesquisa">
        <div class="room-head">
          <h2>Pesquisa</h2>
          <span>oportunidades</span>
        </div>
        <div class="desks" id="room-pesquisa"></div>
      </article>

      <article class="room banca">
        <div class="room-head">
          <h2>Sala da Banca</h2>
          <span>validação</span>
        </div>
        <div class="desks" id="room-banca"></div>
      </article>

      <article class="room engenharia">
        <div class="room-head">
          <h2>Engenharia</h2>
          <span>produção</span>
        </div>
        <div class="desks" id="room-engenharia"></div>
      </article>
    </section>
  `;

    every(3000, refreshOffice);
}

async function refreshOffice() {
    if (currentView !== 'office') return;

    let activity = {};
    try {
        activity = await api('/api/activity');
    } catch {
        activity = {};
    }

    const rooms = {
        diretoria: [],
        pesquisa: [],
        banca: [],
        engenharia: []
    };

    Object.entries(PEOPLE).forEach(([id, person]) => {
        const current = activity[id] || { status: 'IDLE', task: '' };
        const status = String(current.status || 'IDLE').toLowerCase();

        rooms[person.room].push(`
      <article class="desk ${esc(status)}">
        <span class="lamp"></span>
        <span class="avatar">${esc(person.name[0])}</span>
        <div class="desk-info">
          <b>${esc(person.name)}</b>
          <small>${esc(person.role)}</small>
          <p class="task">
            ${status === 'idle' ? 'Ocioso' : esc(current.task || 'Trabalhando')}
          </p>
        </div>
      </article>
    `);
    });

    Object.entries(rooms).forEach(([room, desks]) => {
        const element = document.getElementById(`room-${room}`);
        if (element) element.innerHTML = desks.join('');
    });
}

/* Conversas */

function showChat() {
    view.className = 'view fill';
    view.innerHTML = `
    <section class="chat-layout">
      <aside class="agent-list" id="agentList"></aside>

      <section class="chat-main">
        <header class="chat-head">
          <span class="avatar" id="chatAvatar">A</span>
          <div>
            <h2 id="chatName">Atlas</h2>
            <p id="chatRole">Assessor-chefe</p>
          </div>
        </header>

        <div class="command-bar">
          <button class="command-chip" id="researchCommand" type="button">
            pesquisar ideias
          </button>
          <button class="command-chip" id="productionCommand" type="button">
            produzir: título | descrição
          </button>
        </div>

        <div class="messages" id="messages"></div>

        <form class="composer" id="chatComposer">
          <textarea
            id="chatInput"
            rows="2"
            placeholder="Fale com Atlas... Enter envia, Shift+Enter quebra linha"
          ></textarea>
          <button class="btn btn-primary" id="chatSend" type="submit">
            Enviar
          </button>
        </form>
      </section>

      <aside class="history-panel">
        <h2>Histórico</h2>
        <div id="historyList"></div>
      </aside>
    </section>
  `;

    document.getElementById('chatComposer')
        .addEventListener('submit', event => {
            event.preventDefault();
            sendChat();
        });

    document.getElementById('chatInput')
        .addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                sendChat();
            }
        });

    document.getElementById('researchCommand')
        .addEventListener('click', () => {
            document.getElementById('chatInput').value = 'pesquisar ideias';
            sendChat();
        });

    document.getElementById('productionCommand')
        .addEventListener('click', () => {
            const input = document.getElementById('chatInput');
            input.value = 'produzir: Título da ideia | Descrição completa do MVP';
            input.focus();
            input.setSelectionRange(10, 25);
        });

    renderChat();
}

function renderChat() {
    const groups = {};

    Object.entries(PEOPLE)
        .filter(([, person]) => person.chat)
        .forEach(([id, person]) => {
            groups[person.group] ||= [];
            groups[person.group].push({ id, ...person });
        });

    document.getElementById('agentList').innerHTML =
        Object.entries(groups).map(([group, people]) => `
      <p class="group-label">${esc(group)}</p>
      ${people.map(person => `
        <button
          type="button"
          class="agent-btn ${person.id === currentAgent ? 'active' : ''}"
          data-agent="${esc(person.id)}"
        >
          <span class="avatar">${esc(person.name[0])}</span>
          <span>
            <b>${esc(person.name)}</b>
            <small>${esc(person.role)}</small>
          </span>
        </button>
      `).join('')}
    `).join('');

    document.querySelectorAll('[data-agent]').forEach(button => {
        button.addEventListener('click', () => {
            currentAgent = button.dataset.agent;
            renderChat();
        });
    });

    const person = PEOPLE[currentAgent];
    document.getElementById('chatAvatar').textContent = person.name[0];
    document.getElementById('chatName').textContent = person.name;
    document.getElementById('chatRole').textContent = person.role;
    document.getElementById('chatInput').placeholder =
        `Fale com ${person.name}... Enter envia`;

    const messages = chatHistory[currentAgent] || [];
    const box = document.getElementById('messages');

    box.innerHTML = messages.length
        ? messages.map(message => `
        <article class="msg ${message.from === 'ceo' ? 'mine' : 'theirs'}">
          <p class="who">
            ${message.from === 'ceo' ? 'Você, CEO' : esc(person.name)}
          </p>
          ${
            message.from === 'ceo'
                ? `<p>${esc(message.text)}</p>`
                : md(message.text)
        }
        </article>
      `).join('')
        : `
        <div class="empty">
          <b>${esc(person.name)} está na sala</b>
          ${esc(person.role)} da Lima Labs.
        </div>
      `;

    box.scrollTop = box.scrollHeight;
    renderChatHistory();
}

function renderChatHistory() {
    const box = document.getElementById('historyList');
    if (!box) return;

    const entries = Object.entries(chatHistory)
        .filter(([id, messages]) => PEOPLE[id] && messages.length);

    if (!entries.length) {
        box.innerHTML = '<p class="status-text">Nenhuma conversa ainda.</p>';
        return;
    }

    box.innerHTML = entries.map(([id, messages]) => `
    <article class="hist-item" data-history="${esc(id)}">
      <div class="hist-head">
        <b>${esc(PEOPLE[id].name)}</b>
        <button
          class="hist-delete"
          type="button"
          data-delete-chat="${esc(id)}"
        >
          Apagar
        </button>
      </div>
      <small>${esc(PEOPLE[id].role)} · ${messages.length} mensagens</small>
      <p>${esc(messages[messages.length - 1].text)}</p>
    </article>
  `).join('') + `
    <button class="btn btn-danger hist-clear" id="clearChats" type="button">
      Apagar todas
    </button>
  `;

    box.querySelectorAll('[data-history]').forEach(item => {
        item.addEventListener('click', () => {
            currentAgent = item.dataset.history;
            renderChat();
        });
    });

    box.querySelectorAll('[data-delete-chat]').forEach(button => {
        button.addEventListener('click', event => {
            event.stopPropagation();

            const id = button.dataset.deleteChat;
            if (!confirm(`Apagar a conversa com ${PEOPLE[id].name}?`)) return;

            delete chatHistory[id];
            saveChatHistory();
            renderChat();
        });
    });

    document.getElementById('clearChats')
        ?.addEventListener('click', () => {
            if (!confirm('Apagar todas as conversas?')) return;

            chatHistory = {};
            saveChatHistory();
            renderChat();
        });
}

async function sendChat() {
    const input = document.getElementById('chatInput');
    const button = document.getElementById('chatSend');
    const text = input.value.trim();

    if (!text) return;

    chatHistory[currentAgent] ||= [];
    chatHistory[currentAgent].push({ from: 'ceo', text });

    input.value = '';
    button.disabled = true;
    button.textContent = 'Pensando...';

    saveChatHistory();
    renderChat();

    try {
        const response = await api('/api/agents/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                agent: currentAgent,
                message: text
            })
        });

        chatHistory[currentAgent].push({
            from: 'agent',
            text: response.answer || 'Não consegui responder agora.'
        });
    } catch (error) {
        chatHistory[currentAgent].push({
            from: 'agent',
            text: `Falha de conexão: ${error.message}`
        });
    } finally {
        saveChatHistory();
        renderChat();

        const currentButton = document.getElementById('chatSend');
        const currentInput = document.getElementById('chatInput');

        if (currentButton) {
            currentButton.disabled = false;
            currentButton.textContent = 'Enviar';
        }

        currentInput?.focus();
        refreshCompanyStatus();
    }
}

/* Reunião */

function showMeeting() {
    view.className = 'view';
    view.innerHTML = `
    <section id="meetingSetup" class="meeting-setup">
      <article class="panel">
        <h2>Convocar reunião</h2>
        <p>
          Atlas preside e escolhe quem fala. Você pode intervir
          a qualquer momento.
        </p>

        <input id="meetingAgenda" placeholder="Pauta da reunião">

        <div class="presets">
          <button type="button" class="preset" data-preset="diretoria">
            Diretoria
          </button>
          <button type="button" class="preset" data-preset="validacao">
            Validação
          </button>
          <button type="button" class="preset" data-preset="engenharia">
            Engenharia
          </button>
          <button type="button" class="preset" data-preset="geral">
            Todos
          </button>
        </div>

        <p class="selected-count" id="selectedCount"></p>

        <button class="btn btn-primary" id="startMeeting" type="button">
          Abrir reunião
        </button>

        <p class="status-text" id="meetingStatus"></p>
      </article>

      <article class="panel">
        <h2>Participantes</h2>
        <p>Selecione quem entra na sala.</p>
        <div class="participants" id="participants"></div>
      </article>
    </section>

    <section id="meetingRoom" hidden>
      <div class="meeting-room-head">
        <h2 id="meetingTitle"></h2>

        <div class="meeting-actions">
          <span class="mono" id="meetingTimer"></span>
          <button class="btn btn-danger" id="endMeeting" type="button">
            Encerrar e gerar ata
          </button>
        </div>
      </div>

      <div id="transcript"></div>

      <form class="composer meeting-composer" id="meetingComposer">
        <textarea
          id="meetingInput"
          rows="2"
          placeholder="Fale na reunião... Enter envia"
        ></textarea>
        <button class="btn btn-primary" type="submit">Falar</button>
      </form>
    </section>
  `;

    document.querySelectorAll('[data-preset]').forEach(button => {
        button.addEventListener('click', () => {
            meetingPreset = button.dataset.preset;
            selectedParticipants = new Set(PRESETS[meetingPreset]);
            renderParticipants();
        });
    });

    document.getElementById('startMeeting')
        .addEventListener('click', startMeeting);

    document.getElementById('meetingComposer')
        .addEventListener('submit', event => {
            event.preventDefault();
            speakInMeeting();
        });

    document.getElementById('meetingInput')
        .addEventListener('keydown', event => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                speakInMeeting();
            }
        });

    document.getElementById('endMeeting')
        .addEventListener('click', endMeeting);

    renderParticipants();
}

function renderParticipants() {
    document.querySelectorAll('[data-preset]').forEach(button => {
        button.classList.toggle(
            'active',
            button.dataset.preset === meetingPreset
        );
    });

    document.getElementById('selectedCount').textContent =
        `${selectedParticipants.size} participante(s) selecionado(s)`;

    document.getElementById('participants').innerHTML =
        Object.entries(PEOPLE).map(([id, person]) => `
      <button
        type="button"
        class="participant ${selectedParticipants.has(id) ? 'selected' : ''}"
        data-participant="${esc(id)}"
      >
        <span class="avatar">${esc(person.name[0])}</span>
        <span class="participant-info">
          <b>${esc(person.name)}</b>
          <small>${esc(person.role)}</small>
        </span>
        <span class="check">✓</span>
      </button>
    `).join('');

    document.querySelectorAll('[data-participant]').forEach(button => {
        button.addEventListener('click', () => {
            const id = button.dataset.participant;

            if (selectedParticipants.has(id)) {
                selectedParticipants.delete(id);
            } else {
                selectedParticipants.add(id);
            }

            meetingPreset = '';
            renderParticipants();
        });
    });
}

async function startMeeting() {
    const agenda = document.getElementById('meetingAgenda').value.trim();
    const participants = [...selectedParticipants];
    const status = document.getElementById('meetingStatus');
    const button = document.getElementById('startMeeting');

    if (!agenda || !participants.length) {
        status.textContent = 'Defina a pauta e selecione participantes.';
        return;
    }

    button.disabled = true;
    status.textContent = 'Atlas abrindo a reunião...';

    try {
        const meeting = await api('/api/meetings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ agenda, participants })
        });

        meetingId = meeting.id;

        document.getElementById('meetingSetup').hidden = true;
        document.getElementById('meetingRoom').hidden = false;
        document.getElementById('meetingTitle').textContent = agenda;

        renderMeeting(meeting);
        scheduleNextSpeech();
        refreshCompanyStatus();
    } catch (error) {
        status.textContent = `Não consegui abrir: ${error.message}`;
        button.disabled = false;
    }
}

function renderMeeting(meeting) {
    const box = document.getElementById('transcript');
    if (!box) return;

    box.innerHTML = (meeting.transcript || []).map(speech => {
        const isCeo = speech.speaker === 'CEO';
        const person = isCeo
            ? { name: 'Você', role: 'CEO' }
            : PEOPLE[speech.speaker] || {
            name: speech.speaker,
            role: 'Agente'
        };

        return `
      <article class="speech ${isCeo ? 'ceo' : ''}">
        <span class="avatar">${esc(person.name[0])}</span>
        <div>
          <b>${esc(person.name)}</b>
          <small>${esc(person.role)}</small>
          <div class="md">${md(speech.text)}</div>
        </div>
      </article>
    `;
    }).join('');

    view.scrollTop = view.scrollHeight;
}

function scheduleNextSpeech(delay = 30000) {
    clearTimeout(meetingTimer);
    clearInterval(meetingCountdown);

    let seconds = Math.ceil(delay / 1000);
    const timer = document.getElementById('meetingTimer');

    const update = () => {
        if (timer) {
            timer.textContent = `Próxima fala em ${seconds}s`;
        }
        seconds -= 1;
    };

    update();
    meetingCountdown = setInterval(update, 1000);
    meetingTimer = setTimeout(nextSpeech, delay);
}

async function nextSpeech() {
    if (!meetingId || currentView !== 'meeting') return;

    const timer = document.getElementById('meetingTimer');
    if (timer) timer.textContent = 'Atlas chamando o próximo...';

    try {
        const meeting = await api(`/api/meetings/${meetingId}/next`, {
            method: 'POST'
        });

        renderMeeting(meeting);
        scheduleNextSpeech();
    } catch (error) {
        if (timer) {
            timer.textContent = `Falha temporária. Tentando novamente...`;
        }
        scheduleNextSpeech(10000);
    }
}

async function speakInMeeting() {
    const input = document.getElementById('meetingInput');
    const text = input.value.trim();

    if (!text || !meetingId) return;

    input.value = '';

    try {
        const meeting = await api(`/api/meetings/${meetingId}/speak`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text })
        });

        renderMeeting(meeting);
        scheduleNextSpeech(3000);
    } catch (error) {
        alert(`Não consegui registrar sua fala: ${error.message}`);
    }
}

async function endMeeting() {
    if (!meetingId) return;

    clearTimeout(meetingTimer);
    clearInterval(meetingCountdown);

    const timer = document.getElementById('meetingTimer');
    const button = document.getElementById('endMeeting');
    const composer = document.getElementById('meetingComposer');

    button.disabled = true;
    if (timer) timer.textContent = 'Atlas gerando a ata...';

    try {
        const meeting = await api(`/api/meetings/${meetingId}/end`, {
            method: 'POST'
        });

        renderMeeting(meeting);

        if (timer) {
            timer.textContent =
                'Encerrada. Ata em PDF salva e enviada para aprovações.';
        }

        if (composer) composer.hidden = true;
        refreshCompanyStatus();
    } catch (error) {
        if (timer) timer.textContent = `Erro ao encerrar: ${error.message}`;
        button.disabled = false;
    }
}

/* Inicialização */

refreshCompanyStatus();
setInterval(refreshCompanyStatus, 5000);
go('mesa');