import { Link, NavLink } from "react-router-dom";

export default function Navbar() {

    return (
    <nav className="navbar navbar-expand-lg navbar-dark pp-navbar px-3 py-2">
    <div className="container-fluid">
        <Link className="navbar-brand d-flex align-items-center gap-2 fw-semibold" to="/">

        <i className="bi bi-heart-pulse-fill text-success-emphasis"></i>
        <span>Patitas Perdidas</span>
        </Link>

        <button
        className="navbar-toggler"
        type="button"
        data-bs-toggle="collapse"
        data-bs-target="#ppNav"
        aria-controls="ppNav"
        aria-expanded="false"
        aria-label="Menú"
        >
        <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="ppNav">
        <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-1 small">
            <li className="nav-item">
            <NavLink className="nav-link" to="/">
                <i className="bi bi-house-door me-1"></i>Inicio
            </NavLink>
            </li>
            <li className="nav-item">
            <NavLink className="nav-link" to="/mapa">
                <i className="bi bi-geo-alt me-1"></i>Datos &amp; Mapa
            </NavLink>
            </li>
            <li className="nav-item">
            <button type="button" className="nav-link" disabled>
                <i className="bi bi-search me-1"></i>Mascotas perdidas
            </button>
            </li>
            <li className="nav-item">
            <NavLink className="nav-link" to="/fundaciones">
                <i className="bi bi-building me-1"></i>Fundaciones
            </NavLink>
            </li>
            <li className="nav-item">
            <NavLink className="nav-link" to="/eventos">
                <i className="bi bi-calendar-event me-1"></i>Eventos
            </NavLink>
            </li>
            <li className="nav-item">
            <Link className="nav-link text-danger fw-medium" to="/donar">
                <i className="bi bi-heart-fill me-1"></i>Donar
            </Link>
            </li>
        </ul>

        <div className="d-flex flex-wrap align-items-center gap-2">
            <Link className="btn btn-sm btn-outline-light" to="/acceso">
            Iniciar sesión
            </Link>
            <Link className="btn btn-sm btn-outline-light" to="/acceso">
            <i className="bi bi-person-plus me-1"></i>Registrarse
            </Link>
            <Link className="btn btn-sm btn-light fw-semibold text-dark" to="/publicar">
            + Publicar
            </Link>
        </div>
        </div>
    </div>
    </nav>
    );
}