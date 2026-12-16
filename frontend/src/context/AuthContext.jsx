import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const TOKEN_STORAGE_KEY = 'JWT_TOKEN';

const AuthContext = createContext(null);

function parseJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function getValidStoredToken() {
  const stored = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (!stored) return null;
  const payload = parseJwtPayload(stored);
  if (payload?.exp && payload.exp * 1000 <= Date.now()) {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    return null;
  }
  return stored;
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getValidStoredToken());

  const setAuthToken = useCallback((newToken) => {
    if (newToken) {
      localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
      setToken(newToken);
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setToken(null);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
  }, []);

  const username = useMemo(() => {
    if (!token) return null;
    return parseJwtPayload(token)?.sub ?? null;
  }, [token]);

  const value = useMemo(
    () => ({
      token,
      username,
      isAuthenticated: Boolean(token),
      setToken: setAuthToken,
      logout,
    }),
    [token, username, setAuthToken, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
