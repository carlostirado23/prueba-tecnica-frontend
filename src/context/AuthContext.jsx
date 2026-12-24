import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';

const TOKEN_KEY = 'jwt_token';
const ADMIN_KEY = 'admin_key';
const EXPIRED_FLAG = 'session_expired';

export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

function decodeToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));
    if (!payload.exp || payload.exp * 1000 <= Date.now()) return null;
    return { cedula: payload.cedula, token, expiresAt: payload.exp * 1000 };
  } catch {
    return null;
  }
}

function readStoredUser() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  const user = decodeToken(token);
  if (!user) localStorage.removeItem(TOKEN_KEY);
  return user;
}

/** Lee (una sola vez) si la sesión anterior terminó por expiración. */
export function consumeSessionExpired() {
  const expired = sessionStorage.getItem(EXPIRED_FLAG) === '1';
  sessionStorage.removeItem(EXPIRED_FLAG);
  return expired;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  // La clave de administrador vive solo mientras dure la pestaña.
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem(ADMIN_KEY));

  const login = useCallback((token) => {
    const next = decodeToken(token);
    if (!next) return false;
    localStorage.setItem(TOKEN_KEY, token);
    setUser(next);
    return true;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const expireSession = useCallback(() => {
    sessionStorage.setItem(EXPIRED_FLAG, '1');
    logout();
  }, [logout]);

  // Cierra la sesión justo cuando vence el token.
  useEffect(() => {
    if (!user) return undefined;
    const ms = Math.min(user.expiresAt - Date.now(), 2 ** 31 - 1);
    const timer = setTimeout(expireSession, Math.max(ms, 0));
    return () => clearTimeout(timer);
  }, [user, expireSession]);

  // Petición autenticada del paciente: si el backend responde 401, la sesión se da por vencida.
  const token = user?.token;
  const request = useCallback(
    async (path, options) => {
      try {
        return await api(path, { ...options, token });
      } catch (e) {
        if (e.status === 401) expireSession();
        throw e;
      }
    },
    [token, expireSession],
  );

  const loginAdmin = useCallback((key) => {
    sessionStorage.setItem(ADMIN_KEY, key);
    setAdminKey(key);
  }, []);

  const logoutAdmin = useCallback(() => {
    sessionStorage.removeItem(ADMIN_KEY);
    setAdminKey(null);
  }, []);

  const value = useMemo(
    () => ({ user, login, logout, request, adminKey, loginAdmin, logoutAdmin }),
    [user, login, logout, request, adminKey, loginAdmin, logoutAdmin],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
