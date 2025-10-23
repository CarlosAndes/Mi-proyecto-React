import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Estilos.css";

const Recuperar = () => {
  const [step, setStep] = useState(1); // 1 = pedir email, 2 = código, 3 = nueva contraseña
  const [email, setEmail] = useState("");
  const [codigo, setCodigo] = useState("");
  const [codigoEnviado, setCodigoEnviado] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const navigate = useNavigate();

  // Paso 1: Enviar código
  const handleSendCode = (e) => {
    e.preventDefault();
    const usuario = JSON.parse(localStorage.getItem("usuarioRegistrado"));

    if (!usuario) {
      alert("No hay usuarios registrados.");
      return;
    }

    if (email === usuario.email) {
      const randomCode = Math.floor(100000 + Math.random() * 900000).toString();
      setCodigoEnviado(randomCode);
      alert(`Código de verificación enviado a ${email}: ${randomCode}`); // Simula envío por correo
      setStep(2);
    } else {
      alert("Correo no encontrado.");
    }
  };

  // Paso 2: Verificar código
  const handleVerifyCode = (e) => {
    e.preventDefault();
    if (codigo === codigoEnviado) {
      setStep(3);
    } else {
      alert("Código incorrecto. Intenta nuevamente.");
    }
  };

  // Paso 3: Cambiar contraseña
  const handleChangePassword = (e) => {
    e.preventDefault();

    if (newPass !== confirmPass) {
      alert("Las contraseñas no coinciden.");
      return;
    }

    let usuario = JSON.parse(localStorage.getItem("usuarioRegistrado"));
    usuario.password = newPass;
    localStorage.setItem("usuarioRegistrado", JSON.stringify(usuario));

    alert("Contraseña cambiada exitosamente.");
    navigate("/");
  };

  return (
    <div className="container recuperar-container">
      <h2>Recuperar Contraseña</h2>

      {step === 1 && (
        <form onSubmit={handleSendCode} className="form">
          <label htmlFor="email">Correo registrado:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Ingresa tu correo"
            required
          />
          <button type="submit" className="btn btn-green">
            Enviar código
          </button>
        </form>
      )}

      {step === 2 && (
        <form onSubmit={handleVerifyCode} className="form">
          <label htmlFor="codigo">Código de verificación:</label>
          <input
            type="text"
            id="codigo"
            value={codigo}
            onChange={(e) => setCodigo(e.target.value)}
            placeholder="Ingresa el código enviado"
            required
          />
          <button type="submit" className="btn btn-green">
            Verificar código
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={handleChangePassword} className="form">
          <label htmlFor="newPass">Nueva contraseña:</label>
          <input
            type="password"
            id="newPass"
            value={newPass}
            onChange={(e) => setNewPass(e.target.value)}
            placeholder="Nueva contraseña"
            required
          />

          <label htmlFor="confirmPass">Confirmar contraseña:</label>
          <input
            type="password"
            id="confirmPass"
            value={confirmPass}
            onChange={(e) => setConfirmPass(e.target.value)}
            placeholder="Confirma la contraseña"
            required
          />

          <button type="submit" className="btn btn-green">
            Cambiar contraseña
          </button>
        </form>
      )}

      <p>
        <a href="/">Volver al Login</a>
      </p>
    </div>
  );
};

export default Recuperar;
