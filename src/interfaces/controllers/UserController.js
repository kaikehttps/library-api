const { parseId } = require('./parseId');

/** Controller de usuarios: traduz HTTP <-> Use Case, sem regra de negocio. */
class UserController {
  constructor({ createUser, listUsers, getUserById, updateUser, deleteUser }) {
    this.createUser = createUser;
    this.listUsers = listUsers;
    this.getUserById = getUserById;
    this.updateUser = updateUser;
    this.deleteUser = deleteUser;
  }

  async create(req, res) {
    const usuario = await this.createUser.execute(req.body);
    res.status(201).json(usuario);
  }

  async list(req, res) {
    res.json(await this.listUsers.execute());
  }

  async getById(req, res) {
    res.json(await this.getUserById.execute(parseId(req.params.id)));
  }

  async update(req, res) {
    res.json(await this.updateUser.execute(parseId(req.params.id), req.body));
  }

  async delete(req, res) {
    await this.deleteUser.execute(parseId(req.params.id));
    res.status(204).send();
  }
}

module.exports = { UserController };
