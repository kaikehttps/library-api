/**
 * Catalogo de demonstracao usado pelo seed.
 *
 * Regras deste catalogo:
 * - Uma unica edicao de cada livro (sem repetir o mesmo titulo em outro idioma).
 * - So entram livros que tem CAPA e CONTRACAPA reais encontradas pelo ISBN
 *   (capa: Open Library; contracapa: Google Books). Cada ISBN foi conferido
 *   a mao: titulo, edicao e imagens.
 * - Os 5 primeiros livros mantem a posicao: o seed usa eles para demonstrar as
 *   regras de negocio (o 5o nao tem exemplar disponivel -> REGRA 4).
 * - As sinopses sao textos curtos escritos para este projeto; no front elas
 *   aparecem na contracapa gerada quando nao ha imagem real do verso.
 */
const ENG = 'Engenharia de Software';
const ALG = 'Algoritmos';
const LANG = 'Linguagens';
const BASE = 'Fundamentos';
const DADOS = 'Dados e Sistemas';
const MANGA = 'Mangá';

module.exports = [
  // ---- Posicoes 0 a 4: usadas nas demonstracoes do seed ----
  {
    titulo: 'Domain-Driven Design',
    autor: 'Eric Evans',
    isbn: '9780321125217',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Apresenta o projeto orientado ao domínio: linguagem ubíqua, entidades, agregados e contextos delimitados para enfrentar a complexidade de sistemas com regras de negócio ricas.',
  },
  {
    titulo: 'Test-Driven Development: By Example',
    autor: 'Kent Beck',
    isbn: '9780321146533',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Apresenta o desenvolvimento guiado por testes na prática: o ciclo vermelho, verde e refatorar, com exemplos de código passo a passo.',
  },
  {
    titulo: 'Patterns of Enterprise Application Architecture',
    autor: 'Martin Fowler',
    isbn: '9780321127426',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Catálogo de padrões para aplicações corporativas: camada de domínio, mapeamento objeto-relacional, controladores web e concorrência.',
  },
  {
    titulo: 'Head First Design Patterns',
    autor: 'Eric Freeman, Elisabeth Robson',
    isbn: '9781492078005',
    categoria: ENG,
    quantidadeTotal: 3,
    sinopse:
      'Introdução visual e bem-humorada aos padrões de projeto, com exercícios, diagramas e histórias que ajudam a entender Strategy, Observer, Decorator e outros.',
  },
  {
    // Sem exemplar disponivel: demonstra a REGRA 4 (409).
    titulo: 'The Mythical Man-Month',
    autor: 'Frederick P. Brooks Jr.',
    isbn: '9780201835953',
    categoria: ENG,
    quantidadeTotal: 1,
    quantidadeDisponivel: 0,
    sinopse:
      'Ensaios sobre gerenciar projetos de software, a partir da experiência com o OS/360. Origem da Lei de Brooks: adicionar gente a um projeto atrasado o atrasa ainda mais.',
  },

  // ---- Engenharia de software ----
  {
    titulo: 'Refactoring to Patterns',
    autor: 'Joshua Kerievsky',
    isbn: '9780321213358',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Mostra como unir refatoração e padrões de projeto: evoluir um código simples, passo a passo, até padrões como Composite, Strategy e Template Method, quando fizerem sentido.',
  },
  {
    titulo: 'Agile Software Development, Principles, Patterns, and Practices',
    autor: 'Robert C. Martin',
    isbn: '9780135974445',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Princípios, padrões e práticas ágeis: os princípios SOLID, padrões de projeto e estudos de caso para construir software flexível e fácil de manter.',
  },
  {
    titulo: 'Release It!',
    autor: 'Michael T. Nygard',
    isbn: '9781680502398',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Como projetar sistemas prontos para produção: padrões de estabilidade e antipadrões que explicam por que sistemas falham e como evitar.',
  },
  {
    titulo: 'Software Engineering at Google',
    autor: 'Titus Winters, Tom Manshreck, Hyrum Wright',
    isbn: '9781492082798',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Lições da experiência do Google em manter software por décadas: cultura de equipe, processos, ferramentas, testes e revisão de código em grande escala.',
  },
  {
    titulo: 'Peopleware',
    autor: 'Tom DeMarco, Timothy Lister',
    isbn: '9780932633439',
    categoria: ENG,
    quantidadeTotal: 2,
    sinopse:
      'Defende que os maiores desafios do software são humanos, não técnicos: equipes, ambiente de trabalho, produtividade e gestão de pessoas em projetos.',
  },
  {
    titulo: 'SQL Antipatterns',
    autor: 'Bill Karwin',
    isbn: '9781934356555',
    categoria: DADOS,
    quantidadeTotal: 2,
    sinopse:
      'Catálogo dos erros mais comuns ao projetar e consultar bancos de dados SQL, com o motivo de cada um e a solução recomendada.',
  },

  // ---- Algoritmos e fundamentos ----
  {
    titulo: 'Programming Pearls',
    autor: 'Jon Bentley',
    isbn: '9780201657883',
    categoria: ALG,
    quantidadeTotal: 2,
    sinopse:
      'Reúne colunas sobre resolver problemas de programação com criatividade: projeto de algoritmos, estimativas e código enxuto e correto.',
  },
  {
    titulo: 'Concrete Mathematics',
    autor: 'Ronald L. Graham, Donald E. Knuth, Oren Patashnik',
    isbn: '9780201558029',
    categoria: BASE,
    quantidadeTotal: 1,
    sinopse:
      'A matemática por trás da computação: somatórios, recorrências, funções geradoras e análise de algoritmos, por Graham, Knuth e Patashnik.',
  },
  {
    titulo: 'Code: The Hidden Language of Computer Hardware and Software',
    autor: 'Charles Petzold',
    isbn: '9780735611313',
    categoria: BASE,
    quantidadeTotal: 2,
    sinopse:
      'Mostra como os computadores funcionam, partindo de códigos simples como Braille e Morse até portas lógicas, memória e processadores.',
  },
  {
    titulo: 'Compilers: Principles, Techniques, and Tools',
    autor: 'Alfred V. Aho, Monica S. Lam, Ravi Sethi, Jeffrey D. Ullman',
    isbn: '9780321486813',
    categoria: BASE,
    quantidadeTotal: 1,
    sinopse:
      'O "Livro do Dragão": teoria e prática da construção de compiladores — análise léxica e sintática, geração e otimização de código.',
  },
  {
    titulo: 'The Little Schemer',
    autor: 'Daniel P. Friedman, Matthias Felleisen',
    isbn: '9780262560993',
    categoria: BASE,
    quantidadeTotal: 2,
    sinopse:
      'Ensina recursão e pensamento funcional por perguntas e respostas curtas, usando a linguagem Scheme.',
  },

  // ---- Linguagens ----
  {
    titulo: 'Fluent Python',
    autor: 'Luciano Ramalho',
    isbn: '9781492056355',
    categoria: LANG,
    quantidadeTotal: 3,
    sinopse:
      'Aprofunda o uso de Python "pythônico": estruturas de dados, funções como objetos, orientação a objetos, programação assíncrona e metaprogramação.',
  },
  {
    titulo: 'The C Programming Language',
    autor: 'Brian W. Kernighan, Dennis M. Ritchie',
    isbn: '9780131103627',
    categoria: LANG,
    quantidadeTotal: 2,
    sinopse:
      'O livro de Kernighan e Ritchie, criadores da linguagem: apresentação concisa de C e de seus recursos, referência para gerações de programadores.',
  },
  {
    titulo: 'Expert C Programming',
    autor: 'Peter van der Linden',
    isbn: '9780131774292',
    categoria: LANG,
    quantidadeTotal: 2,
    sinopse:
      'Segredos e armadilhas da linguagem C — ponteiros, declarações, memória e o comportamento real dos compiladores — explicados com humor.',
  },
  {
    titulo: 'Head First Java',
    autor: 'Kathy Sierra, Bert Bates',
    isbn: '9780596009205',
    categoria: LANG,
    quantidadeTotal: 3,
    sinopse:
      'Introdução visual à programação em Java, com quebra-cabeças e exercícios que ensinam objetos, classes, coleções e exceções de forma leve.',
  },

  // ---- Mangas ----
  {
    titulo: 'Dragon Ball, Vol. 1',
    autor: 'Akira Toriyama',
    isbn: '9781569319208',
    categoria: MANGA,
    quantidadeTotal: 3,
    sinopse:
      'Começa a jornada de Goku, um garoto com cauda de macaco e força fora do comum, que conhece Bulma e parte em busca das sete Esferas do Dragão.',
  },
  {
    titulo: 'Naruto, Vol. 1',
    autor: 'Masashi Kishimoto',
    isbn: '9781569319000',
    categoria: MANGA,
    quantidadeTotal: 2,
    sinopse:
      'Naruto Uzumaki, jovem ninja barulhento e solitário, sonha em se tornar Hokage, o líder da vila. Primeiro volume da série de Masashi Kishimoto.',
  },
  {
    titulo: 'Bleach, Vol. 1: Strawberry and the Soul Reapers',
    autor: 'Tite Kubo',
    isbn: '9781591164418',
    categoria: MANGA,
    quantidadeTotal: 2,
    sinopse:
      'Ichigo Kurosaki, um adolescente que enxerga fantasmas, ganha os poderes de uma Shinigami e passa a proteger os vivos de espíritos malignos, os Hollows.',
  },
];
