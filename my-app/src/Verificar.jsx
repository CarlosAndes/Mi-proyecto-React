import React from "react";
import { useParams, useNavigate } from "react-router-dom";

function Verificar() {
  const { referencia } = useParams();
  const navigate = useNavigate();

  const compra = JSON.parse(localStorage.getItem("ultimoTiquete"));

  if (!compra || compra.referencia !== referencia) {
    return (
      <div className="container" style={{ textAlign: "center", marginTop: "50px" }}>
        <h2>❌ Tiquete no encontrado o inválido</h2>
        <button onClick={() => navigate("/menu")} className="btn-green">
          Volver al menú
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>✅ Tiquete válido</h2>
      <p><strong>Referencia:</strong> {compra.referencia}</p>
      <p><strong>Comprador:</strong> {compra.comprador}</p>
      <p><strong>Origen:</strong> {compra.origen}</p>
      <p><strong>Destino:</strong> {compra.destino}</p>
      <p><strong>Fecha de viaje:</strong> {compra.fecha}</p>
      <p><strong>Hora:</strong> {compra.hora}</p>
      <p><strong>Asientos:</strong> {compra.asientos.join(", ")}</p>
      <p><strong>Precio:</strong> {compra.precio}</p>

      <button onClick={() => navigate("/menu")} className="btn-green" style={{ marginTop: "20px" }}>
        Volver al menú
      </button>
    </div>
  );
}

export default Verificar;
