import React from "react";
import "./Estilos.css";

const Contacto = () => {
  return (
    <div>
      <header className="header">
        <div className="header-container">
          <img
            src="https://buscobus.com.co/wp-content/uploads/2017/05/coonorte.jpg"
            alt="Logo Coonorte"
            className="logo"
          />
        </div>
        <nav className="nav">
    
        
             <a href="/" className="active">Login</a>
          <a href="/registro">Registro</a>
          
          <a href="/contacto" className="active">Contacto</a>
        </nav>
      </header>

      <main className="container">
        <h2>Contáctanos</h2>
        <p>📍 Dirección: Oficina Central - Andes, Antioquia</p>
        <p>📞 Teléfono: +57 604 841 23 45</p>
        <p>📧 Correo: soporte@coonorte.com.co</p>
      </main>

      <footer className="footer">
        <p>© 2025 Coonorte - Todos los derechos reservados</p>
      </footer>
    </div>
  );
};

export default Contacto;
