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