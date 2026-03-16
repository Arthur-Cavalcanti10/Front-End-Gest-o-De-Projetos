// ===========================================
// CONFIGURAÇÕES GLOBAIS
// ===========================================
const ADMIN_EMAIL = "admin@admin.com";
const ADMIN_PASSWORD = "admin123";

// ===========================================
// SISTEMA DE AUTENTICAÇÃO
// ===========================================

// Função principal de login
function loginInit() {
  const formLogin = document.getElementById('form-login');
  
  if (formLogin) {
    formLogin.addEventListener('submit', function(e) {
      e.preventDefault();

      const email = document.getElementById('email').value;
      const senha = document.getElementById('senha').value;
      const errorMessage = document.getElementById('error-message');

      // Validações básicas
      if (!email || !senha) {
        showError(errorMessage, "Preencha todos os campos corretamente.");
        return;
      }

      // Verifica se é login admin
      if (email === ADMIN_EMAIL && senha === ADMIN_PASSWORD) {
        sessionStorage.setItem('isAdmin', 'true');
        window.location.href = 'index.html';
        return;
      }

      // Login normal (verifica no banco de dados)
      const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
      console.log('Usuários no localStorage:', usuarios);

      const usuario = usuarios.find(u => u.email === email && u.senha === senha);

      if (usuario) {
        console.log('Usuário encontrado:', usuario);
        sessionStorage.setItem('usuario', JSON.stringify(usuario));
        sessionStorage.setItem('isAdmin', 'false');
        window.location.href = 'index.html';
      } else {
        showError(errorMessage, "Credenciais inválidas!");
      }
    });
  }
}

// Verifica se o usuário é admin
function isAdmin() {
  return sessionStorage.getItem('isAdmin') === 'true';
}

// Protege rotas administrativas
function protectAdminRoutes() {
  if (window.location.pathname.includes('/admin/') && !isAdmin()) {
    alert("Acesso não autorizado!");
    window.location.href = 'pagina_login.html';
  }
}

// Função de logout
function logout() {
  sessionStorage.clear();
  window.location.href = 'pagina_login.html';
}

// ===========================================
// GERENCIAMENTO DE PERFIL
// ===========================================

// Carrega dados do perfil quando o modal é aberto
function setupPerfilModals() {
  const perfilModal = document.getElementById('perfilModal');
  const editarPerfilModal = document.getElementById('editarPerfilModal');
  
  if (perfilModal) {
    perfilModal.addEventListener('show.bs.modal', function() {
      const usuario = getUsuarioLogado();
      if (usuario) {
        atualizarModalPerfil(usuario);
      }
    });
  }
  
  if (editarPerfilModal) {
    editarPerfilModal.addEventListener('show.bs.modal', function() {
      const usuario = getUsuarioLogado();
      if (usuario) {
        preencherFormularioEdicao(usuario);
      }
    });
  }
}

// Salva alterações do perfil
function salvarPerfil() {
  const usuario = getUsuarioLogado();
  if (!usuario) return;

  // Atualiza dados do formulário
  usuario.nome = document.getElementById('nomeUsuario').value;
  usuario.email = document.getElementById('emailUsuario').value;
  usuario.cpf = document.getElementById('cpfUsuario').value;
  usuario.idade = document.getElementById('idadeUsuario').value;
  usuario.status = document.getElementById('statusUsuario').value;

  // Processa upload de foto
  const fotoInput = document.getElementById('fotoUsuario');
  if (fotoInput.files.length > 0) {
    const reader = new FileReader();
    reader.onload = function(e) {
      usuario.foto = e.target.result;
      finalizarSalvamentoPerfil(usuario);
    };
    reader.readAsDataURL(fotoInput.files[0]);
  } else {
    finalizarSalvamentoPerfil(usuario);
  }
}

// Altera a senha do usuário
function alterarSenha(event) {
  event.preventDefault();

  const senhaAtual = document.getElementById('senhaAtual').value;
  const novaSenha = document.getElementById('novaSenha').value;
  const confirmarSenha = document.getElementById('confirmarSenha').value;
  const mensagemErro = document.getElementById('mensagemErro');
  const mensagemSucesso = document.getElementById('mensagemSucesso');

  // Reset mensagens
  mensagemErro.style.display = 'none';
  mensagemSucesso.style.display = 'none';

  // Validações
  if (novaSenha !== confirmarSenha) {
    mostrarMensagem(mensagemErro, 'As novas senhas não coincidem.');
    return false;
  }

  if (novaSenha.length < 6) {
    mostrarMensagem(mensagemErro, 'A senha deve ter pelo menos 6 caracteres.');
    return false;
  }

  const usuario = getUsuarioLogado();
  if (!usuario) {
    mostrarMensagem(mensagemErro, 'Usuário não encontrado.');
    return false;
  }

  // Verifica senha atual (exceto para admin)
  if (!isAdmin() && senhaAtual !== usuario.senha) {
    mostrarMensagem(mensagemErro, 'Senha atual incorreta.');
    return false;
  }

  // Atualiza senha
  usuario.senha = novaSenha;
  salvarUsuario(usuario);
  
  // Atualiza sessionStorage
  sessionStorage.setItem('usuario', JSON.stringify(usuario));
  
  mostrarMensagem(mensagemSucesso, 'Senha alterada com sucesso!');
  document.getElementById('formSenha').reset();
  
  return false;
}

