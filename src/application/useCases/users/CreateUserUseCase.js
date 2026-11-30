const { User, TIPOS_USUARIO_VALIDOS } = require('../../../domain/entities/User');
const { AppError } = require('../../../utils/errors/AppError');

/** Cadastra um usuario (aluno ou professor). Matricula e e-mail sao unicos. */
class CreateUserUseCase {
  constructor({ userRepository }) {
    this.userRepository = userRepository;
  }

  async execute({ nome, matricula, email, tipo }) {
    if (!TIPOS_USUARIO_VALIDOS.includes(tipo)) {
      throw new AppError(
        `Tipo de usuario invalido. Use: ${TIPOS_USUARIO_VALIDOS.join(', ')}.`,
        400
      );
    }

    if (await this.userRepository.findByMatricula(matricula)) {
      throw new AppError(`Ja existe um usuario com a matricula ${matricula}.`, 409);
    }

    if (await this.userRepository.findByEmail(email)) {
      throw new AppError(`Ja existe um usuario com o e-mail ${email}.`, 409);
    }

    const usuario = new User({ nome, matricula, email, tipo });
    return this.userRepository.create(usuario);
  }
}

module.exports = { CreateUserUseCase };
