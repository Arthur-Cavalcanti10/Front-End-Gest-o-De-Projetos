// ==================== [FUNÇÕES PRINCIPAIS] ====================
/**
 * Retorna um elemento HTML com base no ID.
 * @param {string} id - ID do elemento a ser encontrado.
 * @returns {HTMLElement|null} Elemento encontrado ou null se não existir.
 */
function el(id) {
    return document.getElementById(id);
}

/**
 * Obtém o valor de um campo do formulário, tratando valores nulos/vazios.
 * @param {string} id - ID do campo.
 * @returns {string} Valor do campo ou string vazia se não existir.
 */
function obterValor(id) {
    const elemento = el(id);
    if (!elemento) {
        console.error(`Elemento com ID "${id}" não encontrado`);
        return '';
    }
    return (elemento.value || '').trim();
}

/**
 * Converte um valor de data em um objeto Date válido.
 * @param {string} id - ID do campo de data.
 * @returns {Date|null} Objeto Date válido ou null se inválido.
 */
function obterDataValida(id) {
    const valor = obterValor(id);
    if (!valor) return null;

    const data = new Date(valor);
    return isNaN(data.getTime()) ? null : data;
}

/**
 * Salva ou atualiza um projeto no localStorage.
 */
function salvarProjetos() {
    if (!validarFormularioProjetos()) {
        console.error("Validação do formulário falhou");
        return;
    }

    const projeto = {
        id: el('projetoId').value || Date.now().toString(),
        nome: el('nomeProjeto').value.trim(),
        responsavel: el('responsavelProjeto').value.trim(),
        descricao: el('descricaoProjeto').value.trim(),
        datacriacao: el('datacriacaoProjeto').value,
        dataconclusao: el('dataconclusaoProjeto').value,
        status: el('statusProjeto').value,
        dataCadastro: new Date().toISOString()
    };

    let projetos = JSON.parse(localStorage.getItem('projetos') || '[]');
    const index = projetos.findIndex(p => p.id === projeto.id);

    if (index !== -1) {
        projetos[index] = projeto;
    } else {
        projetos.push(projeto);
    }

    try {
        localStorage.setItem('projetos', JSON.stringify(projetos));
        alert('Projeto salvo com sucesso!');
        limparFormularioProjeto();
        setTimeout(() => {
            window.location.href = 'projetos_filtro.html';
        }, 300);
    } catch (e) {
        console.error("Erro ao salvar:", e);
        alert('Erro ao salvar projeto!');
    }
}


/**
 * Valida o formulário antes de salvar.
 * @returns {boolean} true se válido, false se inválido.
 */
function validarFormularioProjetos() {
    const camposObrigatorios = [
        { id: 'nomeProjeto', msg: 'Nome do projeto é obrigatório' },
        { id: 'responsavelProjeto', msg: 'Responsável é obrigatório' },
        { id: 'datacriacaoProjeto', msg: 'Data de criação é obrigatória' },
        { id: 'dataconclusaoProjeto', msg: 'Data de conclusão é obrigatória' },
        { id: 'statusProjeto', msg: 'Status é obrigatório' },
    ];

    for (let campo of camposObrigatorios) {
        const valor = obterValor(campo.id);
        if (!valor) {
            alert(campo.msg);
            el(campo.id)?.focus();
            return false;
        }
    }

    const dataCriacao = obterDataValida('datacriacaoProjeto');
    const dataConclusao = obterDataValida('dataconclusaoProjeto');

    if (!dataCriacao || !dataConclusao) {
        alert('Datas inválidas!');
        return false;
    }

    if (dataConclusao < dataCriacao) {
        alert('Data de conclusão não pode ser anterior à data de criação!');
        return false;
    }

    return true;
}

/**
 * Carrega os dados de um projeto no formulário para edição.
 * @param {string} id - ID do projeto a ser editado.
 */
function carregarProjetoParaEdicao(id) {
    const projetos = JSON.parse(localStorage.getItem('projetos') || '[]');
    const projeto = projetos.find(p => p.id === id);

    if (!projeto) {
        alert('Projeto não encontrado!');
        return;
    }

    el('projetoId').value = projeto.id || '';
    el('nomeProjeto').value = projeto.nome || '';
    el('responsavelProjeto').value = projeto.responsavel || '';
    el('descricaoProjeto').value = projeto.descricao || '';
    el('datacriacaoProjeto').value = projeto.datacriacao || '';
    el('dataconclusaoProjeto').value = projeto.dataconclusao || '';
    el('statusProjeto').value = projeto.status || '';
}

/**
 * Limpa todos os campos do formulário.
 */
function limparFormularioProjeto() {
    const campos = ['projetoId', 'nomeProjeto', 'responsavelProjeto', 
                   'descricaoProjeto', 'datacriacaoProjeto', 
                   'dataconclusaoProjeto', 'statusProjeto'];

    campos.forEach(campo => {
        if (el(campo)) el(campo).value = '';
    });

    if (el('datacriacaoProjeto')) {
        el('datacriacaoProjeto').value = new Date().toISOString().split('T')[0];
    }
}

document.addEventListener('DOMContentLoaded', function() {
    if (el('datacriacaoProjeto')) {
        el('datacriacaoProjeto').value = new Date().toISOString().split('T')[0];
    }

    const urlParams = new URLSearchParams(window.location.search);
    const projetoId = urlParams.get('id');

    if (projetoId) {
        carregarProjetoParaEdicao(projetoId);
    }

    if (el('btn-projetos-salvar')) {
        el('btn-projetos-salvar').addEventListener('click', salvarProjetos);
    }

    if (el('btn-projetos-cancelar')) {
        el('btn-projetos-cancelar').addEventListener('click', function () {
            if (confirm('Cancelar alterações?')) {
                window.location.href = 'projetos_filtro.html';
            }
        });
    }
});
