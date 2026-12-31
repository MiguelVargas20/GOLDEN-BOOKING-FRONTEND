// Solo para la vista previa de prueba: repite la dirección que recibe.
export function GET(request) {
  const u = new URL(request.url);
  return Response.json({ consulta: u.search, ciudad: u.searchParams.getAll("ciudad"), pais: u.searchParams.getAll("pais"),
    cabeceras: ["x-vercel-ip-city", "x-vercel-ip-country"].map((k) => request.headers.get(k)) });
}
