class User {
  constructor({ id, username, nickname, passwordHash, email, phone, avatar, roleId, status, lastLoginAt, createdAt, updatedAt }) {
    this.id = id;
    this.username = username;
    this.nickname = nickname;
    this.passwordHash = passwordHash;
    this.email = email;
    this.phone = phone;
    this.avatar = avatar;
    this.roleId = roleId;
    this.status = status !== undefined ? status : 1;
    this.lastLoginAt = lastLoginAt;
    this.createdAt = createdAt || new Date();
    this.updatedAt = updatedAt || new Date();
    this._domainEvents = [];
  }

  addDomainEvent(event) {
    this._domainEvents.push(event);
  }

  clearDomainEvents() {
    this._domainEvents = [];
  }

  changePassword(newPasswordHash) {
    this.passwordHash = newPasswordHash;
    this.updatedAt = new Date();
    // emit PasswordChangedEvent here if needed
  }

  updateProfile(nickname, avatar) {
    this.nickname = nickname || this.nickname;
    this.avatar = avatar || this.avatar;
    this.updatedAt = new Date();
  }

  disable() {
    this.status = 0;
    this.updatedAt = new Date();
  }
}

module.exports = User;
