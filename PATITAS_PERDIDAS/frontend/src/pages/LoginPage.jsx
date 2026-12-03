import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEMO_ACCOUNTS = {
persona: {
    email: "maria@ejemplo.com",
    password: "demo1234",
},
fundacion: {
    email: "fundacion@ejemplo.com",
    password: "demo1234",
},
};

export default function LoginPage() {
const navigate = useNavigate();
const [accountType, setAccountType] = useState("persona");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [errorMsg, setErrorMsg] = useState("");
const [loading, setLoading] = useState(false);

const demo = DEMO_ACCOUNTS[accountType];

const handleUseDemo = () => {
    setErrorMsg("");
    setEmail(demo.email);
    setPassword(demo.password);
};

const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setLoading(true);

    try {

        const { data } = await api.post("/auth/login", {
        email,
        password,
    });
if (data?.token) {
        localStorage.setItem("token", data.token);
    }

    if (data?.usuario) {
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
    }

navigate("/");
    } catch (err) {
    const msg =
        err.response?.data?.mensaje ||
        "No se pudo iniciar sesión. Verifica el servidor y tus datos.";
setErrorMsg(msg);
    } finally {
setLoading(false);
    }
};

return (
    <div className="bg-light min-vh-100 py-4">
<div className="container" style={{ maxWidth: "460px" }}>
        <Link to="/" className="btn btn-link text-decoration-none text-secondary px-0 mb-3">
        <i className="bi bi-arrow-left me-1"></i>Volver
        </Link>

        <div className="btn-group w-100 mb-4 bg-white p-1 rounded-3 shadow-sm" role="group">
        <button
            type="button"
            className={`btn rounded-2 py-2 ${
            accountType === "persona" ? "btn-light border fw-semibold" : "btn-white text-muted"
            }`}
            onClick={() => setAccountType("persona")}
        >
            <i className="bi bi-person me-2"></i>Persona
        </button>
        <button
            type="button"
            className={`btn rounded-2 py-2 ${
            accountType === "fundacion" ? "btn-light border fw-semibold" : "btn-white text-muted"
            }`}
            onClick={() => setAccountType("fundacion")}
        >
            <i className="bi bi-building me-2"></i>Fundación
        </button>
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4">
        <div
            className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
            style={{ width: "42px", height: "42px", backgroundColor: "#e7f3ed", color: "#1e6b49" }}
        >
            <i className="bi bi-box-arrow-in-right fs-5"></i>
        </div>

        <h2 className="h4 fw-bold mb-1">Iniciar sesión</h2>
        <p className="text-muted small mb-4">
            {accountType === "persona"
            ? "Ingresa con tu cuenta personal"
            : "Ingresa con la cuenta de tu fundación"}
        </p>

        <div className="pp-demo-box p-3 mb-4">
            <div className="small fw-semibold text-success-emphasis mb-1">Cuenta de prueba</div>
            <div className="small text-muted mb-2">
            {demo.email} / {demo.password}
            </div>
            <button
            type="button"
            className="btn btn-sm pp-btn-primary-green"
            onClick={handleUseDemo}
            >
            Usar demo <i className="bi bi-arrow-right ms-1"></i>
            </button>
        </div>

        {errorMsg && (
            <div className="alert alert-danger py-2 small" role="alert">
            {errorMsg}
            </div>
        )}

        <form onSubmit={handleSubmit}>
            <div className="mb-3">
            <label className="form-label small fw-semibold text-uppercase text-muted">
                Correo electrónico
        </label>
            <input
                type="email"
                className="form-control"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required />
            </div>

            <div className="mb-4">
            <label className="form-label small fw-semibold text-uppercase text-muted">
                Contraseña
            </label>
            <div className="input-group">
                <input
                type={showPassword ? "text" : "password"}
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                />
                <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => setShowPassword((prev) => !prev)}
                Maria-label="Mostrar contraseña"
                >
                <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
            </div>
            </div>

            <button
            type="submit"
            className="btn pp-btn-primary-green w-100 py-2 fw-semibold"
            disabled={loading}
            >
        {loading ? "Ingresando..." : "Iniciar sesión"}
            </button>
