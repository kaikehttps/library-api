const { AppError } = require('../../../utils/errors/AppError');

/** Busca um usuario pelo id (404 se nao existir). */
class GetUserByIdUseCase {
  constructor({ userRepository }) {
    this.userRepository = userRepository;
  }

  async execute(id) {
    const usuario = await this.userRepository.findById(id);
    if (!usuario) {
      throw new AppError('Usuario nao encontrado.', 404);
    }
    return usuario;
  }
}

module.exports = { GetUserByIdUseCase };
