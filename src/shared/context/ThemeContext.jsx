import { createContext, useContext, useLayoutEffect, useState } from 'react';
import { conTransicion } from '../utils/transicion';

const ThemeContext = createContext();

/**
 * Componente ThemeProvider
 */
export const ThemeProvider = ({ children }) => {
    
    const [isDarkMode, setIsDarkMode] = useState(() => {
        const savedTheme = localStorage.getItem('theme');
        return savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches);
    });

    // Antes de pintar: así no se ve un instante con el tema anterior
    useLayoutEffect(() => {
        const root = document.documentElement;
        
        if (isDarkMode) {
            root.setAttribute('data-bs-theme', 'dark');
            localStorage.setItem('theme', 'dark');
        } else {
            root.setAttribute('data-bs-theme', 'light');
            localStorage.setItem('theme', 'light');
        }
    }, [isDarkMode]);

    // Toda la página cambia a la vez: mientras dura, animaciones.css apaga las
    // transiciones sueltas de cada pieza, que antes iban a destiempo.
    const toggleTheme = () => {
        const root = document.documentElement;
        root.setAttribute('data-cambio-tema', '');
        conTransicion(() => setIsDarkMode((oscuro) => !oscuro)).then(() => root.removeAttribute('data-cambio-tema'));
    };

    return (
        <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

// El hook vive junto a su contexto a propósito (patrón habitual); solo afecta
// al recargado en caliente de Vite en desarrollo, no a la app.
// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);