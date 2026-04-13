const User = require('../../../src/domain/entities/User');

describe('User Entity', () => {
  it('should initialize with default values', () => {
    const user = new User({ username: 'test' });
    expect(user.status).toBe(1);
    expect(user.createdAt).toBeInstanceOf(Date);
    expect(user._domainEvents).toEqual([]);
  });

  it('should add domain events', () => {
    const user = new User({ username: 'test' });
    user.addDomainEvent({ type: 'test' });
    expect(user._domainEvents.length).toBe(1);
    user.clearDomainEvents();
    expect(user._domainEvents.length).toBe(0);
  });

  it('should update profile', () => {
    const user = new User({ username: 'test', nickname: 'old' });
    user.updateProfile('newNick', 'newAvatar');
    expect(user.nickname).toBe('newNick');
    expect(user.avatar).toBe('newAvatar');
  });

  it('should disable user', () => {
    const user = new User({ username: 'test' });
    user.disable();
    expect(user.status).toBe(0);
  });

  it('should change password', () => {
    const user = new User({ username: 'test', passwordHash: 'old' });
    user.changePassword('new');
    expect(user.passwordHash).toBe('new');
  });
});