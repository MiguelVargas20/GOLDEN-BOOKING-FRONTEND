import { useCallback } from "react";
import { useNavigate } from "react-router-dom";
import Swal from "../utils/alertas";

export function useRequierePerfilCompleto() {
    const navigate = useNavigate();

    const verificarPerfil = useCallback((user) => {
        const docUsuario = user?.documento?.numero; 
        
        if (!docUsuario) {
            Swal.fire({
                title: "Perfil incompleto",
                text: "No encontramos tu número de documento. Actualiza tu perfil antes de continuar con la reserva.",
                icon: "error",
                showCancelButton: true,
                confirmButtonText: "Ir a mi perfil",
                cancelButtonText: "Cancelar",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate("/mi-perfil");
                }
            });
            return false;
        }
        return docUsuario; 
    }, [navigate]);

    return { verificarPerfil };
}