import Spinner from "react-bootstrap/Spinner";

export default function LoadingSpinner() {
  return (
    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
      <Spinner animation="border" role="status" style={{ color: "var(--gb-primary)" }}>
        <span className="visually-hidden">Cargando…</span>
      </Spinner>
    </div>
  );
}
