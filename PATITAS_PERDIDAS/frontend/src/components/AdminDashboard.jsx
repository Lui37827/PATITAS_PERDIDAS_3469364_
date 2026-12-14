import { useEffect, useMemo, useState } from "react";
import api from "../services/api";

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

const SECTIONS = {
  clientes: {
    title: "Clientes",
    key: "clientes",
    empty: "No hay clientes registrados.",
    columns: [
      { key: "nombre", label: "Nombre" },
      { key: "correo", label: "Correo" },
      { key: "telefono", label: "Teléfono" },
      { key: "documento", label: "Documento" },
      { key: "fechaNacimiento", label: "Fecha de nacimiento", type: "date" },
    ],
  },
  fundaciones: {
    title: "Fundaciones",
    key: "fundaciones",
    empty: "No hay fundaciones registradas.",
    columns: [
      { key: "nombre", label: "Fundación" },
      { key: "nit", label: "NIT" },
      { key: "responsable", label: "Responsable" },
      { key: "correo", label: "Correo" },
      { key: "telefono", label: "Teléfono" },
      { key: "localidades", label: "Localidades" },
      { key: "sedes", label: "Sedes" },
    ],
  },
  perdidas: {
    title: "Mascotas perdidas",
    key: "mascotasPerdidas",
    empty: "No hay reportes de mascotas perdidas.",
    columns: [
      { key: "mascota", label: "Mascota" },
      { key: "especie", label: "Especie" },
      { key: "raza", label: "Raza" },
      { key: "estado", label: "Estado", type: "status" },
      { key: "localidad", label: "Localidad" },
      { key: "barrio", label: "Barrio" },
      { key: "reportadoPor", label: "Reportada por" },
      { key: "fecha", label: "Fecha", type: "date" },
    ],
  },
  adopciones: {
    title: "Solicitudes de adopción",
    key: "adopciones",
    empty: "No hay solicitudes de adopción registradas.",
    columns: [
      { key: "mascota", label: "Mascota" },
      { key: "especie", label: "Especie" },
      { key: "solicitante", label: "Solicitante" },
      { key: "fundacion", label: "Fundación" },
      { key: "estado", label: "Estado", type: "status" },
      { key: "fecha", label: "Fecha", type: "date" },
      { key: "observacion", label: "Observación" },
    ],
  },
  eventos: {
    title: "Eventos",
    key: "eventos",
    empty: "No hay eventos registrados.",
    columns: [
      { key: "nombre", label: "Evento" },
      { key: "fundacion", label: "Fundación" },
      { key: "sede", label: "Sede" },
      { key: "localidad", label: "Localidad" },
      { key: "estado", label: "Estado", type: "status" },
      { key: "fechaInicio", label: "Inicio", type: "date" },
      { key: "fechaFin", label: "Fin", type: "date" },
    ],
  },
  reportes: {
    title: "Reportes y avistamientos",
    key: "reportes",
    empty: "No hay reportes ni avistamientos registrados.",
    columns: [
      { key: "tipo", label: "Tipo" },
      { key: "mascota", label: "Mascota" },
      { key: "especie", label: "Especie" },
      { key: "localidad", label: "Localidad" },
      { key: "barrio", label: "Barrio" },
      { key: "reportadoPor", label: "Reportado por" },
      { key: "fecha", label: "Fecha", type: "date" },
    ],
  },
  reactivaciones: {
    title: "Solicitudes de reactivación",
    key: "reactivaciones",
    empty: "No hay solicitudes de reactivación registradas.",
    columns: [
      { key: "nombre", label: "Usuario" },
      { key: "correo", label: "Correo" },
      { key: "motivo", label: "Motivo" },
      { key: "estado", label: "Estado", type: "status" },
      { key: "fecha", label: "Fecha", type: "date" },
    ],
  },
};

const STAT_CARDS = [
  { key: "adopcionesAprobadas", label: "Total adopciones", icon: "bi-house-heart", color: "#167a52" },
  { key: "mascotasPerdidas", label: "Mascotas reportadas perdidas", icon: "bi-exclamation-circle", color: "#d97706" },
  { key: "solicitudesAdopcion", label: "Solicitudes pendientes", icon: "bi-clock", color: "#d97706" },
  { key: "mascotasEncontradas", label: "Mascotas encontradas", icon: "bi-house-heart", color: "#2563eb" },
  { key: "solicitudesAdopcion", label: "Solicitudes de adopción", icon: "bi-heart", color: "#7e22ce" },
  { key: "adopcionesAprobadas", label: "Adopciones aprobadas", icon: "bi-house-heart", color: "#167a52" },
  { key: "eventosActivos", label: "Eventos activos", icon: "bi-calendar-event", color: "#d97706" },
  { key: "reportes", label: "Avistamientos", icon: "bi-exclamation-circle", color: "#2563eb" },
];

