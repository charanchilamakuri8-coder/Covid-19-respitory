import React from 'react';
import { createRoot } from 'react-dom/client';
import { html } from './utils/html.js';
import { App } from './App.js';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected rendering error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return html`
        <div className="boot-fallback" role="alert">
          <h1>COVID-19 GUARDIAN</h1>
          <p className="boot-error">${this.state.message}</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick=${() => window.location.reload()}
          >
            Reload Dashboard
          </button>
        </div>
      `;
    }
    return this.props.children;
  }
}

const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(
    html`<${React.StrictMode}><${ErrorBoundary}><${App} /><//><//>`
  );
}
