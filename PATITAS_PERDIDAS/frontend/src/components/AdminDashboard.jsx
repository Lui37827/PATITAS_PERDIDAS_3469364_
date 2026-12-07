import { useMemo, useState } from "react";

const MENU_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "bi-bar-chart-fill" },
  { id: "clientes", label: "Clientes", icon: "bi-people" },
  { id: "fundaciones", label: "Fundaciones", icon: "bi-building" },
  { id: "perdidas", label: "Mascotas perdidas", icon: "bi-search-heart" },
  { id: "adopciones", label: "Adopciones", icon: "bi-heart" },
  { id: "eventos", label: "Eventos", icon: "bi-calendar-event" },
  { id: "reportes", label: "Reportes", icon: "bi-exclamation-circle" },
  { id: "reactivaciones", label: "Reactivaciones", icon: "bi-arrow-counterclockwise" },
  { id: "estadisticas", label: "Estadísticas", icon: "bi-graph-up-arrow" },
  { id: "configuracion", label: "Configuración", icon: "bi-gear" },
];

const PUBLICACIONES_INICIALES = [
  { id: 1, nombre: "Golden Retriever Max", tipo: "Perdida", fecha: "2025-01-10", estado: "Activa", color: "#f4b942" },
  { id: 2, nombre: "Gata persa Luna", tipo: "Perdida", fecha: "2025-01-18", estado: "Activa", color: "#d9822b" },
  { id: 3, nombre: "Labrador negro Rocky", tipo: "Perdida", fecha: "2025-01-25", estado: "Activa", color: "#2b2d42" },
  { id: 4, nombre: "Gato siamés Mimi", tipo: "Perdida", fecha: "2025-02-02", estado: "Activa", color: "#c9976b" },
  { id: 5, nombre: "Beagle tricolor Coco", tipo: "Perdida", fecha: "2025-02-14", estado: "Activa", color: "#8d5b4c" },
  { id: 6, nombre: "Schnauzer gris Dante", tipo: "Perdida", fecha: "2025-03-05", estado: "Activa", color: "#6c757d" },
];

const ACTIVIDAD_BARRAS = [
  { label: "Perdidas", valor: 7, max: 8 },
  { label: "Adopciones", valor: 5, max: 8 },
  { label: "Eventos", valor: 4, max: 8 },
  { label: "Encontradas", valor: 1, max: 8 },
  { label: "Adoptadas", valor: 1, max: 8 },
];

const CLIENTES_INICIALES = [
  {
    id: 1,
    nombre: "María González",
    correo: "maria@ejemplo.com",
    telefono: "+57 301 555 1111",
    documento: "1020567890",
    localidad: "Chapinero",
    estado: "Activa",
  },
  {
    id: 2,
    nombre: "Carlos Ramírez",
    correo: "carlos@ejemplo.com",
    telefono: "+57 310 555 2222",
    documento: "80578901",
    localidad: "Suba",
    estado: "Activa",
  },
  {
    id: 3,
    nombre: "Ana López",
    correo: "ana@ejemplo.com",
    telefono: "+57 320 555 3333",
    documento: "1019589012",
    localidad: "Usaquén",
    estado: "Suspendida",
  },
];

const FUNDACIONES_INICIALES = [
  {
    id: 1,
    nombre: "Patitas Felices Bogotá",
    tipo: "Rescate y adopción",
    nit: "900111222-0",
    responsable: "Laura Sánchez",
    localidad: "Chapinero",
    estado: "Activa",
  },
  {
    id: 2,
    nombre: "Fundación Alma Perruna",
    tipo: "Esterilización y rescate",
    nit: "900234567-1",
    responsable: "Carolina García",
    localidad: "Suba",
    estado: "Activa",
  },
  {
    id: 3,
    nombre: "Huellitas Sin Hogar",
    tipo: "Adopción y apadrinamiento",
    nit: "900345678-2",
    responsable: "Equipo Huellitas",
    localidad: "Barrios Unidos",
    estado: "Activa",
  },
  {
    id: 4,
    nombre: "Fundación Razas Únicas",
    tipo: "Rescate y adopción responsable",
    nit: "900456789-3",
    responsable: "Equipo Razas Únicas",
    localidad: "Usaquén",
    estado: "Activa",
  },
  {
    id: 5,
    nombre: "Fundación Rayito de Luna",
    tipo: "Refugio y rescate temporal",
    nit: "900567890-4",
    responsable: "Voluntarios Rayito de Luna",
    localidad: "Chapinero",
    estado: "Activa",
  },
];

