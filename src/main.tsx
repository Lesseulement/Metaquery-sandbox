import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './standalone.css';

const root = createRoot(document.getElementById('root')!);
const demo = (import.meta.env.VITE_USE_MOCKS ?? String(import.meta.env.DEV)) === 'true';

async function start() {
  if (demo) {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  }
  root.render(
    <StrictMode>
      <App demo={demo} />
    </StrictMode>,
  );
}

start().catch(() => {
  root.render(
    <p role="alert">
      Не удалось запустить деморежим. Откройте страницу через localhost или HTTPS и обновите её.
    </p>,
  );
});
