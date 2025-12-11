import React from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import AuthGate from './components/AuthGate.jsx';
const TodoList = React.lazy(() => import('./components/TodoList.jsx'));
import { ToastProvider } from './components/Toast.jsx';

function Header() {
  const { user, signOutUser } = useAuth();
  return (
    <header className="header">
      <div className="brand">
        <div className="logo">✓</div>
        <span>TaskFlow</span>
      </div>
      {user ? (
        <div className="userbar">
          <span className="avatar" aria-hidden="true">{user.email?.[0]?.toUpperCase() || 'U'}</span>
          <span className="email">{user.email}</span>
          <button className="btn surface" onClick={signOutUser}>Sign out</button>
        </div>
      ) : null}
    </header>
  );
}

function AppShell() {
  return (
    <>
      <Header />
      <main className="shell">
        <AuthGate>
          <div className="layout">
            <section>
              <h2 className="section-title">My Tasks</h2>
              <React.Suspense fallback={<div className="center"><div className="spinner" /></div>}>
                <TodoList />
              </React.Suspense>
            </section>
          </div>
        </AuthGate>
      </main>
      <footer className="footer">
        <span>Built with Firebase + React</span>
      </footer>
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppShell />
      </ToastProvider>
    </AuthProvider>
  );
}


