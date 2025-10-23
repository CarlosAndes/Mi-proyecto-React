import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Estilos.css";

// Componente interno de Encomiendas
const Encomiendas = () => {
  const [cedula, setCedula] = useState("");
  const [resultado, setResultado] = useState(null);

  const handleConsulta = (e) => {
    e.preventDefault();
    let detalle = null;

    // Aquí agregas las cédulas/códigos válidos
    if (cedula === "1027890329") {
      detalle = {
        estado: "En camino 🚚",
        origen: "Medellín",
        destino: "Andes",
        fecha: "29/08/2025"
      };
    } else if (cedula === "1027890330") {
      detalle = {
        estado: "Entregado ✅",
        origen: "Medellín",
        destino: "Bogotá",
        fecha: "28/08/2025"
      };
    }

    setResultado(detalle || { mensaje: "No se encontró ninguna encomienda con esa cédula o código." });
  };

  return (
    <div className="encomiendas-container">
      <h2>📦 Consulta de Envíos</h2>
      <form onSubmit={handleConsulta}>
        <input
          type="text"
          placeholder="Ingresa tu cédula o código"
          value={cedula}
          onChange={(e) => setCedula(e.target.value)}
          required
        />
        <button type="submit" className="btn-consulta">Consultar</button>
      </form>

      {resultado && (
        <div className="resultado">
          {resultado.mensaje ? (
            <p>{resultado.mensaje}</p>
          ) : (
            <div>
              <p><strong>Estado:</strong> {resultado.estado}</p>
              <p><strong>Origen:</strong> {resultado.origen}</p>
              <p><strong>Destino:</strong> {resultado.destino}</p>
              <p><strong>Fecha envío:</strong> {resultado.fecha}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const Menu = () => {
  const navigate = useNavigate();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [usuario, setUsuario] = useState("");
  const [pagina, setPagina] = useState("menu"); // Para manejar la página activa

  // Obtener usuario logueado al montar componente
  useEffect(() => {
    const nombreUsuario = localStorage.getItem("usuarioLogueado");
    if (!nombreUsuario) {
      navigate("/"); // Redirige al login si no hay usuario
    } else {
      setUsuario(nombreUsuario);
    }
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("usuarioLogueado");
    alert("Sesión cerrada correctamente.");
    navigate("/");
  };

  const toggleMenu = () => {
    setMenuAbierto(!menuAbierto);
  };

  return (
    <div className="menu-page">
      {/* ===== Header ===== */}
      <header className="header">
        <div className="header-container">
          <img
            src="https://buscobus.com.co/wp-content/uploads/2017/05/coonorte.jpg"
            alt="Logo Coonorte"
            className="logo"
          />
          <div id="userGreeting">Bienvenido, {usuario}</div>
          <button className="menu-toggle" onClick={toggleMenu}>
            ☰
          </button>
        </div>

        <nav className={`nav ${menuAbierto ? "show" : ""}`}>
          <button onClick={() => setPagina("menu")} className={pagina==="menu"?"active":""}>
            Menú
          </button>
          <button onClick={handleLogout}>Cerrar sesión</button>
        </nav>
      </header>

      {/* ===== Main ===== */}
      <main className="container">
        {pagina === "menu" && (
          <>
            <h2>Menú Principal</h2>
            <div className="menu-grid">
              <button onClick={() => navigate("/compras")} className="menu-card">
                🚌 Comprar Tiquete
              </button>
              <button onClick={() => navigate("/contacto")} className="menu-card">
                ☎️ Contacto
              </button>
              <button onClick={() => setPagina("encomiendas")} className="menu-card">
                📦 Encomiendas
              </button>
              <button onClick={() => navigate("/quejas")} className="menu-card">
                📢 Quejas
              </button>
            </div>
          </>
        )}

        {pagina === "encomiendas" && <Encomiendas />}
      </main>

      {/* ===== Footer ===== */}
      <footer className="footer">
        <div className="supertransporte">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUGdmcTbvDNkc7SScgSSXnKnG0-cFe3x7q8w&s"
            alt="Vigilado Supertransporte"
          />
        </div>
        <p>© 2025 Coonorte - Todos los derechos reservados</p>
      </footer>
    </div>
  );
};

export default Menu;
