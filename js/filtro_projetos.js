// Variáveis para paginação
let paginaAtual = 1;
const registrosPorPagina = 10;
let projetosFiltrados = [];

// Função para carregar projetos do localStorage
function carregarProjetos() {
    const projetosSalvos = localStorage.getItem('projetos');
    return projetosSalvos ? JSON.parse(projetosSalvos) : [];
}

// Função para aplicar filtros
function aplicarFiltros() {
    const nomeProjeto = document.getElementById('filtro-nome-projeto');
    const responsavelProjeto = document.getElementById('filtro-responsavel-projeto');

    if (!nomeProjeto || !responsavelProjeto) return;

    const nomeProjeto1 = nomeProjeto.value.trim();
    const responsavelProjeto1 = responsavelProjeto.value.trim();

    const projetos = carregarProjetos();

    projetosFiltrados = projetos.filter(projeto => {
        const nome = projeto.nome || '';
        const responsavel = projeto.responsavel || '';

        const nomeMatch = nomeProjeto1 === '' || nome.toLowerCase().includes(nomeProjeto1.toLowerCase());
        const responsavelMatch = responsavelProjeto1 === '' || responsavel.toLowerCase().includes(responsavelProjeto1.toLowerCase());

        return nomeMatch && responsavelMatch;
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

// Função para atualizar o container com os projetos
function atualizarContainer() {
    // const container = document.getElementById('projetos-container');
    // const semRegistros = document.getElementById('sem-registros');

    // container.innerHTML = '';

    // if (semRegistros) {
    //     semRegistros.style.display = projetosFiltrados.length === 0 ? 'block' : 'none';
    // }

    // const inicio = (paginaAtual - 1) * registrosPorPagina;
    // const fim = inicio + registrosPorPagina;
    // const projetosPagina = projetosFiltrados.slice(inicio, fim);

    const projetos = JSON.parse(localStorage.getItem('projetos'));
    
    projetos.forEach(projeto => {
        const divProjeto = document.createElement('div');
        divProjeto.className = 'projeto-card';

        divProjeto.innerHTML = `
            <h3>${projeto.nome || 'Sem título'}</h3>
            <p>Descrição: ${projeto.descricao || 'Não informada'}</p>
            <p>Status: ${projeto.status || 'Não definido'}</p>
            <p>Data de criação: ${formatarData(projeto.datacriacao)}</p>
            <p>Data de conclusão: ${formatarData(projeto.dataconclusao)}</p>
            <p>Responsável: ${projeto.responsavel || 'Não atribuído'}</p>
            

            <button onclick="confirmarExclusao('${projeto.id}')" class="btn btn-danger">
                    <i class="fas fa-trash"></i> Excluir
            </button>



            <div class="projeto-acoes">
                <a href="projetos.html?id=${projeto.id}&action=edit" class="btn btn-edit">
                    <i class="fas fa-edit"></i> Editar
                </a>
                <button onclick="confirmarExclusao('${projeto.id}')" class="btn btn-danger">
                    <i class="fas fa-trash"></i> Excluir
                </button>
            </div>
        `;

        container.appendChild(divProjeto);
    });



}


function carregarTodosProjetos (){
    const todosProjetos = localStorage.getItem('projetos');
    return todosProjetos;
}

// Função para confirmar exclusão
function confirmarExclusao(projetoId) {

        const projetos = carregarTodosProjetos();
        
        const projetosAtualizados = projetos.filter(t => t.id !== projetoId);
        
        localStorage.setItem('projetos', JSON.stringify(projetosAtualizados));

        alert('Projeto excluído com sucesso!');
    
}

// Função para atualizar a paginação
function atualizarPaginacao() {
    const totalPaginas = Math.ceil(projetosFiltrados.length / registrosPorPagina);
    if (paginaAtual > totalPaginas) {
        paginaAtual = totalPaginas || 1;
    }

    const btnAnterior = document.getElementById('btn-anterior');
    const btnProximo = document.getElementById('btn-proximo');
    const registrosExibidos = document.getElementById('registros-exibidos');
    const registrosTotais = document.getElementById('registros-totais');
    const paginaAtualEl = document.getElementById('pagina-atual');

    registrosTotais.textContent = projetosFiltrados.length;

    const inicio = (paginaAtual - 1) * registrosPorPagina + 1;
    const fim = Math.min(inicio + registrosPorPagina - 1, projetosFiltrados.length);

    registrosExibidos.textContent = projetosFiltrados.length > 0 ? `${inicio}-${fim}` : '0';

    btnAnterior.disabled = paginaAtual === 1;
    btnProximo.disabled = paginaAtual === totalPaginas || totalPaginas === 0;

    if (paginaAtualEl) {
        paginaAtualEl.textContent = `Página ${paginaAtual} de ${totalPaginas || 1}`;
    }
}

// Função para limpar filtros
function limparFiltros() {
    const nomeProjeto = document.getElementById('filtro-nome-projeto');
    const responsavelProjeto = document.getElementById('filtro-responsavel-projeto');

    if (nomeProjeto) nomeProjeto.value = '';
    if (responsavelProjeto) responsavelProjeto.value = '';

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
        const totalPaginas = Math.ceil(projetosFiltrados.length / registrosPorPagina);
        if (paginaAtual < totalPaginas) {
            paginaAtual++;
            atualizarContainer();
            atualizarPaginacao();
        }
    });

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('action') === 'delete') {
        const projetoId = urlParams.get('id');
        if (projetoId) {
            confirmarExclusao(projetoId);
            window.history.replaceState({}, document.title, window.location.pathname);
        }
    }

    aplicarFiltros();
});
