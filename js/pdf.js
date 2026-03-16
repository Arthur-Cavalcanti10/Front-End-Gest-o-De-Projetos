document.addEventListener('DOMContentLoaded', function () {
  const btnPdfTarefas = document.getElementById('btn-pdf-tarefas');
  const btnPdfProjetos = document.getElementById('btn-pdf-projetos');
  const btnPdfUsuarios = document.getElementById('btn-pdf-usuario');

  if (btnPdfTarefas) {
    btnPdfTarefas.addEventListener('click', exportarParaPDFTarefas);
  }

  if (btnPdfProjetos) {
    btnPdfProjetos.addEventListener('click', exportarParaPDFProjetos);
  }

  if (btnPdfUsuarios) {
    btnPdfUsuarios.addEventListener('click', exportarParaPDFUsuarios);
  }
});

async function carregarImagemComoBase64(url) {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Erro ao carregar imagem: ${response.status}`);
    const blob = await response.blob();
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(blob);
    });
  } catch (erro) {
    console.error('Erro ao carregar logo:', erro);
    return null;
  }
}

async function adicionarLogoAoPDF(doc) {
  const logoBase64 = await carregarImagemComoBase64('/Imagens/logo_2.png');
  if (logoBase64) {
    const img = new Image();
    img.src = logoBase64;
    await new Promise(resolve => {
      img.onload = () => {
        const imgWidth = img.width * 0.264583;
        const imgHeight = img.height * 0.264583;
        doc.addImage(logoBase64, 'PNG', 10, 10, imgWidth, imgHeight);
        resolve();
      };
    });
  }
}

function adicionarCabecalho(doc, titulo) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFontSize(18);
  doc.text(titulo, pageWidth / 2, 20, { align: 'center' });

  doc.setFontSize(14);
  doc.text('Sistema de Gerenciamento de Projetos', pageWidth / 2, 27, { align: 'center' });

  doc.setFontSize(12);
  doc.text(`Emitido em: ${new Date().toLocaleString('pt-BR')}`, pageWidth / 2, 34, { align: 'center' });
}

function formatarData(data) {
  if (!data) return 'Não informado';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function calcularIdade(dataNascimento) {
  if (!dataNascimento) return 'Não informado';

  const nascimento = new Date(dataNascimento);
  if (isNaN(nascimento.getTime())) return 'Data inválida';

  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const mes = hoje.getMonth() - nascimento.getMonth();

  if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
    idade--;
  }

  return `${idade} anos`;
}

function formatarStatus(status) {
  return status === 'ativo' ? 'Ativo' : 'Inativo';
}

function formatarCPF(cpf) {
  if (!cpf) return 'Não informado';
  return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
}

// =========================
//     EXPORTAR TAREFAS
// =========================
async function exportarParaPDFTarefas() {
  try {
    const tarefas = JSON.parse(localStorage.getItem('tarefas') || '[]');
    if (!Array.isArray(tarefas) || tarefas.length === 0) {
      alert('Não há tarefas para exportar!');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');

    await adicionarLogoAoPDF(doc);
    adicionarCabecalho(doc, 'RELATÓRIO DE TAREFAS');

    const colunas = [
      { header: 'Título', dataKey: 'titulo' },
      { header: 'Descrição', dataKey: 'descricao' },
      { header: 'Status', dataKey: 'status' },
      { header: 'Prioridade', dataKey: 'prioridade' },
      { header: 'Projeto', dataKey: 'projeto' },
      { header: 'Responsável', dataKey: 'responsavel' },
      { header: 'Criação', dataKey: 'datacriacao' },
      { header: 'Conclusão', dataKey: 'dataconclusao' }
    ];

    const dados = tarefas.map(tarefa => ({
      titulo: tarefa.titulo || 'Não informado',
      descricao: tarefa.descricao || 'Não informado',
      status: tarefa.status || 'Não definido',
      prioridade: tarefa.prioridade || 'Não definida',
      projeto: tarefa.projeto || 'Sem projeto',
      responsavel: tarefa.responsavel || 'Não atribuído',
      datacriacao: formatarData(tarefa.datacriacao),
      dataconclusao: formatarData(tarefa.dataconclusao)
    }));

    doc.autoTable({
      columns: colunas,
      body: dados,
      startY: 45,
      styles: { fontSize: 10, cellPadding: 3, halign: 'center' },
      headStyles: { fillColor: '#031f31', textColor: '#ffffff', fontStyle: 'bold' },
      alternateRowStyles: { fillColor: '#f5f5f5' },
      margin: { top: 45 },
      pageBreak: 'auto'
    });

    const dataAtual = new Date().toISOString().split('T')[0];
    doc.save(`tarefas_${dataAtual}.pdf`);

  } catch (erro) {
    console.error('Erro ao gerar PDF:', erro);
    alert('Erro ao gerar PDF. Verifique o console para detalhes.');
  }
}

// =========================
//     EXPORTAR PROJETOS
// =========================
async function exportarParaPDFProjetos() {
  try {
    const projetos = JSON.parse(localStorage.getItem('projetos') || '[]');
    if (!Array.isArray(projetos) || projetos.length === 0) {
      alert('Não há projetos para exportar!');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');

    await adicionarLogoAoPDF(doc);
    adicionarCabecalho(doc, 'RELATÓRIO DE PROJETOS');

    const colunas = [
      { header: 'Nome do Projeto', dataKey: 'nome' },
      { header: 'Descrição', dataKey: 'descricao' },
      { header: 'Status', dataKey: 'status' },
      { header: 'Responsável', dataKey: 'responsavel' },
      { header: 'Criação', dataKey: 'datacriacao' },
      { header: 'Conclusão', dataKey: 'dataconclusao' }
    ];

    const dados = projetos.map(projeto => ({
      nome: projeto.nome || 'Não informado',
      descricao: projeto.descricao || 'Não informado',
      status: projeto.status || 'Não definido',
      responsavel: projeto.responsavel || 'Não atribuído',
      datacriacao: formatarData(projeto.datacriacao),
      dataconclusao: formatarData(projeto.dataconclusao)
    }));

    doc.autoTable({
      columns: colunas,
      body: dados,
      startY: 45,
      styles: { fontSize: 10, cellPadding: 3, halign: 'center' },
      headStyles: { fillColor: '#031f31', textColor: '#ffffff', fontStyle: 'bold' },
      alternateRowStyles: { fillColor: '#f5f5f5' }
    });

    const dataAtual = new Date().toISOString().split('T')[0];
    doc.save(`projetos_${dataAtual}.pdf`);

  } catch (erro) {
    console.error('Erro ao gerar PDF:', erro);
    alert('Erro ao gerar PDF. Verifique o console para detalhes.');
  }
}

// =========================
//     EXPORTAR USUÁRIOS 
// =========================
async function exportarParaPDFUsuarios() {
  try {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    if (!Array.isArray(usuarios) || usuarios.length === 0) {
      alert('Não há usuários cadastrados para exportar!');
      return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF('landscape');

    await adicionarLogoAoPDF(doc);
    adicionarCabecalho(doc, 'RELATÓRIO DE USUÁRIOS');

    const colunas = [
      { header: 'Nome', dataKey: 'nome' },
      { header: 'CPF', dataKey: 'cpf' },
      { header: 'E-mail', dataKey: 'email' },
      { header: 'Idade', dataKey: 'idade' },
      { header: 'Status', dataKey: 'status' }
    ];

    const dados = usuarios.map(usuario => ({
      nome: usuario.nome || 'Não informado',
      cpf: formatarCPF(usuario.cpf),
      email: usuario.email || 'Não informado',
      idade: calcularIdade(usuario.dataNascimento),
      status: formatarStatus(usuario.status)
    }));

    doc.autoTable({
      columns: colunas,
      body: dados,
      startY: 45,
      styles: {
        fontSize: 10,
        cellPadding: 4,
        halign: 'center',
        valign: 'middle'
      },
      columnStyles: {
        nome: { halign: 'left', cellWidth: 'auto' },
        email: { cellWidth: 'wrap' }
      },
      headStyles: {
        fillColor: '#031f31',
        textColor: '#ffffff',
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: '#f8f9fa'
      },
      didDrawPage: function (data) {
        doc.setFontSize(10);
        doc.setTextColor(100);
        doc.text(
          `Página ${data.pageNumber}`,
          doc.internal.pageSize.width - 15,
          doc.internal.pageSize.height - 10,
          { align: 'right' }
        );
      }
    });

    const dataAtual = new Date().toISOString().split('T')[0];
    doc.save(`relatorio_usuarios_${dataAtual}.pdf`);

  } catch (erro) {
    console.error('Erro ao gerar PDF:', erro);
    alert('Erro ao exportar usuários. Consulte o console para detalhes.');
  }
}
