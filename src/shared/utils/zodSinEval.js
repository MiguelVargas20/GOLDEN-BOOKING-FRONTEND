// Zod intenta crear funciones desde texto para validar más rápido. La política de
// seguridad (vercel.json) lo bloquea y deja un error en la consola: se le pide no hacerlo.
// Debe importarse antes que cualquier esquema, por eso va de primero en main.jsx.
import { config } from "zod";

config({ jitless: true });
