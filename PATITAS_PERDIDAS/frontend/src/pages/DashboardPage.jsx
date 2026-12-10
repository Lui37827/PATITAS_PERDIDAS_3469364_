import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AdminDashboard from "../components/AdminDashboard";
import FundacionDashboard from "../components/FundacionDashboard";

const HERO_CARDS = [
  { valor: 7, titulo: "Reportes activos", sub: "mascotas perdidas", icon: "bi-exclamation-circle" },
  { valor: 5, titulo: "En adopción", sub: "esperando hogar", icon: "bi-heart" },
  { valor: 1, titulo: "Encontradas", sub: "gracias a la comunidad", icon: "bi-check-circle" },
  { valor: 5, titulo: "Fundaciones", sub: "aliadas en Bogotá", icon: "bi-building" },
];

const TOP_CARDS = [
  { valor: 7, titulo: "Mascotas perdidas", icon: "bi-search", color: "#c85c3a" },
  { valor: 5, titulo: "En adopción", icon: "bi-heart", color: "#167a52" },
  { valor: 5, titulo: "Fundaciones", icon: "bi-building", color: "#167a52" },
  { valor: 3, titulo: "Eventos activos", icon: "bi-megaphone", color: "#c85c3a" },
];

const ESTADISTICAS = [
  { valor: 7, label: "Mascotas perdidas reportadas" },
  { valor: 1, label: "Mascotas encontradas" },
  { valor: 5, label: "En adopción" },
  { valor: 1, label: "Adoptadas con éxito" },
];

const REPORTES = [
  {
    id: "p1",
    titulo: "Golden Retriever Max",
    raza: "Perro · Golden Retriever",
    lugar: "Parque El Virrey, Chapinero",
    fecha: "2025-01-10",
    foto: "https://images.unsplash.com/photo-1714247084434-49bbc3ebf577?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "p2",
    titulo: "Gata persa Luna",
    raza: "Gato · Persa",
    lugar: "Barrio Cedritos, Usaquén",
    fecha: "2025-01-18",
    foto: "https://images.unsplash.com/photo-1651777229167-abca200f3fec?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "p3",
    titulo: "Labrador negro Rocky",
    raza: "Perro · Labrador",
    lugar: "Parque de la 93, Barrios Unidos",
    fecha: "2025-01-25",
    foto: "https://images.unsplash.com/photo-1630053905273-2dd2f41f0127?auto=format&fit=crop&w=600&q=80",
  },
  {
    id: "p4",
    titulo: "Gato siamés Mimi",
    raza: "Gato · Siamés",
    lugar: "Chapinero Alto",
    fecha: "2025-02-02",
    foto: "https://images.unsplash.com/photo-1771440184417-8d6e24b1eb99?auto=format&fit=crop&w=600&q=80",
  },
];

