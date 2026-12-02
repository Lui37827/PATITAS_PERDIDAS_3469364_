import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const DEMO_CUENTAS = {
    persona: {
    email: "maria@ejemplo.com",
    password: "demo1234",
    },
fundacion: {
    email: "fundaciones@ejemplo.com",
    password: "demo1234",
    },
administrador: {
    email: "admin@patitasperdidas.com",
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

const demo = DEMO_CUENTAS[accountType];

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
        const { data } = await api.post("/Auth/login", {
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
    <form onSubmit={handleSubmit}>
        {errorMsg && <p>{errorMsg}</p>}
        <button type="button" onClick={handleUseDemo}>
        Usar cuenta demo
        </button>
        <button type="submit" disabled={loading}>
        {loading ? "Ingresando..." : "Iniciar sesión"}
        </button>
    </form>
    );
}