function mostrarFecha(value) {
  if (!value) return "—";
  const fecha = new Date(value);
  return Number.isNaN(fecha.getTime())
    ? value
    : fecha.toLocaleDateString("es-CO");
}

function TablaDatos({ columnas, filas, vacio }) {
  if (filas.length === 0) {
    return <p className="text-muted small text-center py-4 mb-0">{vacio}</p>;
  }

  return (
    <div className="table-responsive pp-admin-table-wrap">
      <table className="table table-hover align-middle mb-0 small pp-admin-table">
        <thead className="text-uppercase text-muted" style={{ fontSize: "0.72rem" }}>
          <tr>
            {columnas.map((columna) => (
              <th className="border-0 fw-semibold text-nowrap" key={columna.key}>
                {columna.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {filas.map((fila) => (
            <tr key={fila.id}>
              {columnas.map((columna) => {
                const valor = fila[columna.key];
                const texto = columna.type === "date"
                  ? mostrarFecha(valor)
                  : valor ?? "—";
                return (
                  <td className="text-nowrap" key={columna.key}>
                    {columna.type === "status" && valor ? (
                      <span className="badge rounded-pill bg-success-subtle text-success border border-success-subtle">
                        {texto}
                      </span>
                    ) : texto}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminDashboard({ usuario, onVolver, onLogout }) {
  const [seccionActiva, setSeccionActiva] = useState("dashboard");
  const [datos, setDatos] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [busquedaCliente, setBusquedaCliente] = useState("");
  const [detalleCliente, setDetalleCliente] = useState(null);
  const [estadosFundacion, setEstadosFundacion] = useState({});
  const [estadosMascota, setEstadosMascota] = useState({});
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    api.get("/admin/dashboard")
      .then(({ data }) => {
        if (activo) {
          setDatos(data);
          setClientes((anteriores) => {
            const estados = new Map(anteriores.map((cliente) => [cliente.id, cliente.estado]));
            return data.clientes.map((cliente) => ({
              ...cliente,
              estado: estados.get(cliente.id) || "Activa",
              localidad: cliente.localidad || "No registrada",
            }));
          });
        }
      })
      .catch((err) => {
        if (activo) {
          setError(err.response?.data?.mensaje || "No se pudieron cargar los datos.");
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  const resumen = datos?.resumen || {};
  const filas = (key) => datos?.[key] || [];
  const refrescar = () => setIntento((actual) => actual + 1);
  const seccion = SECTIONS[seccionActiva];
  const estadisticasPorTipo = [
    { label: "Perdidas", value: resumen.mascotasPerdidas ?? 0 },
    { label: "Adopciones", value: resumen.solicitudesAdopcion ?? 0 },
    { label: "Eventos", value: resumen.eventosActivos ?? 0 },
    { label: "Encontradas", value: resumen.mascotasEncontradas ?? 0 },
    { label: "Adoptadas", value: resumen.adopcionesAprobadas ?? 0 },
  ];
  const pasoEscala = Math.max(2, Math.ceil(Math.max(...estadisticasPorTipo.map(({ value }) => value), 0) / 4));
  const maxEscala = pasoEscala * 4;
  const marcasEscala = Array.from({ length: 5 }, (_, indice) => maxEscala - pasoEscala * indice);
  const resumenRapido = [
    {
      label: "Usuarios activos",
      value: filas("clientes").filter((cliente) => (
        !cliente.estado || ["activo", "activa"].includes(String(cliente.estado).toLowerCase())
      )).length,
    },
    {
      label: "Fundaciones activas",
      value: filas("fundaciones").filter((fundacion) => {
        const estado = estadosFundacion[fundacion.id] || fundacion.estado;
        return !estado || ["activa", "activo"].includes(String(estado).toLowerCase());
      }).length,
    },
    {
      label: "Fundaciones en revisión",
      value: filas("fundaciones").filter((fundacion) => (
        String(fundacion.estado || "").toLowerCase() === "en revisión"
      )).length,
    },
    { label: "Mascotas encontradas", value: resumen.mascotasEncontradas ?? 0 },
    { label: "Adoptadas con éxito", value: resumen.adopcionesAprobadas ?? 0 },
  ];
  const clientesFiltrados = useMemo(() => {
    const consulta = busquedaCliente.trim().toLowerCase();
    if (!consulta) return clientes;
    return clientes.filter((cliente) =>
      [cliente.nombre, cliente.correo, cliente.documento, cliente.localidad]
        .some((valor) => String(valor || "").toLowerCase().includes(consulta))
    );
  }, [clientes, busquedaCliente]);
  const cambiarEstadoCliente = (id) => {
    setClientes((actuales) => actuales.map((cliente) => (
      cliente.id === id
        ? { ...cliente, estado: cliente.estado === "Suspendida" ? "Activa" : "Suspendida" }
        : cliente
    )));
  };

  const cambiarEstadoBan = (id) => {
    setClientes((actuales) => actuales.map((cliente) => (
      cliente.id === id
        ? { ...cliente, estado: cliente.estado === "Baneada" ? "Activa" : "Baneada" }
        : cliente
    )));
  };

  const cambiarEstadoFundacion = (id) => {
    setEstadosFundacion((actuales) => ({
      ...actuales,
      [id]: actuales[id] === "Suspendida" ? "Activa" : "Suspendida",
    }));
  };

  const cambiarEstadoMascota = (id) => {
    setEstadosMascota((actuales) => ({
      ...actuales,
      [id]: actuales[id] === "Suspendida" ? "Activa" : "Suspendida",
    }));
  };

  return (
    <div className="pp-admin-root min-vh-100 d-flex flex-column">
      <header
        className="pp-admin-header text-white px-3 px-md-4 py-2 d-flex flex-wrap align-items-center justify-content-between gap-2"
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
          {usuario?.nombre && <span className="d-none d-sm-inline text-white-50">{usuario.nombre}</span>}
          {onLogout && (
            <button type="button" onClick={onLogout} className="btn btn-sm btn-outline-light py-0 px-2">
              Cerrar sesión
            </button>
          )}
        </div>
      </header>

      <div className="d-flex flex-grow-1">
        <aside className="pp-admin-aside bg-white border-end py-3 d-none d-md-block">
          <nav className="nav flex-column gap-1 px-2">
            {MENU_ITEMS.map((item) => {
              const activa = seccionActiva === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSeccionActiva(item.id)}
                  className={`pp-admin-menu-item btn text-start d-flex align-items-center gap-2 px-3 py-2 rounded-3 border-0 small ${activa ? "active" : ""}`}
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="pp-admin-main flex-grow-1 p-3 p-md-4">
          <div className="d-md-none mb-3">
            <select
              className="form-select form-select-sm pp-admin-mobile-select"
              value={seccionActiva}
              onChange={(event) => setSeccionActiva(event.target.value)}
            >
              {MENU_ITEMS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </div>

          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-4">
            <h1 className="pp-admin-title h4 fw-bold mb-0">
              {seccion?.title || (seccionActiva === "dashboard" ? "Control general" : "Estadísticas")}
            </h1>
            {seccionActiva !== "perdidas" && (
              <button type="button" onClick={refrescar} className="btn btn-sm pp-admin-refresh" disabled={cargando}>
                <i className="bi bi-arrow-clockwise me-1"></i>
                {cargando ? "Cargando..." : "Actualizar datos"}
              </button>
            )}
          </div>

          {error && (
            <div className="alert alert-danger d-flex justify-content-between align-items-center gap-2">
              <span>{error}</span>
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={refrescar}>Reintentar</button>
            </div>
          )}

          {cargando && !datos && (
            <div className="text-center text-muted py-5">
              <span className="spinner-border spinner-border-sm me-2" role="status"></span>
              Consultando datos de la base...
            </div>
          )}

          {!cargando && !error && seccionActiva === "dashboard" && (
            <>
              <div className="row g-3 mb-4">
                {STAT_CARDS.slice(0, 4).map((card) => (
                  <div className="col-12 col-sm-6 col-xl-3" key={card.key}>
                    <div className="card pp-admin-stat border-0 h-100 p-3">
                      <div className="d-flex align-items-center justify-content-between mb-3">
                        <span
                          className="d-inline-flex align-items-center justify-content-center rounded-3"
                          style={{ width: "36px", height: "36px", backgroundColor: "#e6f4ed", color: card.color }}
                        >
                          <i className={`bi ${card.icon}`}></i>
                        </span>
                        <span className="fs-2 fw-bold" style={{ color: card.color }}>
                          {resumen[card.key] ?? 0}
                        </span>
                      </div>
                      <div className="fw-semibold small" style={{ color: "#24332d" }}>{card.label}</div>
                    </div>
                  </div>
                ))}
              </div>

              <section className="card pp-admin-section pp-admin-moderation border-0 p-3 p-md-4 mb-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h2 className="h6 fw-bold mb-0">Moderación de publicaciones</h2>
                  <span className="pp-admin-count">{Math.min(filas("mascotasPerdidas").length, 5)} para revisar</span>
                </div>
                <div className="table-responsive pp-admin-table-wrap">
                  <table className="table align-middle mb-0 small pp-admin-table pp-admin-moderation-table">
                    <thead>
                      <tr>
                        <th>Publicación</th>
                        <th>Tipo</th>
                        <th>Fecha</th>
                        <th>Estado</th>
                        <th className="text-end">Acciones rápidas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filas("mascotasPerdidas").slice(0, 5).map((mascota) => (
                        <tr key={mascota.id}>
                          <td>
                            <div className="d-flex align-items-center gap-2">
                              <span className="pp-admin-pet-avatar"><i className="bi bi-image"></i></span>
                              <div>
                                <div className="fw-semibold">{mascota.mascota || "Mascota"}</div>
                                <div className="text-muted extra-small">{mascota.raza || mascota.especie || "Sin descripción"}</div>
                              </div>
                            </div>
                          </td>
                          <td><span className="text-danger fw-semibold">Perdida</span></td>
                          <td>{mostrarFecha(mascota.fecha)}</td>
                          <td><span className="badge pp-admin-status-active">Activa</span></td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button type="button" className="btn btn-sm pp-admin-action-primary">Aprobar</button>
                              <button type="button" className="btn btn-sm pp-admin-action-danger-soft">Rechazar</button>
                              <button type="button" className="btn btn-sm pp-admin-action-suspend">Suspender</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {filas("mascotasPerdidas").length === 0 && (
                        <tr><td colSpan="5" className="text-center text-muted py-4">No hay publicaciones pendientes.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className="card pp-admin-section border-0 p-3 p-md-4">
                <h2 className="h6 fw-bold mb-3">Actividad de la plataforma</h2>
                <div className="pp-admin-chart">
                  {[
                    ["Fundaciones", resumen.fundaciones ?? 0],
                    ["Adopciones", resumen.adopcionesAprobadas ?? 0],
                    ["Eventos", resumen.eventosActivos ?? 0],
                    ["Encontradas", resumen.mascotasEncontradas ?? 0],
                    ["Pendientes", resumen.solicitudesAdopcion ?? 0],
                  ].map(([label, value]) => (
                    <div className="pp-admin-chart-column" key={label}>
                      <div className="pp-admin-chart-track">
                        <div
                          className="pp-admin-chart-bar"
                          style={{ height: `${Math.max(value, 1) * 10}%` }}
                          title={`${value} ${label}`}
                        ></div>
                      </div>
                      <span>{label}</span>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {!cargando && !error && seccion && (
            <section className={`card pp-admin-section border-0 p-3 p-md-4 ${seccionActiva === "perdidas" ? "pp-admin-pet-section" : ""}`}>
              {seccionActiva === "clientes" ? (
                <>
                  <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-3">
                    <h2 className="h6 fw-bold mb-0">
                      Clientes ({clientes.length})
                    </h2>
                    <input
                      type="search"
                      className="form-control form-control-sm pp-admin-search"
                      placeholder="Buscar cliente..."
                      value={busquedaCliente}
                      onChange={(event) => setBusquedaCliente(event.target.value)}
                    />
                  </div>
                  {detalleCliente && (
                    <div className="alert alert-light border d-flex justify-content-between align-items-center gap-2">
                      <span className="small">
                        <strong>{detalleCliente.nombre}:</strong> {detalleCliente.correo} · {detalleCliente.telefono || "Sin teléfono"} · {detalleCliente.documento}
                      </span>
                      <button
                        type="button"
                        className="btn-close"
                        aria-label="Cerrar detalle"
                        onClick={() => setDetalleCliente(null)}
                      ></button>
                    </div>
                  )}
                  {clientesFiltrados.length === 0 ? (
                    <p className="text-muted small text-center py-4 mb-0">
                      {clientes.length ? "No hay clientes que coincidan con la búsqueda." : SECTIONS.clientes.empty}
                    </p>
                  ) : (
                    <div className="table-responsive pp-admin-table-wrap">
                      <table className="table table-hover align-middle mb-0 small pp-admin-table">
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
                          {clientesFiltrados.map((cliente) => {
                            const suspendido = cliente.estado === "Suspendida";
                            const baneado = cliente.estado === "Baneada";
                            return (
                              <tr key={cliente.id}>
                                <td className="fw-medium">{cliente.nombre}</td>
                                <td>{cliente.correo}</td>
                                <td>{cliente.telefono || "—"}</td>
                                <td>{cliente.documento}</td>
                                <td>{cliente.localidad}</td>
                                <td>
                                  <span className={`badge rounded-pill pp-admin-client-status ${baneado ? "banned" : suspendido ? "suspended" : "active"}`}>
                                    {cliente.estado}
                                  </span>
                                </td>
                                <td className="text-end">
                                  <div className="d-inline-flex gap-1">
                                    <button
                                      type="button"
                                      className="btn btn-sm pp-admin-client-edit"
                                      aria-label={`Ver detalle de ${cliente.nombre}`}
                                      onClick={() => setDetalleCliente(cliente)}
                                    >
                                      Editar
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn btn-sm pp-admin-client-suspend ${suspendido ? "active" : ""}`}
                                      onClick={() => cambiarEstadoCliente(cliente.id)}
                                    >
                                      {suspendido ? "Reactivar" : "Suspender"}
                                    </button>
                                    <button
                                      type="button"
                                      className={`btn btn-sm pp-admin-client-ban ${baneado ? "active" : ""}`}
                                      onClick={() => cambiarEstadoBan(cliente.id)}
                                    >
                                      {baneado ? "Desbanear" : "Banear"}
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {seccionActiva === "fundaciones" ? (
                    <>
                      <h2 className="pp-admin-fundaciones-title h6 fw-bold mb-3">Fundaciones ({filas("fundaciones").length})</h2>
                      <div className="table-responsive pp-admin-table-wrap pp-admin-fundaciones-table">
                        <table className="table table-hover align-middle mb-0 small pp-admin-table">
                          <thead>
                            <tr>
                              <th>Nombre</th>
                              <th>Tipo</th>
                              <th>NIT</th>
                              <th>Responsable</th>
                              <th>Localidad</th>
                              <th>Estado</th>
                              <th className="text-end">Acciones</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filas("fundaciones").map((fundacion) => {
                              const suspendida = estadosFundacion[fundacion.id] === "Suspendida";
                              return (
                                <tr key={fundacion.id}>
                                  <td className="fw-semibold">{fundacion.nombre}</td>
                                  <td>{fundacion.tipo || "Fundación"}</td>
                                  <td>{fundacion.nit || "—"}</td>
                                  <td>{fundacion.responsable || "—"}</td>
                                  <td>{fundacion.localidades || fundacion.localidad || "—"}</td>
                                  <td>
                                    <span className={`badge pp-admin-status-active ${suspendida ? "pp-admin-status-suspended" : ""}`}>
                                      {suspendida ? "Suspendida" : "Activa"}
                                    </span>
                                  </td>
                                  <td className="text-end">
                                    <button
                                      type="button"
                                      className={`btn btn-sm pp-admin-action-suspend ${suspendida ? "active" : ""}`}
                                      onClick={() => cambiarEstadoFundacion(fundacion.id)}
                                    >
                                      {suspendida ? "Reactivar" : "Suspender"}
                                    </button>
                                  </td>
                                </tr>
                              );
                            })}
                            {filas("fundaciones").length === 0 && (
                              <tr><td colSpan="7" className="text-center text-muted py-4">{SECTIONS.fundaciones.empty}</td></tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </>
                  ) : seccionActiva === "perdidas" ? (
                    <>
                      <h2 className="h6 fw-bold mb-4">Mascotas perdidas</h2>
                      <div className="pp-admin-pet-list">
                        {filas("mascotasPerdidas").map((mascota) => {
                          const suspendida = estadosMascota[mascota.id] === "Suspendida";
                          return (
                            <article className="pp-admin-pet-row" key={mascota.id}>
                              <div className="d-flex align-items-center gap-3 min-w-0">
                                <span className="pp-admin-pet-avatar-lg">
                                  <i className="bi bi-search-heart"></i>
                                </span>
                                <div className="min-w-0">
                                  <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                    <span className={`badge pp-admin-status-active ${suspendida ? "pp-admin-status-suspended" : ""}`}>
                                      {suspendida ? "Suspendida" : "Activa"}
                                    </span>
                                    <span className="extra-small text-muted">{mascota.especie || "Mascota"}</span>
                                  </div>
                                  <div className="fw-bold text-truncate">{mascota.mascota || "Mascota reportada"}</div>
                                  <div className="extra-small text-muted">
                                    {mascota.barrio || mascota.localidad || "Bogotá"} · {mostrarFecha(mascota.fecha)}
                                  </div>
                                </div>
                                <div className="d-flex gap-2 flex-shrink-0">
                                  <button type="button" className="btn btn-sm pp-admin-action-primary">Ver</button>
                                  <button
                                    type="button"
                                    className={`btn btn-sm pp-admin-action-danger-soft ${suspendida ? "active" : ""}`}
                                    onClick={() => cambiarEstadoMascota(mascota.id)}
                                  >
                                    {suspendida ? "Reactivar" : "Suspender"}
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                        {filas("mascotasPerdidas").length === 0 && (
                          <p className="text-muted small text-center py-4 mb-0">{SECTIONS.perdidas.empty}</p>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <h2 className="h6 fw-bold mb-3">
                        {seccion.title} ({filas(seccion.key).length})
                      </h2>
                      <TablaDatos columnas={seccion.columns} filas={filas(seccion.key)} vacio={seccion.empty} />
                    </>
                  )}
                </>
              )}
            </section>
          )}

          {!cargando && !error && seccionActiva === "estadisticas" && (
            <div className="row g-4 pp-admin-statistics-layout">
              <div className="col-12 col-xl-6">
                <section className="card pp-admin-section border-0 p-3 p-md-4 h-100">
                  <h2 className="h6 fw-bold mb-4">Por tipo de publicación</h2>
                  <div className="pp-admin-statistics-chart" role="img" aria-label="Gráfico de publicaciones por tipo">
                    <div className="pp-admin-statistics-scale" aria-hidden="true">
                      {marcasEscala.map((marca) => <span key={marca}>{marca}</span>)}
                    </div>
                    <div className="pp-admin-statistics-plot">
                      <div className="pp-admin-statistics-grid" aria-hidden="true">
                        {marcasEscala.map((marca) => (
                          <span
                            key={marca}
                            className="pp-admin-statistics-grid-line"
                            style={{ bottom: `${(marca / maxEscala) * 100}%` }}
                          ></span>
                        ))}
                      </div>
                      <div className="pp-admin-statistics-bars">
                        {estadisticasPorTipo.map(({ label, value }) => (
                          <div className="pp-admin-statistics-bar-column" key={label}>
                            <div
                              className="pp-admin-statistics-bar"
                              style={{ height: `${(value / maxEscala) * 100}%` }}
                              title={`${label}: ${value}`}
                            ></div>
                          </div>
                        ))}
                      </div>
                      <div className="pp-admin-statistics-labels">
                        {estadisticasPorTipo.map(({ label }) => <span key={label}>{label}</span>)}
                      </div>
                    </div>
                  </div>
                </section>
              </div>
              <div className="col-12 col-xl-6">
                <section className="card pp-admin-section border-0 p-3 p-md-4 h-100">
                  <h2 className="h6 fw-bold mb-3">Resumen rápido</h2>
                  <div className="pp-admin-quick-stats">
                    {resumenRapido.map(({ label, value }) => (
                      <div className="pp-admin-quick-stat" key={label}>
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {!cargando && !error && seccionActiva === "configuracion" && (
            <section className="card pp-admin-section border-0 p-3 p-md-4">
              <h2 className="h6 fw-bold mb-3">Sesión administrativa</h2>
              <dl className="row small mb-0">
                <dt className="col-sm-3 text-muted">Administrador</dt>
                <dd className="col-sm-9">{usuario?.nombre || "—"}</dd>
                <dt className="col-sm-3 text-muted">Correo</dt>
                <dd className="col-sm-9">{usuario?.email || "—"}</dd>
                <dt className="col-sm-3 text-muted">Conexión</dt>
                <dd className="col-sm-9"><span className="badge bg-success-subtle text-success">Base de datos conectada</span></dd>
              </dl>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
