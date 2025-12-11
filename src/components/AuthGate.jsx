import React from 'react';
import { useAuth } from '../auth/AuthContext';
import AuthForm from './AuthForm';

export default function AuthGate({ children }) {
  const { user, loading, error } = useAuth();
  if (loading) {
    return (
      <div className="center">
        <div className="spinner" aria-label="Loading" />
      </div>
    );
  }
  if (error) {
    return (
      <main className="shell">
        <div className="card">
          <h2>App configuration error</h2>
          <p className="muted small">{String(error?.message || error)}</p>
          <p className="muted small">
            Add your Firebase VITE_* env variables, then rebuild and redeploy.
          </p>
        </div>
      </main>
    );
  }
  if (!user) {
    return (
      <main className="shell">
        <AuthForm />
      </main>
    );
  }
  return <>{children}</>;
}


