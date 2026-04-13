class UserCreatedEvent {
  constructor(user) {
    this.name = 'UserCreatedEvent';
    this.timestamp = new Date();
    this.userId = user.id;
    this.username = user.username;
    this.email = user.email;
  }
}

module.exports = UserCreatedEvent;
