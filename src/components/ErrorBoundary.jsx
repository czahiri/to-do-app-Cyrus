import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    // Could log to a service here
    console.error('App error:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <main className="shell">
          <div className="card">
            <h2>Something went wrong</h2>
            <p className="muted small">
              {this.state.error?.message || 'Unknown error'}
            </p>
            <p className="muted small">
              Ensure your Firebase environment variables are set in a .env file
              (VITE_FIREBASE_*), then rebuild and redeploy.
            </p>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}


