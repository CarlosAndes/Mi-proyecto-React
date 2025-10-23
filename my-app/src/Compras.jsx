import React, { useState, useEffect } from "react";
import "./Estilos.css";

function Compras() {
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [hora, setHora] = useState("");
  const [precio, setPrecio] = useState("");
  const [fecha, setFecha] = useState("");
  const [pasajeros, setPasajeros] = useState(1);
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState([]);

  // Rutas con precios y horarios
  const rutas = {
    "Medellín→Andes": { precio: 30000, horarios: ["05:00", "08:00", "10:00", "14:00", "16:00", "18:00"] },
    "Medellín→Jardín": { precio: 35000, horarios: ["06:00", "09:00", "12:00", "15:00", "18:00"] },
    "Medellín→Caldas": { precio: 28000, horarios: ["07:00", "11:00", "16:00"] },
    "Medellín→Amagá": { precio: 25000, horarios: ["06:30", "10:30", "14:30"] },
    "Andes→Medellín": { precio: 30000, horarios: ["05:00", "08:00", "10:00", "14:00", "16:00", "18:00"] },
    "Andes→Jardín": { precio: 27000, horarios: ["07:30", "12:30", "16:30"] },
    "Jardín→Medellín": { precio: 35000, horarios: ["06:30", "09:30", "12:30", "15:30", "18:30"] },
    "Jardín→Andes": { precio: 27000, horarios: ["06:30", "11:30", "15:30"] },
    "Caldas→Medellín": { precio: 28000, horarios: ["08:00", "13:00", "17:00"] },
    "Amagá→Medellín": { precio: 25000, horarios: ["07:30", "12:30", "16:30"] },
  };

  // Convierte hora 24h a 12h AM/PM
  const formato12Horas = (hora24) => {
    const [h, m] = hora24.split(":");
    const horaInt = parseInt(h, 10);
    const ampm = horaInt >= 12 ? "PM" : "AM";
    const hora12 = horaInt % 12 === 0 ? 12 : horaInt % 12;
    return `${hora12}:${m} ${ampm}`;
  };

  useEffect(() => {
    if (origen && destino && origen !== destino) {
      const key = `${origen}→${destino}`;
      if (rutas[key]) {
        setPrecio(`$${rutas[key].precio.toLocaleString()}`);
        setHorariosDisponibles(rutas[key].horarios.map(h => formato12Horas(h)));
      } else {
        setPrecio("");
        setHorariosDisponibles([]);
      }
    } else {
      setPrecio("");
      setHorariosDisponibles([]);
    }
  }, [origen, destino]);

  // Genera los asientos 1–28
  const generarAsientos = () => {
    const total = 28;
    const filas = Math.ceil(total / 4);
    const asientos = [];
    let numero = 1;
    for (let i = 0; i < filas; i++) {
      const fila = [];
      for (let j = 0; j < 4; j++) {
        fila.push(numero++);
      }
      asientos.push(fila);
    }
    return asientos;
  };

  const asientos = generarAsientos();

  const toggleAsiento = (num) => {
    if (asientosSeleccionados.includes(num)) {
      setAsientosSeleccionados(asientosSeleccionados.filter(a => a !== num));
    } else {
      setAsientosSeleccionados([...asientosSeleccionados, num]);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!origen || !destino || !hora || !fecha) {
      alert("Por favor completa todos los campos.");
      return;
    }
    if (asientosSeleccionados.length === 0) {
      alert("Selecciona al menos un asiento.");
      return;
    }

    // Preparar compra pendiente y redirigir a /pago
    const compra = {
      origen,
      destino,
      hora,
      precio,
      fecha,
      pasajeros,
      asientos: asientosSeleccionados,
      referencia: "TKT-" + Date.now().toString().slice(-6),
      fechaCompra: new Date().toLocaleDateString(),
      horaCompra: new Date().toLocaleTimeString(),
      modoPago: "Pendiente",
    };

    localStorage.setItem("compraPendiente", JSON.stringify(compra));
    alert("Serás redirigido al portal de pago para completar tu compra.");
    window.location.href = "/pago";
  };

  return (
    <div className="container">
      <h2>Comprar tiquete</h2>
      <p>Completa el formulario para realizar tu compra de pasajes.</p>

      <form className="form" onSubmit={handleSubmit}>
        <label>Origen</label>
        <select value={origen} onChange={(e) => setOrigen(e.target.value)} required>
          <option value="">Selecciona origen</option>
          <option>Medellín</option>
          <option>Andes</option>
          <option>Jardín</option>
          <option>Caldas</option>
          <option>Amagá</option>
        </select>

        <label>Destino</label>
        <select value={destino} onChange={(e) => setDestino(e.target.value)} required>
          <option value="">Selecciona destino</option>
          <option>Medellín</option>
          <option>Andes</option>
          <option>Jardín</option>
          <option>Caldas</option>
          <option>Amagá</option>
        </select>

        <label>Hora de salida</label>
        <select value={hora} onChange={(e) => setHora(e.target.value)} required>
          <option value="">Selecciona hora</option>
          {horariosDisponibles.map(h => <option key={h} value={h}>{h}</option>)}
        </select>

        <label>Precio</label>
        <input type="text" value={precio} readOnly />

        <label>Fecha de viaje</label>
        <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />

        <label>Número de pasajeros</label>
        <input type="number" min="1" max="10" value={pasajeros} onChange={(e) => setPasajeros(e.target.value)} required />

        <button type="submit" className="btn btn-green">Comprar</button>
      </form>

      <h3>Selecciona tus asientos</h3>
      <div className="bus-layout">
        {asientos.map((fila, i) => (
          <div key={i} className="fila">
            <div className="columna">
              {fila.slice(0, 2).map(num => (
                <div
                  key={num}
                  className={`seat ${asientosSeleccionados.includes(num) ? "selected" : ""}`}
                  onClick={() => toggleAsiento(num)}
                >
                  {num}
                </div>
              ))}
            </div>
            <div className="pasillo"></div>
            <div className="columna">
              {fila.slice(2, 4).map(num => (
                <div
                  key={num}
                  className={`seat ${asientosSeleccionados.includes(num) ? "selected" : ""}`}
                  onClick={() => toggleAsiento(num)}
                >
                  {num}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="legend">
        <div><div className="box disponible-box"></div> Disponible</div>
        <div><div className="box seleccionado-box"></div> Seleccionado</div>
      </div>
    </div>
  );
}

export default Compras;
