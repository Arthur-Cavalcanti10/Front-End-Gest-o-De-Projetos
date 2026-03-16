// ==============================
// Função para formatar o CPF ao digitar
// ==============================
function formatarCPF(input) {
    let cpf = input.value.replace(/\D/g, ''); // Remove tudo que não for número
    cpf = cpf.substring(0, 14); // Limita a 14 dígitos

    // Formatação progressiva
    if (cpf.length > 3 && cpf.length <= 6) {
        cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
    } else if (cpf.length > 6 && cpf.length <= 9) {
        cpf = cpf.replace(/(\d{3})(\d{3})(\d)/, '$1.$2.$3');
    } else if (cpf.length > 9) {
        cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d)/, '$1.$2.$3-$4');
    }

    input.value = cpf; // Atualiza o valor no input
}

// ==============================
// Alternar visibilidade da senha
// ==============================
function alternarSenha() {
    const senhaInput = document.getElementById('senhaUsuario');
    const btnMostrar = document.querySelector('.btn-mostrar-usuario');

    if (senhaInput.type === 'password') {
        senhaInput.type = 'text';
        btnMostrar.textContent = 'Ocultar';
    } else {
        senhaInput.type = 'password';
        btnMostrar.textContent = 'Mostrar';
    }
}

// ==============================
// Validação do CPF
// ==============================
function validarCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length !== 11 || /^(\d)\1+$/.test(cpf)) return false;

    let soma = 0;
    for (let i = 0; i < 9; i++) soma += parseInt(cpf.charAt(i)) * (10 - i);
    let resto = 11 - (soma % 11);
    let digito1 = resto >= 10 ? 0 : resto;
    if (digito1 !== parseInt(cpf.charAt(9))) return false;

    soma = 0;
    for (let i = 0; i < 10; i++) soma += parseInt(cpf.charAt(i)) * (11 - i);
    resto = 11 - (soma % 11);
    let digito2 = resto >= 10 ? 0 : resto;
    if (digito2 !== parseInt(cpf.charAt(10))) return false;

    return true;
}

// ==============================
// Validação de email
// ==============================
function validarEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// ==============================
// Validação de data de nascimento (mínimo 12 anos)
// ==============================
function validarDataNascimento(data) {
    const hoje = new Date();
    const nascimento = new Date(data);
    if (isNaN(nascimento.getTime()) || nascimento > hoje) return false;

    const idadeMinima = new Date();
    idadeMinima.setFullYear(idadeMinima.getFullYear() - 12);

    return nascimento <= idadeMinima;
}

// ==============================
// Validação geral do formulário
// ==============================
function validarFormulario() {
    const nome = document.getElementById('nomeUsuarioCadastro').value.trim();
    const cpf = document.getElementById('cpf').value;
    const email = document.getElementById('email').value.trim();
    const dataNascimento = document.getElementById('datanascimento').value;
    const status = document.getElementById('statusUsuario').value;
    const senha = document.getElementById('senhaUsuario').value;

    if (nome === '') {
        alert('Por favor, preencha o nome do usuário.');
        return false;
    }

    if (cpf === '' || cpf.replace(/\D/g, '').length !== 11 || !validarCPF(cpf)) {
        alert('CPF inválido. Por favor, preencha corretamente.');
        return false;
    }

    if (email === '' || !validarEmail(email)) {
        alert('Por favor, preencha um e-mail válido.');
        return false;
    }

    if (dataNascimento === '' || !validarDataNascimento(dataNascimento)) {
        alert('Data de nascimento inválida. O usuário deve ter pelo menos 12 anos.');
        return false;
    }

    if (status === '') {
        alert('Por favor, selecione o status do usuário.');
        return false;
    }

    if (senha === '' || senha.length < 6) {
        alert('A senha deve ter pelo menos 6 caracteres.');
        return false;
    }

    return true;
}

// ==============================
// Utilitários de localStorage
// ==============================
function obterUsuariosDoLocalStorage() {
    return JSON.parse(localStorage.getItem('usuarios')) || [];
}

