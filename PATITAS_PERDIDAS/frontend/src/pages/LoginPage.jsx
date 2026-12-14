import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEMOS = {
  usuario: {
    email: "andres.silva@correo.com",
    password: "Cliente123*",
    titulo: "Iniciar sesión",
    sub: "Ingresa con tu cuenta personal o de fundación",
  },
  admin: {
    email: "mariana@huellitacallejeros.org",
    password: "Admin123*",
    titulo: "Acceso Administrador",
    sub: "Ingresa con tus credenciales administrativas",
  },
  fundacion: {
    email: "contacto@huellitacallejeras.org",
    password: "Admin123*",
    titulo: "Iniciar sesión",
    sub: "Ingresa con tu cuenta de fundación",
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [rolVista, setRolVista] = useState("usuario");
  const [form, setForm] = useState({ email: "", password: "" });
  const [verClave, setVerClave] = useState(false);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const demo = DEMOS[rolVista];

  const abrirFormulario = (rol = "usuario") => {
    setRolVista(rol);
    setError("");
    setForm({ email: "", password: "" });
  };

  const volverPaso = () => {
    setError("");
    navigate("/acceso");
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

      if (rolVista === "admin" && !["admin", "administrador"].includes(rolUsuario)) {
        setError("Esta cuenta no tiene permisos de administrador.");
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
    <div className="pp-login-page min-vh-100 d-flex justify-content-center py-3 py-md-4">
      <div className="container pp-login-container">
        <button
          type="button"
          onClick={volverPaso}
          className="btn btn-link pp-login-back text-decoration-none px-0 mb-3"
        >
          <i className="bi bi-arrow-left me-1"></i>Volver
        </button>

        <div className="pp-login-tabs mx-auto mb-3" role="tablist" aria-label="Tipo de cuenta">
          {[
            ["usuario", "Persona", "person"],
            ["fundacion", "Fundación", "building"],
            ["admin", "Administrador", "shield-check"],
          ].map(([rol, etiqueta, icono]) => (
            <button
              key={rol}
              type="button"
              className={`pp-login-tab ${rolVista === rol ? "active" : ""}`}
              onClick={() => abrirFormulario(rol)}
            >
              <i className={`bi bi-${icono} me-1`}></i>{etiqueta}
            </button>
          ))}
        </div>

        <div className="text-center mb-3">
          <div className="pp-login-icon mx-auto mb-2">
            <i className={`bi ${rolVista === "admin" ? "bi-shield-check" : rolVista === "fundacion" ? "bi-building" : "bi-person"}`}></i>
          </div>
          <h1 className="pp-login-title mb-1">{demo.titulo}</h1>
          <p className="pp-login-subtitle mb-0">{demo.sub}</p>
        </div>

        <div className="card pp-login-card border-0 mx-auto p-3 p-sm-4">
          <div className="pp-demo-box p-3 mb-3">
            <div className="pp-demo-title mb-1">Cuenta de prueba — {rolVista === "fundacion" ? "Fundación" : rolVista === "admin" ? "Administrador" : "Persona"}</div>
            <div className="pp-demo-credentials mb-2">{demo.email} / {demo.password}</div>
            <button type="button" className="btn pp-demo-button btn-sm" onClick={usarDemo}>
              Usar demo
              <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="pp-field-label" htmlFor="login-email">Correo electrónico</label>
              <input
                id="login-email"
                type="email"
                className="form-control pp-register-input"
                placeholder="tu@correo.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>

            <div className="mb-4">
              <label className="pp-field-label" htmlFor="login-password">Contraseña</label>
              <div className="input-group pp-password-group">
                <input
                  id="login-password"
                  type={verClave ? "text" : "password"}
                  className="form-control pp-register-input"
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <button
                  type="button"
                  className="input-group-text pp-register-eye"
                  onClick={() => setVerClave((visible) => !visible)}
                  aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  <i className={`bi ${verClave ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
            </div>

            <button type="submit" className="btn pp-register-submit w-100" disabled={cargando}>
              {cargando ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Ingresando...
                </>
              ) : "Iniciar sesión"}
            </button>
          </form>
        </div>

        <div className="text-center mt-3 small">
          <div className="mb-2">
            <button type="button" className="btn btn-link pp-login-link p-0 text-decoration-none">
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <span className="text-muted">¿No tienes cuenta? </span>
          <Link to="/acceso" className="pp-login-link fw-semibold text-decoration-none">Regístrate aquí</Link>
        </div>
      </div>
    </div>
  );
}