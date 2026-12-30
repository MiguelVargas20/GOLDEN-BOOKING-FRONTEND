import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

// 1. Bootstrap primero (la base)
import 'bootstrap/dist/css/bootstrap.min.css';

// 2. Estilos globales después (para que puedan sobrescribir a Bootstrap)
import './shared/styles/theme.css';
import './index.css';
import './shared/styles/animaciones.css';
// Piezas que usan casi todas las pantallas (botones, paneles, tarjetas)
import './shared/styles/BotonesCompartidos.css';
import './shared/styles/PanelAdmin.css';
import './shared/styles/Catalogo.css';

import App from './App.jsx';
import { AuthProvider } from './shared/context/AuthContext.jsx';

// Cada pantalla se descarga cuando se abre. Si se publicó una versión nueva
// mientras la pestaña estaba abierta, el archivo viejo ya no existe: se recarga
// la página una sola vez (como mucho cada 10 s, para no quedar en un ciclo).
window.addEventListener('vite:preloadError', (evento) => {
  const ultima = Number(sessionStorage.getItem('recarga-version') || 0);
  if (Date.now() - ultima < 10_000) return;
  sessionStorage.setItem('recarga-version', String(Date.now()));
  evento.preventDefault();
  window.location.reload();
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
)
