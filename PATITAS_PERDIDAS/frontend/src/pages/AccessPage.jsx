import { Link } from "react-router-dom";

export default function AccessPage() {
  return (
    <main className="pp-access-page min-vh-100">
      <div className="pp-access-container">
        <Link className="pp-access-back" to="/">
          <i className="bi bi-arrow-left me-1"></i>Volver
        </Link>

        <section className="pp-access-content text-center">
          <div className="pp-access-icon mx-auto" aria-hidden="true">
            <svg viewBox="0 0 48 48" role="presentation">
              <circle cx="12" cy="17" r="3.5"></circle>
              <circle cx="21" cy="12" r="3.5"></circle>
              <circle cx="30" cy="13" r="3.5"></circle>
              <circle cx="37" cy="20" r="3.5"></circle>
              <path d="M14 34c0-5.3 4.5-9.5 10-9.5S34 28.7 34 34c0 4.5-4 7-10 7s-10-2.5-10-7Z"></path>
            </svg>
          </div>
          <h1 className="pp-access-title">Bienvenido a Patitas Perdidas</h1>
          <p className="pp-access-subtitle">
            Ingresa a tu cuenta o crea una nueva para continuar.
          </p>

          <div className="pp-access-actions">
            <Link className="pp-access-login" to="/login">
              <i className="bi bi-box-arrow-in-right me-2"></i>INICIAR SESIÓN
            </Link>
            <Link className="pp-access-register" to="/registro">
              <i className="bi bi-person me-2"></i>REGISTRARSE
            </Link>
          </div>

          <div className="pp-access-foundation-note">
            <strong>¿Eres una fundación?</strong> También puedes crear tu cuenta de
            fundación desde el formulario de registro.
          </div>
        </section>
      </div>
    </main>
  );
}