const MASCOTAS_PERDIDAS_INICIALES = [
    
  { id: 1, estado: "Activa", especie: "Perro", nombre: "Golden Retriever Max", detalle: "Parque El Virrey, Chapinero · 2025-01-10" },
  { id: 2, estado: "Activa", especie: "Gato", nombre: "Gata persa Luna", detalle: "Barrio Cedritos, Usaquén · 2025-01-18" },
  { id: 3, estado: "Activa", especie: "Perro", nombre: "Labrador negro Rocky", detalle: "Parque de la 93, Barrios Unidos · 2025-01-25" },
  { id: 4, estado: "Activa", especie: "Gato", nombre: "Gato siamés Mimi", detalle: "Chapinero Alto · 2025-02-02" },
  { id: 5, estado: "Activa", especie: "Perro", nombre: "Beagle tricolor Coco", detalle: "Parque Simón Bolívar, Teusaquillo · 2025-02-14" },
  { id: 6, estado: "Activa", especie: "Perro", nombre: "Schnauzer gris Dante", detalle: "Barrio Niza, Suba · 2025-03-05" },
];

const ADOPCIONES_INICIALES = [
  {
    id: 1,
    estado: "Activa",
    fundacion: "Fundación Alma Perruna",
    titulo: "Mestizo mediano Firulais",
    detalle: "Barrios Unidos, Bogotá · 2025-04-01",
  },
  {
    id: 2,
    estado: "Activa",
    fundacion: "Huellitas Sin Hogar",
    titulo: "Gata tricolor adulta Lila",
    detalle: "Teusaquillo, Bogotá · 2025-04-05",
  },
  {
    id: 3,
    estado: "Activa",
    fundacion: "",
    titulo: "Cachorro golden mix Toto",
    detalle: "Chapinero, Bogotá · 2025-04-10",
  },
  {
    id: 4,
    estado: "En proceso",
    fundacion: "Huellitas Sin Hogar",
    titulo: "Bulldog francés gris Pumba",
    detalle: "Usaquén, Bogotá · 2025-05-12",
  },
  {
    id: 5,
    estado: "Adoptada",
    fundacion: "Fundación Alma Perruna",
    titulo: "Persa azul adulto Sultan",
    detalle: "Suba, Bogotá · 2025-05-20",
  },
];

const EVENTOS_INICIALES = [
  {
    id: 1,
    estado: "Activa",
    fundacion: "Fundación Alma Perruna",
    titulo: "Jornada de adopción — Parque El Virrey",
    detalle: "Parque El Virrey, Chapinero · 2025-04-20 · 09:00",
  },
  {
    id: 2,
    estado: "Activa",
    fundacion: "Fundación Alma Perruna",
    titulo: "Campaña de esterilización gratuita Kennedy y Bosa",
    detalle: "Kennedy y Bosa, Bogotá · 2025-05-03 · 08:00",
  },
  {
    id: 3,
    estado: "Activa",
    fundacion: "Huellitas Sin Hogar",
    titulo: "Taller: Tenencia responsable de mascotas",
    detalle: "Biblioteca El Tintal, Kennedy · 2025-05-17 · 10:00",
  },
  {
    id: 4,
    estado: "Cancelada",
    fundacion: "Fundación Alma Perruna",
    titulo: "Festival Patitas Felices 2025",
    detalle: "Parque Simón Bolívar, Teusaquillo · 2025-06-01 · 09:00",
  },
];

const REACTIVACIONES_INICIALES = [
  {
    id: 1,
    inicial: "V",
    nombre: "Valentina Ríos",
    estado: "Suspendida",
    hace: "Hace 3 días",
    correo: "valentina.rios@gmail.com",
    motivo: '"Mi cuenta fue suspendida por error. Nunca he incumplido ninguna norma de la plataforma."',
    fecha: "Solicitado el 17 de septiembre de 2026",
  },
  {
    id: 2,
    inicial: "C",
    nombre: "Carlos Medina",
    estado: "Suspendida",
    hace: "Hace 6 días",
    correo: "carlosm@hotmail.com",
    motivo: '"Solicito reactivación. El incidente que generó la suspensión fue un malentendido con otro usuario."',
    fecha: "Solicitado el 14 de septiembre de 2026",
  },
  {
    id: 3,
    inicial: "J",
    nombre: "Juliana Ospina",
    estado: "Suspendida",
    hace: "Hace 11 días",
    correo: "juli.ospina@outlook.com",
    motivo: '"Quisiera reactivar mi cuenta para poder seguir buscando a mi mascota perdida. Por favor revisen mi caso."',
    fecha: "Solicitado el 9 de septiembre de 2026",
  },
];

