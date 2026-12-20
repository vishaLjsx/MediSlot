import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem('medislot_token')) return setLoading(false);
    api('/auth/me')
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem('medislot_token'))
      .finally(() => setLoading(false));
  }, []);

  const saveSession = ({ token, user }) => {
    localStorage.setItem('medislot_token', token);
    setUser(user);
    return user;
  };

  const login = (email, password) => api('/auth/login', { method: 'POST', body: { email, password } }).then(saveSession);
  const register = (payload) => api('/auth/register', { method: 'POST', body: payload }).then(saveSession);
  const logout = () => {
    localStorage.removeItem('medislot_token');
    setUser(null);
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
