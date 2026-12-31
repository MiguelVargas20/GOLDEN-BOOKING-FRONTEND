// Aplica el tema guardado antes de pintar: evita el destello blanco en modo oscuro.
// Va en su propio archivo porque la política de seguridad (vercel.json) no permite scripts dentro del HTML.
(function () {
  var guardado = null;
  try { guardado = localStorage.getItem('theme'); } catch { /* almacenamiento bloqueado */ }
  var oscuro = guardado ? guardado === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.setAttribute('data-bs-theme', oscuro ? 'dark' : 'light');
})();
