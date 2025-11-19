import { User, UserRole } from '../types';

const USERS_KEY = 'dtech_invoice_users';
const SESSION_KEY = 'dtech_invoice_session';

const DEFAULT_ADMIN: User = {
  username: 'admin',
  password: 'password123',
  role: UserRole.ADMIN
};

export const authService = {
  init: () => {
    if (!localStorage.getItem(USERS_KEY)) {
      localStorage.setItem(USERS_KEY, JSON.stringify([DEFAULT_ADMIN]));
    }
  },

  login: (username: string, password: string): User | null => {
    authService.init(); // Ensure data exists
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    const user = users.find((u: User) => u.username === username && u.password === password);
    if (user) {
      const { password, ...safeUser } = user;
      localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
      return safeUser;
    }
    return null;
  },

  logout: () => {
    localStorage.removeItem(SESSION_KEY);
  },

  getCurrentUser: (): User | null => {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  },

  getUsers: (): User[] => {
    authService.init();
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    return users.map(({ password, ...u }: any) => u);
  },

  createUser: (user: User): boolean => {
    authService.init();
    const users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    if (users.find((u: User) => u.username === user.username)) {
      return false;
    }
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  },

  deleteUser: (username: string): void => {
    let users = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
    // Prevent deleting the last admin or yourself usually, but for now simple delete
    if (username === 'admin') return; // Protect default admin
    users = users.filter((u: User) => u.username !== username);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }
};