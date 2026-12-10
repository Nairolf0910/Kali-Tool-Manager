import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Findet das HTML-Wurzelselement und rendert darin die gesamte React-Anwendung.
// StrictMode aktiviert zusätzliche Entwicklungsprüfungen für React-Komponenten.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
