document.addEventListener('DOMContentLoaded', function() {
    // Carrega projetos e tarefas do localStorage
    const projetos = JSON.parse(localStorage.getItem('projetos')) || [];
    const tarefas = JSON.parse(localStorage.getItem('tarefas')) || [];
    
    // Atualiza os cards de estatísticas (agora incluindo tarefas)
    atualizarEstatisticas(projetos, tarefas);
    
    // Cria os gráficos
    criarGraficoStatus(projetos);
    criarGraficoTimeline(projetos);
    criarGraficoResponsavel(projetos);
    
    // Se quiser adicionar gráficos para tarefas também:
    // criarGraficoStatusTarefas(tarefas);
});

/**
 * Atualiza os cards com estatísticas dos projetos e tarefas
 * @param {Array} projetos - Lista de projetos
 * @param {Array} tarefas - Lista de tarefas
 */

function atualizarEstatisticas() {
    
    const projetos = JSON.parse(localStorage.getItem('projetos'));

    const totalConcluidos = projetos.filter(p => p.status === 'Concluído' || p.status === 'concluido').length;
    const totalAndamento = projetos.filter(p => p.status === 'Em andamento' || p.status === 'andamento').length;
    const totalPendentes = projetos.filter(p => p.status === 'Pendente' || p.status === 'pendente').length;
    const totalCancelados = projetos.filter(p => p.status === 'Cancelado' || p.status === 'cancelado').length;
    
    const exibirConcluido = document.getElementById('total-concluidos');

    exibirConcluido.innerHTML = totalConcluidos;
    







    // Atualiza os elementos (projetos)
    if (el('total-concluidos')) el('total-concluidos').textContent = totalConcluidos;
    if (el('total-andamento')) el('total-andamento').textContent = totalAndamento;
    if (el('total-pendentes')) el('total-pendentes').textContent = totalPendentes;
    if (el('total-cancelados')) el('total-cancelados').textContent = totalCancelados;
    
    // Adicione esta parte para contabilizar tarefas também
    if (el('total-tarefas')) {
        el('total-tarefas').textContent = tarefas.length;
    }
    
    // Adicione mais contadores para tarefas conforme necessário
}

/**
 * Cria gráfico de pizza com distribuição por status (corrigido)
 * @param {Array} projetos - Lista de projetos
 */
function criarGraficoStatus(projetos) {
    const ctx = document.getElementById('statusChart')?.getContext('2d');
    if (!ctx) return;
    
    // Normaliza os status para garantir contagem correta
    const statusNormalizados = {
        'Concluído': 'Concluído',
        'concluido': 'Concluído',
        'Em andamento': 'Em andamento',
        'andamento': 'Em andamento',
        'Pendente': 'Pendente',
        'pendente': 'Pendente',
        'Cancelado': 'Cancelado',
        'cancelado': 'Cancelado'
    };
    
    // Agrupa por status normalizado
    const statusCount = projetos.reduce((acc, projeto) => {
        const statusNormalizado = statusNormalizados[projeto.status] || 'Outro';
        acc[statusNormalizado] = (acc[statusNormalizado] || 0) + 1;
        return acc;
    }, {});
    
    const labels = Object.keys(statusCount);
    const data = Object.values(statusCount);
    
    // Cores dinâmicas baseadas no status (agora mais robustas)
    const coresPorStatus = {
        'Concluído': '#28a745',
        'Em andamento': '#17a2b8',
        'Pendente': '#ffc107',
        'Cancelado': '#dc3545',
        'Outro': '#6c757d'
    };
    
    const backgroundColors = labels.map(status => coresPorStatus[status] || '#6c757d');
    
    // Destrói o gráfico existente se houver
    if (window.statusChartInstance) {
        window.statusChartInstance.destroy();
    }
    
    window.statusChartInstance = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 1,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        usePointStyle: true,
                        pointStyle: 'circle',
                        padding: 20
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.raw || 0;
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = Math.round((value / total) * 100);
                            return `${label}: ${value} (${percentage}%)`;
                        }
                    }
                }
            },
            animation: {
                animateScale: true,
                animateRotate: true
            }
        }
    });
}

/**
 * Cria gráfico de linha com timeline de projetos por mês
 * @param {Array} projetos - Lista de projetos
 */
