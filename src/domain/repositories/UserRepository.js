const { AppError } = require('../../utils/errors/AppError');

/**
 * REPOSITORY - abstracao (contrato) do repositorio de usuarios.
 *
 * DIP: os Use Cases dependem desta classe, e a infraestrutura a implementa
 * (PrismaUserRepository). Todos os metodos trabalham com a entidade User.
 */
class UserRepository {
  /** @returns {Promise<import('../entities/User').User[]>} */
  async findAll() {
    throw new AppError('findAll() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/User').User|null>} */
  async findById(_id) {
    throw new AppError('findById() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/User').User|null>} */
  async findByMatricula(_matricula) {
    throw new AppError('findByMatricula() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/User').User|null>} */
  async findByEmail(_email) {
    throw new AppError('findByEmail() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/User').User>} usuario criado, com id. */
  async create(_user) {
    throw new AppError('create() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<import('../entities/User').User>} usuario atualizado. */
  async update(_user) {
    throw new AppError('update() deve ser implementado pelo repositorio concreto.', 500);
  }

  /** @returns {Promise<void>} */
  async delete(_id) {
    throw new AppError('delete() deve ser implementado pelo repositorio concreto.', 500);
  }
}

module.exports = { UserRepository };
