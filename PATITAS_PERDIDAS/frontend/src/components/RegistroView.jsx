import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function RegistroView({ onBack, onRegisterSuccess }) {
  const navigate = useNavigate();
  const [tipoCuenta, setTipoCuenta] = useState("persona");
  const [verClave, setVerClave] = useState(false);
  const [formData, setFormData] = useState({
    nom: "",
    ape: "",
    nombreFundacion: "",
    tipoFundacion: "Rescate y rehabilitación",
    responsable: "",
    nit: "",
    doc: "",
    correo: "",
    tel: "",
    fec_na: "",
    localidad: "Bogotá",
    password: "",
    confirmarPassword: "",
    privacidad: false,
  });

  const [mensaje, setMensaje] = useState({ tipo: "", texto: "" });
  const [enviando, setEnviando] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const cambiarTipo = (tipo) => {
    setTipoCuenta(tipo);
    setMensaje({ tipo: "", texto: "" });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMensaje({ tipo: "", texto: "" });

    const datosBasicosCompletos = tipoCuenta === "persona"
      ? formData.nom.trim() && formData.ape.trim()
      : formData.nombreFundacion.trim() && formData.responsable.trim() && formData.nit.trim();

    if (!datosBasicosCompletos || !formData.doc.trim() || !formData.correo.trim()) {
      setMensaje({
        tipo: "error",
        texto: tipoCuenta === "persona"
          ? "Completa nombre, apellido, documento y correo."
          : "Completa el nombre de la fundación, responsable, NIT, documento y correo.",
      });
      return;
    }

    if (formData.password.length < 6) {
      setMensaje({ tipo: "error", texto: "La contraseña debe tener mínimo 6 caracteres." });
      return;
    }

    if (formData.password !== formData.confirmarPassword) {
      setMensaje({ tipo: "error", texto: "Las contraseñas no coinciden." });
      return;
    }

    if (!formData.privacidad) {
      setMensaje({ tipo: "error", texto: "Debes aceptar la política de privacidad y los términos." });
      return;
    }

    setEnviando(true);

    const payload = tipoCuenta === "persona" ? {
      rol: "persona",
      nom: formData.nom.trim(),
      ape: formData.ape.trim(),
      doc: formData.doc.trim(),
      correo: formData.correo.trim().toLowerCase(),
      tel: formData.tel.trim() || null,
      fec_na: formData.fec_na || null,
      localidad: formData.localidad,
      password: formData.password,
      privacidad: formData.privacidad,
    } : {
      rol: "fundacion",
      nombreFundacion: formData.nombreFundacion.trim(),
      tipoFundacion: formData.tipoFundacion,
      responsable: formData.responsable.trim(),
      doc: formData.doc.trim(),
      nit: formData.nit.trim(),
      correo: formData.correo.trim().toLowerCase(),
      tel: formData.tel.trim() || null,
      localidad: formData.localidad,
      password: formData.password,
      privacidad: formData.privacidad,
    };

    try {
      const { data } = await api.post("/auth/register", payload);

      setMensaje({
        tipo: "exito",
        texto: data.mensaje || "Registro guardado en MySQL.",
      });

      setFormData({
        nom: "",
        ape: "",
        nombreFundacion: "",
        tipoFundacion: "Rescate y rehabilitación",
        responsable: "",
        nit: "",
        doc: "",
        correo: "",
        tel: "",
        fec_na: "",
        localidad: "Bogotá",
        password: "",
        confirmarPassword: "",
        privacidad: false,
      });

      onRegisterSuccess?.(data.usuario);
    } catch (error) {
      setMensaje({
        tipo: "error",
        texto: error.response?.data?.mensaje
          || "No se pudo conectar con el servidor. Verifica que el backend esté activo e inténtalo de nuevo.",
      });
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="pp-register-page min-vh-100 d-flex justify-content-center py-3 py-md-4">
      <div className="container pp-register-container">
        <button
          type="button"
          onClick={onBack || (() => navigate("/acceso"))}
          className="btn btn-link pp-register-back text-decoration-none px-0 mb-3"
        >
          <i className="bi bi-arrow-left me-1"></i>Volver
        </button>

        <div className="pp-account-tabs mx-auto mb-3" role="tablist" aria-label="Tipo de cuenta">
          <button
            type="button"
            className={`pp-account-tab ${tipoCuenta === "persona" ? "active" : ""}`}
            onClick={() => cambiarTipo("persona")}
          >
            <i className="bi bi-person me-2"></i>Persona
          </button>
          <button
            type="button"
            className={`pp-account-tab ${tipoCuenta === "fundacion" ? "active" : ""}`}
            onClick={() => cambiarTipo("fundacion")}
          >
            <i className="bi bi-building me-2"></i>Fundación
          </button>
        </div>

        <div className="text-center mb-3">
          <h1 className="pp-register-title mb-1">Crear cuenta</h1>
          <p className="pp-register-subtitle mb-0">
            {tipoCuenta === "persona"
              ? "Únete a la comunidad de Patitas Perdidas"
              : "Registro de fundación — Estado inicial: En revisión"}
          </p>
        </div>

        <div className="card pp-register-card border-0 mx-auto p-3 p-sm-4">

          {mensaje.texto && (
            <div
              className={`alert py-2 small ${mensaje.tipo === "error" ? "alert-danger" : "alert-success"}`}
              role="alert"
            >
              {mensaje.texto}
            </div>
          )}

          <form onSubmit={handleRegister}>
            <div className="row g-3">
              {tipoCuenta === "persona" ? (
                <>
                  <div className="col-6">
                    <label className="pp-field-label" htmlFor="registro-nombres">Nombre *</label>
                    <input id="registro-nombres" type="text" name="nom" className="form-control pp-register-input" placeholder="Juan" value={formData.nom} onChange={handleChange} required />
                  </div>
                  <div className="col-6">
                    <label className="pp-field-label" htmlFor="registro-apellidos">Apellido *</label>
                    <input id="registro-apellidos" type="text" name="ape" className="form-control pp-register-input" placeholder="Pérez" value={formData.ape} onChange={handleChange} required />
                  </div>
                </>
              ) : (
                <>
                  <div className="col-12">
                    <label className="pp-field-label" htmlFor="registro-fundacion">Nombre de la fundación *</label>
                    <input id="registro-fundacion" type="text" name="nombreFundacion" className="form-control pp-register-input" placeholder="Ej: Patitas Felices Bogotá" value={formData.nombreFundacion} onChange={handleChange} required />
                  </div>
                  <div className="col-6">
                    <label className="pp-field-label" htmlFor="registro-tipo-fundacion">Tipo de fundación</label>
                    <select id="registro-tipo-fundacion" name="tipoFundacion" className="form-select pp-register-input" value={formData.tipoFundacion} onChange={handleChange}>
                      <option>Rescate y rehabilitación</option>
                      <option>Adopción</option>
                      <option>Protección animal</option>
                      <option>Hogar temporal</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="pp-field-label" htmlFor="registro-responsable">Nombre del responsable *</label>
                    <input id="registro-responsable" type="text" name="responsable" className="form-control pp-register-input" placeholder="Tu nombre completo" value={formData.responsable} onChange={handleChange} required />
                  </div>
                  <div className="col-12">
                    <label className="pp-field-label" htmlFor="registro-nit">NIT *</label>
                    <input id="registro-nit" type="text" name="nit" className="form-control pp-register-input" placeholder="900123456-1" value={formData.nit} onChange={handleChange} required />
                  </div>
                </>
              )}

              <div className={tipoCuenta === "persona" ? "col-12 col-sm-6" : "col-12"}>
                <label className="pp-field-label" htmlFor="registro-documento">
                  {tipoCuenta === "fundacion" ? "Documento del responsable *" : "Documento *"}
                </label>
                <input id="registro-documento" type="text" name="doc" className="form-control pp-register-input" placeholder="Número de documento" value={formData.doc} onChange={handleChange} maxLength={20} required />
              </div>

              {tipoCuenta === "persona" && (
                <div className="col-12 col-sm-6">
                  <label className="pp-field-label" htmlFor="registro-fecha-nacimiento">Fecha de nacimiento</label>
                  <input id="registro-fecha-nacimiento" type="date" name="fec_na" className="form-control pp-register-input" value={formData.fec_na} onChange={handleChange} autoComplete="bday" />
                </div>
              )}

              <div className="col-12">
                <label className="pp-field-label" htmlFor="registro-correo">Correo electrónico *</label>
                <input id="registro-correo" type="email" name="correo" className="form-control pp-register-input" placeholder={tipoCuenta === "persona" ? "juan@correo.com" : "contacto@fundacion.com"} value={formData.correo} onChange={handleChange} required />
              </div>

              <div className="col-12">
                <label className="pp-field-label" htmlFor="registro-password">Contraseña *</label>
                <div className="input-group pp-password-group">
                  <input id="registro-password" type={verClave ? "text" : "password"} name="password" className="form-control pp-register-input" placeholder="Mínimo 6 caracteres" value={formData.password} onChange={handleChange} required />
                  <button type="button" className="input-group-text pp-register-eye" onClick={() => setVerClave((visible) => !visible)} aria-label={verClave ? "Ocultar contraseña" : "Mostrar contraseña"}>
                    <i className={`bi ${verClave ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </button>
                </div>
              </div>

              <div className="col-12">
                <label className="pp-field-label" htmlFor="registro-confirmar">Confirmar contraseña *</label>
                <input id="registro-confirmar" type="password" name="confirmarPassword" className="form-control pp-register-input" placeholder="Repite la contraseña" value={formData.confirmarPassword} onChange={handleChange} required />
              </div>

              {tipoCuenta === "persona" ? (
                <div className="col-12">
                  <label className="pp-field-label" htmlFor="registro-localidad">Ciudad / Localidad *</label>
                  <select id="registro-localidad" name="localidad" className="form-select pp-register-input" value={formData.localidad} onChange={handleChange}>
                    <option>Bogotá</option>
                    <option>Usaquén</option>
                    <option>Chapinero</option>
                    <option>Suba</option>
                    <option>Engativá</option>
                    <option>Bosa</option>
                    <option>Ciudad Bolívar</option>
                  </select>
                </div>
              ) : (
                <div className="col-12">
                  <div className="row g-3">
                    <div className="col-6">
                      <label className="pp-field-label" htmlFor="registro-telefono">Teléfono *</label>
                      <input id="registro-telefono" type="tel" name="tel" className="form-control pp-register-input" placeholder="+57 310 000 0000" value={formData.tel} onChange={handleChange} required />
                    </div>
                    <div className="col-6">
                      <label className="pp-field-label" htmlFor="registro-localidad-fundacion">Localidad *</label>
                      <select id="registro-localidad-fundacion" name="localidad" className="form-select pp-register-input" value={formData.localidad} onChange={handleChange}>
                        <option value="">Selecciona</option>
                        <option>Bogotá</option>
                        <option>Usaquén</option>
                        <option>Chapinero</option>
                        <option>Suba</option>
                        <option>Engativá</option>
                        <option>Bosa</option>
                        <option>Ciudad Bolívar</option>
                      </select>
                    </div>
                  </div>
                  <div className="pp-fundacion-note mt-3">
                    Las fundaciones son revisadas antes de poder publicar adopciones y eventos. Tras el registro, tu estado inicial será <strong>En revisión</strong>.
                  </div>
                </div>
              )}

              <div className="col-12">
                <label className="pp-privacy-label d-flex align-items-start gap-2">
                  <input type="checkbox" name="privacidad" checked={formData.privacidad} onChange={handleChange} className="form-check-input mt-1" />
                  <span>Acepto la política de privacidad y los términos de uso de Patitas Perdidas.</span>
                </label>
              </div>

              <div className="col-12">
                <button type="submit" className="btn pp-register-submit w-100" disabled={enviando}>
                  {enviando ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Registrando...
                    </>
                  ) : (
                    <>
                      {tipoCuenta === "fundacion" ? "Crear cuenta de fundación" : "Crear cuenta"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
        <div className="text-center mt-3 small">
          <span className="text-muted">¿Ya tienes cuenta? </span>
          <button
            type="button"
            className="btn btn-link pp-register-login p-0 align-baseline text-decoration-none fw-semibold"
            onClick={() => navigate("/acceso")}
          >
            Inicia sesión
          </button>
        </div>
      </div>
    </div>
  );
}