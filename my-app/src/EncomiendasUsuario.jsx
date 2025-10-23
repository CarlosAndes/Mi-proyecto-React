import React, { useState, useEffect } from "react";
import "./Estilos.css";

const EncomiendasUsuario = () => {
  const [cedula, setCedula] = useState("");
  const [encomiendas, setEncomiendas] = useState([]);

  // Leer datos seguros del localStorage
  const leerLocalStorageSeguro = (clave) => {
    try {
      const valor = localStorage.getItem(clave);
      return valor ? JSON.parse(valor) : [];
    } catch (error) {
      console.warn(`Error leyendo ${clave}:`, error);
      return [];
    }
  };

  // Filtrar encomiendas por cédula
  const cargarEncomiendas = (ced) => {
    const guardadas = leerLocalStorageSeguro("encomiendas");
    const resultados = guardadas.filter(
      (e) =>
        e.cedulaDestinatario === ced.trim() ||
        e.cedulaRemitente === ced.trim()
    );
    setEncomiendas(resultados);
  };

  const handleBuscar = () => {
    if (cedula.trim()) {
      cargarEncomiendas(cedula);
    }
  };

  // Escuchar cambios desde el admin
  useEffect(() => {
    const actualizar = () => {
      if (cedula) cargarEncomiendas(cedula);
    };
    window.addEventListener("encomiendasActualizadas", actualizar);
    return () => window.removeEventListener("encomiendasActualizadas", actualizar);
  }, [cedula]);

  return (
    <div className="seccion">
      <h2>📦 Mis Encomiendas</h2>
      <p>Consulta tus envíos registrados con tu número de cédula.</p>

      <div className="form-encomienda">
        <input
          type="text"
          placeholder="Ingrese su cédula"
          value={cedula}
          onChange={(e) => setCedula(e.target.value)}
        />
        <button className="btn btn-green" onClick={handleBuscar}>
          Buscar
        </button>
      </div>

      {encomiendas.length > 0 ? (
        <table className="table" style={{ marginTop: 20 }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Remitente</th>
              <th>Lugar Remitente</th>
              <th>Destinatario</th>
              <th>Lugar Entrega</th>
              <th>Fecha Envío</th>
              <th>Reclamado</th>
            </tr>
          </thead>
          <tbody>
            {encomiendas.map((e, i) => (
              <tr key={i}>
                <td>{e.id}</td>
                <td>
                  {e.nombreRemitente} ({e.cedulaRemitente})
                </td>
                <td>{e.lugarRemitente}</td>
                <td>
                  {e.nombreDestinatario} ({e.cedulaDestinatario})
                </td>
                <td>{e.lugarEntrega}</td>
                <td>{e.fechaEnvio}</td>
                <td
                  style={{
                    color: e.reclamado ? "green" : "orange",
                    fontWeight: "bold",
                  }}
                >
                  {e.reclamado ? "✅ Entregado" : "🚚 En camino"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p style={{ marginTop: 20, textAlign: "center" }}>
          No se encontraron encomiendas registradas con esta cédula.
        </p>
      )}
    </div>
  );
};

export default EncomiendasUsuario;