// ===========================================
// FUNÇÕES AUXILIARES
// ===========================================

// Obtém usuário logado
function getUsuarioLogado() {
  return JSON.parse(sessionStorage.getItem('usuario'));
}

// Salva usuário no localStorage e sessionStorage
function salvarUsuario(usuario) {
  // Atualiza sessionStorage
  sessionStorage.setItem('usuario', JSON.stringify(usuario));
  
  // Atualiza localStorage
  const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
  const index = usuarios.findIndex(u => u.email === usuario.email);
  
  if (index !== -1) {
    usuarios[index] = usuario;
  } else {
    usuarios.push(usuario);
  }
  
  localStorage.setItem('usuarios', JSON.stringify(usuarios));
}

// Atualiza visualização do perfil
function atualizarModalPerfil(usuario) {
  document.getElementById('nomePerfil').textContent = usuario.nome || 'Nome não informado';
  document.getElementById('emailPerfil').textContent = `Email: ${usuario.email || 'Não informado'}`;
  document.getElementById('cpfPerfil').textContent = `CPF: ${formatarCPF(usuario.cpf) || 'Não informado'}`;
  document.getElementById('idadePerfil').textContent = `Idade: ${usuario.idade || 'Não informada'} anos`;
  document.getElementById('statusPerfil').textContent = `Status: ${formatarStatus(usuario.status) || 'Não informado'}`;
  
  const fotoPreview = document.getElementById('fotoPreviewModal');
  if (fotoPreview) {
    fotoPreview.src = usuario.foto || 'img/avatar-padrao.jpg';
  }

  const miniPreview = document.getElementById('miniaturaUsuario');
  if (miniPreview) {
    miniPreview.src = usuario.foto || 'img/avatar-padrao.jpg';
  }
}

// Preenche formulário de edição
function preencherFormularioEdicao(usuario) {
  document.getElementById('nomeUsuario').value = usuario.nome || '';
  document.getElementById('emailUsuario').value = usuario.email || '';
  document.getElementById('cpfUsuario').value = usuario.cpf || '';
  document.getElementById('idadeUsuario').value = usuario.idade || '';
  document.getElementById('statusUsuario').value = usuario.status || 'ativo';
}

// Finaliza o salvamento do perfil
function finalizarSalvamentoPerfil(usuario) {
  salvarUsuario(usuario);
  atualizarModalPerfil(usuario);
  
  const modalEdicao = bootstrap.Modal.getInstance(document.getElementById('editarPerfilModal'));
  modalEdicao.hide();
  
  alert('Perfil atualizado com sucesso!');
}

// Formata CPF
function formatarCPF(cpf) {
  if (!cpf) return '';
  cpf = cpf.replace(/\D/g, '');
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// Formata status
function formatarStatus(status) {
  const statusMap = {
    'ativo': 'Ativo',
    'inativo': 'Inativo',
    'pendente': 'Pendente'
  };
  return statusMap[status] || status;
}

// Mostra mensagens de erro/sucesso
function mostrarMensagem(element, message) {
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
    element.style.color = element.id.includes('Erro') ? 'red' : 'green';
  }
}

// Mostra mensagem de erro
function showError(element, message) {
  if (element) {
    element.textContent = message;
    element.style.display = 'block';
    element.style.color = 'red';
  }
}

// Configura máscara de CPF
function setupMascaraCPF() {
  const cpfInput = document.getElementById('cpfUsuario');
  if (cpfInput) {
    cpfInput.addEventListener('input', function() {
      this.value = formatarCPF(this.value);
    });
  }
}

// Configura botão mostrar/ocultar senha (VERSÃO ATUALIZADA)
function setupMostrarSenha() {
  document.querySelectorAll('.toggle-senha').forEach(button => {
    button.addEventListener('click', function() {
      const inputGroup = this.closest('.senha-wrapper');
      if (!inputGroup) return;
      
      const senhaInput = inputGroup.querySelector('input[type="password"], input[type="text"]');
      if (!senhaInput) return;
      
      senhaInput.type = senhaInput.type === 'password' ? 'text' : 'password';
      this.textContent = senhaInput.type === 'password' ? 'Mostrar' : 'Ocultar';
      this.classList.toggle('active');
    });
  });
}

// ===========================================
// INICIALIZAÇÃO DO SISTEMA
// ===========================================
function initSystem() {
  loginInit();
  protectAdminRoutes();
  setupPerfilModals();
  setupMascaraCPF();
  setupMostrarSenha();
  
  // Configura botão de logout se existir
  const btnLogout = document.getElementById('btn-logout');
  if (btnLogout) {
    btnLogout.addEventListener('click', logout);
  }
}

document.addEventListener('DOMContentLoaded', initSystem);