function leerUsuario() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState(leerUsuario);

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
    navigate("/");
  };

  const rol = String(usuario?.rol || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (rol === "admin" || rol === "administrador") {
    return (
      <AdminDashboard
        usuario={usuario}
        onVolver={() => navigate("/login")}
        onLogout={cerrarSesion}
      />
    );
  }

  if (rol === "fundacion") {
    return (
      <FundacionDashboard
        usuario={usuario}
        onLogout={cerrarSesion}
      />
    );
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Navbar superior */}
      <nav className="navbar navbar-expand-lg navbar-dark pp-navbar px-2 px-lg-4 py-2 sticky-top">
        <div className="container-fluid px-lg-4">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2 me-lg-4" to="/">
            <span className="pp-brand-icon d-inline-flex align-items-center justify-content-center">
              <i className="bi bi-heart-pulse-fill"></i>
            </span>
            <span className="pp-brand-name">Patitas Perdidas</span>
          </Link>

          <div className="dropdown d-none d-lg-block">
            <button
              type="button"
              className="btn btn-link nav-link text-white text-decoration-none dropdown-toggle px-2"
              data-bs-toggle="dropdown"
              aria-expanded="false"
            >
              Explorar
            </button>
            <ul className="dropdown-menu dropdown-menu-dark shadow">
              <li><a className="dropdown-item" href="#estadisticas">Datos y mapa</a></li>
              <li><a className="dropdown-item" href="#reportes">Mascotas perdidas</a></li>
              <li><a className="dropdown-item" href="#acciones">Fundaciones y eventos</a></li>
            </ul>
          </div>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#ppNavbar"
            aria-controls="ppNavbar"
            aria-expanded="false"
            aria-label="Menú"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="ppNavbar">
            <ul className="navbar-nav d-lg-none me-auto mb-2 mb-lg-0 gap-1 small">
              <li className="nav-item">
                <a className="nav-link active fw-semibold" href="#inicio">
                  <i className="bi bi-house-door me-1"></i>Inicio
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#estadisticas">
                  <i className="bi bi-bar-chart me-1"></i>Datos &amp; Mapa
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#reportes">
                  <i className="bi bi-search me-1"></i>Mascotas perdidas
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#acciones">
                  <i className="bi bi-building me-1"></i>Fundaciones
                </a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#acciones">
                  <i className="bi bi-calendar-event me-1"></i>Eventos
                </a>
              </li>
            </ul>

            <div className="d-flex align-items-center gap-2 ms-lg-auto">
              {usuario ? (
                <>
                  <span className="text-white small me-1">
                    <i className="bi bi-person-circle me-1"></i>
                    {usuario.nombre || usuario.email} ({usuario.rol})
                  </span>
                  <button type="button" className="btn btn-sm btn-outline-light" onClick={cerrarSesion}>
                    Cerrar sesión
                  </button>
                </>
              ) : (
                <>
                  <a className="btn pp-nav-donate rounded-pill px-3" href="#acciones">
                    <i className="bi bi-heart-fill me-1"></i>Donar
                  </a>
                  <Link to="/login" className="btn pp-nav-outline rounded-pill px-3">
                    <i className="bi bi-box-arrow-in-right me-1"></i>
                    Iniciar sesión
                  </Link>
                  <Link to="/login" className="btn pp-nav-light rounded-pill px-3">
                    <i className="bi bi-person-plus me-1"></i>Registrarse
                  </Link>
                  <Link to="/login" className="btn pp-nav-light rounded-pill px-3 fw-semibold">
                    <i className="bi bi-plus-lg me-1"></i>Publicar
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Sección 1: Hero principal */}
      <section id="inicio" className="pp-hero">
        <div className="container-fluid px-lg-4 py-5">
          <div className="row align-items-center g-4 px-lg-2">
            <div className="col-lg-6">
              <span className="pp-location-badge d-inline-flex align-items-center mb-4">
                <i className="bi bi-geo-alt-fill me-1"></i>BOGOTÁ, COLOMBIA
              </span>
              <h1 className="pp-hero-title mb-4">
                Juntos<br />encontramos<br />a tu mascota
              </h1>
              <p className="pp-hero-copy mb-4">
                Encuentra, reporta, adopta y ayuda. La plataforma comunitaria de búsqueda y adopción de mascotas en Bogotá.
              </p>
              <div className="d-flex flex-wrap gap-3 pp-hero-actions">
                <a href="#reportes" className="btn pp-action-light px-4">
                  <i className="bi bi-paw me-2"></i>Ver mascotas<br className="d-sm-none" /> perdidas
                </a>
                <a href="#acciones" className="btn pp-action-outline px-4">
                  <i className="bi bi-heart me-2"></i>Adoptar una<br className="d-sm-none" /> mascota
                </a>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="row g-3">
                {HERO_CARDS.map((c) => (
                  <div className="col-sm-6" key={c.titulo}>
                    <div className="pp-hero-card h-100">
                      <i className={`bi ${c.icon} fs-4 d-block mb-3 opacity-75`}></i>
                      <div className="fs-2 fw-bold lh-1 mb-2">{c.valor}</div>
                      <div className="fw-semibold">{c.titulo}</div>
                      <div className="small opacity-75">{c.sub}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sección 2: 4 tarjetas superiores + Estadísticas de la plataforma */}
      <section id="estadisticas" className="container py-5">
        <div className="row g-3 mb-4">
          {TOP_CARDS.map((card) => (
            <div className="col-sm-6 col-lg-3" key={card.titulo}>
              <div className="card border-0 shadow-sm rounded-4 text-center p-4 h-100">
                <div
                  className="mx-auto mb-3 d-flex align-items-center justify-content-center rounded-3"
                  style={{ width: "44px", height: "44px", backgroundColor: "#e3f1eb", color: card.color }}
                >
                  <i className={`bi ${card.icon} fs-5`}></i>
                </div>
                <div className="fs-3 fw-bold" style={{ color: card.color }}>{card.valor}</div>
                <div className="small text-muted">{card.titulo}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="pp-stats-band p-4 mb-5">
          <h2 className="h5 fw-bold mb-4">Estadísticas de la plataforma</h2>
          <div className="row text-center g-3">
            {ESTADISTICAS.map((st) => (
              <div className="col-6 col-md-3" key={st.label}>
                <div className="fs-3 fw-bold pp-green-text">{st.valor}</div>
                <div className="small text-muted">{st.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sección 3: Reportes recientes */}
        <div id="reportes" className="mb-5">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">Reportes recientes</h2>
            <a href="#reportes" className="text-decoration-none fw-semibold pp-green-text small">
              Ver todos <i className="bi bi-arrow-right"></i>
            </a>
          </div>

          <div className="row g-4">
            {REPORTES.map((pet) => (
              <div className="col-sm-6 col-lg-3" key={pet.id}>
                <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                  <div className="position-relative" style={{ height: "190px" }}>
                    <img src={pet.foto} alt={pet.titulo} className="w-full h-100 object-fit-cover" style={{ width: "100%" }} />
                    <span className="badge rounded-pill text-bg-success position-absolute top-0 start-0 m-3">
                      Activa
                    </span>
                  </div>
                  <div className="card-body">
                    <span className="badge rounded-pill mb-2" style={{ backgroundColor: "#e3f1eb", color: "#105c3e" }}>
                      {pet.raza}
                    </span>
                    <h3 className="h6 fw-bold mb-2">{pet.titulo}</h3>
                    <div className="small text-muted mb-1">
                      <i className="bi bi-geo-alt me-1"></i>{pet.lugar}
                    </div>
                    <div className="small text-muted">
                      <i className="bi bi-calendar me-1"></i>{pet.fecha}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sección 4: Bloques inferiores de acción */}
        <div id="acciones" className="row g-4">
          <div className="col-md-6">
            <div className="pp-cta-terra p-4 p-lg-5 h-100">
              <h3 className="h4 fw-bold mb-2">¿Perdiste a tu mascota?</h3>
              <p className="small opacity-75 mb-4">
                Publica un reporte y deja que la comunidad de Bogotá te ayude a encontrarla.
              </p>
              <Link to="/login" className="btn btn-light fw-semibold px-4" style={{ color: "#c85c3a" }}>
                + Publicar reporte
              </Link>
            </div>
          </div>

          <div className="col-md-6">
            <div className="pp-cta-green p-4 p-lg-5 h-100">
              <h3 className="h4 fw-bold mb-2">¿Quieres adoptar?</h3>
              <p className="small opacity-75 mb-4">
                Conoce a las mascotas que esperan un hogar en Bogotá. La adopción siempre es gratuita.
              </p>
              <a href="#reportes" className="btn btn-light fw-semibold px-4 pp-green-text">
                <i className="bi bi-heart me-1"></i>Ver adopciones
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Pie de página */}
      <footer className="pp-footer py-3 mt-auto small">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span>
            <i className="bi bi-heart-pulse-fill me-1"></i>
            <strong>Patitas Perdidas</strong> — Bogotá, Colombia · 2026
          </span>
          <span>Juntos ayudamos a reunir familias con sus mascotas · contacto@patitasperdidas.com</span>
        </div>
      </footer>
    </div>
  );
}