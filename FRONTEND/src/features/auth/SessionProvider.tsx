import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  apiClient,
  clearAuthToken,
  getAuthToken,
  SESSION_EXPIRED_EVENT,
  setAuthToken,
} from '../../shared/api/client';
import type { UsuarioAutenticado } from '../../shared/api/types';

const USER_STORAGE_KEY = 'reservas.customer-user';
const REFRESH_COOLDOWN_MS = 3_000;

interface PerfilClienteResponse {
  id: string;
  nombre: string;
  correo: string;
  telefono: string;
  fotoPerfilUrl: string | null;
}

export interface SessionContextValue {
  user: UsuarioAutenticado | null;
  sessionNotice: string | null;
  login: (token: string, usuario: UsuarioAutenticado) => void;
  logout: () => void;
  clearSessionNotice: () => void;
  refreshProfile: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

function readStoredUser(): UsuarioAutenticado | null {
  if (typeof window === 'undefined') return null;

  const token = getAuthToken();
  if (!token) {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }

  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UsuarioAutenticado;
    return parsed?.id && parsed?.correo ? parsed : null;
  } catch {
    window.localStorage.removeItem(USER_STORAGE_KEY);
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UsuarioAutenticado | null>(readStoredUser);
  const [sessionNotice, setSessionNotice] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const userRef = useRef<UsuarioAutenticado | null>(user);
  const inFlightRef = useRef(false);
  const lastSyncAtRef = useRef(0);

  userRef.current = user;

  const refreshProfile = useCallback(async () => {
    const token = getAuthToken();
    const activeUser = userRef.current;
    if (!token || !activeUser || activeUser.rol !== 'CLIENTE' || inFlightRef.current) {
      return;
    }

    inFlightRef.current = true;
    lastSyncAtRef.current = Date.now();
    try {
      const perfil = await apiClient.get<PerfilClienteResponse>('/perfil');
      const current = userRef.current;
      if (getAuthToken() !== token || !current || current.rol !== 'CLIENTE') {
        return;
      }

      const nextFoto = perfil.fotoPerfilUrl ?? null;
      const currentFoto = current.fotoPerfilUrl ?? null;
      if (
        current.nombre === perfil.nombre &&
        current.correo === perfil.correo &&
        currentFoto === nextFoto
      ) {
        return;
      }

      const nextUser: UsuarioAutenticado = {
        ...current,
        nombre: perfil.nombre,
        correo: perfil.correo,
        fotoPerfilUrl: nextFoto,
      };
      userRef.current = nextUser;
      if (typeof window !== 'undefined') {
        window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
      }
      setUser(nextUser);
    } catch {

    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const login = useCallback((token: string, usuario: UsuarioAutenticado) => {
    const normalized: UsuarioAutenticado = {
      ...usuario,
      fotoPerfilUrl: usuario.fotoPerfilUrl ?? null,
    };
    setAuthToken(token);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalized));
    }
    userRef.current = normalized;
    lastSyncAtRef.current = Date.now();
    setUser(normalized);
    setSessionNotice(null);
  }, []);

  const logout = useCallback(() => {
    clearAuthToken();
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
    userRef.current = null;
    lastSyncAtRef.current = 0;
    setUser(null);
    setSessionNotice(null);
  }, []);

  const clearSessionNotice = useCallback(() => {
    setSessionNotice(null);
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const syncOnFocus = () => {
      if (document.visibilityState && document.visibilityState !== 'visible') {
        return;
      }
      if (Date.now() - lastSyncAtRef.current < REFRESH_COOLDOWN_MS) {
        return;
      }
      void refreshProfile();
    };

    window.addEventListener('focus', syncOnFocus);
    document.addEventListener('visibilitychange', syncOnFocus);
    return () => {
      window.removeEventListener('focus', syncOnFocus);
      document.removeEventListener('visibilitychange', syncOnFocus);
    };
  }, [refreshProfile]);

  useEffect(() => {
    const handleSessionExpired = () => {
      clearAuthToken();
      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(USER_STORAGE_KEY);
      }
      userRef.current = null;
      lastSyncAtRef.current = 0;
      setUser(null);
      setSessionNotice(
        'Tu sesión ha expirado o ya no es válida. Inicia sesión nuevamente.',
      );

      if (location.pathname !== '/login') {
        const from = `${location.pathname}${location.search}`;
        navigate('/login', { replace: true, state: { from } });
      }
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleSessionExpired);
    };
  }, [location.pathname, location.search, navigate]);

  const value = useMemo<SessionContextValue>(
    () => ({
      user,
      sessionNotice,
      login,
      logout,
      clearSessionNotice,
      refreshProfile,
    }),
    [user, sessionNotice, login, logout, clearSessionNotice, refreshProfile],
  );

  return (
    <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
  );
}

export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useSession debe utilizarse dentro de SessionProvider.');
  }
  return context;
}

