import "./shared/utils/zodSinEval";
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

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
)
