import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './App.css';

// Always unregister any previously‐installed SW
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistrations().then(regs =>
    regs.forEach(r => r.unregister())
  );
}

const container = document.getElementById('root');
createRoot(container).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>
);
