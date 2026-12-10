import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Prevent browser auto-translation from mangling Spanish text or math equations
if (typeof document !== 'undefined') {
  document.documentElement.lang = 'es';
  document.documentElement.translate = false;
  document.documentElement.setAttribute('translate', 'no');
  document.documentElement.classList.add('notranslate');
  document.body.setAttribute('translate', 'no');
  document.body.classList.add('notranslate');

  if (!document.querySelector('meta[name="google"][content="notranslate"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google';
    meta.content = 'notranslate';
    document.head.appendChild(meta);
  }
}

createRoot(document.getElementById('root')!).render(<App />);
