class UserRepository {
  async save(_user) { throw new Error('Not implemented'); }
  async findById(_id) { throw new Error('Not implemented'); }
  async findByUsername(_username) { throw new Error('Not implemented'); }
  async delete(_id) { throw new Error('Not implemented'); }
  async findAll(_skip, _take) { throw new Error('Not implemented'); }
}

module.exports = UserRepository;
