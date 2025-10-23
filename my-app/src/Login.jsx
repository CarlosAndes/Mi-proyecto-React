import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Estilos.css";

const Login = () => {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();

    // 🔹 Obtenemos todos los usuarios registrados
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];

    if (usuarios.length === 0) {
      alert("No hay usuarios registrados. Por favor regístrate primero.");
      navigate("/registro");
      return;
    }

    if (user.trim() === "" || pass.trim() === "") {
      alert("Por favor ingresa usuario y contraseña.");
      return;
    }

    // 🔹 Buscamos un usuario que coincida con email o nombre y contraseña
    const usuarioEncontrado = usuarios.find(
      (u) =>
        (u.email === user || u.nombre === user) &&
        u.password === pass
    );

    if (usuarioEncontrado) {
      // Guardamos nombre y email del usuario logueado
      localStorage.setItem("usuarioLogueado", usuarioEncontrado.nombre);
      localStorage.setItem("usuarioLogueadoEmail", usuarioEncontrado.email);

      // Redirigir según tipo de usuario
      if (usuarioEncontrado.email === "taquilla.coonorte@gmail.com") {
        alert("Bienvenido al panel administrativo de taquilla.");
        navigate("/admin");
      } else {
        alert(`¡Bienvenido, ${usuarioEncontrado.nombre}!`);
        navigate("/menu");
      }
    } else {
      alert("Usuario o contraseña incorrectos.");
    }
  };

  // 🚫 Bloquea totalmente el acceso a "Compra" si no hay sesión ni registro
  const handleCompraClick = () => {
    const usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
    const usuarioLogueado = localStorage.getItem("usuarioLogueado");

    if (usuarios.length === 0) {
      alert("Debes registrarte antes de acceder a la sección de Compras.");
      navigate("/registro");
      return;
    }

    if (!usuarioLogueado) {
      alert("Debes iniciar sesión para acceder a la sección de Compras.");
      navigate("/");
      return;
    }

    // ✅ Si todo bien, entra a compras
    navigate("/compras");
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
          <a href="/" className="active">Login</a>
          <a href="/registro">Registro</a>
          <a href="/contacto">Contacto</a>
          <button onClick={handleCompraClick} className="link-btn">
            Compra
          </button>
        </nav>
      </header>

      <main className="container">
        <div className="hero-img">
          <img
            src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShmTODXOIyFWmyEpjdxLzTiAyzdfQEWmOGNA&s"
            alt="Bus Coonorte"
          />
        </div>

        <section className="login-section">
          <h2>Iniciar Sesión</h2>
          <form className="form" onSubmit={handleSubmit}>
            <label htmlFor="user">Correo o Nombre</label>
            <input
              type="text"
              id="user"
              value={user}
              onChange={(e) => setUser(e.target.value)}
              placeholder="Ingresa tu correo o nombre"
              required
            />

            <label htmlFor="pass">Contraseña</label>
            <input
              type="password"
              id="pass"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
              placeholder="********"
              required
            />

            <button type="submit" className="btn btn-green">
              Ingresar
            </button>

            <p>
              <a href="/recuperar" className="forgot-pass">
                ¿Olvidaste tu contraseña?
              </a>
            </p>

            <p>
              ¿No tienes cuenta? <a href="/registro">Regístrate aquí</a>
            </p>
          </form>
        </section>

        <section className="social-login">
          <p>Síguenos en redes</p>
          <a href="https://wa.me/573043364281" target="_blank" rel="noreferrer">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/6/6b/WhatsApp.svg"
              alt="WhatsApp"
            />
          </a>
          <a href="https://www.facebook.com/tu_pagina" target="_blank" rel="noreferrer">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/5/51/Facebook_f_logo_%282019%29.svg"
              alt="Facebook"
            />
          </a>
          <a href="https://www.instagram.com/tu_usuario" target="_blank" rel="noreferrer">
            <img
              src="https://upload.wikimedia.org/wikipedia/commons/a/a5/Instagram_icon.png"
              alt="Instagram"
            />
          </a>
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

export default Login;

