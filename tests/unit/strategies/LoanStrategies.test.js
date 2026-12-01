const { LoanDeadlineStrategy } = require('../../../src/domain/strategies/LoanDeadlineStrategy');
const { LoanStrategyFactory } = require('../../../src/domain/strategies/LoanStrategyFactory');
const {
  StudentLoanStrategy,
  DIAS_PRAZO_ALUNO,
} = require('../../../src/domain/strategies/StudentLoanStrategy');
const {
  TeacherLoanStrategy,
  DIAS_PRAZO_PROFESSOR,
} = require('../../../src/domain/strategies/TeacherLoanStrategy');
const { TIPOS_USUARIO } = require('../../../src/domain/entities/User');
const { AppError } = require('../../../src/utils/errors/AppError');

describe('Strategies de prazo (Regra 2)', () => {
  const DATA_EMPRESTIMO = new Date('2026-03-01T12:00:00Z');

  it('aluno tem 7 dias de prazo', () => {
    expect(DIAS_PRAZO_ALUNO).toBe(7);
    expect(new StudentLoanStrategy().calcularDataDevolucao(DATA_EMPRESTIMO)).toEqual(
      new Date('2026-03-08T12:00:00Z')
    );
  });

  it('professor tem 14 dias de prazo', () => {
    expect(DIAS_PRAZO_PROFESSOR).toBe(14);
    expect(new TeacherLoanStrategy().calcularDataDevolucao(DATA_EMPRESTIMO)).toEqual(
      new Date('2026-03-15T12:00:00Z')
    );
  });

  it('nao altera a data recebida', () => {
    const data = new Date(DATA_EMPRESTIMO);
    new StudentLoanStrategy().calcularDataDevolucao(data);
    expect(data).toEqual(DATA_EMPRESTIMO);
  });

  it('a estrategia abstrata exige que o prazo seja implementado', () => {
    expect(() => new LoanDeadlineStrategy().calcularDataDevolucao()).toThrow(AppError);
  });
});

describe('LoanStrategyFactory (Factory Method)', () => {
  it('cria a estrategia de aluno para ALUNO', () => {
    expect(LoanStrategyFactory.create(TIPOS_USUARIO.ALUNO)).toBeInstanceOf(StudentLoanStrategy);
  });

  it('cria a estrategia de professor para PROFESSOR', () => {
    expect(LoanStrategyFactory.create(TIPOS_USUARIO.PROFESSOR)).toBeInstanceOf(TeacherLoanStrategy);
  });

  it('toda estrategia criada respeita o contrato LoanDeadlineStrategy (LSP)', () => {
    for (const tipo of Object.values(TIPOS_USUARIO)) {
      expect(LoanStrategyFactory.create(tipo)).toBeInstanceOf(LoanDeadlineStrategy);
    }
  });

  it('lanca 400 para tipo desconhecido', () => {
    expect(() => LoanStrategyFactory.create('VISITANTE')).toThrow(AppError);
    expect(() => LoanStrategyFactory.create('VISITANTE')).toThrow(/VISITANTE/);
  });
});
