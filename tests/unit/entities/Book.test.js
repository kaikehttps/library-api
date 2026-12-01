const { Book } = require('../../../src/domain/entities/Book');
const { AppError } = require('../../../src/utils/errors/AppError');

function criarLivro(dados = {}) {
  return new Book({
    titulo: 'Livro',
    autor: 'Autor',
    isbn: '123',
    categoria: 'Categoria',
    quantidadeTotal: 2,
    ...dados,
  });
}

describe('Book', () => {
  it('livro novo comeca com todos os exemplares disponiveis', () => {
    expect(criarLivro({ quantidadeTotal: 4 }).quantidadeDisponivel).toBe(4);
  });

  describe('emprestarExemplar (Regras 4 e 5)', () => {
    it('diminui em 1 a quantidade disponivel', () => {
      const livro = criarLivro();
      livro.emprestarExemplar();
      expect(livro.quantidadeDisponivel).toBe(1);
    });

    it('lanca 409 quando nao ha exemplar disponivel', () => {
      const livro = criarLivro({ quantidadeDisponivel: 0 });
      expect(livro.temExemplarDisponivel()).toBe(false);
      expect(() => livro.emprestarExemplar()).toThrow(AppError);
      expect(() => livro.emprestarExemplar()).toThrow(/Nao ha exemplares/);
    });
  });

  describe('devolverExemplar (Regra 6)', () => {
    it('aumenta em 1 a quantidade disponivel', () => {
      const livro = criarLivro({ quantidadeDisponivel: 1 });
      livro.devolverExemplar();
      expect(livro.quantidadeDisponivel).toBe(2);
    });

    it('nunca ultrapassa a quantidade total', () => {
      const livro = criarLivro();
      expect(() => livro.devolverExemplar()).toThrow(AppError);
    });
  });

  describe('alterarQuantidadeTotal', () => {
    it('mantem os emprestados e recalcula os disponiveis', () => {
      const livro = criarLivro({ quantidadeTotal: 5, quantidadeDisponivel: 3 });
      livro.alterarQuantidadeTotal(4);
      expect(livro.quantidadeTotal).toBe(4);
      expect(livro.quantidadeDisponivel).toBe(2);
    });

    it('nao permite reduzir abaixo do numero de exemplares emprestados', () => {
      const livro = criarLivro({ quantidadeTotal: 5, quantidadeDisponivel: 2 });
      expect(() => livro.alterarQuantidadeTotal(2)).toThrow(/3 ainda estao emprestados/);
    });
  });
});
