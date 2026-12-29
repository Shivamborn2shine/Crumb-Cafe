import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { EngageContext, fetchEngagement, fetchSession, getSessionId, setSessionId, type DiningSession, type EngagementSettings } from '../lib/engage';
import { isSupabaseConfigured } from '../lib/supabase';

/** Keeps the guest's visit fresh: quickly while something is about to change, slowly otherwise, never in a hidden tab. */
export function EngageProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<EngagementSettings | null>(null);
  const [ready, setReady] = useState(!isSupabaseConfigured);
  const [session, setS] = useState<DiningSession | null>(null);
  const seq = useRef(0);

  const setSession = useCallback((s: DiningSession | null) => { seq.current++; setSessionId(s?.id ?? ''); setS(s); }, []);
  const refresh = useCallback(async () => {
    const id = getSessionId();
    if (!id) return;
    const mine = ++seq.current;
    try {
      const s = await fetchSession(id);
      if (mine !== seq.current) return; // a newer answer already arrived
      if (s) setS(s); else setSession(null);
    } catch { /* keep showing the last known state while offline */ }
  }, [setSession]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    void Promise.all([fetchEngagement().then(setConfig).catch(() => {}), refresh()]).finally(() => setReady(true));
  }, [refresh]);

  const busy = session?.status === 'open' && (session.claim_status === 'pending' || session.orders.length > 0);
  const fast = session?.claim_status === 'pending';
  useEffect(() => {
    if (!config) return;
    const go = () => { if (document.visibilityState === 'visible') void refresh(); };
    document.addEventListener('visibilitychange', go);
    window.addEventListener('focus', go);
    const timer = busy ? setInterval(go, fast ? 3000 : 8000) : undefined;
    return () => { document.removeEventListener('visibilitychange', go); window.removeEventListener('focus', go); clearInterval(timer); };
  }, [config, busy, fast, refresh]);

  const value = useMemo(() => ({ config, ready, session, setSession, refresh }), [config, ready, session, setSession, refresh]);
  return <EngageContext.Provider value={value}>{children}</EngageContext.Provider>;
}
