// URL del backend (VITE_API_URL en .env o en Vercel). Se quita la "/" final
// por si se configuró "https://api.com/": si no, quedaría "https://api.com//api/...".
export const API_URL = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
if (!API_URL) console.error("Falta configurar VITE_API_URL (URL del backend).");

// Las peticiones que usan la cookie de la sesión van a la propia dirección de la web, y
// vercel.json las reenvía al backend. Así la cookie es de este mismo sitio: Safari y el modo
// incógnito bloquean las de otros dominios. En desarrollo todo es localhost y va directo.
export const AUTH_URL = import.meta.env.PROD ? "" : API_URL;
