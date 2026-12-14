import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEMOS = {
  persona: {
    email: "andres.silva@correo.com",
    password: "Cliente123*",
    sub: "Ingresa con tu cuenta personal",
  },
  fundacion: {
    email: "contacto@huellitacallejeras.org",
    password: "Admin123*",
    sub: "Ingresa con la cuenta de tu fundación",
  },
  admin: {
    email: "mariana@huellitacallejeros.org",
    password: "Admin123*",
    sub: "Ingresa con la cuenta de administrador",
  },
};

const ROLES = [
  { id: "persona", label: "Persona", icon: "bi-person" },
  { id: "fundacion", label: "Fundación", icon: "bi-building" },
  { id: "admin", label: "Administrador", icon: "bi-shield-lock" },
];

export default function LoginPage() {
  const navigate = useNavigate();
  const [tipo, setTipo] = useState("persona");
  const [form, setForm] = useState({ email: "", password: "" });
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const demo = DEMOS[tipo];

  const cambiarTipo = (rol) => {
    setTipo(rol);
    setError("");
  };

  const usarDemo = () => {
    setError("");
    setForm({ email: demo.email, password: demo.password });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setCargando(true);
    try {
      const { data } = await api.post("/auth/login", form);
      const rolUsuario = String(data?.usuario?.rol || "").trim().toLowerCase();
      const rutasPorRol = {
        persona: "/persona",
        fundacion: "/fundacion",
        admin: "/admin",
        administrador: "/admin",
      };
      const rutaDestino = rutasPorRol[rolUsuario];

      if (!rutaDestino) {
        setError("El backend devolvió un rol de usuario no reconocido.");
        return;
      }

      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.usuario) localStorage.setItem("usuario", JSON.stringify(data.usuario));
      navigate(rutaDestino);
    } catch (err) {
      setError(err.response?.data?.mensaje || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "480px" }}>
        <Link to="/" className="btn btn-link text-decoration-none text-secondary px-0 mb-3">
          <i className="bi bi-arrow-left me-1"></i>Volver
        </Link>

        <div className="btn-group w-100 mb-4 bg-white p-1 rounded-3 shadow-sm">
          {ROLES.map((rol) => (
            <button
              key={rol.id}
              type="button"
              className={`btn btn-sm rounded-2 py-2 ${
                tipo === rol.id ? "btn-light border fw-semibold" : "btn-white text-muted"
              }`}
              onClick={() => cambiarTipo(rol.id)}
            >
              <i className={`bi ${rol.icon} me-1`}></i>
              {rol.label}
            </button>
          ))}
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
            style={{ width: "42px", height: "42px", backgroundColor: "#e7f3ed", color: "#1e6b49" }}
          >
            <i className="bi bi-box-arrow-in-right fs-5"></i>
          </div>

          <h2 className="h4 fw-bold mb-1">Iniciar sesión</h2>
          <p className="text-muted small mb-4">{demo.sub}</p>

          <div className="pp-demo-box p-3 mb-4">
            <div className="small fw-semibold text-success-emphasis mb-1">Cuenta de prueba</div>
            <div className="small text-muted mb-2">{demo.email} / {demo.password}</div>
            <button type="button" className="btn btn-sm pp-btn-primary-green" onClick={usarDemo}>
              Usar demo <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-uppercase text-muted">Correo electrónico</label>
              <input
                type="email"
                className="form-control"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-uppercase text-muted">Contraseña</label>
              <div className="input-group">
                <input
                  type={verClave ? "text" : "password"}
                  className="form-control"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button type="button" className="btn btn-outline-secondary" onClick={() => setVerClave((v) => !v)}>
                  <i className={`bi ${verClave ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
            </div>

            <button type="submit" className="btn pp-btn-primary-green w-100 py-2 fw-semibold" disabled={cargando}>
              {cargando ? "Ingresando..." : "Iniciar sesión"}
            </button>
          </form>

          <div className="text-center mt-4 small">
            <div className="mb-2">
              <Link to="/recuperar" className="text-muted text-decoration-none">¿Olvidaste tu contraseña?</Link>
            </div>
            <span className="text-muted">¿No tienes cuenta? </span>
            <Link to="/acceso" className="text-success fw-semibold text-decoration-none">Regístrate aquí</Link>
          </div>
        </div>
      </div>
    </div>
  );
}