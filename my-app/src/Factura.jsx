import React from "react";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import "./Estilos.css";

function Factura() {
  const navigate = useNavigate();

  const compra = JSON.parse(localStorage.getItem("ultimoTiquete"));
  const usuario = JSON.parse(localStorage.getItem("usuarioRegistrado"));

  if (!compra) {
    return (
      <div className="container">
        <h2>No hay información de compra disponible</h2>
        <button onClick={() => navigate("/compras")} className="btn-green">
          Volver a comprar
        </button>
      </div>
    );
  }

  const comprador = compra?.comprador || usuario?.nombre || "Invitado";
  const documento = compra?.documento || usuario?.documento || "-";
  const fechaCompra = compra?.fechaCompra || new Date().toLocaleDateString();
  const horaCompra = compra?.horaCompra || new Date().toLocaleTimeString();
  const modoPago = compra?.modoPago || "No especificado";

  // Función para convertir hora a formato 12h AM/PM
  const formato12Horas = (horaStr) => {
    if (!horaStr) return "";
    let [hora, min] = horaStr.split(":");
    let horaInt = parseInt(hora, 10);
    const ampm = horaInt >= 12 ? "PM" : "AM";
    horaInt = horaInt % 12 === 0 ? 12 : horaInt % 12;
    return `${horaInt}:${min} ${ampm}`;
  };

  const horaViajeFormateada = formato12Horas(compra.hora);

  // ✅ NUEVO: QR con enlace directo al sistema de verificación
  const qrData = `${window.location.origin}/verificar/${compra.referencia}`;

  const descargarPDF = () => {
    const facturaElemento = document.getElementById("factura");
    html2canvas(facturaElemento).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Factura-${compra.referencia}.pdf`);
    });
  };

  return (
    <div
      className="container factura"
      id="factura"
      style={{
        position: "relative",
        padding: "20px",
        backgroundColor: "#fff",
        minHeight: "900px",
      }}
    >
      {/* Logo arriba como marca de agua */}
      <img
        src="https://buscobus.com.co/wp-content/uploads/2017/05/coonorte.jpg"
        alt="Logo Coonorte"
        style={{
          position: "absolute",
          top: "20px",
          left: "50%",
          transform: "translateX(-50%)",
          width: "250px",
          opacity: 0.15,
          zIndex: 0,
        }}
      />

      {/* Encabezado */}
      <div
        style={{
          textAlign: "center",
          marginBottom: "40px",
          zIndex: 1,
          position: "relative",
        }}
      >
        <h1 style={{ margin: 0 }}>Factura de Compra</h1>
        <p style={{ margin: "5px 0" }}>
          <strong>Referencia:</strong> {compra.referencia}
        </p>
      </div>

      {/* Secciones de información */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Información de pasajero y viaje */}
        <div style={{ flex: "1", marginRight: "20px" }}>
          <h3>Datos del Pasajero</h3>
          <p><strong>Nombre:</strong> {comprador}</p>
          <p><strong>Cédula:</strong> {documento}</p>
          <p><strong>Pasajeros:</strong> {compra.pasajeros}</p>
          <p><strong>Asientos:</strong> {compra.asientos.join(", ")}</p>

          <h3 style={{ marginTop: "20px" }}>Datos del Viaje</h3>
          <p><strong>Origen:</strong> {compra.origen}</p>
          <p><strong>Destino:</strong> {compra.destino}</p>
          <p><strong>Fecha de viaje:</strong> {compra.fecha}</p>
          <p><strong>Hora de viaje:</strong> {horaViajeFormateada}</p>

          <h3 style={{ marginTop: "20px" }}>Datos de Compra</h3>
          <p><strong>Fecha de compra:</strong> {fechaCompra}</p>
          <p><strong>Hora de compra:</strong> {horaCompra}</p>
          <p><strong>Modo de pago:</strong> {modoPago}</p>
          <p><strong>Precio:</strong> {compra.precio}</p>
        </div>

        {/* QR */}
        <div style={{ flexShrink: 0, textAlign: "center" }}>
          <QRCodeCanvas value={qrData} size={180} />
          <p style={{ marginTop: "10px", fontSize: "14px", color: "#555" }}>
            Escanea el código QR para verificar tu tiquete
          </p>
        </div>
      </div>

      {/* Botones */}
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          gap: "15px",
          marginTop: "40px",
          position: "relative",
          zIndex: 1,
        }}
      >
        <button onClick={() => navigate("/menu")} className="btn-green">
          Volver al menú
        </button>
        <button onClick={descargarPDF} className="btn-green">
          Descargar PDF
        </button>
      </div>
    </div>
  );
}

export default Factura;
