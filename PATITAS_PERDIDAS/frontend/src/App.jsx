import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AccessPage from "./pages/AccessPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import RegistroView from "./components/RegistroView";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/persona" element={<DashboardPage />} />
        <Route path="/fundacion" element={<DashboardPage />} />
        <Route path="/admin" element={<DashboardPage />} />
        <Route path="/acceso" element={<AccessPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/registro" element={<RegistroView />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}