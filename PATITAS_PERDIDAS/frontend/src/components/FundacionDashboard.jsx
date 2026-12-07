import { useState } from "react";

const TABS = [
  { id: "resumen", label: "Resumen", icon: "bi-bar-chart-fill" },
  { id: "mascotas", label: "Mascotas", icon: "bi-search-heart" },
  { id: "adopciones", label: "Adopciones", icon: "bi-heart" },
  { id: "donaciones", label: "Donaciones", icon: "bi-credit-card" },
  { id: "eventos", label: "Eventos", icon: "bi-calendar-event" },
];

const INFO_FUNDACION = [
  { campo: "Tipo", valor: "Rescate y adopción" },
  { campo: "NIT", valor: "900111222-0" },
  { campo: "Localidad", valor: "Chapinero" },
  { campo: "Responsable", valor: "Laura Sánchez" },
  { campo: "Estado", valor: "Activa ✓", verde: true },
];

export default function FundacionDashboard({ usuario, onLogout }) {
  const [tabActiva, setTabActiva] = useState("resumen");

  const nombreFundacion = usuario?.fundacion || "Patitas Felices Bogotá";
  const iniciales = nombreFundacion
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");

  const responsable = usuario?.nombre || "Laura";

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: "#f6f9f7" }}>
      {/* Cabecera verde con pestañas */}
      <header className="text-white" style={{ backgroundColor: "#167a52" }}>
        <div className="container-fluid px-3 px-md-4 pt-3 pb-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div className="d-flex align-items-center gap-3">
            <div
              className="d-inline-flex align-items-center justify-content-center rounded-3 fw-bold small"
              style={{
                width: "36px",
                height: "36px",
                backgroundColor: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.25)",
              }}
            >
              {iniciales || "PF"}
            </div>
            <div>
              <div className="text-white-50" style={{ fontSize: "0.72rem" }}>
                Panel de Administración
              </div>
              <div className="fw-bold small lh-sm">{nombreFundacion}</div>
            </div>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span
              className="badge rounded-pill px-3 py-2 fw-normal"
              style={{
                backgroundColor: "rgba(255,255,255,0.16)",
                border: "1px solid rgba(255,255,255,0.28)",
                fontSize: "0.75rem",
              }}
            >
              • Tenant activo
            </span>
            <button
              type="button"
              onClick={onLogout}
              className="btn btn-sm text-white d-inline-flex align-items-center gap-1 px-2 py-1 rounded-2"
              style={{
                backgroundColor: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.25)",
                fontSize: "0.78rem",
              }}
            >
              <i className="bi bi-box-arrow-right"></i>
              <span>Salir</span>
            </button>
          </div>
        </div>

        {/* Barra de navegación de pestañas */}
        <div className="container-fluid px-3 px-md-4">
          <div className="d-flex align-items-center gap-2 overflow-auto">
            {TABS.map((t) => {
              const activa = tabActiva === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTabActiva(t.id)}
                  className="btn btn-sm d-inline-flex align-items-center gap-2 px-3 py-2 border-0 rounded-top-3 text-nowrap"
                  style={
                    activa
                      ? { backgroundColor: "#ffffff", color: "#167a52", fontWeight: 600 }
                      : { backgroundColor: "transparent", color: "rgba(255,255,255,0.85)" }
                  }
                >
                  <i className={`bi ${t.icon} small`}></i>
                  <span className="small">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Contenido según pestaña */}
      <main className="container-fluid px-3 px-md-4 py-4 flex-grow-1">
        {tabActiva === "resumen" && (
          <>
            <div className="mb-4">
              <h1 className="h4 fw-bold mb-1" style={{ color: "#1f2d27" }}>
                Bienvenida, {responsable} <i className="bi bi-hand-wave text-warning"></i>
              </h1>
              <p className="text-muted small mb-0">
                Aquí tienes el resumen de actividad de {nombreFundacion}
              </p>
            </div>

            {/* 4 tarjetas en 0 */}
            <div className="row g-3 mb-4">
              <div className="col-12 col-sm-6 col-xl-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: "36px", height: "36px", backgroundColor: "#e6f4ed", color: "#167a52" }}
                  >
                    <i className="bi bi-search-heart"></i>
                  </span>
                  <div className="fs-2 fw-bold lh-1 mb-1" style={{ color: "#1f2d27" }}>
                    0
                  </div>
                  <div className="text-muted small">Mascotas publicadas</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: "36px", height: "36px", backgroundColor: "#fff4e6", color: "#d97706" }}
                  >
                    <i className="bi bi-heart"></i>
                  </span>
                  <div className="fs-2 fw-bold lh-1 mb-1" style={{ color: "#1f2d27" }}>
                    0
                  </div>
                  <div className="text-muted small">En adopción</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: "36px", height: "36px", backgroundColor: "#f3e8ff", color: "#7e22ce" }}
                  >
                    <i className="bi bi-calendar-event"></i>
                  </span>
                  <div className="fs-2 fw-bold lh-1 mb-1" style={{ color: "#1f2d27" }}>
                    0
                  </div>
                  <div className="text-muted small">Eventos activos</div>
                </div>
              </div>

              <div className="col-12 col-sm-6 col-xl-3">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <span
                    className="d-inline-flex align-items-center justify-content-center rounded-3 mb-3"
                    style={{ width: "36px", height: "36px", backgroundColor: "#e8f1ff", color: "#2563eb" }}
                  >
                    <i className="bi bi-award"></i>
                  </span>
                  <div className="fs-2 fw-bold lh-1 mb-1" style={{ color: "#1f2d27" }}>
                    0
                  </div>
                  <div className="text-muted small">Adoptadas con éxito</div>
                </div>
              </div>
            </div>

            {/* Fila inferior: Publicaciones por tipo + Información de la fundación */}
            <div className="row g-4">
              <div className="col-lg-7">
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                  <h2 className="h6 fw-bold mb-4" style={{ color: "#1f2d27" }}>
                    Publicaciones por tipo
                  </h2>

                  <div className="d-flex flex-column justify-content-between" style={{ minHeight: "190px" }}>
                    {[4, 3, 2, 1, 0].map((num) => (
                      <div key={num} className="d-flex align-items-center gap-3">
                        <span className="text-muted small text-end" style={{ width: "14px", fontSize: "0.72rem" }}>
                          {num}
                        </span>
                        <div className="flex-grow-1 border-bottom" style={{ borderColor: "#edf2ef" }}></div>
                      </div>
                    ))}
                  </div>

                  <div className="d-flex justify-content-around text-muted small mt-2 ps-4">
                    <span>Adopción</span>
                    <span>Perdidos</span>
                    <span>Eventos</span>
                  </div>
                </div>
              </div>

              <div className="col-lg-5">
                <div className="card border-0 shadow-sm rounded-4 p-4 h-100">
                  <h2 className="h6 fw-bold mb-3" style={{ color: "#1f2d27" }}>
                    Información de la fundación
                  </h2>

                  <div className="d-flex flex-column">
                    {INFO_FUNDACION.map((fila) => (
                      <div
                        key={fila.campo}
                        className="d-flex align-items-center justify-content-between py-2 border-bottom small"
                        style={{ borderColor: "#f0f4f2" }}
                      >
                        <span className="text-muted">{fila.campo}</span>
                        <span
                          className={fila.verde ? "fw-semibold" : "fw-medium"}
                          style={{ color: fila.verde ? "#167a52" : "#1f2d27" }}
                        >
                          {fila.valor}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {tabActiva === "mascotas" && (
          <div>
            <h1 className="h4 fw-bold mb-4" style={{ color: "#1f2d27" }}>
              Mascotas de {nombreFundacion} (0)
            </h1>
            <div className="text-center py-5">
              <div
                className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-4"
                style={{ width: "52px", height: "52px", backgroundColor: "#e6f4ed", color: "#167a52" }}
              >
                <i className="bi bi-search-heart fs-4"></i>
              </div>
              <div className="fw-semibold mb-1" style={{ color: "#1f2d27" }}>
                Sin publicaciones aún
              </div>
              <div className="text-muted small">Las mascotas que publiques aparecerán aquí</div>
            </div>
          </div>
        )}

        {tabActiva === "adopciones" && (
          <div>
            <h1 className="h4 fw-bold mb-4" style={{ color: "#1f2d27" }}>
              Solicitudes de adopción (0)
            </h1>
            <div className="text-center py-5">
              <div
                className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-4"
                style={{ width: "52px", height: "52px", backgroundColor: "#e6f4ed", color: "#167a52" }}
              >
                <i className="bi bi-heart fs-4"></i>
              </div>
              <div className="fw-semibold mb-1" style={{ color: "#1f2d27" }}>
                Sin solicitudes
              </div>
              <div className="text-muted small">Las solicitudes de adopción aparecerán aquí</div>
            </div>
          </div>
        )}

        {tabActiva === "donaciones" && (
          <div>
            <h1 className="h4 fw-bold mb-4" style={{ color: "#1f2d27" }}>
              Donaciones recibidas
            </h1>

            <div className="row g-3 mb-5">
              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{ width: "36px", height: "36px", backgroundColor: "#e6f4ed", color: "#167a52" }}
                    >
                      <i className="bi bi-credit-card"></i>
                    </span>
                    <div>
                      <div className="h5 fw-bold mb-0" style={{ color: "#1f2d27" }}>
                        $1.250.000
                      </div>
                      <div className="text-muted small">Total recibido</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{ width: "36px", height: "36px", backgroundColor: "#e8f1ff", color: "#2563eb" }}
                    >
                      <i className="bi bi-graph-up-arrow"></i>
                    </span>
                    <div>
                      <div className="h5 fw-bold mb-0" style={{ color: "#1f2d27" }}>
                        $320.000
                      </div>
                      <div className="text-muted small">Este mes</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-md-4">
                <div className="card border-0 shadow-sm rounded-4 p-3 h-100">
                  <div className="d-flex align-items-center gap-3">
                    <span
                      className="d-inline-flex align-items-center justify-content-center rounded-3"
                      style={{ width: "36px", height: "36px", backgroundColor: "#f3e8ff", color: "#7e22ce" }}
                    >
                      <i className="bi bi-people"></i>
                    </span>
                    <div>
                      <div className="h5 fw-bold mb-0" style={{ color: "#1f2d27" }}>
                        28
                      </div>
                      <div className="text-muted small">Donantes únicos</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center py-4">
              <div
                className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-4"
                style={{ width: "44px", height: "44px", backgroundColor: "#eef2f0", color: "#6c757d" }}
              >
                <i className="bi bi-credit-card fs-5"></i>
              </div>
              <div className="fw-semibold mb-1" style={{ color: "#1f2d27" }}>
                Historial de donaciones
              </div>
              <div className="text-muted small">
                Los movimientos reales aparecerán una vez integres la pasarela de pagos.
              </div>
            </div>
          </div>
        )}

        {tabActiva === "eventos" && (
          <div>
            <h1 className="h4 fw-bold mb-4" style={{ color: "#1f2d27" }}>
              Eventos de {nombreFundacion} (0)
            </h1>
            <div className="text-center py-5">
              <div
                className="mx-auto mb-3 d-inline-flex align-items-center justify-content-center rounded-4"
                style={{ width: "52px", height: "52px", backgroundColor: "#e6f4ed", color: "#167a52" }}
              >
                <i className="bi bi-calendar-event fs-4"></i>
              </div>
              <div className="fw-semibold mb-1" style={{ color: "#1f2d27" }}>
                Sin eventos publicados
              </div>
              <div className="text-muted small">Los eventos que crees aparecerán aquí</div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}