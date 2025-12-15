import React from 'react';
import { AuthProvider, useAuth } from './auth/AuthContext.jsx';
import AuthGate from './components/AuthGate.jsx';
const TodoList = React.lazy(() => import('./components/TodoList.jsx'));
import { ToastProvider } from './components/Toast.jsx';

const THEME_KEY = 'taskflow.theme';

function getInitialTheme() {
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {
    // ignore
  }
  try {
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
}

function Header() {
  const { user, signOutUser } = useAuth();
  const [theme, setTheme] = React.useState(getInitialTheme);

  React.useEffect(() => {
    applyTheme(theme);
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const toggleTheme = () => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  };

  const nextTheme = theme === 'dark' ? 'light' : 'dark';

  return (
    <header className="header">
      <div className="brand">
        <div className="logo">✓</div>
        <span>TaskFlow</span>
      </div>
      <div className="userbar">
        <button
          className="btn surface icon-only theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${nextTheme} mode`}
          title={`Switch to ${nextTheme} mode`}
        >
          {nextTheme === 'dark' ? (
            // moon (switch to dark)
            <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
              <path
                d="M21 13.2A8.2 8.2 0 0 1 10.8 3a6.8 6.8 0 1 0 10.2 10.2Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            // sun (switch to light)
            <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none">
              <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="2" />
              <path d="M12 2v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M12 20v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M2 12h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M20 12h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M4.9 4.9l1.4 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M17.7 17.7l1.4 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M19.1 4.9l-1.4 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              <path d="M6.3 17.7l-1.4 1.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          )}
        </button>
        {user ? (
          <>
            <span className="avatar" aria-hidden="true">{user.email?.[0]?.toUpperCase() || 'U'}</span>
            <span className="email">{user.email}</span>
            <button className="btn surface" onClick={signOutUser}>Sign out</button>
          </>
        ) : null}
      </div>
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


