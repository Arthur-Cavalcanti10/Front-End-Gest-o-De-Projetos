// Variáveis para paginação
        let paginaAtual = 1;
        const registrosPorPagina = 10;
        let usuariosFiltrados = [];

        // Função para formatar CPF
        function formatarCPF(cpf) {
            return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        }

        // Função para formatar data (yyyy-mm-dd para dd/mm/yyyy)
        function formatarData(data) {
            if (!data) return '';
            const [ano, mes, dia] = data.split('-');
            return `${dia}/${mes}/${ano}`;
        }

        // Função para carregar usuários do localStorage
        function carregarUsuarios() {
            const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
            return usuarios;
        }

        // Função para aplicar filtros
        function aplicarFiltros() {
            const filtroNome = document.getElementById('filtro-nome').value.toLowerCase();
            const filtroCpf = document.getElementById('filtro-cpf').value.replace(/\D/g, '');
            const filtroEmail = document.getElementById('filtro-email').value.toLowerCase();
            const filtroStatus = document.getElementById('filtro-status').value;

            const usuarios = carregarUsuarios();

            usuariosFiltrados = usuarios.filter(usuario => {
                const nomeMatch = usuario.nome.toLowerCase().includes(filtroNome);
                const cpfMatch = usuario.cpf.includes(filtroCpf);
                const emailMatch = usuario.email.toLowerCase().includes(filtroEmail);
                const statusMatch = filtroStatus === '' || usuario.status === filtroStatus;

                return nomeMatch && cpfMatch && emailMatch && statusMatch;
            });

            paginaAtual = 1;
            atualizarTabela();
            atualizarPaginacao();
        }

        // Função que recebe uma data de nascimento no formato "aaaa-mm-dd" e retorna a idade em anos
          function calcularIdade(dataNascimento) {
               const hoje = new Date();                          // Data atual
               const nascimento = new Date(dataNascimento);      // Converte a string em objeto Date

               let idade = hoje.getFullYear() - nascimento.getFullYear(); // Subtrai os anos
               const mes = hoje.getMonth() - nascimento.getMonth();       // Verifica diferença de meses

               // Se ainda não fez aniversário este ano, diminui 1 da idade
               if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
                    idade--;
               }

               return idade;
               }


        // Função para atualizar a tabela com os usuários
        function atualizarTabela() {
            const tabelaCorpo = document.getElementById('tabela-corpo');
            const semRegistros = document.getElementById('sem-registros');
            
            tabelaCorpo.innerHTML = '';

            if (usuariosFiltrados.length === 0) {
                semRegistros.style.display = 'block';
                return;
            } else {
                semRegistros.style.display = 'none';
            }

            const inicio = (paginaAtual - 1) * registrosPorPagina;
            const fim = inicio + registrosPorPagina;
            const usuariosPagina = usuariosFiltrados.slice(inicio, fim);

            usuariosPagina.forEach(usuario => {
                const tr = document.createElement('tr');
                
                tr.innerHTML = `
                    <td>${usuario.nome}</td>
                    <td>${formatarCPF(usuario.cpf)}</td>
                    <td>${usuario.email}</td>
                    <td>${calcularIdade(usuario.dataNascimento)} anos</td>
                    <td class="status-${usuario.status}">${usuario.status === 'ativo' ? 'Ativo' : 'Inativo'}</td>
                    <td class="acoes">
                        <a href="usuarios.html?id=${usuario.id}&action=edit" class="btn btn-edit">
                            <i class="fas fa-edit"></i> Editar
                        </a>
                        <button onclick="confirmarExclusao('${usuario.id}')" class="btn btn-danger">
                            <i class="fas fa-trash"></i> Excluir
                        </button>
                    </td>
                `;
                
                tabelaCorpo.appendChild(tr);
            });
        }

        // Função para confirmar exclusão
        function confirmarExclusao(usuarioId) {
            if (confirm('Tem certeza que deseja excluir este usuário?')) {
                const usuarios = carregarUsuarios();
                const usuariosAtualizados = usuarios.filter(u => u.id !== usuarioId);
                localStorage.setItem('usuarios', JSON.stringify(usuariosAtualizados));
                
                // Recarregar a tabela
                aplicarFiltros();
                alert('Usuário excluído com sucesso!');
            }
        }

        // Função para atualizar informações de paginação
        function atualizarPaginacao() {
            const totalPaginas = Math.ceil(usuariosFiltrados.length / registrosPorPagina);
            const btnAnterior = document.getElementById('btn-anterior');
            const btnProximo = document.getElementById('btn-proximo');
            const registrosExibidos = document.getElementById('registros-exibidos');
            const registrosTotais = document.getElementById('registros-totais');

            registrosTotais.textContent = usuariosFiltrados.length;
            
            const inicio = (paginaAtual - 1) * registrosPorPagina + 1;
            const fim = Math.min(inicio + registrosPorPagina - 1, usuariosFiltrados.length);
            
            if (usuariosFiltrados.length > 0) {
                registrosExibidos.textContent = `${inicio}-${fim}`;
            } else {
                registrosExibidos.textContent = '0';
            }

            btnAnterior.disabled = paginaAtual === 1;
            btnProximo.disabled = paginaAtual === totalPaginas || totalPaginas === 0;
        }

        // Função para limpar filtros
        function limparFiltros() {
            document.getElementById('filtro-nome').value = '';
            document.getElementById('filtro-cpf').value = '';
            document.getElementById('filtro-email').value = '';
            document.getElementById('filtro-status').value = '';
            
            aplicarFiltros();
        }

        // Event Listeners
        document.getElementById('btn-filtrar').addEventListener('click', aplicarFiltros);
        document.getElementById('btn-limpar').addEventListener('click', limparFiltros);
        document.getElementById('btn-anterior').addEventListener('click', () => {
            if (paginaAtual > 1) {
                paginaAtual--;
                atualizarTabela();
                atualizarPaginacao();
            }
        });
        document.getElementById('btn-proximo').addEventListener('click', () => {
            const totalPaginas = Math.ceil(usuariosFiltrados.length / registrosPorPagina);
            if (paginaAtual < totalPaginas) {
                paginaAtual++;
                atualizarTabela();
                atualizarPaginacao();
            }
        });

        // Formatar CPF enquanto digita
        document.getElementById('filtro-cpf').addEventListener('input', function(e) {
            let cpf = e.target.value.replace(/\D/g, '');
            
            if (cpf.length > 3 && cpf.length <= 6) {
                cpf = cpf.replace(/(\d{3})(\d)/, '$1.$2');
            } else if (cpf.length > 6 && cpf.length <= 9) {
                cpf = cpf.replace(/(\d{3})(\d{3})(\d)/, '$1.$2.$3');
            } else if (cpf.length > 9) {
                cpf = cpf.replace(/(\d{3})(\d{3})(\d{3})(\d)/, '$1.$2.$3-$4');
            }
            
            e.target.value = cpf.substring(0, 14);
        });

        // Carregar dados ao iniciar a página
        document.addEventListener('DOMContentLoaded', function() {
            aplicarFiltros();
            
            // Verificar se há parâmetro de exclusão na URL
            const urlParams = new URLSearchParams(window.location.search);
            if (urlParams.get('action') === 'delete') {
                const usuarioId = urlParams.get('id');
                if (usuarioId) {
                    confirmarExclusao(usuarioId);
                    // Limpar a URL
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
            }
        });