const { TIPOS_USUARIO_VALIDOS } = require('../../../domain/entities/User');
const { AppError } = require('../../../utils/errors/AppError');

/**
 * Atualiza os dados de um usuario. Apenas os campos enviados sao alterados.
 *
 * Mudar o tipo (ALUNO <-> PROFESSOR) afeta somente emprestimos futuros:
 * a data prevista dos emprestimos ja feitos nao e recalculada.
 */
class UpdateUserUseCase {
  constructor({ userRepository }) {
    this.userRepository = userRepository;
  }

  async execute(id, { nome, matricula, email, tipo }) {
    const usuario = await this.userRepository.findById(id);
    if (!usuario) {
      throw new AppError('Usuario nao encontrado.', 404);
    }

    if (tipo !== undefined) {
      if (!TIPOS_USUARIO_VALIDOS.includes(tipo)) {
        throw new AppError(
          `Tipo de usuario invalido. Use: ${TIPOS_USUARIO_VALIDOS.join(', ')}.`,
          400
        );
      }
      usuario.tipo = tipo;
    }

    if (matricula !== undefined && matricula !== usuario.matricula) {
      if (await this.userRepository.findByMatricula(matricula)) {
        throw new AppError(`Ja existe um usuario com a matricula ${matricula}.`, 409);
      }
      usuario.matricula = matricula;
    }

    if (email !== undefined && email !== usuario.email) {
      if (await this.userRepository.findByEmail(email)) {
        throw new AppError(`Ja existe um usuario com o e-mail ${email}.`, 409);
      }
      usuario.email = email;
    }

    if (nome !== undefined) usuario.nome = nome;

    return this.userRepository.update(usuario);
  }
}

module.exports = { UpdateUserUseCase };
