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
    return (elemento.value || '').trim(); // Remove espaços em branco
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
    return isNaN(data.getTime()) ? null : data; // Verifica se a data é válida
}

/**
 * Salva uma tarefa no localStorage (edita se já existir).
 * @param {Event} [event] - Evento de clique (opcional, usado para prevenir submit).
 * @returns {boolean} false se a validação falhar.
 */
function salvarTarefas(event) {
    if (event) event.preventDefault(); // Evita recarregar a página
    
    if (!validarFormularioTarefa()) return false; // Valida campos obrigatórios

    // Cria objeto com os dados da tarefa
    const tarefa = {
        id: obterValor('tarefaId') || Date.now().toString(), // Gera ID único se novo
        titulo: obterValor('titulo'),
        prioridade: obterValor('prioridade'),
        responsavel: obterValor('responsavel'),
        descricao: obterValor('descricao'),
        datacriacao: obterValor('datacriacao'),
        dataconclusao: obterValor('dataconclusao'),
        status: obterValor('status'),
        projeto: obterValor('projeto'),
        lembrete: el('lembrete')?.checked || false, // Checkbox (true/false)
        dataCadastro: new Date().toISOString() // Data/hora atual
    };

    // Obtém tarefas salvas ou array vazio
    let tarefas = JSON.parse(localStorage.getItem('tarefas') || '[]');

    // Verifica se é edição ou nova tarefa
    const index = tarefas.findIndex(t => t.id === tarefa.id);
    if (index !== -1) {
        tarefas[index] = tarefa; // Atualiza existente
    } else {
        tarefas.push(tarefa); // Adiciona nova
    }

    try {
        localStorage.setItem('tarefas', JSON.stringify(tarefas)); // Salva no localStorage
        alert('Tarefa salva com sucesso!');
        limparFormularioTarefa(); // Limpa o formulário
        setTimeout(() => {
            window.location.href = 'tarefas_filtros.html'; // Redireciona
        }, 300);
    } catch (e) {
        console.error("Erro ao salvar:", e);
        alert('Erro ao salvar tarefa!');
    }
}

/**
 * Valida o formulário antes de salvar.
 * @returns {boolean} true se válido, false se inválido.
 */
function validarFormularioTarefa() {
    // Campos obrigatórios e mensagens de erro
    const camposObrigatorios = [
        { id: 'titulo', msg: 'Título é obrigatório' },
        { id: 'prioridade', msg: 'Prioridade é obrigatória' },
        { id: 'responsavel', msg: 'Responsável é obrigatório' },
        { id: 'datacriacao', msg: 'Data de criação é obrigatória' },
        { id: 'dataconclusao', msg: 'Data de conclusão é obrigatória' },
        { id: 'status', msg: 'Status é obrigatório' },
        { id: 'projeto', msg: 'Projeto é obrigatório' }
    ];

    // Verifica campos vazios
    for (let campo of camposObrigatorios) {
        const valor = obterValor(campo.id);
        if (!valor) {
            alert(campo.msg);
            el(campo.id)?.focus(); // Foca no campo com erro
            return false;
        }
    }

    // Valida datas
    const dataCriacao = obterDataValida('datacriacao');
    const dataConclusao = obterDataValida('dataconclusao');

    if (!dataCriacao || !dataConclusao) {
        alert('Datas inválidas!');
        return false;
    }

    if (dataConclusao < dataCriacao) {
        alert('Data de conclusão não pode ser anterior à data de criação!');
        return false;
    }

    return true; // Formulário válido
}

/**
 * Carrega os dados de uma tarefa no formulário para edição.
 * @param {string} id - ID da tarefa a ser editada.
 */
function carregarTarefaParaEdicao(id) {
    const tarefas = JSON.parse(localStorage.getItem('tarefas') || '[]');
    const tarefa = tarefas.find(t => t.id === id);

    if (!tarefa) {
        alert('Tarefa não encontrada!');
        return;
    }

    // Preenche os campos do formulário
    const campos = ['titulo', 'prioridade', 'responsavel', 'descricao', 
                   'datacriacao', 'dataconclusao', 'status', 'projeto'];
    
    campos.forEach(campo => {
        if (el(campo)) el(campo).value = tarefa[campo] || '';
    });
    
    // Define valores especiais (checkbox e ID oculto)
    if (el('lembrete')) el('lembrete').checked = tarefa.lembrete || false;
    if (el('tarefaId')) el('tarefaId').value = tarefa.id;
}

/**
 * Limpa todos os campos do formulário.
 */
function limparFormularioTarefa() {
    const campos = ['titulo', 'prioridade', 'responsavel', 'descricao',
                   'dataconclusao', 'status', 'projeto', 'tarefaId'];
    
    campos.forEach(campo => {
        if (el(campo)) el(campo).value = '';
    });
    
    // Define a data atual como padrão
    if (el('datacriacao')) {
        el('datacriacao').value = new Date().toISOString().split('T')[0];
    }
    if (el('lembrete')) el('lembrete').checked = false;
}

document.addEventListener('DOMContentLoaded', function() {
    // Define a data atual no campo de criação
    if (el('datacriacao')) {
        el('datacriacao').value = new Date().toISOString().split('T')[0];
    }

    // Verifica se há um ID na URL (edição)
    const urlParams = new URLSearchParams(window.location.search);
    const tarefaId = urlParams.get('id');

    if (tarefaId) {
        carregarTarefaParaEdicao(tarefaId); // Carrega tarefa se existir
    }

    // Configura eventos dos botões
    if (el('btn-tarefas-salvar')) {
        el('btn-tarefas-salvar').addEventListener('click', salvarTarefas);
    }

    if (el('btn-tarefas-cancelar')) {
        el('btn-tarefas-cancelar').addEventListener('click', function() {
            if (confirm('Cancelar alterações?')) {
                window.location.href = 'tarefas_filtros.html';
            }
        });
    }
});