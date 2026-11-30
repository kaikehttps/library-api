const { AppError } = require('../../../utils/errors/AppError');

/** Remove um usuario. Usuario com emprestimos registrados nao pode ser apagado (409). */
class DeleteUserUseCase {
  constructor({ userRepository, loanRepository }) {
    this.userRepository = userRepository;
    this.loanRepository = loanRepository;
  }

  async execute(id) {
    const usuario = await this.userRepository.findById(id);
    if (!usuario) {
      throw new AppError('Usuario nao encontrado.', 404);
    }

    if (await this.loanRepository.existsByUsuarioId(id)) {
      throw new AppError(
        'Nao e possivel remover um usuario que possui emprestimos registrados.',
        409
      );
    }

    await this.userRepository.delete(id);
  }
}

module.exports = { DeleteUserUseCase };
