import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Estilos.css";

const Registro = () => {
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [documento, setDocumento] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    if (
      nombre.trim() === "" ||
      email.trim() === "" ||
      documento.trim() === "" ||
      password.trim() === "" ||
      confirm.trim() === ""
    ) {
      alert("Por favor completa todos los campos.");
      return;
    }

    if (password.length < 6) {
      alert("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    if (password !== confirm) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    const nuevoUsuario = {
      nombre,
      email,
      documento,
      password,
    };

    // 🔹 Leemos todos los usuarios guardados, o inicializamos array vacío
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    // 🔹 Verificamos que no exista un usuario con el mismo email o documento
    const existe = usuarios.some(
      (u) => u.email === email || u.documento === documento
    );

    if (existe) {
      alert("Ya existe un usuario con ese correo o documento.");
      return;
    }

    // 🔹 Agregamos el nuevo usuario al array
    usuarios.push(nuevoUsuario);

    // 🔹 Guardamos el array completo en localStorage
    localStorage.setItem("usuarios", JSON.stringify(usuarios));

    // 🔹 Guardamos también "usuarioRegistrado" para compatibilidad con tu Login
    localStorage.setItem("usuarioRegistrado", JSON.stringify(nuevoUsuario));

    alert("Registro exitoso. ¡Ya puedes iniciar sesión!");
    navigate("/");
  };

  const toggleMenu = () => {
    const nav = document.getElementById("navMenu");
    nav.classList.toggle("show");
  };

  return (
    <div>
      <header className="header">
        <div className="header-container">
          <img
            src="https://buscobus.com.co/wp-content/uploads/2017/05/coonorte.jpg"
            alt="Logo Coonorte"
            className="logo"
          />
          <button className="menu-toggle" onClick={toggleMenu}>
            ☰
          </button>
        </div>

        <nav className="nav" id="navMenu">
          <a href="/">Login</a>
          <a href="/registro" className="active">
            Registro
          </a>
          <a href="/contacto">Contacto</a>
        </nav>
      </header>

      <main className="container">
        <div className="hero-img">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShmTODXOIyFWmyEpjdxLzTiAyzdfQEWmOGNA&s"
            alt="Bus Coonorte"
          />
        </div>

        <section className="registro-section">
          <h2>Registro de Usuario</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label htmlFor="nombre">Nombre y Apellidos</label>
            <input
              type="text"
              id="nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              placeholder="Ingresa tu nombre completo"
              required
            />

            <label htmlFor="email">Correo Electrónico</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ejemplo@correo.com"
              required
            />

            <label htmlFor="documento">Número de Documento</label>
            <input
              type="text"
              id="documento"
              value={documento}
              onChange={(e) => setDocumento(e.target.value)}
              placeholder="Ingresa tu número de cédula"
              required
            />

            <label htmlFor="password">Contraseña</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
            />

            <label htmlFor="confirm">Confirmar Contraseña</label>
            <input
              type="password"
              id="confirm"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="********"
              required
            />

            <button type="submit" className="btn btn-blue">
              Registrarse
            </button>

            <p>
              ¿Ya tienes cuenta? <a href="/">Inicia sesión</a>
            </p>
          </form>
        </section>
      </main>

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

export default Registro;