function criarGraficoTimeline(projetos) {
    const ctx = document.getElementById('timelineChart')?.getContext('2d');
    if (!ctx) return;
    
    // Agrupa por mês/ano de criação (com tratamento de erro)
    const timelineData = projetos.reduce((acc, projeto) => {
        try {
            if (!projeto.datacriacao) return acc;
            
            const date = new Date(projeto.datacriacao);
            if (isNaN(date.getTime())) return acc;
            
            const month = date.getMonth() + 1;
            const year = date.getFullYear();
            const monthYear = `${month.toString().padStart(2, '0')}/${year}`;
            
            acc[monthYear] = (acc[monthYear] || 0) + 1;
            return acc;
        } catch (e) {
            console.error('Erro ao processar data:', e);
            return acc;
        }
    }, {});
    
    // Ordena por data
    const sortedEntries = Object.entries(timelineData)
        .sort((a, b) => {
            const [aMonth, aYear] = a[0].split('/').map(Number);
            const [bMonth, bYear] = b[0].split('/').map(Number);
            return aYear - bYear || aMonth - bMonth;
        });
    
    const labels = sortedEntries.map(([monthYear]) => {
        const [month, year] = monthYear.split('/');
        const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
        return `${monthNames[parseInt(month) - 1]} ${year}`;
    });
    
    const data = sortedEntries.map(([_, count]) => count);
    
    // Destrói o gráfico existente se houver
    if (window.timelineChartInstance) {
        window.timelineChartInstance.destroy();
    }
    
    window.timelineChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Projetos criados',
                data: data,
                backgroundColor: 'rgba(0, 123, 255, 0.2)',
                borderColor: 'rgba(0, 123, 255, 1)',
                borderWidth: 2,
                tension: 0.1,
                fill: true,
                pointBackgroundColor: 'rgb(0, 91, 189)',
                pointRadius: 5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        precision: 0
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Projetos: ${context.raw}`;
                        }
                    }
                }
            }
        }
    });
}

/**
 * Cria gráfico de barras com projetos por responsável
 * @param {Array} projetos - Lista de projetos
 */
function criarGraficoResponsavel(projetos) {
    const ctx = document.getElementById('responsavelChart')?.getContext('2d');
    if (!ctx) return;
    
    // Agrupa por responsável (com tratamento para valores nulos)
    const responsavelCount = projetos.reduce((acc, projeto) => {
        const responsavel = projeto.responsavel?.trim() || 'Não informado';
        acc[responsavel] = (acc[responsavel] || 0) + 1;
        return acc;
    }, {});
    
    // Ordena por quantidade (maior primeiro)
    const sortedEntries = Object.entries(responsavelCount)
        .sort((a, b) => b[1] - a[1]);
    
    // Limita a 10 responsáveis para não poluir o gráfico
    const topEntries = sortedEntries.slice(0, 10);
    
    const labels = topEntries.map(([responsavel]) => responsavel);
    const data = topEntries.map(([_, count]) => count);
    
    // Cores dinâmicas com melhor distribuição
    const backgroundColors = labels.map((_, i) => {
        const hue = (i * 360 / labels.length) % 360;
        return `hsl(${hue}, 70%, 60%)`;
    });
    
    // Destrói o gráfico existente se houver
    if (window.responsavelChartInstance) {
        window.responsavelChartInstance.destroy();
    }
    
    window.responsavelChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Projetos por Responsável',
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 1,
                borderRadius: 4,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        stepSize: 1,
                        precision: 0
                    },
                    grid: {
                        display: true
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Projetos: ${context.raw}`;
                        }
                    }
                }
            },
            animation: {
                duration: 2000
            }
        }
    });
}

/**
 * Função auxiliar para selecionar elementos (com verificação de existência)
 * @param {string} id - ID do elemento
 * @returns {HTMLElement|null} Elemento ou null se não existir
 */
function el(id) {
    return document.getElementById(id);
}

/**
 * Função para atualizar o dashboard quando novos dados são adicionados
 */
function atualizarDashboard() {
    // Recarrega todos os dados e gráficos
    const projetos = JSON.parse(localStorage.getItem('projetos') || '[]');
    const tarefas = JSON.parse(localStorage.getItem('tarefas') || '[]');
    
    atualizarEstatisticas(projetos, tarefas);
    
    // Recria os gráficos
    criarGraficoStatus(projetos);
    criarGraficoTimeline(projetos);
    criarGraficoResponsavel(projetos);
}

// Exemplo de como chamar a atualização quando novos dados são salvos
function salvarProjeto() {
    // ... sua lógica de salvar ...
    atualizarDashboard();
}