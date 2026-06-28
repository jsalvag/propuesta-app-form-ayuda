import { useCallback } from 'react';

export interface AuthState {
  isAuthenticated: boolean;
  volunteerId: string | null;
  volunteerName: string | null;
  role: 'admin' | 'volunteer' | null;
  token: string | null;
}

const AUTH_KEY = 'formayuda_auth';

function getStoredAuth(): AuthState | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthState;
  } catch {
    return null;
  }
}

function setStoredAuth(state: AuthState) {
  localStorage.setItem(AUTH_KEY, JSON.stringify(state));
}

function clearStoredAuth() {
  localStorage.removeItem(AUTH_KEY);
}

export function useAuth() {
  const stored = getStoredAuth() ?? {
    isAuthenticated: false,
    volunteerId: null,
    volunteerName: null,
    role: null,
    token: null,
  };

  const login = useCallback(
    (data: Partial<Omit<AuthState, 'isAuthenticated'>> & { token: string; volunteerId: string }) => {
      const auth: AuthState = {
        isAuthenticated: true,
        volunteerId: data.volunteerId,
        volunteerName: data.volunteerName ?? null,
        role: data.role ?? 'volunteer',
        token: data.token,
      };
      setStoredAuth(auth);
      window.location.href = '/';
    },
    []
  );

  const logout = useCallback(() => {
    clearStoredAuth();
    window.location.reload();
  }, []);

  return {
    ...stored,
    login,
    logout,
  };
}
