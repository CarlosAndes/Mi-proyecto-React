import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./Login";
import Registro from "./Registro";
import Menu from "./Menu";
import Contacto from "./Contacto";
import Compras from "./Compras";
import Factura from "./Factura";
import Recuperar from "./Recuperar";
import Pago from "./Pago";
import Verificar from "./Verificar";
import AdminPanel from "./AdminPanel";
import "./Estilos.css";

// 🔒 Protección de rutas con sesión
const PrivateRoute = ({ children }) => {
  const isLogged = localStorage.getItem("usuarioLogueado"); // ✅ Sin JSON.parse()
  return isLogged ? children : <Navigate to="/" replace />;
};

// 🔒 Protección exclusiva para Admin
const AdminRoute = ({ children }) => {
  const email = localStorage.getItem("usuarioLogueadoEmail"); // ✅ Sin JSON.parse()
  return email === "taquilla.coonorte@gmail.com" ? children : <Navigate to="/" replace />;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />

        <Route
          path="/menu"
          element={
            <PrivateRoute>
              <Menu />
            </PrivateRoute>
          }
        />

        <Route
          path="/compras"
          element={
            <PrivateRoute>
              <Compras />
            </PrivateRoute>
          }
        />

        <Route
          path="/pago"
          element={
            <PrivateRoute>
              <Pago />
            </PrivateRoute>
          }
        />

        <Route
          path="/factura"
          element={
            <PrivateRoute>
              <Factura />
            </PrivateRoute>
          }
        />

        {/* ✅ Panel Administrativo solo para taquilla */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          }
        />

        <Route path="/verificar/:referencia" element={<Verificar />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
