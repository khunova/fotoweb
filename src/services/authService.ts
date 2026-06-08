const AUTH_KEY = 'lucie_photography_auth';
const DEFAULT_PASSWORD = 'lucie2026';

export const checkPassword = (password: string): boolean => {
  if (password === DEFAULT_PASSWORD) {
    sessionStorage.setItem(AUTH_KEY, 'true');
    return true;
  }
  return false;
};

export const isAuthenticated = (): boolean => {
  return sessionStorage.getItem(AUTH_KEY) === 'true';
};

export const logout = (): void => {
  sessionStorage.removeItem(AUTH_KEY);
};
