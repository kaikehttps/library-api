const { Loan, STATUS_EMPRESTIMO } = require('../../../src/domain/entities/Loan');
const { AppError } = require('../../../src/utils/errors/AppError');

describe('Loan', () => {
  const PREVISTA = new Date('2026-03-08T12:00:00Z');
  const ANTES_DO_PRAZO = new Date('2026-03-05T12:00:00Z');
  const TRES_DIAS_DEPOIS = new Date('2026-03-11T12:00:00Z');

  function criarEmprestimo(dados = {}) {
    return new Loan({
      livroId: 1,
      usuarioId: 1,
      dataEmprestimo: new Date('2026-03-01T12:00:00Z'),
      dataDevolucaoPrevista: PREVISTA,
      ...dados,
    });
  }

  it('aceita datas em texto (JSON) e converte para Date', () => {
    const emprestimo = criarEmprestimo({ dataDevolucaoPrevista: '2026-03-08T12:00:00Z' });
    expect(emprestimo.dataDevolucaoPrevista).toEqual(PREVISTA);
  });

  describe('atraso (Regra 8)', () => {
    it('esta ATIVO dentro do prazo', () => {
      const emprestimo = criarEmprestimo();
      expect(emprestimo.estaAtrasado(ANTES_DO_PRAZO)).toBe(false);
      expect(emprestimo.statusAtual(ANTES_DO_PRAZO)).toBe(STATUS_EMPRESTIMO.ATIVO);
      expect(emprestimo.diasDeAtraso(ANTES_DO_PRAZO)).toBe(0);
    });

    it('passa a ser ATRASADO depois da data prevista', () => {
      const emprestimo = criarEmprestimo();
      expect(emprestimo.estaAtrasado(TRES_DIAS_DEPOIS)).toBe(true);
      expect(emprestimo.statusAtual(TRES_DIAS_DEPOIS)).toBe(STATUS_EMPRESTIMO.ATRASADO);
      expect(emprestimo.diasDeAtraso(TRES_DIAS_DEPOIS)).toBe(3);
    });

    it('emprestimo devolvido nunca esta atrasado', () => {
      const emprestimo = criarEmprestimo().devolver(TRES_DIAS_DEPOIS);
      expect(emprestimo.estaAtrasado(TRES_DIAS_DEPOIS)).toBe(false);
      expect(emprestimo.statusAtual(TRES_DIAS_DEPOIS)).toBe(STATUS_EMPRESTIMO.DEVOLVIDO);
    });
  });

  describe('devolver (Regra 7)', () => {
    it('registra a data real e muda o status para DEVOLVIDO', () => {
      const emprestimo = criarEmprestimo().devolver(ANTES_DO_PRAZO);
      expect(emprestimo.status).toBe(STATUS_EMPRESTIMO.DEVOLVIDO);
      expect(emprestimo.dataDevolucaoReal).toEqual(ANTES_DO_PRAZO);
    });

    it('nao permite devolver duas vezes', () => {
      const emprestimo = criarEmprestimo().devolver();
      expect(() => emprestimo.devolver()).toThrow(AppError);
      expect(() => emprestimo.devolver()).toThrow(/ja foi devolvido/);
    });
  });
});