function salvarUsuariosNoLocalStorage(usuarios) {
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

// ==============================
// Adicionar ou editar usuário
// ==============================
function adicionarUsuario_OLD() {
    if (!validarFormulario()) return;

    const usuarioId = document.getElementById('usuarioId').value;
    const nome = document.getElementById('nomeUsuarioCadastro').value.trim();
    const cpf = document.getElementById('cpf').value.replace(/\D/g, '');
    const email = document.getElementById('email').value.trim();
    const dataNascimento = document.getElementById('datanascimento').value;
    const status = document.getElementById('statusUsuario').value;
    const senha = document.getElementById('senhaUsuario').value;

    let usuarios = obterUsuariosDoLocalStorage();

    if (usuarioId) {
        // Editar usuário existente
        const index = usuarios.findIndex(u => u.id === usuarioId);
        if (index !== -1) {
            usuarios[index] = { id: usuarioId, nome, cpf, email, dataNascimento, status, senha };
            alert('Usuário atualizado com sucesso!');
        }
    } else {
        // Adicionar novo usuário
        const novoUsuario = {
            id: Date.now().toString(), // Gera um ID único
            nome,
            cpf,
            email,
            dataNascimento,
            status,
            senha
        };
        usuarios.push(novoUsuario);
        alert('Usuário adicionado com sucesso!');
    }

    salvarUsuariosNoLocalStorage(usuarios);
    limparFormulario();

    // Redireciona para a listagem se quiser
    // window.location.href = '/html/usuarios_filtro.html';
}

function adicionarUsuario(){
    const usuarioId = document.getElementById('usuarioId').value;
    const nome = document.getElementById('nomeUsuarioCadastro').value.trim();
    const cpf = document.getElementById('cpf').value.replace(/\D/g, '');
    const email = document.getElementById('email').value.trim();
    const dataNascimento = document.getElementById('datanascimento').value;
    const status = document.getElementById('statusUsuario').value;
    const senha = document.getElementById('senhaUsuario').value;

    const novoUsuario = {
            id: Date.now().toString(), // Gera um ID único
            nome,
            cpf,
            email,
            dataNascimento,
            status,
            senha
        };
        //usuarios.push(novoUsuario);
        salvarUsuariosNoLocalStorage(novoUsuario);
        alert('Usuário adicionado com sucesso!');

}

// ==============================
// Preencher formulário para edição
// ==============================
function carregarUsuarioParaEdicao(usuarioId) {
    const usuarios = obterUsuariosDoLocalStorage();
    const usuario = usuarios.find(u => u.id === usuarioId);

    if (!usuario) {
        alert('Usuário não encontrado!');
        return;
    }

    document.getElementById('usuarioId').value = usuario.id;
    document.getElementById('nomeUsuarioCadastro').value = usuario.nome;
    document.getElementById('cpf').value = usuario.cpf;
    document.getElementById('email').value = usuario.email;
    document.getElementById('datanascimento').value = usuario.dataNascimento;
    document.getElementById('statusUsuario').value = usuario.status;
    document.getElementById('senhaUsuario').value = usuario.senha;

    document.getElementById('btn-usuario-salvar').textContent = 'Salvar Alterações';
}

// ==============================
// Limpar todos os campos do formulário
// ==============================
function limparFormulario() {
    document.getElementById('usuarioId').value = '';
    document.getElementById('nomeUsuarioCadastro').value = '';
    document.getElementById('cpf').value = '';
    document.getElementById('email').value = '';
    document.getElementById('datanascimento').value = '';
    document.getElementById('statusUsuario').value = '';
    document.getElementById('senhaUsuario').value = '';
    document.getElementById('btn-usuario-salvar').textContent = 'Adicionar Usuário';
}

// ==============================
// Cancelar e voltar à tela anterior
// ==============================
function fecharFormulario() {
    if (confirm('Tem certeza que deseja cancelar? Todas as alterações não salvas serão perdidas.')) {
        limparFormulario();
        window.location.href = 'usuarios_filtro.html';
    }
}

// ==============================
// Ao carregar a página, verificar se há ID para edição
// ==============================
document.addEventListener('DOMContentLoaded', function () {
    const urlParams = new URLSearchParams(window.location.search);
    const usuarioId = urlParams.get('id');

    if (usuarioId) {
        carregarUsuarioParaEdicao(usuarioId);
    }
});
