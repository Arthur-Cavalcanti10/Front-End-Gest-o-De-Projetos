// Variáveis para paginação
let paginaAtual = 1;
const registrosPorPagina = 10;
let tarefasFiltradas = [];

// Função para carregar tarefas do localStorage
function carregarTarefas() {
    const tarefasSalvas = localStorage.getItem('tarefas');
    return tarefasSalvas ? JSON.parse(tarefasSalvas) : [];
}

// Função para aplicar filtros
function aplicarFiltros() {
    const filtroStatusEl = document.getElementById('filtro-status');
    const filtroPrioridadeEl = document.getElementById('filtro-prioridade');
    const filtroProjetoEl = document.getElementById('filtro-projeto');

    if (!filtroStatusEl || !filtroPrioridadeEl || !filtroProjetoEl) return;

    const filtroStatus = filtroStatusEl.value;
    const filtroPrioridade = filtroPrioridadeEl.value;
    const filtroProjeto = filtroProjetoEl.value;

    const tarefas = carregarTarefas();

    tarefasFiltradas = tarefas.filter(tarefa => {
        const statusTarefa = tarefa.status || '';
        const prioridadeTarefa = tarefa.prioridade || '';
        const projetoTarefa = tarefa.projeto || '';

        const statusMatch = filtroStatus === '' || statusTarefa === filtroStatus;
        const prioridadeMatch = filtroPrioridade === '' || prioridadeTarefa === filtroPrioridade;
        const projetoMatch = filtroProjeto === '' || projetoTarefa === filtroProjeto;

        return statusMatch && prioridadeMatch && projetoMatch;
    });

    paginaAtual = 1;
    atualizarContainer();
    atualizarPaginacao();
}

// Função para formatar datas com segurança
function formatarData(dataStr) {
    const data = new Date(dataStr);
    return isNaN(data.getTime()) ? 'Não informada' : data.toLocaleDateString('pt-BR');
}

// Função para atualizar o container com as tarefas
function atualizarContainer() {
    const container = document.getElementById('tarefas-container');
    const semRegistros = document.getElementById('sem-registros');

    container.innerHTML = '';

    if (semRegistros) {
        semRegistros.style.display = tarefasFiltradas.length === 0 ? 'block' : 'none';
    }

    const inicio = (paginaAtual - 1) * registrosPorPagina;
    const fim = inicio + registrosPorPagina;
    const tarefasPagina = tarefasFiltradas.slice(inicio, fim);

    tarefasPagina.forEach(tarefa => {
        const divTarefa = document.createElement('div');
        divTarefa.className = 'tarefa-card';

        divTarefa.innerHTML = `
            <h3>${tarefa.titulo || 'Sem título'}</h3>
            <p>Descrição: ${tarefa.descricao || 'Não informada'}</p>
            <p>Status: ${tarefa.status || 'Não definido'}</p>
            <p>Prioridade: ${tarefa.prioridade || 'Não definida'}</p>
            <p>Data de criação: ${formatarData(tarefa.datacriacao)}</p>
            <p>Data de conclusão: ${formatarData(tarefa.dataconclusao)}</p>
            <p>Responsável: ${tarefa.responsavel || 'Não atribuído'}</p>
            <p>Projeto: ${tarefa.projeto || 'Não definido'}</p>
            <p>${tarefa.lembrete ? '🔔 Com lembrete' : ''}</p>
            <div class="tarefa-acoes">
                <a href="tarefas.html?id=${tarefa.id ?? ''}&action=edit" class="btn btn-edit">
                    <i class="fas fa-edit"></i> Editar
                </a>
                <button onclick="confirmarExclusao('${tarefa.id}')" class="btn btn-danger">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        `;

        container.appendChild(divTarefa);
    });
}

// Função para confirmar exclusão
function confirmarExclusao(tarefaId) {
    if (confirm('Tem certeza que deseja excluir esta tarefa?')) {
        const tarefas = carregarTarefas();
        const tarefasAtualizadas = tarefas.filter(t => t.id !== tarefaId);
        localStorage.setItem('tarefas', JSON.stringify(tarefasAtualizadas));

        aplicarFiltros();
        alert('Tarefa excluída com sucesso!');
    }
}

// Função para atualizar a paginação
function atualizarPaginacao() {
    const totalPaginas = Math.ceil(tarefasFiltradas.length / registrosPorPagina);
    if (paginaAtual > totalPaginas) {
        paginaAtual = totalPaginas || 1;
    }

    const btnAnterior = document.getElementById('btn-anterior');
    const btnProximo = document.getElementById('btn-proximo');
    const registrosExibidos = document.getElementById('registros-exibidos');
    const registrosTotais = document.getElementById('registros-totais');
    const paginaAtualEl = document.getElementById('pagina-atual');

    registrosTotais.textContent = tarefasFiltradas.length;

    const inicio = (paginaAtual - 1) * registrosPorPagina + 1;
    const fim = Math.min(inicio + registrosPorPagina - 1, tarefasFiltradas.length);

    registrosExibidos.textContent = tarefasFiltradas.length > 0 ? `${inicio}-${fim}` : '0';

    btnAnterior.disabled = paginaAtual === 1;
    btnProximo.disabled = paginaAtual === totalPaginas || totalPaginas === 0;

    if (paginaAtualEl) {
        paginaAtualEl.textContent = `Página ${paginaAtual} de ${totalPaginas || 1}`;
    }
}

// Função para limpar filtros
function limparFiltros() {
    const filtroStatus = document.getElementById('filtro-status');
    const filtroPrioridade = document.getElementById('filtro-prioridade');
    const filtroProjeto = document.getElementById('filtro-projeto');

    if (filtroStatus) filtroStatus.value = '';
    if (filtroPrioridade) filtroPrioridade.value = '';
    if (filtroProjeto) filtroProjeto.value = '';

    aplicarFiltros();
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function () {
    document.getElementById('btn-filtrar')?.addEventListener('click', aplicarFiltros);
    document.getElementById('btn-limpar')?.addEventListener('click', limparFiltros);

    document.getElementById('btn-anterior')?.addEventListener('click', () => {
        if (paginaAtual > 1) {
            paginaAtual--;
            atualizarContainer();
            atualizarPaginacao();
        }
    });

    document.getElementById('btn-proximo')?.addEventListener('click', () => {
        const totalPaginas = Math.ceil(tarefasFiltradas.length / registrosPorPagina);
        if (paginaAtual < totalPaginas) {
            paginaAtual++;
            atualizarContainer();
            atualizarPaginacao();
        }
    });

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'delete') {
        const tarefaId = urlParams.get('id');
        if (tarefaId) {
            confirmarExclusao(tarefaId);
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    aplicarFiltros();
});
