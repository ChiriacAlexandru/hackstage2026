import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { demoStore } from './demoStore';

export type UserRole = 'guest' | 'brand' | 'creator';

export interface DemoSession {
  role: UserRole;
  email?: string;
  displayName?: string;
}

interface SessionContextValue {
  session: DemoSession;
  loginAsBrand: (email?: string, displayName?: string) => void;
  loginAsCreator: (email?: string, displayName?: string) => void;
  switchRole: (role: UserRole) => void;
  logout: () => void;
}

const SESSION_KEY = 'marketplace_demo_session_v1';

function readSession(): DemoSession {
  if (typeof window === 'undefined') return { role: 'guest' };
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return { role: 'guest' };
    const parsed = JSON.parse(raw) as DemoSession;
    if (parsed.role === 'brand' || parsed.role === 'creator' || parsed.role === 'guest') {
      return parsed;
    }
    return { role: 'guest' };
  } catch {
    return { role: 'guest' };
  }
}

function persistSession(next: DemoSession) {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
}

const SessionContext = createContext<SessionContextValue>({
  session: { role: 'guest' },
  loginAsBrand: () => {},
  loginAsCreator: () => {},
  switchRole: () => {},
  logout: () => {},
});

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<DemoSession>(readSession);

  const update = useCallback((next: DemoSession) => {
    persistSession(next);
    setSession(next);
  }, []);

  const loginAsBrand = useCallback(
    (email?: string, displayName?: string) => {
      const snap = demoStore.getSnapshot();
      update({
        role: 'brand',
        email: email || snap.company.contactEmail,
        displayName: displayName || snap.company.name,
      });
    },
    [update],
  );

  const loginAsCreator = useCallback(
    (email?: string, displayName?: string) => {
      const snap = demoStore.getSnapshot();
      update({
        role: 'creator',
        email: email || snap.creatorSettings.email,
        displayName: displayName || snap.creatorProfile.displayName,
      });
    },
    [update],
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      if (role === 'brand') loginAsBrand();
      else if (role === 'creator') loginAsCreator();
      else update({ role: 'guest' });
    },
    [loginAsBrand, loginAsCreator, update],
  );

  const logout = useCallback(() => {
    update({ role: 'guest' });
  }, [update]);

  return (
    <SessionContext.Provider value={{ session, loginAsBrand, loginAsCreator, switchRole, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  return useContext(SessionContext);
}
