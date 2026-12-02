import { Link } from "react-router-dom";

const STATS = [
  {
    value: 7,
    label: "Reportes activos",
    sublabel: "mascotas perdidas",
    icon: "bi-exclamation-circle",
    to: "/perdidas",
  },
  {
    value: 5,
    label: "En adopción",
    sublabel: "esperando hogar",
    icon: "bi-heart",
    to: "/adopcion",
  },
  {
    value: 1,
    label: "Encontradas",
    sublabel: "gracias a la comunidad",
    icon: "bi-check-circle",
    to: "/perdidas?estado=encontrada",
  },
  {
    value: 5,
    label: "Fundaciones",
    sublabel: "aliadas en Bogotá",
    icon: "bi-building",
    to: "/fundaciones",
  },
];

export default function HomePage() {
  return (
    <section className="pp-hero-bg d-flex align-items-center py-5">
      <div className="container">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <span className="badge rounded-pill text-bg-light text-dark mb-3 px-3 py-2">
              <i className="bi bi-geo-alt-fill me-1"></i>BOGOTÁ, COLOMBIA
            </span>

            <h1 className="display-3 fw-bold lh-1 mb-4"></h1>



            Juntos encontramos a tu mascota
            </h1>

            <p className="lead mb-4" style={{ color: "var(--pp-muted-light)" }}>
              Encuentra, reporta, adopta y ayuda. La plataforma comunitaria de
              búsqueda y adopción de mascotas en Bogotá.
            </p>

            <div className="d-flex flex-wrap gap-3">
              <Link className="btn btn-light btn-lg fw-semibold px-4" to="/perdidas">
                <i className="bi bi-search me-2"></i>Ver mascotas perdidas
              </Link>
              <Link
                className="btn btn-outline-light btn-lg fw-semibold px-4"
                to="/adopcion"
              >
                <i className="bi bi-heart me-2"></i>Adoptar una mascota
              </Link>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="row g-3">
              {STATS.map((item) => (
                <div className="col-sm-6" key={item.label}>
                  <Link to={item.to} className="text-decoration-none d-block">
                    <div className="pp-stat-card h-100">
                      <i className={`bi ${item.icon} fs-4 d-block mb-3 opacity-75`}></i>
                      <div className="fs-2 fw-bold lh-1 mb-2">{item.value}</div>
                      <div className="fw-semibold">{item.label}</div>
                      <div className="small" style={{ color: "var(--pp-muted-light)" }}>
                        {item.sublabel}
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}