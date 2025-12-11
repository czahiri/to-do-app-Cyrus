import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';

const AuthContext = createContext({
  user: null,
  loading: true,
  error: null,
  signOutUser: async () => {}
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authRef, setAuthRef] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const mod = await import('../firebase.js');
        if (!mounted) return;
        setAuthRef(mod.auth);
      } catch (e) {
        console.error('Failed to init Firebase:', e);
        if (!mounted) return;
        setError(e);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!authRef) return;
    const unsub = onAuthStateChanged(authRef, current => {
      setUser(current);
      setLoading(false);
    });
    return () => unsub();
  }, [authRef]);

  const signOutUser = async () => {
    if (!authRef) return;
    await signOut(authRef);
  };

  const value = useMemo(() => ({ user, loading, error, signOutUser }), [user, loading, error]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}


