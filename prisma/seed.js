const prisma = require('../src/infrastructure/database/prisma');
const catalogo = require('./catalogo');
const { TIPOS_USUARIO } = require('../src/domain/entities/User');
const { STATUS_EMPRESTIMO } = require('../src/domain/entities/Loan');
const { LoanStrategyFactory } = require('../src/domain/strategies/LoanStrategyFactory');

/**
 * Seed de demonstracao.
 *
 * Objetivo: deixar o banco em um estado que permita demonstrar TODAS as regras
 * de negocio na apresentacao, sem precisar cadastrar nada na mao.
 *
 * Repare que o seed usa a MESMA Factory + Strategy da aplicacao para calcular
 * as datas previstas de devolucao. Se o prazo do professor mudar de 14 para 20
 * dias, muda em um lugar so e o seed acompanha automaticamente.
 */

/** Helper: data deslocada em N dias a partir de hoje (negativo = passado). */
function diasAPartirDeHoje(dias) {
  const data = new Date();
  data.setDate(data.getDate() + dias);
  return data;
}

async function limparBanco() {
  // A ordem importa por causa das chaves estrangeiras: emprestimos primeiro.
  await prisma.loan.deleteMany();
  await prisma.user.deleteMany();
  await prisma.book.deleteMany();
}

async function main() {
  console.log('Limpando o banco...');
  await limparBanco();

  console.log('Cadastrando livros...');
  // Catalogo (com sinopse de cada livro) em prisma/catalogo.js.
  // As posicoes 0 a 4 sao usadas nas demonstracoes mais abaixo.
  const livros = [];
  for (const dados of catalogo) {
    livros.push(
      await prisma.book.create({
        data: {
          ...dados,
          quantidadeDisponivel: dados.quantidadeDisponivel ?? dados.quantidadeTotal,
        },
      })
    );
  }

  console.log('Cadastrando usuarios...');
  const [aluno, professor, alunoAtrasado] = await Promise.all([
    prisma.user.create({
      data: {
        nome: 'Ana Souza',
        matricula: '2024001',
        email: 'ana.souza@universidade.edu.br',
        tipo: TIPOS_USUARIO.ALUNO,
      },
    }),
    prisma.user.create({
      data: {
        nome: 'Carlos Pereira',
        matricula: '2024002',
        email: 'carlos.pereira@universidade.edu.br',
        tipo: TIPOS_USUARIO.PROFESSOR,
      },
    }),
    prisma.user.create({
      data: {
        nome: 'Bruno Lima',
        matricula: '2024003',
        email: 'bruno.lima@universidade.edu.br',
        tipo: TIPOS_USUARIO.ALUNO,
      },
    }),
  ]);

  await prisma.user.createMany({
    data: [
      {
        nome: 'Marina Costa',
        matricula: '2024004',
        email: 'marina.costa@universidade.edu.br',
        tipo: TIPOS_USUARIO.ALUNO,
      },
      {
        nome: 'Helena Duarte',
        matricula: '2024005',
        email: 'helena.duarte@universidade.edu.br',
        tipo: TIPOS_USUARIO.PROFESSOR,
      },
    ],
  });

  console.log('Cadastrando emprestimos...');

  // Emprestimo ATIVO de um aluno (prazo de 7 dias calculado pela Strategy).
  const estrategiaAluno = LoanStrategyFactory.create(aluno.tipo);
  const hoje = new Date();
  await prisma.loan.create({
    data: {
      livroId: livros[0].id,
      usuarioId: aluno.id,
      dataEmprestimo: hoje,
      dataDevolucaoPrevista: estrategiaAluno.calcularDataDevolucao(hoje),
      status: STATUS_EMPRESTIMO.ATIVO,
    },
  });
  await prisma.book.update({
    where: { id: livros[0].id },
    data: { quantidadeDisponivel: { decrement: 1 } },
  });

  // Emprestimo ATRASADO: emprestado ha 20 dias, prazo de aluno (7 dias) ja venceu.
  // Serve para demonstrar as REGRAS 3 e 8 -> este usuario nao consegue pegar
  // um novo livro emprestado.
  const dataEmprestimoAntigo = diasAPartirDeHoje(-20);
  await prisma.loan.create({
    data: {
      livroId: livros[1].id,
      usuarioId: alunoAtrasado.id,
      dataEmprestimo: dataEmprestimoAntigo,
      dataDevolucaoPrevista: estrategiaAluno.calcularDataDevolucao(dataEmprestimoAntigo),
      status: STATUS_EMPRESTIMO.ATIVO,
    },
  });
  await prisma.book.update({
    where: { id: livros[1].id },
    data: { quantidadeDisponivel: { decrement: 1 } },
  });

  console.log('\nSeed concluido com sucesso!');
  console.log('----------------------------------------------------');
  console.log(`Livros cadastrados ....: ${livros.length}`);
  console.log(`Aluno em dia ..........: id=${aluno.id} (${aluno.nome})`);
  console.log(`Professor .............: id=${professor.id} (${professor.nome})`);
  console.log(`Aluno com atraso ......: id=${alunoAtrasado.id} (${alunoAtrasado.nome})`);
  console.log(`Livro sem estoque .....: id=${livros[4].id} (${livros[4].titulo})`);
  console.log('----------------------------------------------------');
}

main()
  .catch((erro) => {
    console.error('Erro ao executar o seed:', erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