const RESUMEN_RAPIDO = [
  { label: "Usuarios activos", valor: 2 },
  { label: "Fundaciones activas", valor: 5 },
  { label: "Fundaciones en revisión", valor: 0 },
  { label: "Mascotas encontradas", valor: 1 },
  { label: "Adoptadas con éxito", valor: 1 },
];

export default function AdminDashboard({ usuario, onVolver, onLogout }) {
  const [seccionActiva, setSeccionActiva] = useState("dashboard");
  const [publicaciones, setPublicaciones] = useState(PUBLICACIONES_INICIALES);
  const [clientes, setClientes] = useState(CLIENTES_INICIALES);
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [fundaciones, setFundaciones] = useState(FUNDACIONES_INICIALES);
  const [mascotasPerdidas, setMascotasPerdidas] = useState(MASCOTAS_PERDIDAS_INICIALES);
  const [adopciones, setAdopciones] = useState(ADOPCIONES_INICIALES);
  const [eventos, setEventos] = useState(EVENTOS_INICIALES);
  const [reactivaciones, setReactivaciones] = useState(REACTIVACIONES_INICIALES);
  const [detalleSeleccionado, setDetalleSeleccionado] = useState(null);

  const pendientesRevision = useMemo(
    () => publicaciones.filter((p) => p.estado === "Activa").length,
    [publicaciones]
  );

  const pendientesReactivacion = useMemo(
    () => reactivaciones.filter((r) => r.estado === "Suspendida").length,
    [reactivaciones]
  );

  const clientesFiltrados = useMemo(() => {
    const q = busquedaCliente.trim().toLowerCase();
    if (!q) return clientes;
    return clientes.filter(
      (c) =>
        c.nombre.toLowerCase().includes(q) ||
        c.correo.toLowerCase().includes(q) ||
        c.documento.toLowerCase().includes(q) ||
        c.localidad.toLowerCase().includes(q)
    );
  }, [clientes, busquedaCliente]);

  const cambiarEstadoPublicacion = (id, nuevoEstado) => {
    setPublicaciones((prev) =>
      prev.map((pub) => (pub.id === id ? { ...pub, estado: nuevoEstado } : pub))
    );
  };

  const cambiarEstadoCliente = (id, nuevoEstado) => {
    setClientes((prev) =>
      prev.map((c) => (c.id === id ? { ...c, estado: nuevoEstado } : c))
    );
  };

  const suspenderFundacion = (id) => {
    setFundaciones((prev) =>
      prev.map((f) =>
        f.id === id ? { ...f, estado: f.estado === "Suspendida" ? "Activa" : "Suspendida" } : f
      )
    );
  };

  const suspenderPerdida = (id) => {
    setMascotasPerdidas((prev) =>
      prev.map((m) =>
        m.id === id ? { ...m, estado: m.estado === "Suspendida" ? "Activa" : "Suspendida" } : m
      )
    );
  };

  const suspenderAdopcion = (id) => {
    setAdopciones((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, estado: a.estado === "Suspendida" ? "Activa" : "Suspendida" } : a
      )
    );
  };

  const cancelarEvento = (id) => {
    setEventos((prev) =>
      prev.map((ev) =>
        ev.id === id ? { ...ev, estado: ev.estado === "Cancelada" ? "Activa" : "Cancelada" } : ev
      )
    );
  };

  const resolverReactivacion = (id, nuevoEstado) => {
    setReactivaciones((prev) =>
      prev.map((r) => (r.id === id ? { ...r, estado: nuevoEstado } : r))
    );
  };

  const badgeEstadoClass = (estado) => {
    if (estado === "Aprobada" || estado === "Activa" || estado === "Reactivada") {
      return "bg-success-subtle text-success border border-success-subtle";
    }
    if (estado === "Rechazada" || estado === "Baneada" || estado === "Cancelada") {
      return "bg-danger-subtle text-danger border border-danger-subtle";
    }
    if (estado === "En proceso") {
      return "bg-warning-subtle text-warning-emphasis border border-warning-subtle";
    }
    if (estado === "Adoptada") {
      return "bg-info-subtle text-info-emphasis border border-info-subtle";
    }
    return "bg-warning-subtle text-warning-emphasis border border-warning-subtle";
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: "#f6f9f7" }}>
      {/* Barra superior verde */}
      <header
        className="text-white px-3 px-md-4 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2"
        style={{ backgroundColor: "#167a52" }}
      >
        <div className="d-flex align-items-center gap-3">
          <button
            type="button"
            onClick={onVolver}
            className="btn btn-link text-white text-decoration-none p-0 small fw-medium"
          >
            <i className="bi bi-arrow-left me-1"></i>Volver
          </button>

          <div className="d-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center rounded-circle"
              style={{ width: "26px", height: "26px", backgroundColor: "rgba(255,255,255,0.18)" }}
            >
              <i className="bi bi-shield-check small"></i>
            </span>
            <span className="fw-bold small">Panel Administrativo</span>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2 small">
          {usuario?.nombre && (
            <span className="d-none d-sm-inline text-white-50">{usuario.nombre}</span>
          )}
          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="btn btn-sm btn-outline-light py-0 px-2"
            >
              Cerrar sesión
            </button>
          )}
        </div>
      </header>

      <div className="d-flex flex-grow-1">
        {/* Menú lateral */}
        <aside
          className="bg-white border-end py-3 d-none d-md-block"
          style={{ width: "225px", flexShrink: 0 }}
        >
          <nav className="nav flex-column gap-1 px-2">
            {MENU_ITEMS.map((item) => {
              const activa = seccionActiva === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSeccionActiva(item.id);
                    setDetalleSeleccionado(null);
                  }}
                  className="btn text-start d-flex align-items-center gap-2 px-3 py-2 rounded-3 border-0 small"
                  style={
                    activa
                      ? { backgroundColor: "#e6f4ed", color: "#167a52", fontWeight: 600 }
                      : { backgroundColor: "transparent", color: "#52605a" }
                  }
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Contenido principal */}
        <main className="flex-grow-1 p-3 p-md-4">
          {/* Selector móvil */}
          <div className="d-md-none mb-3">
            <select
              className="form-select form-select-sm"
              value={seccionActiva}
              onChange={(e) => setSeccionActiva(e.target.value)}
            >
              {MENU_ITEMS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          {detalleSeleccionado && (
            <div className="alert alert-light border shadow-sm rounded-4 d-flex align-items-center justify-content-between gap-2 mb-3">
              <div className="small">
                <strong>{detalleSeleccionado.titulo}:</strong> {detalleSeleccionado.detalle}
              </div>
              <button
                type="button"
                className="btn-close small"
                aria-label="Cerrar"
                onClick={() => setDetalleSeleccionado(null)}
              ></button>
            </div>
          )}

          {seccionActiva === "dashboard" && (
            <>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
                <h1 className="h4 fw-bold mb-0" style={{ color: "#1f2d27" }}>
                  Control General
                </h1>
                <span
                  className="badge rounded-pill px-3 py-2 fw-normal"
                  style={{
                    backgroundColor: "#eef6f1",
                    color: "#167a52",
                    border: "1px solid #cce3d6",
                  }}
                >
                  Actualizado ahora
                </span>
              </div>

              {/* 4 tarjetas de métricas */}
              <div className="row g-3 mb-4">
                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3"
                        style={{ width: "36px", height: "36px", backgroundColor: "#e6f4ed", color: "#167a52" }}
                      >
                        <i className="bi bi-heart-fill"></i>
                      </span>
                      <span className="fs-2 fw-bold" style={{ color: "#167a52" }}>
                        5
                      </span>
                    </div>
                    <div className="fw-semibold small" style={{ color: "#24332d" }}>
                      Total adopciones
                    </div>
                    <div className="text-muted small">1 completadas</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3"
                        style={{ width: "36px", height: "36px", backgroundColor: "#fff4e6", color: "#d97706" }}
                      >
                        <i className="bi bi-search"></i>
                      </span>
                      <span className="fs-2 fw-bold" style={{ color: "#d97706" }}>
                        7
                      </span>
                    </div>
                    <div className="fw-semibold small" style={{ color: "#24332d" }}>
                      Mascotas reportadas perdidas
                    </div>
                    <div className="text-muted small">6 activas</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3"
                        style={{ width: "36px", height: "36px", backgroundColor: "#fff8e1", color: "#d99b00" }}
                      >
                        <i className="bi bi-clock"></i>
                      </span>
                      <span className="fs-2 fw-bold" style={{ color: "#d99b00" }}>
                        3
                      </span>
                    </div>
                    <div className="fw-semibold small" style={{ color: "#24332d" }}>
                      Solicitudes pendientes
                    </div>
                    <div className="text-muted small">0 fundaciones · 3 adopciones</div>
                  </div>
                </div>

                <div className="col-12 col-sm-6 col-xl-3">
                  <div className="card border-0 shadow-sm rounded-4 h-100 p-3">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span
                        className="d-inline-flex align-items-center justify-content-center rounded-3"
                        style={{ width: "36px", height: "36px", backgroundColor: "#e8f1ff", color: "#2563eb" }}
                      >
                        <i className="bi bi-house-door"></i>
                      </span>
                      <span className="fs-2 fw-bold" style={{ color: "#2563eb" }}>
                        7
                      </span>
                    </div>
                    <div className="fw-semibold small" style={{ color: "#24332d" }}>
                      Visitas domiciliarias
                    </div>
                    <div className="text-muted small">Agendadas esta semana</div>
                  </div>
                </div>
              </div>

              {/* Moderación de publicaciones */}
              <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4 mb-4">
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
                  <h2 className="h6 fw-bold mb-0" style={{ color: "#24332d" }}>
                    Moderación de publicaciones
                  </h2>
                  <span className="small fw-semibold" style={{ color: "#d97706" }}>
                    {pendientesRevision} para revisar
                  </span>
                </div>

                <div className="table-responsive">
                  <table className="table align-middle mb-0 small">
                    <thead className="text-uppercase text-muted" style={{ fontSize: "0.72rem" }}>
                      <tr>
                        <th className="border-0 fw-semibold">Publicación</th>
                        <th className="border-0 fw-semibold">Tipo</th>
                        <th className="border-0 fw-semibold">Fecha</th>
                        <th className="border-0 fw-semibold">Estado</th>
                        <th className="border-0 fw-semibold text-end">Acciones rápidas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {publicaciones.map((pub) => (
                        <tr key={pub.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span
                                className="d-inline-flex align-items-center justify-content-center rounded-circle text-white flex-shrink-0"
                                style={{ width: "30px", height: "30px", backgroundColor: pub.color }}
                              >
                                <i className="bi bi-paw-fill small"></i>
                              </span>
                              <span className="fw-medium" style={{ color: "#24332d" }}>
                                {pub.nombre}
                              </span>
                            </div>
                          </td>
                          <td>
                            <span
                              className="badge rounded-pill px-2 py-1 fw-normal"
                              style={{
                                backgroundColor: "#fff4e6",
                                color: "#d97706",
                                border: "1px solid #fde3c3",
                              }}
                            >
                              {pub.tipo}
                            </span>
                          </td>
                          <td className="text-muted">{pub.fecha}</td>
                          <td>
                            <span className={`badge rounded-pill px-2 py-1 fw-normal ${badgeEstadoClass(pub.estado)}`}>
                              {pub.estado}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() => cambiarEstadoPublicacion(pub.id, "Aprobada")}
                                className="btn btn-sm text-white py-1 px-2 rounded-2"
                                style={{ backgroundColor: "#167a52", borderColor: "#167a52", fontSize: "0.75rem" }}
                              >
                                Aprobar
                              </button>
                              <button
                                type="button"
                                onClick={() => cambiarEstadoPublicacion(pub.id, "Rechazada")}
                                className="btn btn-sm py-1 px-2 rounded-2"
                                style={{
                                  backgroundColor: "#fff1f2",
                                  color: "#e11d48",
                                  border: "1px solid #fecdd3",
                                  fontSize: "0.75rem",
                                }}
                              >
                                Rechazar
                              </button>
                              <button
                                type="button"
                                onClick={() => cambiarEstadoPublicacion(pub.id, "Suspendida")}
                                className="btn btn-sm py-1 px-2 rounded-2"
                                style={{
                                  backgroundColor: "#fefce8",
                                  color: "#a16207",
                                  border: "1px solid #fef08a",
                                  fontSize: "0.75rem",
                                }}
                              >
                                Suspender
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Actividad de la plataforma (gráfico verde) */}
              <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4">
                <h2 className="h6 fw-bold mb-4" style={{ color: "#24332d" }}>
                  Actividad de la plataforma
                </h2>

                <div className="d-flex flex-column justify-content-between position-relative" style={{ minHeight: "210px" }}>
                  {[8, 6, 4, 2, 0].map((tick) => (
                    <div key={tick} className="d-flex align-items-center gap-3">
                      <span className="text-muted text-end" style={{ width: "16px", fontSize: "0.72rem" }}>
                        {tick}
                      </span>
                      <div className="flex-grow-1 border-bottom" style={{ borderColor: "#edf2ef" }}></div>
                    </div>
                  ))}

                  <div
                    className="row g-3 text-center pt-3 ps-4"
                    style={{ marginTop: "-190px", zIndex: 1 }}
                  >
                    {ACTIVIDAD_BARRAS.map((bar) => {
                      const alturaPct = Math.max(8, (bar.valor / bar.max) * 100);
                      return (
                        <div className="col" key={bar.label}>
                          <div
                            className="d-flex align-items-end justify-content-center"
                            style={{ height: "165px" }}
                          >
                            <div
                              className="w-100 rounded-top-2"
                              style={{
                                maxWidth: "150px",
                                height: `${alturaPct}%`,
                                backgroundColor: "#167a52",
                              }}
                            ></div>
                          </div>
                          <div className="text-muted mt-2" style={{ fontSize: "0.75rem" }}>
                            {bar.label}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {seccionActiva === "clientes" && (
            <div>
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
                <h1 className="h4 fw-bold mb-0" style={{ color: "#1f2d27" }}>
                  Clientes ({clientes.length})
                </h1>
                <div className="input-group" style={{ maxWidth: "240px" }}>
                  <span className="input-group-text bg-white border-end-0 text-muted small">
                    <i className="bi bi-search"></i>
                  </span>
                  <input
                    type="text"
                    className="form-control form-control-sm border-start-0"
                    placeholder="Buscar cliente..."
                    value={busquedaCliente}
                    onChange={(e) => setBusquedaCliente(e.target.value)}
                  />
                </div>
              </div>

              <div className="card border-0 shadow-sm rounded-4 p-3 p-md-4">
                <div className="table-responsive">
                  <table className="table align-middle mb-0 small">
                    <thead className="text-uppercase text-muted" style={{ fontSize: "0.72rem" }}>
                      <tr>
                        <th className="border-0 fw-semibold">Nombre</th>
                        <th className="border-0 fw-semibold">Correo</th>
                        <th className="border-0 fw-semibold">Teléfono</th>
                        <th className="border-0 fw-semibold">Documento</th>
                        <th className="border-0 fw-semibold">Localidad</th>
                        <th className="border-0 fw-semibold">Estado</th>
                        <th className="border-0 fw-semibold text-end">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {clientesFiltrados.map((c) => (
                        <tr key={c.id}>
                          <td className="fw-medium" style={{ color: "#24332d" }}>{c.nombre}</td>
                          <td className="text-muted">{c.correo}</td>
                          <td className="text-muted">{c.telefono}</td>
                          <td className="text-muted">{c.documento}</td>
                          <td className="text-muted">{c.localidad}</td>
                          <td>
                            <span className={`badge rounded-pill px-2 py-1 fw-normal ${badgeEstadoClass(c.estado)}`}>
                              {c.estado}
                            </span>
                          </td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button
                                type="button"
                                onClick={() =>
                                  setDetalleSeleccionado({
                                    titulo: c.nombre,
                                    detalle: `${c.correo} · ${c.telefono} · ${c.localidad}`,
                                  })
                                }
                                className="btn btn-sm py-1 px-2 rounded-2"
                                style={{
                                  backgroundColor: "#eef6f1",
                                  color: "#167a52",
                                  border: "1px solid #cce3d6",
                                }}
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  cambiarEstadoCliente(
                                    c.id,
                                    c.estado === "Suspendida" ? "Activa" : "Suspendida"
                                  )
                                }
                                className="btn btn-sm py-1 px-2 rounded-2"
                                style={{
                                  backgroundColor:
                                    c.estado === "Suspendida" ? "#e6f4ed" : "#fff1f2",
                                  color: c.estado === "Suspendida" ? "#167a52" : "#e11d48",
                                  border:
                                    c.estado === "Suspendida"
                                      ? "1px solid #cce3d6"
                                      : "1px solid #fecdd3",
                                }}
                              >
                                {c.estado === "Suspendida" ? "Reactivar" : "Suspender"}
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}