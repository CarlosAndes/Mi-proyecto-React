// AdminPanel.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./Estilos.css";
import qr from "qrcode";

function AdminPanel() {
  const navigate = useNavigate();

  // =========================
  // ===== Estados Generales
  // =========================
  const [pestana, setPestana] = useState("venta");

  // ---- Venta de tiquetes ----
  const [nombreCliente, setNombreCliente] = useState("");
  const [cedulaCliente, setCedulaCliente] = useState("");
  const [origen, setOrigen] = useState("");
  const [destino, setDestino] = useState("");
  const [hora, setHora] = useState("");
  const [fechaViaje, setFechaViaje] = useState("");
  const [precio, setPrecio] = useState("");
  const [pasajeros, setPasajeros] = useState(1);
  const [horariosDisponibles, setHorariosDisponibles] = useState([]);
  const [asientosSeleccionados, setAsientosSeleccionados] = useState([]);
  const [tiqueteGenerado, setTiqueteGenerado] = useState(null);
  const [mostrarVolver, setMostrarVolver] = useState(false);
  const [referenciaCancelar, setReferenciaCancelar] = useState("");
  const [hoverInfo, setHoverInfo] = useState("");
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // ---- Encomiendas ----
  const [cedulaRemitente, setCedulaRemitente] = useState("");
  const [nombreRemitente, setNombreRemitente] = useState("");
  const [lugarRemitente, setLugarRemitente] = useState("");
  const [cedulaDestinatario, setCedulaDestinatario] = useState("");
  const [nombreDestinatario, setNombreDestinatario] = useState("");
  const [lugarEntrega, setLugarEntrega] = useState("");
  const [fechaEnvio, setFechaEnvio] = useState("");
  const [reclamado, setReclamado] = useState(false);
  const [encomiendas, setEncomiendas] = useState(
    JSON.parse(localStorage.getItem("encomiendas") || "[]")
  );

  // ---- Ventas almacenadas como estado (para sincronizar mejor) ----
  const [ventas, setVentas] = useState(
    JSON.parse(localStorage.getItem("ventasTaquilla") || "[]")
  );

  // =========================
  // ===== Datos de rutas
  // =========================
  const rutas = {
    "Medellín→Andes": { precio: 30000, horarios: ["05:00","08:00","10:00","14:00","16:00","18:00"] },
    "Medellín→Jardín": { precio: 35000, horarios: ["06:00","09:00","12:00","15:00","18:00"] },
    "Medellín→Caldas": { precio: 28000, horarios: ["07:00","11:00","16:00"] },
    "Medellín→Amagá": { precio: 25000, horarios: ["06:30","10:30","14:30"] },
    "Andes→Medellín": { precio: 30000, horarios: ["05:00","08:00","10:00","14:00","16:00","18:00"] },
    "Andes→Jardín": { precio: 27000, horarios: ["07:30","12:30","16:30"] },
    "Jardín→Medellín": { precio: 35000, horarios: ["06:30","09:30","12:30","15:30","18:30"] },
    "Jardín→Andes": { precio: 27000, horarios: ["06:30","11:30","15:30"] },
    "Caldas→Medellín": { precio: 28000, horarios: ["08:00","13:00","17:00"] },
    "Amagá→Medellín": { precio: 25000, horarios: ["07:30","12:30","16:30"] },
  };

  const formato12Horas = (hora24) => {
    if (!hora24) return "";
    const [h, m] = hora24.split(":");
    const horaInt = parseInt(h, 10);
    const ampm = horaInt >= 12 ? "PM" : "AM";
    const hora12 = horaInt % 12 === 0 ? 12 : horaInt % 12;
    return `${hora12}:${m} ${ampm}`;
  };

  // =========================
  // ===== Efectos
  // =========================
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
    setHora("");
    setAsientosSeleccionados([]);
  }, [origen, destino]);

  // -------------------------
  // Sincronización (storage event + polling backup)
  // -------------------------
  useEffect(() => {
    const onStorage = (e) => {
      if (!e) return;
      if (e.key === "ventasTaquilla") {
        try {
          setVentas(JSON.parse(e.newValue || "[]"));
        } catch { /* ignore parse errors */ }
      }
      if (e.key === "encomiendas") {
        try {
          setEncomiendas(JSON.parse(e.newValue || "[]"));
        } catch { /* ignore parse errors */ }
      }
    };

    window.addEventListener("storage", onStorage);

    // polling backup (en caso de actualizar en la misma pestaña o consumo externo)
    const interval = setInterval(() => {
      try {
        const ventasLS = JSON.parse(localStorage.getItem("ventasTaquilla") || "[]");
        const encomiendasLS = JSON.parse(localStorage.getItem("encomiendas") || "[]");
        if (JSON.stringify(ventasLS) !== JSON.stringify(ventas)) setVentas(ventasLS);
        if (JSON.stringify(encomiendasLS) !== JSON.stringify(encomiendas)) setEncomiendas(encomiendasLS);
      } catch (err) {
        // ignore
      }
    }, 3000);

    return () => {
      window.removeEventListener("storage", onStorage);
      clearInterval(interval);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ventas, encomiendas]);

  // =========================
  // ===== Asientos
  // =========================
  const generarAsientos = () => {
    const total = 28;
    const filas = Math.ceil(total / 4);
    const asientos = [];
    let numero = 1;
    for (let i = 0; i < filas; i++) {
      const fila = [];
      for (let j = 0; j < 4; j++) fila.push(numero++);
      asientos.push(fila);
    }
    return asientos;
  };
  const asientos = generarAsientos();

  const toggleAsiento = (num) => {
    const ocupado = ventas.some(v => v.asientos.includes(num) && v.origen === origen && v.destino === destino && v.fecha === fechaViaje);
    if (ocupado) return;

    if (asientosSeleccionados.includes(num)) {
      setAsientosSeleccionados(asientosSeleccionados.filter(a => a !== num));
    } else {
      if (asientosSeleccionados.length >= pasajeros) {
        const nuevo = [...asientosSeleccionados];
        nuevo.pop();
        nuevo.push(num);
        setAsientosSeleccionados(nuevo);
      } else {
        setAsientosSeleccionados([...asientosSeleccionados, num]);
      }
    }
  };

  const getInfoAsiento = (num) => {
    const venta = ventas.find(v => v.asientos.includes(num) && v.origen === origen && v.destino === destino && v.fecha === fechaViaje);
    if (!venta) return "";
    return `Nombre: ${venta.comprador}\nDocumento: ${venta.documento}\nTiquete: ${venta.referencia}`;
  };

  // =========================
  // ===== Funciones de Tiquetes
  // =========================
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombreCliente || !cedulaCliente || !origen || !destino || !hora || !fechaViaje || asientosSeleccionados.length === 0) {
      alert("Por favor completa todos los campos y selecciona al menos un asiento.");
      return;
    }

    const tiquete = {
      origen, destino, hora, precio, fecha: fechaViaje, pasajeros,
      asientos: asientosSeleccionados,
      referencia: "TKT-" + Date.now().toString().slice(-6),
      fechaCompra: new Date().toLocaleDateString(),
      horaCompra: new Date().toLocaleTimeString(),
      modoPago: "Efectivo (Taquilla)",
      comprador: nombreCliente,
      documento: cedulaCliente
    };

    const ventasActualizadas = JSON.parse(localStorage.getItem("ventasTaquilla") || "[]");
    ventasActualizadas.unshift(tiquete);
    localStorage.setItem("ventasTaquilla", JSON.stringify(ventasActualizadas));
    setVentas(ventasActualizadas); // actualiza estado local (sincronización)

    setTiqueteGenerado(tiquete);
    setMostrarVolver(true);

    setTimeout(() => descargarPDF(tiquete), 500);
  };

  const descargarPDF = (tiquete) => {
    const elemento = document.createElement("div");
    elemento.style.padding = "20px";
    elemento.style.width = "700px";
    elemento.style.background = "white";
    elemento.innerHTML = `
      <div style="position:relative;padding:20px;">
        <img src="https://buscobus.com.co/wp-content/uploads/2017/05/coonorte.jpg"
          style="position:absolute;top:20px;left:50%;transform:translateX(-50%);width:250px;opacity:0.15;z-index:0;" />
        <div style="text-align:center;margin-bottom:40px;position:relative;z-index:1;">
          <h1>Factura de Venta - Taquilla</h1>
          <p><strong>Referencia:</strong> ${tiquete.referencia}</p>
        </div>
        <div style="display:flex;justify-content:space-between;position:relative;z-index:1;">
          <div style="flex:1;margin-right:20px;">
            <h3>Datos del Pasajero</h3>
            <p><strong>Nombre:</strong> ${tiquete.comprador}</p>
            <p><strong>Cédula:</strong> ${tiquete.documento}</p>
            <p><strong>Pasajeros:</strong> ${tiquete.pasajeros}</p>
            <p><strong>Asientos:</strong> ${tiquete.asientos.join(", ")}</p>
            <h3>Datos del Viaje</h3>
            <p><strong>Origen:</strong> ${tiquete.origen}</p>
            <p><strong>Destino:</strong> ${tiquete.destino}</p>
            <p><strong>Fecha del viaje:</strong> ${tiquete.fecha}</p>
            <p><strong>Hora salida:</strong> ${tiquete.hora}</p>
            <h3>Datos de Compra</h3>
            <p><strong>Fecha compra:</strong> ${tiquete.fechaCompra}</p>
            <p><strong>Hora compra:</strong> ${tiquete.horaCompra}</p>
            <p><strong>Modo de pago:</strong> ${tiquete.modoPago}</p>
            <p><strong>Precio:</strong> ${tiquete.precio}</p>
          </div>
          <div style="text-align:center;">
            <canvas id="qrCanvas"></canvas>
            <p style="font-size:14px;color:#555;">Escanee el código QR para verificar su tiquete</p>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(elemento);
    const canvasQR = elemento.querySelector("#qrCanvas");
    qr.toCanvas(canvasQR, `https://coonorte.com/verificar/${tiquete.referencia}`);

    html2canvas(elemento).then(canvas => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Factura_${tiquete.referencia}.pdf`);
      document.body.removeChild(elemento);
    });
  };

  const limpiarFormulario = () => {
    setNombreCliente("");
    setCedulaCliente("");
    setOrigen("");
    setDestino("");
    setHora("");
    setFechaViaje("");
    setPrecio("");
    setPasajeros(1);
    setHorariosDisponibles([]);
    setAsientosSeleccionados([]);
    setTiqueteGenerado(null);
    setMostrarVolver(false);
  };

  const handleCancelarTiquete = () => {
    if (!referenciaCancelar) {
      alert("Ingresa la referencia del tiquete a cancelar");
      return;
    }
    let ventasActualizadas = JSON.parse(localStorage.getItem("ventasTaquilla") || "[]");
    const index = ventasActualizadas.findIndex(v => v.referencia === referenciaCancelar);
    if (index === -1) {
      alert("No se encontró el tiquete con esa referencia");
      return;
    }
    const eliminado = ventasActualizadas.splice(index, 1)[0];
    localStorage.setItem("ventasTaquilla", JSON.stringify(ventasActualizadas));
    setVentas(ventasActualizadas);
    alert(`Tiquete ${referenciaCancelar} cancelado correctamente. Asientos liberados: ${eliminado.asientos.join(", ")}`);
    setReferenciaCancelar("");
  };

  const handleReimprimirPDF = (referencia) => {
    const ventasActualizadas = JSON.parse(localStorage.getItem("ventasTaquilla") || "[]");
    const tiquete = ventasActualizadas.find(v => v.referencia === referencia);
    if (!tiquete) {
      alert("No se encontró el tiquete para reimprimir");
      return;
    }
    descargarPDF(tiquete);
  };

  // =========================
  // ===== Funciones Encomiendas
  // =========================
  const handleAgregarEncomienda = () => {
    if (!cedulaRemitente || !nombreRemitente || !lugarRemitente || !cedulaDestinatario || !nombreDestinatario || !lugarEntrega || !fechaEnvio) {
      alert("Completa todos los campos de la encomienda");
      return;
    }
    const nueva = {
      id: Date.now().toString(),
      cedulaRemitente,
      nombreRemitente,
      lugarRemitente,
      cedulaDestinatario,
      nombreDestinatario,
      lugarEntrega,
      fechaEnvio,
      reclamado,
      estado: reclamado ? "Entregado" : "En camino"
    };
    const actualizado = [nueva, ...encomiendas];
    setEncomiendas(actualizado);
    localStorage.setItem("encomiendas", JSON.stringify(actualizado));

    // Disparar evento personalizado para sincronizar otras partes de la app (ej: EncomiendasUsuario)
    window.dispatchEvent(new Event("encomiendasActualizadas"));

    // Limpiar campos
    setCedulaRemitente("");
    setNombreRemitente("");
    setLugarRemitente("");
    setCedulaDestinatario("");
    setNombreDestinatario("");
    setLugarEntrega("");
    setFechaEnvio("");
    setReclamado(false);
  };

  const toggleReclamado = (id) => {
    const actualizado = encomiendas.map(e => e.id === id ? {...e, reclamado: !e.reclamado, estado: (!e.reclamado) ? "Entregado" : e.estado } : e);
    setEncomiendas(actualizado);
    localStorage.setItem("encomiendas", JSON.stringify(actualizado));
    window.dispatchEvent(new Event("encomiendasActualizadas"));
  };

  const eliminarEncomienda = (id) => {
    const actualizado = encomiendas.filter(e => e.id !== id);
    setEncomiendas(actualizado);
    localStorage.setItem("encomiendas", JSON.stringify(actualizado));
    window.dispatchEvent(new Event("encomiendasActualizadas"));
  };

  // =========================
  // ===== Ventas por Fecha
  // =========================
  const ventasPorFecha = {};
  ventas.forEach(v => {
    if (!ventasPorFecha[v.fechaCompra]) ventasPorFecha[v.fechaCompra] = [];
    ventasPorFecha[v.fechaCompra].push(v);
  });

  // =========================
  // ===== Render
  // =========================
  return (
    <div className="container">
      <h2>Panel Administrativo - Taquilla</h2>

      {/* ===== Botones de pestañas ===== */}
      <div style={{marginBottom:20}}>
        <button className={pestana==="venta"?"active":""} onClick={()=>setPestana("venta")}>Venta Tiquetes</button>
        <button className={pestana==="historial"?"active":""} onClick={()=>setPestana("historial")}>Historial</button>
        <button className={pestana==="encomiendas"?"active":""} onClick={()=>setPestana("encomiendas")}>Encomiendas</button>
      </div>

      {/* =======================
           ===== PESTAÑA VENTA
           ======================= */}
      {pestana==="venta" && (
        <div className="seccion" style={{marginBottom:40}}>
          <h3>Venta de Tiquetes</h3>

          <div style={{marginBottom:24}}>
            <input type="text" placeholder="Referencia TKT-XXXXXX" value={referenciaCancelar} onChange={e=>setReferenciaCancelar(e.target.value)} />
            <button className="btn btn-red" onClick={handleCancelarTiquete}>Cancelar Tiquete</button>
          </div>

          {!tiqueteGenerado ? (
            <>
              <form className="form" onSubmit={handleSubmit}>
                <label>Nombre del cliente</label>
                <input type="text" value={nombreCliente} onChange={(e)=>setNombreCliente(e.target.value)} required />

                <label>Cédula del cliente</label>
                <input type="text" value={cedulaCliente} onChange={(e)=>setCedulaCliente(e.target.value)} required />

                <label>Origen</label>
                <select value={origen} onChange={(e)=>setOrigen(e.target.value)} required>
                  <option value="">Selecciona origen</option>
                  <option>Medellín</option>
                  <option>Andes</option>
                  <option>Jardín</option>
                  <option>Caldas</option>
                  <option>Amagá</option>
                </select>

                <label>Destino</label>
                <select value={destino} onChange={(e)=>setDestino(e.target.value)} required>
                  <option value="">Selecciona destino</option>
                  <option>Medellín</option>
                  <option>Andes</option>
                  <option>Jardín</option>
                  <option>Caldas</option>
                  <option>Amagá</option>
                </select>

                <label>Hora de salida</label>
                <select value={hora} onChange={(e)=>setHora(e.target.value)} required>
                  <option value="">Selecciona hora</option>
                  {(rutas[`${origen}→${destino}`]?.horarios||[]).map(h=>(<option key={h} value={formato12Horas(h)}>{formato12Horas(h)}</option>))}
                </select>

                <label>Fecha del viaje</label>
                <input type="date" value={fechaViaje} onChange={(e)=>setFechaViaje(e.target.value)} required />

                <label>Precio</label>
                <input type="text" value={precio} readOnly />

                <label>Número de pasajeros</label>
                <input type="number" min="1" max="10" value={pasajeros} onChange={(e)=>setPasajeros(parseInt(e.target.value,10)||1)} required />

                <button type="submit" className="btn btn-green">Generar tiquete y descargar PDF</button>
              </form>

              {/* ===== Asientos ===== */}
              <h3 style={{marginTop:24}}>Selecciona asientos</h3>
              <div className="bus">
                {asientos.map((fila,i)=>(
                  <div key={i} className="fila">
                    {fila.map(num=>{
                      const ocupado = ventas.some(v=>v.asientos.includes(num) && v.origen===origen && v.destino===destino && v.fecha===fechaViaje);
                      const seleccionado = asientosSeleccionados.includes(num);
                      return (
                        <div
                          key={num}
                          className={`asiento ${ocupado?"ocupado":seleccionado?"seleccionado":""}`}
                          onClick={()=>toggleAsiento(num)}
                          onMouseEnter={e=>{setHoverInfo(getInfoAsiento(num)); setTooltipPos({x:e.clientX,y:e.clientY});}}
                          onMouseLeave={()=>setHoverInfo("")}
                        >
                          {num}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Leyenda */}
              <h4 style={{marginTop: 20}}>Leyenda de Asientos</h4>
              <div className="leyenda" style={{display:"flex", gap:"20px", marginBottom:20}}>
                <div style={{display:"flex", alignItems:"center", gap:"5px"}}>
                  <div style={{width:20, height:20, backgroundColor:"red", border:"1px solid #000"}}></div>
                  <span>Ocupado</span>
                </div>
                <div style={{display:"flex", alignItems:"center", gap:"5px"}}>
                  <div style={{width:20, height:20, backgroundColor:"yellow", border:"1px solid #000"}}></div>
                  <span>Seleccionado</span>
                </div>
                <div style={{display:"flex", alignItems:"center", gap:"5px"}}>
                  <div style={{width:20, height:20, backgroundColor:"green", border:"1px solid #000"}}></div>
                  <span>Disponible</span>
                </div>
              </div>

              {hoverInfo && (
                <div className="tooltip" style={{top: tooltipPos.y+10, left: tooltipPos.x+10, whiteSpace:"pre-line"}}>
                  {hoverInfo}
                </div>
              )}
            </>
          ) : (
            <div>
              <p>Tiquete generado correctamente: {tiqueteGenerado.referencia}</p>
              {mostrarVolver && <button className="btn btn-blue" onClick={limpiarFormulario}>Volver a generar</button>}
            </div>
          )}
        </div>
      )}

      {/* =======================
           ===== PESTAÑA HISTORIAL
           ======================= */}
      {pestana==="historial" && (
        <div className="seccion">
          <h3>Historial de ventas</h3>
          {Object.keys(ventasPorFecha).sort((a,b)=>b.localeCompare(a)).map(fecha=>(
            <div key={fecha} style={{marginBottom:20}}>
              <h4>{fecha}</h4>
              <table className="table">
                <thead>
                  <tr>
                    <th>Referencia</th>
                    <th>Comprador</th>
                    <th>Documento</th>
                    <th>Origen</th>
                    <th>Destino</th>
                    <th>Hora</th>
                    <th>Asientos</th>
                    <th>Precio</th>
                    <th>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {ventasPorFecha[fecha].map(v=>(
                    <tr key={v.referencia}>
                      <td>{v.referencia}</td>
                      <td>{v.comprador}</td>
                      <td>{v.documento}</td>
                      <td>{v.origen}</td>
                      <td>{v.destino}</td>
                      <td>{v.hora}</td>
                      <td>{v.asientos.join(", ")}</td>
                      <td>{v.precio}</td>
                      <td><button className="btn btn-blue" onClick={()=>handleReimprimirPDF(v.referencia)}>Reimprimir PDF</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* =======================
           ===== PESTAÑA ENCOMIENDAS
           ======================= */}
      {pestana==="encomiendas" && (
        <div className="seccion">
          <h3>Encomiendas</h3>
          <div className="form-encomienda">
            <input type="text" placeholder="Cédula Remitente" value={cedulaRemitente} onChange={e=>setCedulaRemitente(e.target.value)} />
            <input type="text" placeholder="Nombre Remitente" value={nombreRemitente} onChange={e=>setNombreRemitente(e.target.value)} />
            <input type="text" placeholder="Lugar de donde envían" value={lugarRemitente} onChange={e=>setLugarRemitente(e.target.value)} />

            <input type="text" placeholder="Cédula Destinatario" value={cedulaDestinatario} onChange={e=>setCedulaDestinatario(e.target.value)} />
            <input type="text" placeholder="Nombre Destinatario" value={nombreDestinatario} onChange={e=>setNombreDestinatario(e.target.value)} />
            <input type="text" placeholder="Lugar de entrega" value={lugarEntrega} onChange={e=>setLugarEntrega(e.target.value)} />

            <input type="date" value={fechaEnvio} onChange={e=>setFechaEnvio(e.target.value)} />

            <label style={{display:"flex", alignItems:"center", gap:8}}>
              Reclamado
              <input type="checkbox" checked={reclamado} onChange={e=>setReclamado(e.target.checked)} />
            </label>

            <button className="btn btn-green" onClick={handleAgregarEncomienda}>Agregar Encomienda</button>
          </div>

          <table className="table" style={{marginTop:16}}>
            <thead>
              <tr>
                <th>ID</th>
                <th>Remitente</th>
                <th>Lugar Remitente</th>
                <th>Destinatario</th>
                <th>Lugar Entrega</th>
                <th>Fecha Envío</th>
                <th>Reclamado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {encomiendas.map(e=>(
                <tr key={e.id}>
                  <td>{e.id}</td>
                  <td>{e.nombreRemitente} ({e.cedulaRemitente})</td>
                  <td>{e.lugarRemitente}</td>
                  <td>{e.nombreDestinatario} ({e.cedulaDestinatario})</td>
                  <td>{e.lugarEntrega}</td>
                  <td>{e.fechaEnvio}</td>
                  <td>
                    <input type="checkbox" checked={!!e.reclamado} onChange={()=>toggleReclamado(e.id)} />
                  </td>
                  <td>
                    <button className="btn btn-red" onClick={()=>eliminarEncomienda(e.id)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default AdminPanel;
