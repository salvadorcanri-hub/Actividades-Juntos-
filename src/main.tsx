import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary.tsx';
import { AppearanceProvider } from './contexts/AppearanceContext.tsx';
import './index.css';

// Recover gracefully if a Netlify redeploy invalidates a previously cached lazy chunk
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    const key = 'aj_preload_retry_at';
    const lastRetry = Number(window.sessionStorage.getItem(key) || '0');
    if (Date.now() - lastRetry > 10_000) {
      window.sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <AppearanceProvider>
      <App />
    </AppearanceProvider>
  </ErrorBoundary>
);
