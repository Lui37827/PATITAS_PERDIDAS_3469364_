import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEMOS = {
  usuario: {
    email: "andres.silva@correo.com",
    password: "Cliente2026*",
    titulo: "Iniciar sesión",
    sub: "Ingresa con tu cuenta personal o de fundación",
  },
  admin: {
    email: "mariana@huellitascallejeros.org",
    password: "Director2026*",
    titulo: "Acceso Administrador",
    sub: "Ingresa con tus credenciales administrativas",
  },
  fundacion: {
    email: "contacto@huellitascallejeras.org",
    password: "huellitas123",
    titulo: "Iniciar sesión",
    sub: "Ingresa con tu cuenta de fundación",
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [paso, setPaso] = useState("bienvenida");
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
    setPaso("form");
  };

  const volverPaso = () => {
    setError("");
    if (paso === "form") {
      setPaso("bienvenida");
    } else {
      navigate("/");
    }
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
      if (data?.token) localStorage.setItem("token", data.token);
      if (data?.usuario) localStorage.setItem("usuario", JSON.stringify(data.usuario));
      navigate(data?.usuario?.rol === "admin" || rolVista === "admin" ? "/admin" : "/");
    } catch (err) {
      setError(err.response?.data?.mensaje || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="bg-white min-vh-100 d-flex flex-column justify-content-center py-4">
      <div className="container" style={{ maxWidth: "460px" }}>
        <button
          type="button"
          onClick={volverPaso}
          className="btn btn-link text-decoration-none text-secondary px-0 mb-3 small"
        >
          <i className="bi bi-arrow-left me-1"></i>Volver
        </button>

        {paso === "bienvenida" ? (
          <div className="text-center px-2">
            <div
              className="mx-auto mb-4 d-flex align-items-center justify-content-center rounded-4 shadow-sm"
              style={{ width: "68px", height: "68px", backgroundColor: "#167a52", color: "#fff" }}
            >
              <i className="bi bi-heart-pulse-fill fs-2"></i>
            </div>

            <h1 className="h2 fw-bold mb-2" style={{ color: "#24332d" }}>
              Bienvenido a Patitas
              <span className="d-block">Perdidas</span>
            </h1>
            <p className="text-muted small mb-4">
              Ingresa a tu cuenta o crea una nueva para continuar.
            </p>

            <div className="d-grid gap-3 mb-4">
              <button
                type="button"
                onClick={() => abrirFormulario("usuario")}
                className="btn py-3 fw-semibold rounded-3 text-white"
                style={{ backgroundColor: "#167a52", borderColor: "#167a52" }}
              >
                <i className="bi bi-box-arrow-in-right me-2"></i>INICIAR SESIÓN
              </button>

              <Link
                to="/"
                className="btn btn-outline-secondary py-3 fw-semibold rounded-3"
                style={{ borderColor: "#167a52", color: "#167a52" }}
              >
                <i className="bi bi-person-plus me-2"></i>REGISTRARSE
              </Link>
            </div>
          </div>
        ) : (
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <h2 className="h4 fw-bold mb-1">{demo.titulo}</h2>
            <p className="text-muted small mb-4">{demo.sub}</p>

            <div className="btn-group w-100 mb-4" role="group" aria-label="Tipo de cuenta">
              {[
                ["usuario", "Usuario"],
                ["fundacion", "Fundación"],
                ["admin", "Administrador"],
              ].map(([rol, etiqueta]) => (
                <button
                  key={rol}
                  type="button"
                  className={`btn btn-sm ${rolVista === rol ? "btn-success" : "btn-outline-success"}`}
                  onClick={() => abrirFormulario(rol)}
                >
                  {etiqueta}
                </button>
              ))}
            </div>

            <div className="p-3 mb-4 rounded-3 bg-light">
              <div className="small fw-semibold text-success-emphasis mb-1">Cuenta de prueba</div>
              <div className="small text-muted mb-2">{demo.email} / {demo.password}</div>
              <button type="button" className="btn btn-sm btn-success" onClick={usarDemo}>
                Usar demo <i className="bi bi-arrow-right ms-1"></i>
              </button>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-uppercase text-muted">
                  Correo electrónico
                </label>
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
                <label className="form-label small fw-semibold text-uppercase text-muted">
                  Contraseña
                </label>
                <div className="input-group">
                  <input
                    type={verClave ? "text" : "password"}
                    className="form-control"
                    placeholder="••••••••"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => setVerClave((visible) => !visible)}
                  >
                    <i className={`bi ${verClave ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-success w-100 py-2 fw-semibold"
                disabled={cargando}
              >
                {cargando ? "Ingresando..." : "Iniciar sesión"}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