</form>

        <div className="text-center mt-4 small">
            <div className="mb-2">
<Link to="/recuperar" className="text-muted text-decoration-none">
                ¿Olvidaste tu contraseña?
            </Link>
            </div>
            <span className="text-muted">¿No tienes cuenta? </span>
            <Link to="/registro" className="text-success fw-semibold text-decoration-none">
            Regístrate aquí
            </Link>
        </div>
        </div>
</div>
    </div>
);
}

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const DEMO_ACCOUNTS = {
  persona: {
    email: "maria@ejemplo.com",
    password: "demo1234",
  },
  fundacion: {
    email: "fundacion@ejemplo.com",
    password: "demo1234",
  },
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [accountType, setAccountType] = useState("persona");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const demo = DEMO_ACCOUNTS[accountType];

  const handleUseDemo = () => {
    setEmail(demo.email);
    setPassword(demo.password);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Aquí conectarás con tu endpoint de login en Node/Express vía Axios
    console.log("Login:", { accountType, email, password });
    navigate("/");
  };

  return (
    <div className="bg-light min-vh-100 py-4">
      <div className="container" style={{ maxWidth: "460px" }}>
        <Link to="/" className="btn btn-link text-decoration-none text-secondary px-0 mb-3">
          <i className="bi bi-arrow-left me-1"></i>Volver
        </Link>

        {/* Selector Persona / Fundación */}
        <div className="btn-group w-100 mb-4 bg-white p-1 rounded-3 shadow-sm" role="group">
          <button
            type="button"
            className={`btn rounded-2 py-2 ${
              accountType === "persona" ? "btn-light border fw-semibold" : "btn-white text-muted"
            }`}
            onClick={() => setAccountType("persona")}
          >
            <i className="bi bi-person me-2"></i>Persona
          </button>
          <button
            type="button"
            className={`btn rounded-2 py-2 ${
              accountType === "fundacion" ? "btn-light border fw-semibold" : "btn-white text-muted"
            }`}
            onClick={() => setAccountType("fundacion")}
          >
            <i className="bi bi-building me-2"></i>Fundación
          </button>
        </div>

        <div className="card border-0 shadow-sm rounded-4 p-4">
          <div
            className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
            style={{ width: "42px", height: "42px", backgroundColor: "#e7f3ed", color: "#1e6b49" }}
          >
            <i className="bi bi-box-arrow-in-right fs-5"></i>
          </div>

          <h2 className="h4 fw-bold mb-1">Iniciar sesión</h2>
          <p className="text-muted small mb-4">
            {accountType === "persona"
              ? "Ingresa con tu cuenta personal"
              : "Ingresa con la cuenta de tu fundación"}
          </p>

          {/* Cuenta de prueba */}
          <div className="pp-demo-box p-3 mb-4">
            <div className="small fw-semibold text-success-emphasis mb-1">Cuenta de prueba</div>
            <div className="small text-muted mb-2">
              {demo.email} / {demo.password}
            </div>
            <button
              type="button"
              className="btn btn-sm pp-btn-primary-green"
              onClick={handleUseDemo}
            >
              Usar demo <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold text-uppercase text-muted">
                Correo electrónico
              </label>
              <input
                type="email"
                className="form-control"
                placeholder="tu@correo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-4">
              <label className="form-label small fw-semibold text-uppercase text-muted">
                Contraseña
              </label>
              <div className="input-group">
                <input
                  type={showPassword ? "text" : "password"}
                  className="form-control"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label="Mostrar contraseña"
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
            </div>

            <button type="submit" className="btn pp-btn-primary-green w-100 py-2 fw-semibold">
              Iniciar sesión
            </button>
          </form>

          <div className="text-center mt-4 small">
            <div className="mb-2">
              <Link to="/recuperar" className="text-muted text-decoration-none">
                ¿Olvidaste tu contraseña?
              </Link>
            </div>
            <span className="text-muted">¿No tienes cuenta? </span>
            <Link to="/registro" className="text-success fw-semibold text-decoration-none">
              Regístrate aquí
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
