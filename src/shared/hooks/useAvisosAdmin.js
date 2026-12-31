import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import Swal from "../utils/alertas";
import { API_URL, authHeaderToken, intentarRenovar } from "../api/apiUtils";
import { tokenPorVencer } from "../api/sesion";
import { useAuth } from "../context/AuthContext";
import { avisarReservasCambiaron } from "./eventosReservas";
import { fechaHora, fecha } from "../utils/formato";

const TOPICO = "/topic/admin/reservas";

/** Texto del aviso según la categoría y la acción. */
function describir(aviso) {
  const cuando = aviso.categoria === "DEPORTE"
    ? fechaHora(aviso.inicio)
    : `${fecha(aviso.inicio)} → ${fecha(aviso.fin)}`;
  const texto = `${aviso.cliente} · ${aviso.lugar} · ${cuando}`;
  if (aviso.accion === "NUEVA") return { titulo: "Nueva solicitud de reserva", texto, icono: "info" };
  if (aviso.accion === "REPROGRAMADA") return { titulo: "Un cliente cambió la fecha de su reserva", texto, icono: "info" };
  return { titulo: "Un cliente canceló su reserva", texto, icono: "warning" };
}

/**
 * Avisos en vivo para el personal (admin y recepción): cuando un cliente crea, cancela o reprograma una reserva
 * muestra una notificación (clic → ir a gestionar) y dispara el evento
 * "reservas cambiaron" para que la Navbar y el dashboard se actualicen solos.
 *
 * El canal está protegido en el backend: se conecta enviando el JWT y solo el
 * personal puede suscribirse. Para clientes no abre ninguna conexión.
 */
export function useAvisosAdmin() {
  const { esPersonal, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const esDelClub = isAuthenticated() && esPersonal();

  useEffect(() => {
    if (!esDelClub || !API_URL) return undefined;

    const client = new Client({
      webSocketFactory: () => new SockJS(`${API_URL}/ws`),
      reconnectDelay: 10000,
      // Token fresco en cada (re)conexión: puede haberse renovado mientras tanto
      beforeConnect: async () => {
        if (tokenPorVencer()) await intentarRenovar();
        client.connectHeaders = authHeaderToken();
      },
      onConnect: () => {
        client.subscribe(TOPICO, (mensaje) => {
          let aviso;
          try { aviso = JSON.parse(mensaje.body); } catch { return; }
          avisarReservasCambiaron(aviso);

          const { titulo, texto, icono } = describir(aviso);
          const ruta = aviso.categoria === "DEPORTE" ? "/reservas-deportivas/gestionar" : "/reservas-hoteleras/gestionar";
          Swal.fire({
            toast: true,
            position: "top-end",
            icon: icono,
            title: titulo,
            text: texto,
            showConfirmButton: true,
            confirmButtonText: "Ver",
            showCloseButton: true,
            timer: 9000,
            timerProgressBar: true,
          }).then(({ isConfirmed }) => { if (isConfirmed) navigate(ruta); });
        });
      },
      onStompError: (frame) => console.warn("Avisos en vivo no disponibles:", frame.headers?.message),
    });

    client.activate();
    return () => { client.deactivate(); };
  }, [esDelClub, navigate]);
}
