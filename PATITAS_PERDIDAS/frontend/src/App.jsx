import React, { useState, useRef, useCallback, useEffect } from "react";
import {
  Search, Heart, PawPrint, User, LogIn, ArrowRight, Star,
  CheckCircle2, MapPin, Calendar, Phone, Mail, X, Instagram,
  MessageCircle, TrendingUp, Home, AlertCircle, ShieldCheck,
  Menu, Newspaper, Info, BarChart2, Filter, Users, Coffee, KeyRound, LogOut, UserCircle, Camera,
  Upload, Image as ImageIcon, Edit, Trash2, Settings, FileText, Plus, RefreshCw,
  Ban, Eye, EyeOff, CreditCard, ChevronDown, Lock, UserX, UserCheck, IdCard,
  Building2, Globe, Facebook, Megaphone, HandHeart, BookOpen, Bookmark,
  Clock, Bell, CheckCheck, XCircle, Layers, Dog, Cat, Rabbit, ChevronLeft,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// ─── Color palette (spec) ────────────────────────────────────────────────────
const BG       = "#F1F7F4";
const BG2      = "#E3F1EB";
const GREEN    = "#167A52";
const GREEN_D  = "#105C3E";
const TERRA    = "#C85C3A";
const TERRA_D  = "#A9472D";
const TEXT     = "#24332D";
const TEXT_S   = "#718078";
const BORDER   = "#D9E4DF";
const WHITE    = "#FFFFFF";
const ERR_BG   = "#FCE9E1";
const ERR_TEXT = "#A9472D";

// ─── Mock data ───────────────────────────────────────────────────────────────
const BOGOTA_LOCALIDADES = [
  "Usaquén","Chapinero","Santa Fe","San Cristóbal","Usme","Tunjuelito",
  "Bosa","Kennedy","Fontibón","Engativá","Suba","Barrios Unidos",
  "Teusaquillo","Los Mártires","Antonio Nariño","Puente Aranda",
  "La Candelaria","Rafael Uribe Uribe","Ciudad Bolívar","Sumapaz",
];

// Approximate geographic positions for Bogotá's localidades (% of container)
const LOC_MAP_POS = {
  "Suba":               { x: 24, y: 5  },
  "Usaquén":            { x: 70, y: 6  },
  "Engativá":           { x: 10, y: 26 },
  "Barrios Unidos":     { x: 46, y: 24 },
  "Chapinero":          { x: 72, y: 26 },
  "Fontibón":           { x: 4,  y: 42 },
  "Teusaquillo":        { x: 36, y: 40 },
  "Santa Fe":           { x: 64, y: 38 },
  "La Candelaria":      { x: 60, y: 48 },
  "Los Mártires":       { x: 42, y: 50 },
  "Puente Aranda":      { x: 22, y: 53 },
  "Antonio Nariño":     { x: 55, y: 60 },
  "Kennedy":            { x: 10, y: 65 },
  "San Cristóbal":      { x: 75, y: 62 },
  "Bosa":               { x: 4,  y: 77 },
  "Tunjuelito":         { x: 32, y: 72 },
  "Rafael Uribe Uribe": { x: 66, y: 74 },
  "Ciudad Bolívar":     { x: 18, y: 84 },
  "Usme":               { x: 56, y: 84 },
  "Sumapaz":            { x: 36, y: 95 },
};

const MAPA_DATA = {
  "Usaquén": 38, "Chapinero": 45, "Santa Fe": 21, "San Cristóbal": 29,
  "Usme": 18, "Tunjuelito": 24, "Bosa": 52, "Kennedy": 67,
  "Fontibón": 31, "Engativá": 48, "Suba": 74, "Barrios Unidos": 36,
  "Teusaquillo": 42, "Los Mártires": 19, "Antonio Nariño": 22,
  "Puente Aranda": 28, "La Candelaria": 15, "Rafael Uribe Uribe": 33,
  "Ciudad Bolívar": 57, "Sumapaz": 7,
};

const POSTS = [
  { id:"p1", type:"lost", title:"Golden Retriever Max", description:"Se perdió el 10 de enero, responde al nombre de Max. Muy amigable.", location:"Parque El Virrey, Chapinero", date:"2025-01-10", status:"active", species:"Perro", breed:"Golden Retriever", sex:"Macho", age:"3 años", distinctiveMarks:"Mancha blanca en el pecho", photo:"https://images.unsplash.com/photo-1714247084434-49bbc3ebf577?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p2", type:"lost", title:"Gata persa Luna", description:"Gata persa de 3 años, ojos azules. Último avistamiento cerca del parque.", location:"Barrio Cedritos, Usaquén", date:"2025-01-18", status:"active", species:"Gato", breed:"Persa", sex:"Hembra", age:"3 años", photo:"https://images.unsplash.com/photo-1651777229167-abca200f3fec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p3", type:"lost", title:"Labrador negro Rocky", description:"Perdido desde el 25 de enero. Tiene collar rojo con placa.", location:"Parque de la 93, Barrios Unidos", date:"2025-01-25", status:"active", species:"Perro", breed:"Labrador", sex:"Macho", age:"4 años", distinctiveMarks:"Collar rojo con placa de identificación", photo:"https://images.unsplash.com/photo-1630053905273-2dd2f41f0127?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p4", type:"lost", title:"Gato siamés Mimi", description:"Se escapó por la ventana el 2 de febrero. Ojos azules, muy vocal.", location:"Chapinero Alto", date:"2025-02-02", status:"active", species:"Gato", breed:"Siamés", sex:"Hembra", age:"2 años", photo:"https://images.unsplash.com/photo-1771440184417-8d6e24b1eb99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p5", type:"lost", title:"Beagle tricolor Coco", description:"Se perdió en el parque. Muy asustadizo, no se acerca a extraños.", location:"Parque Simón Bolívar, Teusaquillo", date:"2025-02-14", status:"active", species:"Perro", breed:"Beagle", sex:"Macho", age:"5 años", distinctiveMarks:"Oreja derecha café oscuro", photo:"https://images.unsplash.com/photo-1543466835-00a7907e9de1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p6", type:"lost", title:"Schnauzer gris Dante", description:"Desapareció durante un corte de luz. Tiene chip de identificación.", location:"Barrio Niza, Suba", date:"2025-03-05", status:"active", species:"Perro", breed:"Schnauzer", sex:"Macho", age:"6 años", distinctiveMarks:"Microchip registrado", photo:"https://images.unsplash.com/photo-1619333774340-3a878585c2e4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"p7", type:"lost", title:"Poodle blanco Canela", description:"Se escapó del jardín. Muy pequeña, pelo rizado, con moño rosado.", location:"Barrio Santa Bárbara, Usaquén", date:"2025-03-12", status:"found", species:"Perro", breed:"Poodle", sex:"Hembra", age:"2 años", photo:"https://images.unsplash.com/photo-1552575595-38bfbd75841a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  // Adopciones
  { id:"a1", type:"adoption", title:"Mestizo mediano Firulais", description:"Perro mestizo de 2 años, esterilizado y vacunado. Muy cariñoso, bueno con niños. Busca hogar amoroso.", location:"Barrios Unidos, Bogotá", date:"2025-04-01", status:"active", species:"Perro", breed:"Mestizo", sex:"Macho", age:"2 años", foundationId:"f1", accountType:"foundation", photo:"https://images.unsplash.com/photo-1604606363386-dd3f2357ad87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"a2", type:"adoption", title:"Gata tricolor adulta Lila", description:"Gata de 4 años, tranquila y limpia. Esterilizada. Ideal para apartamento.", location:"Teusaquillo, Bogotá", date:"2025-04-05", status:"active", species:"Gato", breed:"Doméstica", sex:"Hembra", age:"4 años", foundationId:"f2", accountType:"foundation", photo:"https://images.unsplash.com/photo-1786422208420-ed7971eb80ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"a3", type:"adoption", title:"Cachorro golden mix Toto", description:"Cachorro de 3 meses, vacunado, desparasitado. Familia responsable con espacio.", location:"Chapinero, Bogotá", date:"2025-04-10", status:"active", species:"Perro", breed:"Golden mix", sex:"Macho", age:"3 meses", accountType:"user", photo:"https://images.unsplash.com/photo-1716121250610-9268c9290c81?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"a4", type:"adoption", title:"Bulldog francés gris Pumba", description:"Bulldog francés de 1 año. Esterilizado, con todas sus vacunas. Muy tranquilo.", location:"Usaquén, Bogotá", date:"2025-05-12", status:"in-process", species:"Perro", breed:"Bulldog Francés", sex:"Macho", age:"1 año", foundationId:"f2", accountType:"foundation", photo:"https://images.unsplash.com/photo-1604606363386-dd3f2357ad87?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  { id:"a5", type:"adoption", title:"Persa azul adulto Sultan", description:"Gato persa azul de 5 años. Muy tranquilo y cariñoso. Esterilizado.", location:"Suba, Bogotá", date:"2025-05-20", status:"adopted", species:"Gato", breed:"Persa", sex:"Macho", age:"5 años", foundationId:"f1", accountType:"foundation", photo:"https://images.unsplash.com/photo-1651777229167-abca200f3fec?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=600" },
  // Eventos
  { id:"e1", type:"event", title:"Jornada de adopción — Parque El Virrey", description:"Ven este sábado al Parque El Virrey. Tendremos más de 30 mascotas en adopción, vacunación gratuita y chips de identificación.", location:"Parque El Virrey, Chapinero", date:"2025-04-20", status:"active", foundationId:"f1", accountType:"foundation", time:"09:00", photo:"https://images.unsplash.com/photo-1594004844563-536a03a6e532?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800" },
  { id:"e2", type:"event", title:"Campaña de esterilización gratuita Kennedy y Bosa", description:"Patitas Felices en alianza con la Alcaldía de Bogotá realizará jornadas de esterilización gratuita.", location:"Kennedy y Bosa, Bogotá", date:"2025-05-03", status:"active", foundationId:"f1", accountType:"foundation", time:"08:00", photo:"https://images.unsplash.com/photo-1569285105724-89e18c990b7c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800" },
  { id:"e3", type:"event", title:"Taller: Tenencia responsable de mascotas", description:"Aprende sobre nutrición, salud preventiva y bienestar animal. Cupos limitados, inscripción gratuita.", location:"Biblioteca El Tintal, Kennedy", date:"2025-05-17", status:"active", foundationId:"f2", accountType:"foundation", time:"10:00", photo:"https://images.unsplash.com/photo-1703733569670-f36996a8ca1d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800" },
  { id:"e4", type:"event", title:"Festival Patitas Felices 2025", description:"Gran festival anual con adopciones, concursos, charlas y mucho más. Entrada gratuita.", location:"Parque Simón Bolívar, Teusaquillo", date:"2025-06-01", status:"cancelled", foundationId:"f1", accountType:"foundation", time:"09:00", photo:"https://images.unsplash.com/photo-1594004844563-536a03a6e532?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=800" },
];

const MOCK_USERS = [
  { firstName:"María", lastName:"González", alias:"Mago", birthDate:"1990-04-12", docType:"CC", docNumber:"1020567890", email:"maria@ejemplo.com", password:"demo1234", phone:"+57 301 555 1111", locality:"Chapinero", status:"active", createdAt:"2025-01-15" },
  { firstName:"Carlos", lastName:"Ramírez", alias:"Caro", birthDate:"1985-08-23", docType:"CC", docNumber:"80578901", email:"carlos@ejemplo.com", password:"carlos123", phone:"+57 310 555 2222", locality:"Suba", status:"active", createdAt:"2025-02-03" },
  { firstName:"Ana", lastName:"López", alias:"Ani", birthDate:"1998-11-07", docType:"CC", docNumber:"1019589012", email:"ana@ejemplo.com", password:"ana123", phone:"+57 320 555 3333", locality:"Usaquén", status:"suspended", createdAt:"2025-02-20" },
];

const MOCK_FOUNDATIONS = [
  {
    id: "f0", name: "Patitas Felices Bogotá", type: "Rescate y adopción",
    responsible: "Laura Sánchez", nit: "900111222-0", email: "patitasfelices@ejemplo.com", password: "fund123",
    phone: "+57 315 800 0000", locality: "Chapinero",
    description: "Fundación demo de Patitas Perdidas. Dedicada al rescate, rehabilitación y adopción responsable de mascotas en Bogotá.",
    mission: "Brindar una segunda oportunidad a cada animal rescatado, conectándolo con familias amorosas y responsables.",
    vision: "Un Bogotá libre de abandono animal, donde cada mascota tiene un hogar.",
    address: "Chapinero, Bogotá D.C.",
    instagram: "@patitasfelices", facebook: "PatitasFelicesBog", website: "patitasfelices.ejemplo.com",
    status: "active", createdAt: "2020-01-15",
  },
  {
    id: "f1", name: "Fundación Alma Perruna", type: "Esterilización y rescate",
    responsible: "Carolina García", nit: "900234567-1", email: "info@almaperruna.org", password: "fund123",
    phone: "+57 320 449 6445", locality: "Suba",
    description: "Fundación sin ánimo de lucro nacida en 2015, dedicada a jornadas de esterilización masiva y rescate de perros y gatos callejeros en los barrios más vulnerables de Bogotá.",
    mission: "Transformar la sensibilidad de los corazones humanos para reducir el abandono animal y los nacimientos descontrolados mediante la esterilización como único camino.",
    vision: "Un Bogotá donde ningún animal sufra abandono ni reproducciones descontroladas, con comunidades educadas en tenencia responsable.",
    address: "Bogotá D.C. (cobertura Suba, Engativá y Ciudad Bolívar)",
    instagram: "@almaperruna", facebook: "FundacionAlmaPerruna", website: "almaperruna.org",
    status: "active", createdAt: "2015-07-24",
  },
  {
    id: "f2", name: "Huellitas Sin Hogar", type: "Adopción y apadrinamiento",
    responsible: "Equipo Huellitas", nit: "900345678-2", email: "huellitas.social@gmail.com", password: "fund456",
    phone: "+57 311 350 0168", locality: "Barrios Unidos",
    description: "Grupo voluntario que conecta animales abandonados en Bogotá con familias responsables. Plataforma líder de adopción y apadrinamiento con más de 15.900 seguidores en redes.",
    mission: "Conectar animales abandonados con familias responsables que les brinden un hogar permanente y lleno de amor en Bogotá y toda Colombia.",
    vision: "Una Bogotá donde cada animal callejero encuentre un hogar digno y permanente.",
    address: "Avenida Caracas # 55-17, Bogotá D.C.",
    instagram: "@huellitas.social", website: "huellitas.social",
    status: "active", createdAt: "2018-03-10",
  },
  {
    id: "f3", name: "Fundación Razas Únicas", type: "Rescate y adopción responsable",
    responsible: "Equipo Razas Únicas", nit: "900456789-3", email: "razasunicas@gmail.com", password: "fund789",
    phone: "+57 319 247 1822", locality: "Usaquén",
    description: "Rescatan, rehabilitan y facilitan adopciones responsables de perros de raza en abandono o maltrato. El proceso incluye formulario, entrevista familiar y visita domiciliaria.",
    mission: "Rescatar, rehabilitar y generar procesos de adopción responsable, promoviendo la tenencia responsable desde el ejemplo y la educación.",
    vision: "Un país donde los animales de todas las razas sean valorados y protegidos sin importar su origen o condición.",
    address: "Vereda Las Flores, Guasca, Cundinamarca (atención adopciones Bogotá)",
    instagram: "@razasunicas", facebook: "razasunicas", website: "fundacionrazasunicas.org",
    status: "active", createdAt: "2016-05-12",
  },
  {
    id: "f4", name: "Fundación Rayito de Luna", type: "Refugio y rescate temporal",
    responsible: "Voluntarios Rayito de Luna", nit: "900567890-4", email: "rayitodelunabog@gmail.com", password: "fund000",
    phone: "+57 300 123 4567", locality: "Chapinero",
    description: "Fundación voluntaria que rescata animales callejeros en vulnerabilidad, brindando refugio temporal, atención veterinaria y acompañamiento hasta encontrar hogar adoptivo.",
    mission: "Rescatar y brindar refugio temporal a animales en situación de calle hasta encontrarles un hogar definitivo, amoroso y responsable.",
    vision: "Que cada patita rescatada encuentre su propio Rayito de Luna: un hogar lleno de amor y cuidados.",
    address: "Chapinero, Bogotá D.C.",
    instagram: "@rayitodelunabog",
    status: "active", createdAt: "2019-11-01",
  },
];

const DEMO = { email: "maria@ejemplo.com", password: "demo1234" };
const ADMIN_CRED = { email: "admin@patitasperdidas.com", password: "admin2024" };

// ─── Helpers ─────────────────────────────────────────────────────────────────
function calcAge(birthDate) {
  const b = new Date(birthDate); const t = new Date();
  let age = t.getFullYear() - b.getFullYear();
  if (t.getMonth() - b.getMonth() < 0 || (t.getMonth() === b.getMonth() && t.getDate() < b.getDate())) age--;
  return age;
}

const statusLabel = {
  active:"Activa", pending:"Pendiente", suspended:"Suspendida",
  found:"Encontrada", adopted:"Adoptada", "in-process":"En proceso",
  cancelled:"Cancelado", reviewing:"En revisión",
};
const statusColor = {
  active: GREEN, found: GREEN, adopted: GREEN,
  "in-process": "#D97706", pending: "#D97706", reviewing: "#D97706",
  suspended: TERRA_D, cancelled: TERRA_D,
};

// ─── Reusable UI ─────────────────────────────────────────────────────────────
function Badge({ status }) {
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ backgroundColor: `${statusColor[status] || "#718078"}18`, color: statusColor[status] || "#718078" }}>
      {statusLabel[status] || status}
    </span>
  );
}

function SpeciesIcon({ species }) {
  const s = (species || "").toLowerCase();
  if (s.includes("gato")) return <Cat className="w-4 h-4" />;
  if (s.includes("conejo")) return <Rabbit className="w-4 h-4" />;
  return <Dog className="w-4 h-4" />;
}

function FieldLabel({ children }) {
  return <label className="block text-xs font-semibold mb-1.5 tracking-wider uppercase" style={{ color: `${TEXT}55` }}>{children}</label>;
}

function Input({ value, onChange, placeholder, type = "text", disabled }) {
  return (
    <input type={type} value={value} disabled={disabled} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder}
      className="w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none transition-all"
      style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT, opacity: disabled ? 0.6 : 1 }} />
  );
}

function Btn({ children, onClick, color = GREEN, outlined = false, small = false, full = false, type = "button" }) {
  return (
    <button type={type} onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all hover:opacity-90 active:scale-95 ${full ? "w-full" : ""} ${small ? "px-3 py-1.5 text-xs" : "px-5 py-2.5 text-sm"}`}
      style={outlined
        ? { border: `1.5px solid ${color}`, color: color, backgroundColor: "transparent" }
        : { backgroundColor: color, color: WHITE }}>
      {children}
    </button>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm ${className}`} style={{ border: `1px solid ${BORDER}` }}>
      {children}
    </div>
  );
}

function EmptyState({ icon, title, desc }) {
  return (
    <div className="text-center py-20">
      <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ backgroundColor: BG2 }}>
        <span style={{ color: GREEN }}>{icon}</span>
      </div>
      <p className="font-semibold mb-1" style={{ color: TEXT }}>{title}</p>
      <p className="text-sm" style={{ color: TEXT_S }}>{desc}</p>
    </div>
  );
}

// ─── Pet Card ─────────────────────────────────────────────────────────────────
function PetCard({ post, onOpen, onFavorite, isFavorited, onContact, fnd }) {
  const isAdoption = post.type === "adoption";
  const isLost     = post.type === "lost";
  const accent     = isAdoption ? GREEN : TERRA;

  return (
    <motion.div whileHover={{ y: -6, boxShadow: "0 20px 40px rgba(0,0,0,0.12)" }}
      transition={{ type: "spring", stiffness: 320, damping: 22 }}
      style={{ borderRadius: 20 }}>
      <Card className="overflow-hidden h-full flex flex-col">

        {/* ── Photo area ── */}
        <div className="relative shrink-0" style={{ height: 192, backgroundColor: BG2 }}>
          {post.photo
            ? <img src={post.photo} className="w-full h-full object-cover" alt={post.title} />
            : <div className="w-full h-full flex items-center justify-center"
                style={{ background: `linear-gradient(140deg, ${accent}22 0%, ${accent}09 100%)` }}>
                <span style={{ color: accent, opacity: 0.35, transform: "scale(2.5)" }}><SpeciesIcon species={post.species} /></span>
              </div>
          }
          {/* Gradient veil */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.45) 0%, transparent 52%)" }} />

          {/* ── EN ADOPCIÓN pill (adoption only) ── */}
          {isAdoption && (
            <div className="absolute top-3 left-3">
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold tracking-wide"
                style={{ backgroundColor: GREEN, color: WHITE, boxShadow: "0 2px 8px rgba(22,122,82,0.5)" }}>
                <HandHeart style={{ width: 11, height: 11 }} />EN ADOPCIÓN
              </span>
            </div>
          )}
          {/* ── Status badge (lost/found) ── */}
          {!isAdoption && (
            <div className="absolute top-3 left-3"><Badge status={post.status} /></div>
          )}

          {/* ── Favorite button ── */}
          {onFavorite && (
            <button onClick={e => { e.stopPropagation(); onFavorite(); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ backgroundColor: "rgba(0,0,0,0.38)", backdropFilter: "blur(6px)" }}>
              <Heart style={{ width: 15, height: 15 }} fill={isFavorited ? "#f87171" : "none"} color={isFavorited ? "#f87171" : WHITE} />
            </button>
          )}

          {/* ── Foundation watermark (adoption) ── */}
          {isAdoption && fnd && (
            <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg"
              style={{ backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)" }}>
              <Building2 style={{ width: 11, height: 11, color: "rgba(255,255,255,0.75)" }} />
              <span className="text-xs font-medium truncate" style={{ color: WHITE, maxWidth: 130 }}>{fnd.name}</span>
            </div>
          )}
        </div>

        {/* ── Card body ── */}
        <div className="flex flex-col flex-1 p-4 gap-3">
          {/* Title + species */}
          <div>
            {post.species && (
              <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full mb-1.5"
                style={{ backgroundColor: BG2, color: GREEN_D }}>
                <SpeciesIcon species={post.species} />
                {post.species}{post.breed ? ` · ${post.breed}` : ""}
              </span>
            )}
            <h3 className="font-bold text-sm leading-snug" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>{post.title}</h3>
            {/* Age / Sex (adoption) */}
            {isAdoption && (post.sex || post.age) && (
              <p className="text-xs mt-1" style={{ color: TEXT_S }}>
                {[post.sex, post.age].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>

          {/* Location + date */}
          <div className="flex flex-col gap-1">
            <span className="flex items-center gap-1.5 text-xs" style={{ color: TEXT_S }}>
              <MapPin style={{ width: 12, height: 12, flexShrink: 0 }} />{post.location}
            </span>
            <span className="flex items-center gap-1.5 text-xs" style={{ color: TEXT_S }}>
              <Calendar style={{ width: 12, height: 12, flexShrink: 0 }} />{post.date}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2 mt-auto">
            {onOpen && (
              <button onClick={onOpen}
                className="w-full py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95"
                style={{ backgroundColor: accent, color: WHITE }}>
                {isAdoption ? "Solicitar adopción" : "Ver reporte"}
              </button>
            )}
            {isLost && onContact && (
              <button onClick={onContact}
                className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all hover:opacity-90"
                style={{ backgroundColor: `${GREEN}14`, color: GREEN }}>
                <Bell style={{ width: 13, height: 13 }} />Informar avistamiento
              </button>
            )}
          </div>
        </div>
      </Card>
    </motion.div>
  );
}

function EventCard({ post, foundations, onOpen }) {
  const fnd = foundations.find(f => f.id === post.foundationId);
  const isCancelled = post.status === "cancelled";
  const posterGradient = isCancelled
    ? "linear-gradient(135deg, #6b7280 0%, #374151 100%)"
    : `linear-gradient(135deg, ${GREEN} 0%, ${GREEN_D} 100%)`;

  return (
    <motion.div whileHover={{ y: -4 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
      <Card className="overflow-hidden">
        {/* Poster area */}
        <div className="relative" style={{ height: 200 }}>
          {post.photo ? (
            <img src={post.photo} className="w-full h-full object-cover" alt={post.title} />
          ) : (
            <div className="w-full h-full" style={{ background: posterGradient }} />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.15) 70%, transparent 100%)" }} />
          {/* Date badge top-right */}
          {post.date && (
            <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg text-xs font-bold"
              style={{ backgroundColor: "rgba(0,0,0,0.45)", color: WHITE, backdropFilter: "blur(6px)" }}>
              {post.date}{post.time ? ` · ${post.time}` : ""}
            </div>
          )}
          {/* Text overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-4 text-center">
            <h3 className="font-bold text-sm text-white leading-snug mb-1" style={{ fontFamily: "'Fraunces', serif", textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>{post.title}</h3>
            {fnd && <p className="text-xs text-white" style={{ opacity: 0.8 }}>{fnd.name}</p>}
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge status={post.status} />
          </div>
          <div className="flex flex-wrap gap-2 text-xs mb-3" style={{ color: TEXT_S }}>
            {fnd && <span className="flex items-center gap-1"><Building2 className="w-3.5 h-3.5" />{fnd.name}</span>}
            <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{post.location}</span>
          </div>
          {onOpen && (
            <button onClick={onOpen}
              className="w-full py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: isCancelled ? TEXT_S : GREEN }}>
              Ver evento
            </button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

function FoundationCard({ fnd, onFavorite, isFavorited }) {
  return (
    <motion.div whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 300 }}>
      <Card className="p-5">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: BG2 }}>
            {fnd.logo ? <img src={fnd.logo} className="w-full h-full object-cover rounded-xl" alt="" />
              : <Building2 className="w-6 h-6" style={{ color: GREEN }} />}
          </div>
          {onFavorite && (
            <button onClick={onFavorite} className="transition-all hover:scale-110">
              <Bookmark className="w-4.5 h-4.5" fill={isFavorited ? GREEN : "none"} style={{ color: isFavorited ? GREEN : TEXT_S, width: 18, height: 18 }} />
            </button>
          )}
        </div>
        <Badge status={fnd.status} />
        <h3 className="font-bold text-sm mt-2 mb-1" style={{ color: TEXT }}>{fnd.name}</h3>
        <p className="text-xs mb-1" style={{ color: TEXT_S }}>{fnd.type}</p>
        <p className="text-xs leading-relaxed mb-3 line-clamp-2" style={{ color: TEXT_S }}>{fnd.description}</p>
        <span className="flex items-center gap-1 text-xs" style={{ color: TEXT_S }}>
          <MapPin className="w-3.5 h-3.5" />{fnd.locality}
        </span>
      </Card>
    </motion.div>
  );
}

function PetDetailModal({ post, foundations, onClose, onAdopt }) {
  const isAdoption = post.type === "adoption";
  const accentColor = isAdoption ? GREEN : TERRA;
  const fnd = foundations.find(f => f.id === post.foundationId);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)" }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 20 }}
        transition={{ type: "spring", damping: 24, stiffness: 300 }}
        className="w-full max-w-lg rounded-3xl shadow-2xl overflow-y-auto"
        style={{ backgroundColor: WHITE, maxHeight: "90vh" }}
        onClick={e => e.stopPropagation()}>
        {/* Photo */}
        <div className="relative" style={{ height: 300, backgroundColor: BG2 }}>
          {post.photo
            ? <img src={post.photo} className="w-full h-full object-cover" alt={post.title} />
            : <div className="w-full h-full flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${accentColor}30, ${accentColor}10)` }}>
                <span style={{ color: accentColor, opacity: 0.4 }}><SpeciesIcon species={post.species} /></span>
              </div>
          }
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.55) 0%, transparent 60%)" }} />
          <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:opacity-80"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", color: WHITE }}>
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-5 right-5">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <Badge status={post.status} />
              {post.species && (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: "rgba(255,255,255,0.2)", color: WHITE }}>
                  {post.species}
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white leading-tight" style={{ fontFamily: "'Fraunces', serif", textShadow: "0 1px 8px rgba(0,0,0,0.5)" }}>{post.title}</h2>
          </div>
        </div>

        <div className="p-6">
          {/* Details grid */}
          {(post.breed || post.sex || post.age || post.distinctiveMarks) && (
            <div className="grid grid-cols-2 gap-3 mb-5 p-4 rounded-2xl" style={{ backgroundColor: BG }}>
              {post.breed && <div><p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: TEXT_S }}>Raza</p><p className="text-sm font-medium" style={{ color: TEXT }}>{post.breed}</p></div>}
              {post.sex && <div><p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: TEXT_S }}>Sexo</p><p className="text-sm font-medium" style={{ color: TEXT }}>{post.sex}</p></div>}
              {post.age && <div><p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: TEXT_S }}>Edad</p><p className="text-sm font-medium" style={{ color: TEXT }}>{post.age}</p></div>}
              {post.distinctiveMarks && <div className="col-span-2"><p className="text-xs font-semibold uppercase tracking-wider mb-0.5" style={{ color: TEXT_S }}>Señas particulares</p><p className="text-sm font-medium" style={{ color: TEXT }}>{post.distinctiveMarks}</p></div>}
            </div>
          )}

          <p className="text-sm leading-relaxed mb-4" style={{ color: TEXT_S }}>{post.description}</p>

          <div className="flex flex-col gap-1.5 mb-5">
            <span className="flex items-center gap-2 text-sm" style={{ color: TEXT_S }}>
              <MapPin className="w-4 h-4 shrink-0" style={{ color: accentColor }} />{post.location}
            </span>
            <span className="flex items-center gap-2 text-sm" style={{ color: TEXT_S }}>
              <Calendar className="w-4 h-4 shrink-0" style={{ color: accentColor }} />{post.date}
            </span>
          </div>

          {isAdoption && fnd && (
            <div className="flex items-center gap-3 p-3 rounded-2xl mb-5" style={{ backgroundColor: BG2 }}>
              <Building2 className="w-5 h-5 shrink-0" style={{ color: GREEN }} />
              <div>
                <p className="text-xs font-semibold" style={{ color: GREEN_D }}>{fnd.name}</p>
                {fnd.phone && <p className="text-xs" style={{ color: TEXT_S }}>{fnd.phone}</p>}
              </div>
            </div>
          )}

          {isAdoption && (
            <button onClick={() => { onClose(); onAdopt?.(); }}
              className="w-full py-3 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90 hover:scale-[1.01]"
              style={{ backgroundColor: GREEN, boxShadow: `0 4px 16px ${GREEN}40` }}>
              Solicitar adopción →
            </button>
          )}
          {!isAdoption && (
            <div className="flex flex-col gap-2">
              <button onClick={onClose}
                className="w-full py-3 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: TERRA }}>
                Informé que la vi
              </button>
              {post.contact && (
                <p className="text-xs text-center" style={{ color: TEXT_S }}>Contacto: {post.contact}</p>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

function EventDetailModal({ post, foundations, onClose }) {
  const fnd = foundations.find(f => f.id === post.foundationId);
  const isCancelled = post.status === "cancelled";

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)" }}
      onClick={onClose}>
      <motion.div initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 20 }}
        transition={{ type: "spring", damping: 24, stiffness: 300 }}
        className="w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: WHITE, maxHeight: "90vh", overflowY: "auto" }}
        onClick={e => e.stopPropagation()}>

        {/* Event poster */}
        <div className="relative" style={{ height: 300 }}>
          {post.photo ? (
            <img src={post.photo} className="w-full h-full object-cover" alt={post.title} />
          ) : (
            <div className="w-full h-full" style={{ background: isCancelled ? `linear-gradient(135deg, #6b7280, #374151)` : `linear-gradient(135deg, ${GREEN} 0%, ${GREEN_D} 100%)` }} />
          )}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)" }} />
          <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:opacity-80"
            style={{ backgroundColor: "rgba(0,0,0,0.5)", color: WHITE }}>
            <X className="w-4 h-4" />
          </button>
          {/* Date badge */}
          {post.date && (
            <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{ backgroundColor: "rgba(255,255,255,0.2)", color: WHITE, backdropFilter: "blur(8px)" }}>
              <Calendar className="w-3.5 h-3.5 inline mr-1" />{post.date}{post.time ? ` · ${post.time}` : ""}
            </div>
          )}
          {/* Poster content */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-center">
            <Badge status={post.status} />
            <h2 className="text-2xl font-bold text-white mt-2 leading-tight" style={{ fontFamily: "'Fraunces', serif", textShadow: "0 2px 16px rgba(0,0,0,0.5)" }}>{post.title}</h2>
            {fnd && <p className="text-sm text-white mt-1" style={{ opacity: 0.85 }}>{fnd.name}</p>}
          </div>
        </div>

        <div className="p-6">
          <p className="text-sm leading-relaxed mb-5" style={{ color: TEXT_S }}>{post.description}</p>

          <div className="flex flex-col gap-2 mb-5">
            <span className="flex items-center gap-2 text-sm" style={{ color: TEXT_S }}>
              <MapPin className="w-4 h-4 shrink-0" style={{ color: GREEN }} />{post.location}
            </span>
            <span className="flex items-center gap-2 text-sm" style={{ color: TEXT_S }}>
              <Calendar className="w-4 h-4 shrink-0" style={{ color: GREEN }} />{post.date}{post.time ? ` a las ${post.time}` : ""}
            </span>
          </div>

          {fnd && (
            <div className="p-4 rounded-2xl mb-5" style={{ backgroundColor: BG2 }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: GREEN_D }}>Organizador</p>
              <p className="font-semibold text-sm mb-1" style={{ color: TEXT }}>{fnd.name}</p>
              {fnd.phone && <p className="text-xs flex items-center gap-1.5 mb-1" style={{ color: TEXT_S }}><Phone className="w-3.5 h-3.5" />{fnd.phone}</p>}
              {fnd.instagram && <p className="text-xs flex items-center gap-1.5" style={{ color: TEXT_S }}><Instagram className="w-3.5 h-3.5" />{fnd.instagram}</p>}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={onClose}
              className="flex-1 py-3 rounded-2xl text-sm font-bold transition-all hover:opacity-90"
              style={{ border: `1.5px solid ${GREEN}`, color: GREEN, backgroundColor: WHITE }}>
              Compartir evento
            </button>
            <button onClick={onClose}
              className="flex-1 py-3 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: isCancelled ? TEXT_S : GREEN }}>
              {isCancelled ? "Cancelado" : "Me interesa"}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );

  // ─── Publish Modal ────────────────────────────────────────────────────────────
function PublishModal({ isFoundation, isLoggedIn, onSelect, onClose, onLogin }) {
  const options = [
    {
      type: "lost",
      icon: <PawPrint className="w-8 h-8" />,
      label: "Perdí o encontré una mascota",
      desc: "Publica un reporte y activa la red comunitaria de búsqueda de Bogotá.",
      who: "Disponible para cualquier usuario registrado",
      color: TERRA,
      available: isLoggedIn,
    },
    {
      type: "adoption",
      icon: <HandHeart className="w-8 h-8" />,
      label: "Poner en adopción / Registrar rescate",
      desc: "Publica una mascota rescatada y ayúdala a encontrar un hogar responsable.",
      who: isFoundation ? "Disponible para tu fundación" : "Solo para fundaciones verificadas",
      color: GREEN,
      available: isFoundation,
    },
    ...(isFoundation ? [{
      type: "event",
      icon: <Megaphone className="w-8 h-8" />,
      label: "Publicar evento o campaña",
      desc: "Comparte jornadas de adopción, campañas de esterilización y más con la comunidad.",
      who: "Exclusivo para fundaciones",
      color: GREEN_D,
      available: true,
    }] : []),
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={onClose}>
      <motion.div initial={{ y: 60, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: 60, scale: 0.97 }}
        transition={{ type: "spring", damping: 26, stiffness: 300 }}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: WHITE, maxHeight: "92vh", overflowY: "auto" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="px-6 pt-6 pb-4 flex items-start justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div>
            <h2 className="text-xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Nueva publicación</h2>
            <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>¿Qué tipo de publicación deseas crear?</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:opacity-70"
            style={{ backgroundColor: BG2 }}>
            <X className="w-4 h-4" style={{ color: TEXT_S }} />
          </button>
        </div>

        {/* Options */}
        <div className="p-5 flex flex-col gap-3">
          {!isLoggedIn && (
            <div className="p-4 rounded-2xl flex items-start gap-3" style={{ backgroundColor: `${TERRA}10`, border: `1px solid ${TERRA}30` }}>
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: TERRA }} />
              <div>
                <p className="text-xs font-bold mb-0.5" style={{ color: TERRA_D }}>Inicia sesión primero</p>
                <p className="text-xs leading-relaxed" style={{ color: TERRA_D }}>
                  Debes estar registrado para publicar reportes.{" "}
                  <button onClick={onLogin} className="font-bold underline">Iniciar sesión →</button>
                </p>
              </div>
            </div>
          )}

          {options.map(({ type, icon, label, desc, who, color, available }) => (
            <motion.button key={type}
              whileHover={available ? { x: 4 } : {}}
              whileTap={available ? { scale: 0.98 } : {}}
              onClick={() => available ? onSelect(type) : undefined}
              disabled={!available}
              className="flex items-start gap-4 p-4 rounded-2xl text-left transition-all"
              style={{
                backgroundColor: available ? WHITE : BG,
                border: `1.5px solid ${available ? `${color}35` : BORDER}`,
                opacity: available ? 1 : 0.6,
                cursor: available ? "pointer" : "default",
                boxShadow: available ? "0 2px 12px rgba(0,0,0,0.06)" : "none",
              }}>
              {/* Icon */}
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: available ? `${color}15` : BG2, color: available ? color : TEXT_S }}>
                {icon}
              </div>
              {/* Text */}
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm mb-1" style={{ color: available ? TEXT : TEXT_S, fontFamily: "'Fraunces', serif" }}>{label}</p>
                <p className="text-xs leading-relaxed mb-2" style={{ color: TEXT_S }}>{desc}</p>
                <div className="flex items-center gap-1.5">
                  {available
                    ? <CheckCircle2 style={{ width: 11, height: 11, color }} />
                    : <Lock style={{ width: 11, height: 11, color: TEXT_S }} />
                  }
                  <span className="text-xs font-medium" style={{ color: available ? color : TEXT_S }}>{who}</span>
                </div>
              </div>
              {/* Arrow */}
              {available && <ArrowRight className="w-4 h-4 shrink-0 self-center" style={{ color }} />}
            </motion.button>
          ))}

          {/* Info note */}
          <div className="p-3.5 rounded-2xl flex items-start gap-2.5" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
            <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: GREEN }} />
            <p className="text-xs leading-relaxed" style={{ color: GREEN_D }}>
              <strong>¿Viste una mascota perdida?</strong> Abre cualquier reporte y usa &quot;Informar avistamiento&quot; — no necesitas crear una nueva publicación.
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────────
function AppHeader({
  nav, setNav, screen, setScreen, isLoggedIn, isFoundation, isAdmin,
  onLogout, onPublish, onDonate,
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [guestOpen, setGuestOpen] = useState(false);

  const EXPLORE_NAV = [
    { id: "estadisticas", label: "Estadísticas",      icon: <BarChart2 className="w-4 h-4" />,  desc: "Reportes y datos por localidad" },
    { id: "mascotas",     label: "Mascotas perdidas", icon: <PawPrint className="w-4 h-4" />,   desc: "Ver reportes activos en Bogotá" },
    { id: "fundaciones",  label: "Fundaciones",        icon: <Building2 className="w-4 h-4" />,  desc: "Directorio de fundaciones" },
    { id: "eventos",      label: "Eventos",            icon: <Megaphone className="w-4 h-4" />,  desc: "Jornadas, ferias y talleres" },
    { id: "adopciones",   label: "Adopciones",         icon: <HandHeart className="w-4 h-4" />,  desc: "Inicia sesión para ver adopciones", locked: !isLoggedIn },
  ];

  const NAV = [
    { id: "inicio",        label: "Inicio",           icon: <Home className="w-4 h-4" /> },
    { id: "estadisticas",  label: "Datos & Mapa",     icon: <BarChart2 className="w-4 h-4" /> },
    { id: "mascotas",      label: "Mascotas perdidas",icon: <PawPrint className="w-4 h-4" /> },
    ...(isLoggedIn ? [{ id: "adopciones", label: "Adopciones", icon: <HandHeart className="w-4 h-4" /> }] : []),
    { id: "fundaciones",   label: "Fundaciones",      icon: <Building2 className="w-4 h-4" /> },
    { id: "eventos",       label: "Eventos",          icon: <Megaphone className="w-4 h-4" /> },
  ];

  const handleNav = (id) => { setNav(id); setScreen("home"); setMenuOpen(false); setGuestOpen(false); };

  return (
    <header className="sticky top-0 z-30 shadow-sm" style={{ backgroundColor: GREEN_D, borderBottom: `1px solid ${GREEN_D}dd` }}>
      <div className="max-w-7xl mx-auto px-5 py-3 flex items-center gap-3">
        {/* Logo + Guest Explore dropdown */}
        <div className="flex items-center gap-1 mr-3 shrink-0">
          <button onClick={() => handleNav("inicio")} className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
              <PawPrint className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-white text-sm hidden sm:block" style={{ fontFamily: "'Fraunces', serif", letterSpacing: "-0.02em" }}>
              Patitas Perdidas
            </span>
          </button>

          {/* "Explorar" dropdown — solo para usuarios no autenticados */}
          {!isLoggedIn && (
            <div className="relative">
              <button
                onClick={() => setGuestOpen(v => !v)}
                className="flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-semibold transition-all hover:opacity-90 ml-1"
                style={{ backgroundColor: guestOpen ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.12)", color: "white" }}
              >
                <span className="hidden sm:inline">Explorar</span>
                <ChevronDown className="w-3.5 h-3.5" style={{ transform: guestOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>

              <AnimatePresence>
                {guestOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.97 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-full mt-2 w-72 rounded-2xl shadow-2xl overflow-hidden z-50"
                    style={{ backgroundColor: WHITE, border: `1px solid ${BORDER}` }}
                  >
                    <div className="px-4 pt-3 pb-2">
                      <p className="text-xs font-bold uppercase tracking-widest" style={{ color: TEXT_S }}>Secciones</p>
                    </div>
                    {EXPLORE_NAV.map(({ id, label, icon, desc, locked }) => (
                      locked ? (
                        <div key={id} className="relative overflow-hidden" style={{ borderTop: `1px solid ${BORDER}` }}>
                          <div className="flex items-center gap-3 px-4 py-3 select-none" style={{ filter: "blur(1.5px)", opacity: 0.5 }}>
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: BG2 }}>
                              <span style={{ color: GREEN }}>{icon}</span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold" style={{ color: TEXT }}>{label}</p>
                            </div>
                          </div>
                          <div className="absolute inset-0 flex items-center px-4" style={{ backgroundColor: "rgba(255,255,255,0.82)" }}>
                            <div className="flex items-center gap-2">
                              <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: TERRA }} />
                              <span className="text-xs font-semibold" style={{ color: TERRA_D }}>Debes iniciar sesión para ver mascotas en adopción</span>
                            </div>
                          </div>
                        </div>
                      ) : (
                        <button key={id} onClick={() => handleNav(id)}
                          className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                          style={{ borderTop: `1px solid ${BORDER}` }}>
                          <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: BG2 }}>
                            <span style={{ color: GREEN }}>{icon}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold" style={{ color: TEXT }}>{label}</p>
                            <p className="text-xs" style={{ color: TEXT_S }}>{desc}</p>
                          </div>
                        </button>
                      )
                    ))}
                    <div className="px-4 py-3" style={{ borderTop: `1px solid ${BORDER}`, backgroundColor: BG }}>
                      <p className="text-xs" style={{ color: TEXT_S }}>
                        <span className="font-semibold" style={{ color: GREEN }}>Regístrate gratis</span> para publicar reportes, guardar favoritos e interactuar.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-0.5 flex-1">
          {NAV.map(({ id, label, icon }) => (
            <button key={id} onClick={() => handleNav(id)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all"
              style={{ backgroundColor: nav === id ? "rgba(255,255,255,0.18)" : "transparent", color: nav === id ? "white" : "rgba(255,255,255,0.65)" }}>
              {icon}{label}
            </button>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2 ml-auto">
          <button onClick={onDonate}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white transition-all hover:opacity-90"
            style={{ backgroundColor: TERRA }}>
            <Heart className="w-3.5 h-3.5 fill-white" /><span className="hidden sm:inline">Donar</span>
          </button>

          {isLoggedIn ? (
            <div className="relative">
              <button onClick={() => setUserOpen(!userOpen)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-80"
                style={{ border: "1.5px solid rgba(255,255,255,0.45)", color: "white" }}>
                {isFoundation ? <Building2 className="w-3.5 h-3.5" /> : <UserCircle className="w-3.5 h-3.5" />}
                <span className="hidden sm:inline">Mi cuenta</span>
                <ChevronDown className="w-3 h-3" />
              </button>
              <AnimatePresence>
                {userOpen && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 top-full mt-2 w-52 rounded-2xl shadow-xl overflow-hidden z-50"
                    style={{ backgroundColor: WHITE, border: `1px solid ${BORDER}` }}>
                    {[
                      { label: isFoundation ? "Perfil de fundación" : "Mi perfil", icon: <UserCircle className="w-4 h-4" />, action: () => setScreen(isFoundation ? "foundation-profile" : "profile") },
                      { label: "Mis publicaciones", icon: <FileText className="w-4 h-4" />, action: () => setScreen("my-posts") },
                      { label: "Favoritos", icon: <Heart className="w-4 h-4" />, action: () => setScreen("favorites") },
                      { label: "Configuración", icon: <Settings className="w-4 h-4" />, action: () => setScreen("settings") },
                      ...(isAdmin ? [{ label: "Panel admin", icon: <ShieldCheck className="w-4 h-4" />, action: () => setScreen("admin") }] : []),
                    ].map(({ label, icon, action }, i) => (
                      <button key={i} onClick={() => { action(); setUserOpen(false); }}
                        className="w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-gray-50 text-left"
                        style={{ color: TEXT, borderBottom: i < 3 ? `1px solid ${BORDER}` : "none" }}>
                        <span style={{ color: TEXT_S }}>{icon}</span>{label}
                      </button>
                    ))}
                    <button onClick={() => { onLogout(); setUserOpen(false); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors hover:bg-red-50"
                      style={{ color: TERRA_D }}>
                      <LogOut className="w-4 h-4" />Cerrar sesión
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <button onClick={() => setScreen("login")}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-80"
                style={{ border: "1.5px solid rgba(255,255,255,0.5)", color: "white" }}>
                <LogIn className="w-3.5 h-3.5" />Iniciar sesión
              </button>
              <button onClick={() => setScreen("register")}
                className="hidden sm:flex items-


                // ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="mt-auto py-10 px-6" style={{ backgroundColor: GREEN_D, color: "rgba(255,255,255,0.55)" }}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <PawPrint className="w-5 h-5" style={{ color: "rgba(255,255,255,0.4)" }} />
          <span className="font-bold text-white text-sm" style={{ fontFamily: "'Fraunces', serif" }}>Patitas Perdidas</span>
          <span className="text-xs ml-2">— Bogotá, Colombia · 2026</span>
        </div>
        <div className="text-xs text-center">
          Juntos ayudamos a reunir familias con sus mascotas ·
          <span className="ml-1 text-white opacity-60">contacto@patitasperdidas.com</span>
        </div>
      </div>
    </footer>
  );
}

// ─── Inicio / Landing ─────────────────────────────────────────────────────────
function HomeSection({ posts, setNav, setScreen, isLoggedIn }) {
  const lostCount     = posts.filter(p => p.type === "lost").length;
  const adoptionCount = posts.filter(p => p.type === "adoption").length;
  const foundCount    = posts.filter(p => p.status === "found").length;
  const adoptedCount  = posts.filter(p => p.status === "adopted").length;

  const recentLost = posts.filter(p => p.type === "lost" && p.status === "active").slice(0, 4);

  return (
    <div>
      {/* ── Hero ── */}
      <div className="relative overflow-hidden" style={{ background: `linear-gradient(140deg, ${GREEN_D} 0%, #0a3d29 55%, ${GREEN} 100%)` }}>
        {/* Decorative large paw watermark */}
        <div className="absolute right-0 top-0 bottom-0 hidden md:flex items-center pr-12 pointer-events-none select-none" style={{ opacity: 0.06 }}>
          <PawPrint style={{ width: 360, height: 360, color: WHITE }} />
        </div>
        {/* Subtle dot grid */}
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)",
          backgroundSize: "32px 32px"
        }} />

        <div className="relative max-w-7xl mx-auto px-6 py-20 md:py-28 grid md:grid-cols-2 gap-10 items-center">
          {/* Left: copy */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, ease: "easeOut" }}>
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-2xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.15)" }}>
                <PawPrint className="w-5 h-5 text-white" />
              </div>
              <span className="text-xs font-bold tracking-widest uppercase text-white" style={{ opacity: 0.7 }}>Bogotá, Colombia</span>
            </div>

            <h1 className="font-bold text-white leading-none mb-5"
              style={{ fontFamily: "'Fraunces', serif", fontSize: "clamp(2.6rem, 6vw, 4.2rem)", letterSpacing: "-0.02em" }}>
              Juntos<br />encontramos<br />
              <span style={{ color: "#7de0b1" }}>a tu mascota</span>
            </h1>
            <p className="text-white mb-8 leading-relaxed" style={{ opacity: 0.78, fontSize: "1.05rem", maxWidth: 420 }}>
              Encuentra, reporta, adopta y ayuda. La plataforma comunitaria de búsqueda y adopción de mascotas en Bogotá.
            </p>

            {/* Dual CTAs */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => setNav("mascotas")}
                className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all hover:opacity-95 hover:scale-105 active:scale-100"
                style={{ backgroundColor: WHITE, color: GREEN_D, boxShadow: "0 4px 24px rgba(0,0,0,0.25)" }}>
                <PawPrint className="w-4 h-4" />Ver mascotas perdidas
              </button>
              <button onClick={() => setNav("adopciones")}
                className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-2xl font-bold text-sm transition-all hover:opacity-95 hover:scale-105 active:scale-100"
                style={{ backgroundColor: "rgba(255,255,255,0.14)", color: WHITE, border: "1.5px solid rgba(255,255,255,0.45)", backdropFilter: "blur(8px)" }}>
                <HandHeart className="w-4 h-4" />Adoptar una mascota
              </button>
            </div>
          </motion.div>

          {/* Right: stat pills */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
            className="hidden md:grid grid-cols-2 gap-4">
            {[
              { icon: <PawPrint className="w-6 h-6" />, val: lostCount,   label: "Reportes activos",   sub: "mascotas perdidas" },
              { icon: <HandHeart className="w-6 h-6" />, val: adoptionCount, label: "En adopción",       sub: "esperando hogar" },
              { icon: <CheckCircle2 className="w-6 h-6" />, val: foundCount, label: "Encontradas",       sub: "gracias a la comunidad" },
              { icon: <Building2 className="w-6 h-6" />, val: MOCK_FOUNDATIONS.filter(f=>f.status==="active").length, label: "Fundaciones", sub: "aliadas en Bogotá" },
            ].map(({ icon, val, label, sub }, i) => (
              <motion.div key={i} whileHover={{ y: -3 }} className="p-5 rounded-2xl"
                style={{ backgroundColor: "rgba(255,255,255,0.10)", border: "1px solid rgba(255,255,255,0.18)", backdropFilter: "blur(12px)" }}>
                <div className="mb-2" style={{ color: "rgba(255,255,255,0.65)" }}>{icon}</div>
                <p className="text-3xl font-bold text-white" style={{ fontFamily: "'Fraunces', serif" }}>{val}</p>
                <p className="text-xs font-semibold text-white mt-0.5" style={{ opacity: 0.9 }}>{label}</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.5)" }}>{sub}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Quick access */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: <PawPrint className="w-6 h-6" />, label: "Mascotas perdidas", val: lostCount, nav: "mascotas", color: TERRA },
            { icon: <HandHeart className="w-6 h-6" />, label: "En adopción", val: adoptionCount, nav: "adopciones", color: GREEN },
            { icon: <Building2 className="w-6 h-6" />, label: "Fundaciones", val: MOCK_FOUNDATIONS.filter(f=>f.status==="active").length, nav: "fundaciones", color: GREEN_D },
            { icon: <Megaphone className="w-6 h-6" />, label: "Eventos activos", val: posts.filter(p=>p.type==="event"&&p.status==="active").length, nav: "eventos", color: TERRA_D },
          ].map(({ icon, label, val, nav, color }, i) => (
            <motion.button key={i} onClick={() => setNav(nav)} whileHover={{ y: -4, scale: 1.02 }}
              className="p-5 rounded-2xl text-center transition-all shadow-sm hover:shadow-md"
              style={{ backgroundColor: WHITE, border: `1px solid ${BORDER}` }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: `${color}15`, color }}>
                {icon}
              </div>
              <p className="text-2xl font-bold mb-1" style={{ color, fontFamily: "'Fraunces', serif" }}>{val}</p>
              <p className="text-xs" style={{ color: TEXT_S }}>{label}</p>
            </motion.button>
          ))}
        </div>

        {/* Stats */}
        <div className="rounded-2xl p-6 mb-12" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          <h2 className="font-bold text-lg mb-5" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Estadísticas de la plataforma</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { val: lostCount,           label: "Mascotas perdidas reportadas" },
              { val: foundCount,          label: "Mascotas encontradas" },
              { val: adoptionCount,       label: "En adopción" },
              { val: adoptedCount,        label: "Adoptadas con éxito" },
            ].map(({ val, label }, i) => (
              <div key={i} className="text-center">
                <p className="text-3xl font-bold" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>{val}</p>
                <p className="text-xs mt-1" style={{ color: TEXT_S }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent lost */}
        {recentLost.length > 0 && (
          <div className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-xl" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Reportes recientes</h2>
              <button onClick={() => setNav("mascotas")} className="text-sm font-medium flex items-center gap-1 hover:opacity-70 transition-opacity" style={{ color: GREEN }}>
                Ver todos <ArrowRight className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {recentLost.map((p, i) => (
                <PetCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        )}

        {/* CTA */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="rounded-2xl p-8" style={{ background: `linear-gradient(135deg, ${TERRA} 0%, ${TERRA_D} 100%)` }}>
            <h3 className="font-bold text-xl text-white mb-2" style={{ fontFamily: "'Fraunces', serif" }}>¿Perdiste a tu mascota?</h3>
            <p className="text-white text-sm opacity-80 mb-5">Publica un reporte y deja que la comunidad de Bogotá te ayude a encontrarla.</p>
            <button onClick={() => isLoggedIn ? setScreen("new-post-type") : setScreen("login")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ backgroundColor: WHITE, color: TERRA_D }}>
              <Plus className="w-4 h-4" />Publicar reporte
            </button>
          </div>
          <div className="rounded-2xl p-8" style={{ background: `linear-gradient(135deg, ${GREEN} 0%, ${GREEN_D} 100%)` }}>
            <h3 className="font-bold text-xl text-white mb-2" style={{ fontFamily: "'Fraunces', serif" }}>¿Quieres adoptar?</h3>
            <p className="text-white text-sm opacity-80 mb-5">Conoce a las mascotas que esperan un hogar en Bogotá. La adopción siempre es gratuita.</p>
            <button onClick={() => setNav("adopciones")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
              style={{ backgroundColor: WHITE, color: GREEN_D }}>
              <HandHeart className="w-4 h-4" />Ver adopciones
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Sighting Modal ───────────────────────────────────────────────────────────
function SightingModal({ post, onClose, onSubmit }) {
  const today = new Date().toISOString().split("T")[0];
  const now   = new Date().toTimeString().slice(0, 5);
  const [form, setForm]     = useState({ location: "", date: today, time: now, notes: "", photo: null });
  const [sent, setSent]     = useState(false);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = e => setForm(f => ({ ...f, photo: e.target?.result ?? null }));
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) handleFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.location.trim()) return;
    onSubmit(form);
    setSent(true);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
      style={{ backgroundColor: "rgba(0,0,0,0.55)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>

      <motion.div initial={{ y: 60 }} animate={{ y: 0 }} exit={{ y: 60 }}
        className="w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden"
        style={{ backgroundColor: WHITE, maxHeight: "92vh", display: "flex", flexDirection: "column" }}>

        {/* Header */}
        <div className="px-6 pt-5 pb-4 flex items-center justify-between shrink-0"
          style={{ borderBottom: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${TERRA}15` }}>
              <Eye className="w-5 h-5" style={{ color: TERRA }} />
            </div>
            <div>
              <h3 className="font-bold text-base" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                Informar avistamiento
              </h3>
              <p className="text-xs" style={{ color: TEXT_S }}>
                {post.title}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
            <X className="w-4 h-4" style={{ color: TEXT_S }} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {sent ? (
            <div className="flex flex-col items-center justify-center text-center py-12 px-8">
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 300 }}>
                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
                  style={{ backgroundColor: `${GREEN}15` }}>
                  <CheckCircle2 className="w-9 h-9" style={{ color: GREEN }} />
                </div>
              </motion.div>
              <h4 className="text-xl font-bold mb-2" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                ¡Avistamiento registrado!
              </h4>
              <p className="text-sm leading-relaxed mb-1" style={{ color: TEXT_S }}>
                El dueño de <strong style={{ color: TEXT }}>{post.title}</strong> recibirá tu reporte
                con la ubicación y detalles que proporcionaste.
              </p>
              <p className="text-xs mt-1" style={{ color: TEXT_S }}>
                📍 {form.location} · {form.date} {form.time}
              </p>
              <button onClick={onClose}
                className="mt-8 px-8 py-3 rounded-xl font-bold text-white transition-all hover:opacity-90"
                style={{ backgroundColor: GREEN }}>
                Cerrar
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
              {/* Location */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                  Ubicación del avistamiento *
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
                  <input type="text" value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="Ej: Calle 45 con Carrera 7, Chapinero, Bogotá"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${form.location ? GREEN : BORDER}`, color: TEXT }} />
                </div>
              </div>

              {/* Date + Time */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                    Fecha
                  </label>
                  <input type="date" value={form.date} max={today}
                    onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                    className="w-full px-3 py-3 rounded-xl text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${BORDER}`, color: TEXT }} />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                    Hora aproximada
                  </label>
                  <input type="time" value={form.time}
                    onChange={e => setForm(f => ({ ...f, time: e.target.value }))}
                    className="w-full px-3 py-3 rounded-xl text-sm focus:outline-none"
                    style={{ border: `1.5px solid ${BORDER}`, color: TEXT }} />
                </div>
              </div>

              {/* Photo upload */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                  Foto del avistamiento (opcional)
                </label>
                {form.photo ? (
                  <div className="relative rounded-xl overflow-hidden" style={{ height: 140 }}>
                    <img src={form.photo} alt="Avistamiento" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setForm(f => ({ ...f, photo: null }))}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full flex items-center justify-center shadow-md"
                      style={{ backgroundColor: WHITE }}>
                      <X className="w-3.5 h-3.5" style={{ color: TEXT }} />
                    </button>
                  </div>
                ) : (
                  <div
                    onDragOver={e => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-2 rounded-xl cursor-pointer transition-all py-6"
                    style={{
                      border: `2px dashed ${dragging ? TERRA : BORDER}`,
                      backgroundColor: dragging ? `${TERRA}08` : BG,
                    }}>
                    <Camera className="w-6 h-6" style={{ color: dragging ? TERRA : TEXT_S }} />
                    <p className="text-xs font-semibold" style={{ color: dragging ? TERRA : TEXT_S }}>
                      Arrastra una foto o haz clic para seleccionar
                    </p>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden"
                      onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
                  </div>
                )}
              </div>

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                  Notas adicionales
                </label>
                <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
                  rows={3} placeholder="Describe qué estaba haciendo la mascota, si iba sola, su estado de salud, etc."
                  className="w-full px-4 py-3 rounded-xl text-sm focus:outline-none resize-none"
                  style={{ border: `1.5px solid ${BORDER}`, color: TEXT }} />
              </div>

              <div className="pb-2">
                <button type="submit" disabled={!form.location.trim()}
                  className="w-full py-3.5 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: TERRA }}>
                  Enviar reporte de avistamiento
                </button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Mascotas Perdidas Section ────────────────────────────────────────────────
function LostPetsSection({ posts, isLoggedIn, setScreen }) {
  const [search, setSearch] = useState("");
  const [filterLocality, setFilterLocality] = useState("");
  const [filterSpecies, setFilterSpecies] = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [contactPost, setContactPost]   = useState(null);
  const [sightingPost, setSightingPost] = useState(null);
  const [modalPost, setModalPost] = useState(null);

  const filtered = posts.filter(p => p.type === "lost").filter(p => {
    const q = search.toLowerCase();
    if (q && !p.title.toLowerCase().includes(q) && !p.location.toLowerCase().includes(q) && !(p.breed||"").toLowerCase().includes(q)) return false;
    if (filterLocality && !p.location.toLowerCase().includes(filterLocality.toLowerCase())) return false;
    if (filterSpecies && p.species !== filterSpecies) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Reportes</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Mascotas perdidas</h2>
        <p className="text-sm mt-2" style={{ color: TEXT_S }}>Ayuda a reunir familias con sus mascotas — Bogotá 2025</p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nombre, raza o ubicación..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }} />
        </div>
        <select value={filterLocality} onChange={e => setFilterLocality(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todas las localidades</option>
          {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={filterSpecies} onChange={e => setFilterSpecies(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todas las especies</option>
          {["Perro","Gato","Conejo","Ave","Otro"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="found">Encontrados</option>
        </select>
      </div>

      {isLoggedIn && (
        <div className="mb-6">
          <button onClick={() => setScreen("new-post-type")}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: TERRA, color: WHITE }}>
            <Plus className="w-4 h-4" />Publicar mascota perdida
          </button>
        </div>
      )}

      {!isLoggedIn && (
        <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: `${GREEN}10`, border: `1px solid ${GREEN}30` }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: GREEN }} />
          <span style={{ color: GREEN_D }}>Estás navegando como visitante. Puedes ver los reportes pero necesitas <button onClick={() => setScreen("register")} className="font-semibold underline underline-offset-2">una cuenta</button> para publicar o interactuar.</span>
        </div>
      )}

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(p => (
          <PetCard key={p.id} post={p}
            onOpen={() => setModalPost(p)}
            onContact={() => {
              if (!isLoggedIn) { setScreen("login"); return; }
              setContactPost(p);
            }}
          />
        ))}
      </div>
      {filtered.length === 0 && <EmptyState icon={<PawPrint className="w-8 h-8" />} title="No hay resultados" desc="Intenta con otros filtros o términos de búsqueda." />}

      {/* Pet detail modal */}
      <AnimatePresence>
        {modalPost && <PetDetailModal post={modalPost} foundations={[]} onClose={() => setModalPost(null)} />}
      </AnimatePresence>

      {/* Informar modal */}
      <AnimatePresence>
        {contactPost && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
            onClick={() => setContactPost(null)}>
            <motion.div initial={{ scale: 0.93, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.93, y: 20 }}
              transition={{ type: "spring", damping: 24, stiffness: 300 }}
              className="w-full max-w-md rounded-3xl shadow-2xl overflow-hidden"
              style={{ backgroundColor: WHITE }}
              onClick={e => e.stopPropagation()}>

              {/* Header */}
              <div className="px-6 pt-6 pb-4 flex items-start justify-between gap-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
                <div>
                  <h3 className="font-bold text-lg leading-tight" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>¿Qué deseas informar?</h3>
                  <p className="text-xs mt-0.5 line-clamp-1" style={{ color: TEXT_S }}>{contactPost.title}</p>
                </div>
                <button onClick={() => setContactPost(null)} className="rounded-full p-1.5 transition-colors hover:bg-gray-100 shrink-0">
                  <X className="w-4 h-4" style={{ color: TEXT_S }} />
                </button>
              </div>

              {/* Two options */}
              <div className="p-5 grid gap-4">
                {/* Option 1 — Found / in possession */}
                <button
                  onClick={() => {
                    alert(`Reporte enviado: "Tengo o encontré a ${contactPost.title}". El dueño será notificado.`);
                    setContactPost(null);
                  }}
                  className="w-full text-left p-5 rounded-2xl border-2 transition-all hover:shadow-md group"
                  style={{ borderColor: GREEN, backgroundColor: `${GREEN}08` }}>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: GREEN }}>
                      <PawPrint className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: GREEN_D }}>Tengo o encontré esta mascota</p>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: TEXT_S }}>
                        Informa que tienes la mascota o que la encontraste. El publicante recibirá una notificación con tu reporte.
                      </p>
                    </div>
                  </div>
                </button>

                {/* Option 2 — Sighting */}
                <button
                  onClick={() => { setSightingPost(contactPost); setContactPost(null); }}
                  className="w-full text-left p-5 rounded-2xl border-2 transition-all hover:shadow-md"
                  style={{ borderColor: TERRA, backgroundColor: `${TERRA}08` }}>
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0" style={{ backgroundColor: TERRA }}>
                      <Eye className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="font-bold text-sm" style={{ color: TERRA_D }}>Informar avistamiento</p>
                      <p className="text-xs mt-1 leading-relaxed" style={{ color: TEXT_S }}>
                        Vi a esta mascota en algún lugar pero no la tengo. Ayuda al dueño indicando dónde y cuándo la viste.
                      </p>
                    </div>
                  </div>
                </button>
              </div>

              <div className="px-5 pb-5">
                <button onClick={() => setContactPost(null)}
                  className="w-full py-2.5 rounded-xl text-sm font-medium transition-all hover:opacity-70"
                  style={{ color: TEXT_S }}>
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sighting Modal */}
      <AnimatePresence>
        {sightingPost && (
          <SightingModal
            post={sightingPost}
            onClose={() => setSightingPost(null)}
            onSubmit={() => { /* saved in real app */ setSightingPost(null); }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Adopciones Section ───────────────────────────────────────────────────────
function AdoptionsSection({ posts, foundations, isLoggedIn, favPosts, toggleFavPost, setScreen, onAdopt }) {
  const [filterSpecies, setFilterSpecies] = useState("");
  const [filterSex, setFilterSex]         = useState("");
  const [filterStatus, setFilterStatus]   = useState("");
  const [modalPost, setModalPost]         = useState(null);

  const filtered = posts.filter(p => p.type === "adoption").filter(p => {
    if (filterSpecies && p.species !== filterSpecies) return false;
    if (filterSex && p.sex !== filterSex) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Adopción responsable</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Mascotas en adopción</h2>
        <p className="text-sm mt-2" style={{ color: TEXT_S }}>La adopción siempre es gratuita. No se permiten precios.</p>
      </div>

      {!isLoggedIn && (
        <div className="mb-5 flex items-start gap-3 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: `${GREEN}10`, border: `1px solid ${GREEN}30` }}>
          <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: GREEN }} />
          <span style={{ color: GREEN_D }}>Solo las fundaciones registradas pueden publicar mascotas en adopción. <button onClick={() => setScreen("register")} className="font-semibold underline underline-offset-2">Crear cuenta</button></span>
        </div>
      )}

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterSpecies} onChange={e => setFilterSpecies(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todas las especies</option>
          {["Perro","Gato","Conejo","Ave","Otro"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={filterSex} onChange={e => setFilterSex(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todos los sexos</option>
          <option value="Macho">Macho</option>
          <option value="Hembra">Hembra</option>
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todos los estados</option>
          <option value="active">Disponible</option>
          <option value="in-process">En proceso</option>
          <option value="adopted">Adoptada</option>
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(p => (
          <PetCard key={p.id} post={p}
            onOpen={() => setModalPost(p)}
            onFavorite={isLoggedIn ? () => toggleFavPost(p.id) : undefined}
            isFavorited={favPosts.includes(p.id)}
            fnd={foundations.find(f => f.id === p.foundationId)}
          />
        ))}
      </div>
      {filtered.length === 0 && <EmptyState icon={<HandHeart className="w-8 h-8" />} title="No hay adopciones" desc="No se encontraron publicaciones con los filtros seleccionados." />}

      <AnimatePresence>
        {modalPost && (
          <PetDetailModal
            post={modalPost}
            foundations={foundations}
            onClose={() => setModalPost(null)}
            onAdopt={onAdopt ? () => onAdopt(modalPost) : undefined}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Fundaciones Section ──────────────────────────────────────────────────────
function FoundationsSection({ foundations, posts, isLoggedIn, favFoundations, toggleFavFoundation }) {
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterLocality, setFilterLocality] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [detailTab, setDetailTab] = useState("info");

  const active = foundations.filter(f => f.status === "active").filter(f => {
    const q = search.toLowerCase();
    if (q && !f.name.toLowerCase().includes(q) && !f.type.toLowerCase().includes(q)) return false;
    if (filterType && f.type !== filterType) return false;
    if (filterLocality && f.locality !== filterLocality) return false;
    return true;
  });

  const types = [...new Set(foundations.map(f => f.type))];
  const selected = selectedId ? foundations.find(f => f.id === selectedId) : null;

  const fndPets    = selected ? posts.filter(p => p.foundationId === selected.id && p.type === "adoption") : [];
  const fndEvents  = selected ? posts.filter(p => p.foundationId === selected.id && p.type === "event") : [];

  const EVT_LABEL = {
    active:      { label: "Activo",      color: GREEN },
    cancelled:   { label: "Cancelado",   color: TERRA },
    "in-process":{ label: "En proceso",  color: "#f59e0b" },
    finished:    { label: "Finalizado",  color: TEXT_S },
  };

  if (selected) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Back */}
        <button onClick={() => setSelectedId(null)}
          className="flex items-center gap-2 text-sm font-semibold mb-6 hover:opacity-70 transition-opacity"
          style={{ color: GREEN }}>
          <ChevronLeft className="w-4 h-4" />Volver a fundaciones
        </button>

        {/* Header — banner + actions */}
        <div className="mb-6 rounded-3xl overflow-hidden shadow-sm" style={{ border: `1px solid ${BORDER}` }}>
          {/* Banner gradient */}
          <div className="h-32 relative" style={{ background: `linear-gradient(135deg, ${GREEN_D} 0%, ${GREEN} 60%, #4ade80 100%)` }}>
            {/* Decorative paw watermark */}
            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-6xl opacity-10 select-none pointer-events-none">🐾</div>
            <div className="h-full flex items-end px-6 pb-0 justify-between">
              {/* Logo floated at bottom edge */}
              <div className="translate-y-8 w-20 h-20 rounded-2xl flex items-center justify-center shadow-xl"
                style={{ backgroundColor: WHITE, border: `3px solid ${WHITE}` }}>
                {selected.logo
                  ? <img src={selected.logo} className="w-full h-full object-cover rounded-2xl" alt={selected.name} />
                  : <Building2 className="w-9 h-9" style={{ color: GREEN }} />}
              </div>
              {/* Top-right actions */}
              <div className="flex items-center gap-2 mb-3">
                {selected.website && (
                  <a href={`https://${selected.website}`} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:opacity-90"
                    style={{ backgroundColor: "rgba(255,255,255,0.2)", color: WHITE, backdropFilter: "blur(4px)" }}>
                    <Globe className="w-3.5 h-3.5" />Sitio web
                  </a>
                )}
                  <button onClick={() => toggleFavFoundation(selected.id)}
                    className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
                    style={{ backgroundColor: "rgba(255,255,255,0.2)", backdropFilter: "blur(4px)" }}
                    title={favFoundations.includes(selected.id) ? "Quitar favorito" : "Añadir a favoritos"}>
                    <Heart style={{ width: 16, height: 16 }}
                      fill={favFoundations.includes(selected.id) ? "#FF6B8A" : "none"}
                      color={favFoundations.includes(selected.id) ? "#FF6B8A" : WHITE} />
                  </button>
              </div>
            </div>
          </div>

          {/* Info body */}
          <div className="bg-white px-6 pt-12 pb-6">
            {/* Badge + locality row */}
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full"
                style={{ backgroundColor: "#dcfce7", color: "#15803d" }}>
                <span className="w-1.5 h

                // ── List view ──
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">

      {/* Header */}
      <div className="mb-8">
        <span className="inline-block text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full mb-3"
          style={{ backgroundColor: `${GREEN}15`, color: GREEN }}>
          Directorio
        </span>
        <h2 className="text-3xl sm:text-4xl font-bold" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
          Fundaciones en Bogotá
        </h2>
        <p className="text-sm mt-2" style={{ color: TEXT_S }}>
          Organizaciones activas que trabajan por el bienestar animal en la ciudad.
        </p>
      </div>

      {/* Search + Filters */}
      <div className="flex flex-wrap gap-3 mb-8">
        <div className="relative flex-1 min-w-52">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar fundación..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm focus:outline-none transition-shadow focus:shadow-sm"
            style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }} />
        </div>
        <select value={filterType} onChange={e => setFilterType(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
          style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todos los tipos</option>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select value={filterLocality} onChange={e => setFilterLocality(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
          style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todas las localidades</option>
          {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      {/* Count */}
      {active.length > 0 && (
        <p className="text-xs font-semibold mb-4" style={{ color: TEXT_S }}>
          {active.length} fundación{active.length !== 1 ? "es" : ""} encontrada{active.length !== 1 ? "s" : ""}
        </p>
      )}

      {active.length === 0 && (
        <EmptyState icon={<Building2 className="w-8 h-8" />} title="Sin resultados"
          desc="No se encontraron fundaciones con los filtros seleccionados." />
      )}

      {/* Cards */}
      <div className="space-y-4">
        {active.map((fnd, i) => {
          const fndPostCount  = posts.filter(p => p.foundationId === fnd.id && p.type === "adoption").length;
          const fndEventCount = posts.filter(p => p.foundationId === fnd.id && p.type === "event").length;
          const isFav = favFoundations.includes(fnd.id);

          return (
            <motion.div key={fnd.id}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}>
              <div className="rounded-2xl overflow-hidden transition-shadow hover:shadow-md"
                style={{ border: `1px solid ${BORDER}`, backgroundColor: WHITE }}>
                <div className="flex items-stretch">

                  {/* Left accent bar */}
                  <div className="w-1.5 shrink-0" style={{ backgroundColor: GREEN }} />

                  {/* Main body */}
                  <div className="flex-1 p-5 min-w-0">
                    <div className="flex items-start gap-4">

                      {/* Logo */}
                      <div className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden"
                        style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
                        {fnd.logo
                          ? <img src={fnd.logo} className="w-full h-full object-cover" alt={fnd.name} />
                          : <Building2 className="w-7 h-7" style={{ color: GREEN }} />}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">

                        {/* Top row: badge + bookmark */}
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full"
                            style={{ backgroundColor: "#dcfce7", color: "#15803d" }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
                            Activa
                          </span>
                            <button onClick={e => { e.stopPropagation(); toggleFavFoundation(fnd.id); }}
                              className="p-1 rounded-lg transition-all hover:scale-110 hover:bg-gray-50"
                              title={isFav ? "Quitar favorito" : "Añadir a favoritos"}>
                              <Heart
                                fill={isFav ? "#FF6B8A" : "none"}
                                style={{ color: isFav ? "#FF6B8A" : TEXT_S, width: 18, height: 18 }} />
                            </button>
                        </div>

                        {/* Name + type */}
                        <h3 className="font-bold text-base leading-snug"
                          style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>{fnd.name}</h3>
                        <p className="text-xs font-semibold mt-0.5 mb-2" style={{ color: GREEN }}>{fnd.type}</p>

                        {/* Description */}
                        <p className="text-sm leading-relaxed line-clamp-2 mb-3" style={{ color: TEXT_S }}>
                          {fnd.description}
                        </p>

                        {/* Contact chips */}
                        <div className="flex flex-wrap gap-1.5 mb-4">
                          {fnd.locality && (
                            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium"
                              style={{ backgroundColor: BG2, color: TEXT_S }}>
                              <MapPin className="w-3 h-3 shrink-0" style={{ color: GREEN }} />
                              {fnd.locality}
                            </span>
                          )}
                          {fnd.phone && (
                            <a href={`https://wa.me/${fnd.phone.replace(/\D/g,"")}`} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium transition-opacity hover:opacity-75"
                              style={{ backgroundColor: BG2, color: TEXT_S }}>
                              <Phone className="w-3 h-3 shrink-0" style={{ color: GREEN }} />
                              {fnd.phone}
                            </a>
                          )}
                          {fnd.instagram && (
                            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium"
                              style={{ backgroundColor: BG2, color: TEXT_S }}>
                              <Instagram className="w-3 h-3 shrink-0" style={{ color: GREEN }} />
                              {fnd.instagram}
                            </span>
                          )}
                          {fnd.website && (
                            <a href={`https://${fnd.website}`} target="_blank" rel="noreferrer"
                              className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg font-medium transition-opacity hover:opacity-75"
                              style={{ backgroundColor: BG2, color: TEXT_S }}>
                              <Globe className="w-3 h-3 shrink-0" style={{ color: GREEN }} />
                              {fnd.website}
                            </a>
                          )}
                        </div>

                        {/* Bottom row: metrics + CTA */}
                        <div className="flex items-center justify-between gap-3 flex-wrap">
                          <div className="flex items-center gap-2 flex-wrap">
                            {fndPostCount > 0 && (
                              <span className="text-xs px-2.5 py-1 rounded-lg font-semibold"
                                style={{ backgroundColor: `${GREEN}15`, color: GREEN_D }}>
                                {fndPostCount} en adopción
                              </span>
                            )}
                            {fndEventCount > 0 && (
                              <span className="text-xs px-2.5 py-1 rounded-lg font-semibold"
                                style={{ backgroundColor: `${TERRA}12`, color: TERRA }}>
                                {fndEventCount} evento{fndEventCount !== 1 ? "s" : ""}
                              </span>
                            )}
                            {fndPostCount === 0 && fndEventCount === 0 && (
                              <span className="text-xs" style={{ color: TEXT_S }}>Sin publicaciones activas</span>
                            )}
                          </div>
                          <button
                            onClick={() => { setSelectedId(fnd.id); setDetailTab("info"); }}
                            className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl transition-all hover:opacity-90 hover:scale-105 active:scale-100"
                            style={{ backgroundColor: GREEN, color: WHITE, boxShadow: `0 2px 10px ${GREEN}40` }}>
                            Ver detalle <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Eventos Section ──────────────────────────────────────────────────────────
function EventsSection({ posts, foundations }) {
  const [filterLocality, setFilterLocality] = useState("");
  const [filterStatus, setFilterStatus]     = useState("");
  const [modalEvent, setModalEvent]         = useState(null);

  const events = posts.filter(p => p.type === "event").filter(p => {
    if (filterLocality && !p.location.toLowerCase().includes(filterLocality.toLowerCase())) return false;
    if (filterStatus && p.status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Actividades</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Eventos de fundaciones</h2>
        <p className="text-sm mt-2" style={{ color: TEXT_S }}>Jornadas de adopción, esterilización, talleres y más</p>
      </div>

      <div className="flex flex-wrap gap-3 mb-6">
        <select value={filterLocality} onChange={e => setFilterLocality(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todas las localidades</option>
          {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
          <option value="">Todos los estados</option>
          <option value="active">Activos</option>
          <option value="cancelled">Cancelados</option>
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {events.map(p => <EventCard key={p.id} post={p} foundations={foundations} onOpen={() => setModalEvent(p)} />)}
      </div>
      {events.length === 0 && <EmptyState icon={<Megaphone className="w-8 h-8" />} title="No hay eventos" desc="No se encontraron eventos con los filtros seleccionados." />}

      <AnimatePresence>
        {modalEvent && <EventDetailModal post={modalEvent} foundations={foundations} onClose={() => setModalEvent(null)} />}
      </AnimatePresence>
    </div>
  );
}

// ─── Leaflet Map Component ────────────────────────────────────────────────────
const BOGOTA_CENTER = [4.711, -74.0721];

const LOCALITY_COORDS = {
  "Usaquén":            [4.7011, -74.0313],
  "Chapinero":          [4.6453, -74.0626],
  "Santa Fe":           [4.5977, -74.0747],
  "San Cristóbal":      [4.5656, -74.0842],
  "Usme":               [4.4797, -74.1275],
  "Tunjuelito":         [4.5844, -74.1289],
  "Bosa":               [4.6178, -74.1975],
  "Kennedy":            [4.6272, -74.1492],
  "Fontibón":           [4.6830, -74.1466],
  "Engativá":           [4.7075, -74.1109],
  "Suba":               [4.7411, -74.0836],
  "Barrios Unidos":     [4.6729, -74.0826],
  "Teusaquillo":        [4.6455, -74.0883],
  "Los Mártires":       [4.6118, -74.0884],
  "Antonio Nariño":     [4.5934, -74.1042],
  "Puente Aranda":      [4.6175, -74.1097],
  "La Candelaria":      [4.5967, -74.0742],
  "Rafael Uribe Uribe": [4.5643, -74.1073],
  "Ciudad Bolívar":     [4.5280, -74.1602],
  "Sumapaz":            [4.2035, -74.3344],
};

function getMarkerCoords(location, id) {
  const loc = location.toLowerCase();
  for (const [name, [lat, lng]] of Object.entries(LOCALITY_COORDS)) {
    if (loc.includes(name.toLowerCase())) {
      const h = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
      return [lat + ((h * 7 % 100) / 12000 - 0.004), lng + ((h * 11 % 100) / 12000 - 0.004)];
    }
  }
  const h = id.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  return [4.711 + ((h * 7 % 100) / 12000 - 0.004), -74.0721 + ((h * 11 % 100) / 12000 - 0.004)];
}

function LeafletMap({ posts, foundations }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch]   = useState("");
  const [searching, setSearching] = useState(false);
  const [searchErr, setSearchErr] = useState("");

  const mapDivRef = useRef(null);
  const mapRef    = useRef(null);
  const markersRef = useRef([]);

  const lostPosts  = posts.filter(p => p.type === "lost" && p.status === "active");
  const foundPosts = posts.filter(p => p.status === "found");
  const activeFnds = foundations.filter(f => f.status === "active");

  const mkIcon = (bg, letter) => L.divIcon({
    html: `<div style="width:30px;height:30px;border-radius:50%;background:${bg};border:2.5px solid white;box-shadow:0 2px 8px rgba(0,0,0,0.3);display:flex;align-items:center;justify-content:center;color:white;font-size:12px;font-weight:800;font-family:system-ui">${letter}</div>`,
    className: "", iconSize: [30, 30], iconAnchor: [15, 15], popupAnchor: [0, -18],
  });

  // Init map once
  useEffect(() => {
    if (!mapDivRef.current || mapRef.current) return;
    const map = L.map(mapDivRef.current, { center: BOGOTA_CENTER, zoom: 12, scrollWheelZoom: true });
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; };
  }, []);

  // Redraw markers when filter or data changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    const showLost  = filter === "all" || filter === "lost";
    const showFound = filter === "all" || filter === "found";
    const showFnds  = filter === "all" || filter === "foundations";

    const add = (pos, icon, html) => {
      const m = L.marker(pos, { icon }).addTo(map);
      m.bindPopup(html, { maxWidth: 240, className: "pp-patitas" });
      markersRef.current.push(m);
    };

    if (showLost) lostPosts.forEach(p => {
      add(getMarkerCoords(p.location, p.id), mkIcon("#C85C3A", "P"),
        `<div style="font-family:system-ui;padding:10px 12px;min-width:200px">
          <p style="font-size:11px;font-weight:700;color:#C85C3A;margin:0 0 6px">🔴 Mascota perdida</p>
          <p style="font-weight:700;font-size:13px;margin:0 0 4px">${p.title}</p>
          ${p.species ? `<p style="font-size:11px;color:#666;margin:0 0 2px">🐾 ${p.species}${p.breed ? ` · ${p.breed}` : ""}</p>` : ""}
          <p style="font-size:11px;color:#666;margin:0 0 2px">📍 ${p.location}</p>
          <p style="font-size:11px;color:#666;margin:0">📅 Perdida el ${p.date}</p>
        </div>`);
    });

    if (showFound) foundPosts.forEach(p => {
      add(getMarkerCoords(p.location, `f${p.id}`), mkIcon("#167A52", "E"),
        `<div style="font-family:system-ui;padding:10px 12px;min-width:200px">
          <p style="font-size:11px;font-weight:700;color:#167A52;margin:0 0 6px">🟢 Mascota encontrada</p>
          <p style="font-weight:700;font-size:13px;margin:0 0 4px">${p.title}</p>
          ${p.species ? `<p style="font-size:11px;color:#666;margin:0 0 2px">🐾 ${p.species}${p.breed ? ` · ${p.breed}` : ""}</p>` : ""}
          <p style="font-size:11px;color:#666;margin:0 0 2px">📍 ${p.location}</p>
          <p style="font-size:11px;color:#666;margin:0">📅 Encontrada el ${p.date}</p>
        </div>`);
    });

    if (showFnds) activeFnds.forEach(f => {
      add(getMarkerCoords(f.locality || f.address || "Bogotá", f.id), mkIcon("#2563EB", "F"),
        `<div style="font-family:system-ui;padding:10px 12px;min-width:200px">
          <p style="font-size:11px;font-weight:700;color:#2563EB;margin:0 0 6px">🔵 Fundación</p>
          <p style="font-weight:700;font-size:13px;margin:0 0 4px">${f.name}</p>
          ${f.address ? `<p style="font-size:11px;color:#666;margin:0 0 2px">📍 ${f.address}</p>` : ""}
          ${f.phone ? `<p style="font-size:11px;color:#666;margin:0">📞 ${f.phone}</p>` : ""}
        </div>`);
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter, posts, foundations]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!search.trim() || !mapRef.current) return;
    setSearching(true); setSearchErr("");
    try {
      const q = encodeURIComponent(`${search.trim()}, Bogotá, Colombia`);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${q}&format=json&limit=1`);
      const data = await res.json();
      if (data.length > 0) {
        mapRef.current.flyTo([parseFloat(data[0].lat), parseFloat(data[0].lon)], 15, { duration: 1.4 });
      } else {
        setSearchErr("No se encontró esa ubicación. Intenta con otra localidad.");
      }
    } catch {
      setSearchErr("Error al buscar. Verifica tu conexión.");
    } finally { setSearching(false); }
  };

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
        {[
          { emoji: "🔴", label: "Perdidas",    val: lostPosts.length,   color: TERRA },
          { emoji: "🟢", label: "Encontradas", val: foundPosts.length,  color: GREEN },
          { emoji: "🔵", label: "Fundaciones", val: activeFnds.length,  color: "#2563EB" },
          { emoji: "💚", label: "Recuperadas", val: foundPosts.length,  color: GREEN_D },
        ].map(({ emoji, label, val, color }) => (
          <Card key={label} className="p-4 text-center">
            <p className="text-base mb-0.5">{emoji}</p>
            <p className="text-2xl font-bold" style={{ color, fontFamily: "'Fraunces', serif" }}>{val}</p>
            <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>{label}</p>
          </Card>
        ))}
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-4 items-start sm:items-center">
        <div className="flex gap-2 flex-wrap">
          {[
            { id: "all",         label: "Todos" },
            { id: "lost",        label: "🔴 Perdidas" },
            { id: "found",       label: "🟢 Encontradas" },
            { id: "foundations", label: "🔵 Fundaciones" },
          ].map(({ id, label }) => (
            <button key={id} onClick={() => setFilter(id)}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold transition-all"
              style={{ backgroundColor: filter === id ? GREEN : BG2, color: filter === id ? WHITE : TEXT_S }}>
              {label}
            </button>
          ))}
        </div>
        <form onSubmit={handleSearch} className="flex gap-2 sm:ml-auto w-full sm:w-auto sm:max-w-xs">
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Buscar localidad, barrio o dirección..."
            className="flex-1 px-3 py-2 rounded-xl text-xs focus:outline-none"
            style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }} />
          <button type="submit" disabled={searching}
            className="px-3 py-2 rounded-xl transition-all flex-shrink-0"
            style={{ backgroundColor: GREEN, color: WHITE, opacity: searching ? 0.7 : 1 }}>
            <Search className="w-4 h-4" />
          </button>
        </form>
      </div>
      {searchErr && <p className="text-xs mb-3 px-3 py-2 rounded-xl" style={{ backgroundColor: ERR_BG, color: ERR_TEXT }}>{searchErr}</p>}

      <div ref={mapDivRef} className="rounded-2xl overflow-hidden shadow-md"
        style={{ border: `1px solid ${BORDER}`, height: "62vh", minHeight: 340 }} />

      <div className="mt-4 flex flex-wrap gap-4 items-center">
        <span className="text-xs font-semibold" style={{ color: TEXT_S }}>Leyenda:</span>
        {[
          { color: TERRA,     label: "Perdida" },
          { color: GREEN,     label: "Encontrada" },
          { color: "#2563EB", label: "Fundación" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-full border-2 border-white shadow-sm" style={{ backgroundColor: color }} />
            <span className="text-xs" style={{ color: TEXT_S }}>{label}</span>
          </div>
        ))}
        <p className="text-xs ml-auto" style={{ color: `${TEXT_S}80` }}>Mapa © OpenStreetMap</p>
      </div>
    </div>
  );
}

function MapSection({ posts, foundations }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Bogotá, Colombia</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Mapa de mascotas</h2>
        <p className="text-sm mt-1" style={{ color: TEXT_S }}>Mascotas perdidas, encontradas y fundaciones en tiempo real</p>
      </div>
      <LeafletMap posts={posts} foundations={foundations} />
    </div>
  );
}

import { BrowserRouter, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";

function PlaceholderPage({ title }) {
  return (
    <div className="container py-5">
      <h2 className="fw-bold">{title}</h2>
      <p className="text-muted">Vista en construcción para Patitas Perdidas.</p>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/perdidas" element={<PlaceholderPage title="Mascotas perdidas" />} />
        <Route path="/adopcion" element={<PlaceholderPage title="Adoptar una mascota" />} />
        <Route path="/fundaciones" element={<PlaceholderPage title="Fundaciones" />} />
        <Route path="/mapa" element={<PlaceholderPage title="Datos & Mapa" />} />
        <Route path="/eventos" element={<PlaceholderPage title="Eventos" />} />
        <Route path="/donar" element={<PlaceholderPage title="Donar" />} />
        <Route path="/registro" element={<PlaceholderPage title="Registrarse" />} />
        <Route path="/publicar" element={<PlaceholderPage title="Publicar reporte" />} />
      </Routes>
    </BrowserRouter>
  );
}

// ─── Favoritos Section ────────────────────────────────────────────────────────
function FavoritesSection({ posts, foundations, favPosts, favFoundations, toggleFavPost, toggleFavFoundation }) {
  const [tab, setTab] = useState("adopciones");
  const favAdoptionPosts = posts.filter(p => p.type === "adoption" && favPosts.includes(p.id));
  const favFnds = foundations.filter(f => favFoundations.includes(f.id));

  return (
    <div className="max-w-7xl mx-auto px-6 py-10">
      <div className="mb-8">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Guardados</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Mis favoritos</h2>
      </div>

      <div className="flex gap-2 mb-6 border-b" style={{ borderColor: BORDER }}>
        {[
          { val: "adopciones", label: `Adopciones (${favAdoptionPosts.length})`, icon: <Heart className="w-4 h-4" /> },
          { val: "fundaciones", label: `Fundaciones (${favFnds.length})`, icon: <Building2 className="w-4 h-4" /> },
        ].map(({ val, label, icon }) => (
          <button key={val} onClick={() => setTab(val)}
            className="flex items-center gap-2 px-4 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px"
            style={{ borderBottomColor: tab === val ? GREEN : "transparent", color: tab === val ? GREEN : TEXT_S }}>
            {icon}{label}
          </button>
        ))}
      </div>

      {tab === "adopciones" && (
        favAdoptionPosts.length > 0
          ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {favAdoptionPosts.map(p => <PetCard key={p.id} post={p} onFavorite={() => toggleFavPost(p.id)} isFavorited fnd={foundations.find(f => f.id === p.foundationId)} />)}
            </div>
          : <EmptyState icon={<Heart className="w-8 h-8" />} title="No tienes adopciones guardadas" desc='Guarda adopciones con el ícono ♡ para verlas aquí.' />
      )}

      {tab === "fundaciones" && (
        favFnds.length > 0
          ? <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {favFnds.map(f => <FoundationCard key={f.id} fnd={f} onFavorite={() => toggleFavFoundation(f.id)} isFavorited />)}
            </div>
          : <EmptyState icon={<Bookmark className="w-8 h-8" />} title="No tienes fundaciones guardadas" desc="Guarda fundaciones con el ícono 🔖 para verlas aquí." />
      )}
    </div>
  );
}

// ─── Estadísticas Section ─────────────────────────────────────────────────────
function StatsSection({ posts, foundations, setNav }) {
  const year = new Date().getFullYear();
  const [hoveredLoc, setHoveredLoc] = useState(null);
  const [mapVisible, setMapVisible] = useState(false);

  const byLoc = {};
  BOGOTA_LOCALIDADES.forEach(l => { byLoc[l] = { lost: 0, found: 0, adoption: 0, adopted: 0, fnd: 0 }; });

  posts.forEach(p => {
    BOGOTA_LOCALIDADES.forEach(l => {
      if (p.location.toLowerCase().includes(l.toLowerCase())) {
        if (p.type === "lost") byLoc[l].lost++;
        if (p.status === "found") byLoc[l].found++;
        if (p.type === "adoption" && p.status === "active") byLoc[l].adoption++;
        if (p.status === "adopted") byLoc[l].adopted++;
      }
    });
  });
  foundations.filter(f => f.status === "active").forEach(f => {
    BOGOTA_LOCALIDADES.forEach(l => {
      if ((f.locality || "").toLowerCase() === l.toLowerCase()) byLoc[l].fnd++;
    });
  });
  BOGOTA_LOCALIDADES.forEach(l => {
    byLoc[l].lost     += MAPA_DATA[l] || 0;
    byLoc[l].found    += Math.floor((MAPA_DATA[l] || 0) * 0.3);
    byLoc[l].adoption += Math.floor((MAPA_DATA[l] || 0) * 0.06);
    byLoc[l].adopted  += Math.floor((MAPA_DATA[l] || 0) * 0.1);
  });

  const totals = {
    lost:        Object.values(byLoc).reduce((s, v) => s + v.lost, 0),
    found:       Object.values(byLoc).reduce((s, v) => s + v.found, 0),
    adoption:    Object.values(byLoc).reduce((s, v) => s + v.adoption, 0),
    adopted:     Object.values(byLoc).reduce((s, v) => s + v.adopted, 0),
    foundations: foundations.filter(f => f.status === "active").length,
  };

  const ranked = BOGOTA_LOCALIDADES.map(l => ({ l, ...byLoc[l] })).sort((a, b) => b.lost - a.lost);

  const kpis = [
    { label: "Mascotas perdidas",    val: totals.lost,        color: TERRA,     icon: <PawPrint className="w-5 h-5" />,     bg: `${TERRA}12` },
    { label: "Mascotas encontradas", val: totals.found,       color: GREEN,     icon: <CheckCircle2 className="w-5 h-5" />, bg: `${GREEN}12` },
    { label: "En adopción",          val: totals.adoption,    color: "#7c3aed", icon: <HandHeart className="w-5 h-5" />,   bg: "#7c3aed12" },
    { label: "Adoptadas",            val: totals.adopted,     color: GREEN_D,   icon: <Heart className="w-5 h-5" />,       bg: `${GREEN_D}12` },
    { label: "Fundaciones activas",  val: totals.foundations, color: "#2563EB", icon: <Building2 className="w-5 h-5" />,   bg: "#2563EB12" },
  ];

  const DOT = { display: "inline-flex", alignItems: "center", borderRadius: 5, padding: "1px 4px", fontSize: 9, fontWeight: 700, color: WHITE, lineHeight: 1.4, whiteSpace: "nowrap" };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-7">
        <span className="text-xs font-bold tracking-widest uppercase" style={{ color: GREEN }}>Datos abiertos · Bogotá {year}</span>
        <h2 className="text-3xl font-bold mt-1" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Datos & Mapa</h2>
        <p className="text-sm mt-1" style={{ color: TEXT_S }}>Resumen de actividad por localidad y mapa interactivo</p>
      </div>

      {/* Tab toggle */}
      <div className="flex gap-1 mb-7 p-1 rounded-xl w-fit" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
        <button onClick={() => setMapVisible(false)}
          className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
          style={{ backgroundColor: !mapVisible ? WHITE : "transparent", color: !mapVisible ? GREEN_D : TEXT_S, boxShadow: !mapVisible ? "0 1px 4px rgba(0,0,0,0.1)" : "none" }}>
          <BarChart2 className="w-4 h-4 inline mr-1.5" />Estadísticas
        </button>
        <button onClick={() => setMapVisible(true)}
          className="px-5 py-2 rounded-lg text-sm font-semibold transition-all"
          style={{ backgroundColor: mapVisible ? WHITE : "transparent", color: mapVisible ? GREEN_D : TEXT_S, boxShadow: mapVisible ? "0 1px 4px rgba(0,0,0,0.1)" : "none" }}>
          <MapPin className="w-4 h-4 inline mr-1.5" />Mapa
        </button>
      </div>

      {/* Map view */}
      {mapVisible && (
        <div>
          <div className="mb-5">
            <p className="text-sm" style={{ color: TEXT_S }}>Mascotas perdidas, encontradas y fundaciones en tiempo real</p>
          </div>
          <LeafletMap posts={posts} foundations={foundations} />
        </div>
      )}

      {/* Stats view */}
      {!mapVisible && <>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {kpis.map(({ label, val, color, icon, bg }) => (
          <motion.div key={label} whileHover={{ y: -3 }} transition={{ type: "spring", stiffness: 300 }}>
            <Card className="p-4">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center mb-3" style={{ backgroundColor: bg }}>
                <span style={{ color }}>{icon}</span>
              </div>
              <p className="text-2xl font-bold" style={{ color, fontFamily: "'Fraunces', serif" }}>{val.toLocaleString()}</p>
              <p className="text-xs mt-1 leading-snug" style={{ color: TEXT_S }}>{label}</p>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Bogotá map */}
      <Card className="p-5 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
          <div>
            <h3 className="font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Bogotá por localidades</h3>
            <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>Pasa el cursor sobre cada localidad para ver el detalle</p>
          </div>
          {/* Legend */}
          <div className="flex flex-wrap gap-2 items-center">
            {[
              { bg: TERRA,     txt: "P Perdidas" },
              { bg: GREEN,     txt: "E Encontradas" },
              { bg: "#7c3aed", txt: "A Adopción" },
              { bg: GREEN_D,   txt: "✓ Adoptadas" },
              { bg: "#2563EB", txt: "F Fundación" },
            ].map(({ bg, txt }) => (
              <span key={txt} style={{ ...DOT, background: bg, fontSize: 10 }}>{txt}</span>
            ))}
          </div>
        </div>

        {/* Positioned map */}
        <div className="relative w-full" style={{ paddingBottom: "115%", background: `linear-gradient(160deg, ${BG2} 0%, ${BG} 60%)`, borderRadius: 14, border: `1px solid ${BORDER}` }}>
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            {/* Faint river lines */}
            <svg className="absolute inset-0 w-full h-full opacity-10" viewBox="0 0 100 115" preserveAspectRatio="none">
              <path d="M50 0 Q55 20 52 40 Q49 60 54 80 Q58 100 55 115" stroke={GREEN_D} strokeWidth="1.5" fill="none" />
              <path d="M30 0 Q28 15 32 30 Q36 45 30 60 Q25 75 22 115" stroke={GREEN_D} strokeWidth="1" fill="none" />
            </svg>
          </div>

          {BOGOTA_LOCALIDADES.map(loc => {
            const pos = LOC_MAP_POS[loc];
            if (!pos) return null;
            const d = byLoc[loc];
            const isHovered = hoveredLoc === loc;
            return (
              <div key={loc} style={{
                position: "absolute",
                left: `${pos.x}%`, top: `${pos.y}%`,
                transform: `translate(-50%, -50%) scale(${isHovered ? 1.18 : 1})`,
                zIndex: isHovered ? 20 : 1,
                transition: "transform 0.15s, box-shadow 0.15s",
              }}
                onMouseEnter={() => setHoveredLoc(loc)}
                onMouseLeave={() => setHoveredLoc(null)}>
                <div style={{
                  background: WHITE,
                  border: `1.5px solid ${isHovered ? GREEN : BORDER}`,
                  borderRadius: 9,
                  padding: "4px 6px",
                  minWidth: 62,
                  boxShadow: isHovered ? `0 4px 18px ${GREEN}35` : "0 1px 4px rgba(0,0,0,0.1)",
                  cursor: "default",
                }}>
                  <p style={{ fontSize: 8.5, fontWeight: 800, color: TEXT, marginBottom: 3, lineHeight: 1.2 }}>
                    {loc.length > 12 ? loc.slice(0, 11) + "." : loc}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
                    <span style={{ ...DOT, background: TERRA }}>P{d.lost}</span>
                    <span style={{ ...DOT, background: GREEN }}>E{d.found}</span>
                    <span style={{ ...DOT, background: "#7c3aed" }}>A{d.adoption}</span>
                    <span style={{ ...DOT, background: GREEN_D }}>✓{d.adopted}</span>
                    {d.fnd > 0 && <span style={{ ...DOT, background: "#2563EB" }}>F{d.fnd}</span>}
                  </div>
                </div>
                {/* Hover tooltip */}
                {isHovered && (
                  <div style={{
                    position: "absolute", bottom: "calc(100% + 6px)", left: "50%",
                    transform: "translateX(-50%)",
                    background: TEXT, color: WHITE,
                    borderRadius: 10, padding: "8px 12px",
                    fontSize: 11, whiteSpace: "nowrap", zIndex: 30,
                    boxShadow: "0 4px 20px rgba(0,0,0,0.22)",
                    pointerEvents: "none",
                  }}>
                    <p style={{ fontWeight: 700, marginBottom: 5, fontSize: 12 }}>{loc}</p>
                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2px 12px" }}>
                      <p>🔴 Perdidas: <b>{d.lost}</b></p>
                      <p>🟢 Encontradas: <b>{d.found}</b></p>
                      <p>🟣 Adopción: <b>{d.adoption}</b></p>
                      <p>💙 Adoptadas: <b>{d.adopted}</b></p>
                      {d.fnd > 0 && <p>🔵 Fundaciones: <b>{d.fnd}</b></p>}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

     {/* Ranking table */}
      <Card className="overflow-hidden">
        <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
          <h3 className="font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Ranking por localidad</h3>
          <span className="text-xs" style={{ color: TEXT_S }}>Ordenado por mascotas perdidas</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ backgroundColor: BG }}>
                {["#", "Localidad", "🔴 Perdidas", "🟢 Encontradas", "🟣 Adopción", "💙 Adoptadas", "Recuperación"].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-bold tracking-wider uppercase" style={{ color: TEXT_S }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ranked.map(({ l, lost, found, adoption, adopted }, i) => {
                const rate = lost > 0 ? Math.round((found / lost) * 100) : 0;
                return (
                  <tr key={l} style={{ borderBottom: `1px solid ${BORDER}`, backgroundColor: i % 2 === 0 ? WHITE : BG }}
                    onMouseEnter={() => setHoveredLoc(l)} onMouseLeave={() => setHoveredLoc(null)}>
                    <td className="px-4 py-3 text-sm font-bold" style={{ color: TEXT_S }}>{i + 1}</td>
                    <td className="px-4 py-3 text-sm font-semibold" style={{ color: hoveredLoc === l ? GREEN : TEXT }}>{l}</td>
                    <td className="px-4 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: "#fee2e2", color: "#b91c1c" }}>{lost}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: BG2, color: GREEN_D }}>{found}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: "#ede9fe", color: "#7c3aed" }}>{adoption}</span></td>
                    <td className="px-4 py-3"><span className="text-xs font-bold px-2 py-0.5 rounded-lg" style={{ backgroundColor: `${GREEN_D}18`, color: GREEN_D }}>{adopted}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: BORDER, maxWidth: 72 }}>
                          <div className="h-2 rounded-full" style={{ width: `${rate}%`, backgroundColor: rate >= 40 ? GREEN : rate >= 20 ? "#f59e0b" : TERRA }} />
                        </div>
                        <span className="text-xs font-bold" style={{ color: rate >= 40 ? GREEN : rate >= 20 ? "#f59e0b" : TERRA }}>{rate}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
      </>}
    </div>
  );
}

// ─── Splash Screen ────────────────────────────────────────────────────────────
const HERO_IMG = "https://images.unsplash.com/photo-1542583479-28899e4763ea?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZXJzb24lMjBodWdnaW5nJTIwZG9nJTIwb3V0ZG9vcnMlMjB3YXJtJTIwaGFwcHklMjBsb3ZlfGVufDF8fHx8MTc4NjM5NTI5Nnww&ixlib=rb-4.1.0&q=80&w=1080";

function SplashScreen({ onStart, onNavigate }) {
  const [splashDropOpen, setSplashDropOpen] = useState(false);
  const SPLASH_NAV = [
    { id: "estadisticas", label: "Estadísticas",      icon: <BarChart2 className="w-4 h-4" />,  desc: "Reportes y datos por localidad" },
    { id: "mascotas",     label: "Mascotas perdidas", icon: <PawPrint className="w-4 h-4" />,   desc: "Ver reportes activos de mascotas perdidas" },
    { id: "fundaciones",  label: "Fundaciones",        icon: <Building2 className="w-4 h-4" />,  desc: "Directorio de fundaciones" },
    { id: "eventos",      label: "Eventos",            icon: <Megaphone className="w-4 h-4" />,  desc: "Jornadas, ferias y talleres" },
    { id: "adopciones",   label: "Adopciones",         icon: <HandHeart className="w-4 h-4" />,  desc: "Inicia sesión para ver mascotas en adopción", locked: true },
  ];
  return (
    <motion.div
      key="splash"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5 }}
      className="relative w-full min-h-screen flex flex-col items-center justify-end overflow-hidden"
      style={{ backgroundColor: GREEN_D }}
    >
      {/* Background photo */}
      <div className="absolute inset-0 z-0">
        <img
          src={HERO_IMG}
          alt="Persona con su mascota"
          className="w-full h-full object-cover object-center"
          style={{ filter: "brightness(0.72)" }}
        />
        {/* Green gradient overlay from bottom */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top,
              ${GREEN_D}F5 0%,
              ${GREEN_D}CC 28%,
              ${GREEN}55 58%,
              transparent 100%)`,
          }}
        />
        {/* Subtle top-to-bottom darkening */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, transparent 45%)`,
          }}
        />
      </div>

      {/* Top bar */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 pt-7 pb-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: "rgba(255,255,255,0.18)" }}>
            <PawPrint className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-white text-base" style={{ fontFamily: "'Fraunces', serif", textShadow: "0 1px 6px rgba(0,0,0,0.4)" }}>
            Patitas Perdidas
          </span>
        </div>
        {/* Explorar dropdown */}
        <div className="relative">
          <button
            onClick={() => setSplashDropOpen(v => !v)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: splashDropOpen ? "rgba(255,255,255,0.28)" : "rgba(255,255,255,0.18)", color: "white", border: "1px solid rgba(255,255,255,0.3)", backdropFilter: "blur(8px)" }}
          >
            <Search className="w-3.5 h-3.5" />
            Explorar
            <ChevronDown className="w-3.5 h-3.5" style={{ transform: splashDropOpen ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
          </button>
          <AnimatePresence>
            {splashDropOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-72 rounded-2xl shadow-2xl overflow-hidden z-50"
                style={{ backgroundColor: WHITE, border: `1px solid ${BORDER}` }}
              >
                <div className="px-4 pt-3 pb-2">
                  <p className="text-xs font-bold uppercase tracking-widest" style={{ color: TEXT_S }}>Secciones</p>
                </div>
                {SPLASH_NAV.map(({ id, label, icon, desc, locked }) => (
                  locked ? (
                    <div key={id} className="relative overflow-hidden" style={{ borderTop: `1px solid ${BORDER}` }}>
                      <div className="flex items-center gap-3 px-4 py-3 select-none" style={{ filter: "blur(1.5px)", opacity: 0.5 }}>
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: BG2 }}>
                          <span style={{ color: GREEN }}>{icon}</span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold" style={{ color: TEXT }}>{label}</p>
                        </div>
                      </div>
                      <div className="absolute inset-0 flex items-center px-4" style={{ backgroundColor: "rgba(255,255,255,0.82)" }}>
                        <div className="flex items-center gap-2">
                          <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: TERRA }} />
                          <span className="text-xs font-semibold" style={{ color: TERRA_D }}>Debes iniciar sesión para ver mascotas en adopción</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button key={id} onClick={() => { setSplashDropOpen(false); onNavigate(id); }}
                      className="w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
                      style={{ borderTop: `1px solid ${BORDER}` }}>
                      <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: BG2 }}>
                        <span style={{ color: GREEN }}>{icon}</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold" style={{ color: TEXT }}>{label}</p>
                        <p className="text-xs" style={{ color: TEXT_S }}>{desc}</p>
                      </div>
                    </button>
                  )
                ))}
                <div className="px-4 py-3" style={{ borderTop: `1px solid ${BORDER}`, backgroundColor: BG }}>
                  <p className="text-xs" style={{ color: TEXT_S }}>
                    <span className="font-semibold" style={{ color: GREEN }}>Regístrate gratis</span> para publicar reportes, guardar favoritos e interactuar.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Main content */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-lg px-8 pb-16 text-center"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.35, type: "spring", stiffness: 220, damping: 18 }}
          className="w-16 h-16 rounded-3xl flex items-center justify-center mx-auto mb-7 shadow-xl"
          style={{ backgroundColor: "rgba(255,255,255,0.15)", backdropFilter: "blur(8px)", border: "1.5px solid rgba(255,255,255,0.3)" }}
        >
          <PawPrint className="w-8 h-8 text-white" />
        </motion.div>

        <h1
          className="text-5xl font-bold text-white mb-4 leading-tight"
          style={{ fontFamily: "'Fraunces', serif", textShadow: "0 2px 16px rgba(0,0,0,0.35)" }}
        >
          Patitas Perdidas
        </h1>

        <p className="text-lg font-medium text-white mb-3" style={{ opacity: 0.92, textShadow: "0 1px 8px rgba(0,0,0,0.3)" }}>
          Juntos podemos ayudar a encontrar a tu mascota
        </p>

        <p className="text-sm text-white mb-10" style={{ opacity: 0.7 }}>
          Encuentra, reporta, adopta y ayuda · Bogotá, Colombia
        </p>

        <motion.button
          whileHover={{ scale: 1.04, boxShadow: "0 12px 32px rgba(0,0,0,0.28)" }}
          whileTap={{ scale: 0.97 }}
          onClick={onStart}
          className="w-full max-w-xs mx-auto flex items-center justify-center gap-3 py-5 rounded-2xl text-lg font-bold transition-all"
          style={{
            backgroundColor: WHITE,
            color: GREEN_D,
            boxShadow: "0 8px 24px rgba(0,0,0,0.22)",
          }}
        >
          <PawPrint className="w-5 h-5" />
          Comenzar
          <ArrowRight className="w-5 h-5" />
        </motion.button>

        {/* Unsplash credit */}
        <p className="mt-8 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
          Foto: Humphrey M · Unsplash
        </p>
      </motion.div>
    </motion.div>
  );
}

// ─── Auth Choice Screen ───────────────────────────────────────────────────────
function AuthChoiceScreen({ onLogin, onRegister, onBack, onAdminLogin }) {
  return (
    <motion.div
      key="auth-choice"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", damping: 26, stiffness: 260 }}
      className="min-h-screen flex flex-col items-center justify-center p-6"
      style={{ backgroundColor: BG }}
    >
      <div className="max-w-sm w-full text-center">
        {/* Back */}
        <button onClick={onBack} className="self-start text-sm mb-8 flex items-center gap-1 hover:opacity-60 transition-opacity" style={{ color: GREEN }}>
          ← Volver
        </button>

        {/* Logo */}
        <motion.div
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 260, damping: 18 }}
          className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-7 shadow-lg"
          style={{ background: `linear-gradient(135deg, ${GREEN} 0%, ${GREEN_D} 100%)` }}
        >
          <PawPrint className="w-10 h-10 text-white" />
        </motion.div>

        <h1
          className="text-3xl font-bold mb-3"
          style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}
        >
          Bienvenido a Patitas Perdidas
        </h1>
        <p className="text-sm mb-10 leading-relaxed" style={{ color: TEXT_S }}>
          Ingresa a tu cuenta o crea una nueva para continuar.
        </p>

        <div className="space-y-3">
          <motion.button
            whileHover={{ y: -2, boxShadow: `0 8px 24px ${GREEN}28` }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogin}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold transition-all"
            style={{ backgroundColor: GREEN, color: WHITE, boxShadow: `0 4px 14px ${GREEN}25` }}
          >
            <LogIn className="w-5 h-5" />
            INICIAR SESIÓN
          </motion.button>

          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={onRegister}
            className="w-full flex items-center justify-center gap-3 py-4 rounded-2xl text-base font-bold transition-all"
            style={{ border: `2px solid ${GREEN}`, color: GREEN, backgroundColor: WHITE }}
          >
            <User className="w-5 h-5" />
            REGISTRARSE
          </motion.button>
        </div>

        <div className="mt-8 p-4 rounded-2xl" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          <p className="text-xs" style={{ color: TEXT_S }}>
            <span className="font-semibold" style={{ color: GREEN_D }}>¿Eres una fundación?</span> También puedes crear tu cuenta de fundación desde el formulario de registro.
          </p>
        </div>

        {onAdminLogin && (
          <button onClick={onAdminLogin}
            className="mt-4 flex items-center justify-center gap-1.5 text-xs font-semibold w-full py-2 rounded-xl transition-opacity hover:opacity-70"
            style={{ color: TEXT_S }}>
            <ShieldCheck className="w-3.5 h-3.5" />Acceso Administrador
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ─── Login Screen ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin, onRegister, onBack, accountType, setAccountType }) {
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [showPass, setShowPass] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = onLogin(email, password, accountType);
    if (!ok) setError("Credenciales incorrectas. Verifica tu correo y contraseña.");
  };

  return (
    <motion.div key="login" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
      transition={{ type: "spring", damping: 26, stiffness: 280 }}
      className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: BG }}>
      <div className="max-w-sm w-full">
        <button onClick={onBack} className="text-sm mb-8 hover:opacity-60 transition-opacity" style={{ color: GREEN }}>← Volver</button>

        {/* Type toggle */}
        <div className="flex rounded-2xl p-1 mb-7" style={{ backgroundColor: `${TEXT}08` }}>
          {["user", "foundation"].map(t => (
            <button key={t} type="button" onClick={() => setAccountType(t)}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ backgroundColor: accountType === t ? WHITE : "transparent", color: accountType === t ? GREEN_D : TEXT_S, boxShadow: accountType === t ? "0 2px 8px rgba(0,0,0,0.08)" : "none" }}>
              {t === "user" ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {t === "user" ? "Persona" : "Fundación"}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <div className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: BG2 }}>
            {accountType === "foundation" ? <Building2 className="w-5 h-5" style={{ color: GREEN }} /> : <LogIn className="w-5 h-5" style={{ color: GREEN }} />}
          </div>
          <h1 className="text-3xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Iniciar sesión</h1>
          <p className="text-sm mt-1" style={{ color: TEXT_S }}>
            {accountType === "foundation" ? "Ingresa con tu cuenta de fundación" : "Ingresa con tu cuenta personal"}
          </p>
        </div>

        {/* Demo hint */}
        <div className="mb-5 p-4 rounded-2xl" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          <p className="text-xs font-semibold mb-1.5" style={{ color: GREEN_D }}>Cuenta de prueba {accountType === "foundation" ? "— Fundación" : ""}</p>
          <p className="text-xs" style={{ color: TEXT_S }}>
            {accountType === "foundation" ? "patitasfelices@ejemplo.com / fund123" : `${DEMO.email} / ${DEMO.password}`}
          </p>
          <button onClick={() => {
            if (accountType === "foundation") { setEmail("patitasfelices@ejemplo.com"); setPassword("fund123"); }
            else { setEmail(DEMO.email); setPassword(DEMO.password); }
          }} className="mt-2 text-xs font-semibold px-3 py-1 rounded-lg transition-all hover:opacity-90" style={{ backgroundColor: GREEN, color: WHITE }}>
            Usar demo →
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <FieldLabel>Correo electrónico</FieldLabel>
            <Input type="email" value={email} onChange={setEmail} placeholder="tu@correo.com" />
          </div>
          <div>
            <FieldLabel>Contraseña</FieldLabel>
            <div className="relative">
              <input type={showPass ? "text" : "password"} value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" className="w-full px-3.5 py-3 pr-11 rounded-xl text-sm focus:outline-none"
                style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }} />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
              </button>
            </div>
          </div>
          {error && <p className="text-xs p-3 rounded-xl" style={{ backgroundColor: ERR_BG, color: ERR_TEXT }}>{error}</p>}
          <button type="submit" className="w-full py-3.5 rounded-2xl text-white font-semibold hover:opacity-90 transition-all mt-2" style={{ backgroundColor: GREEN }}>
            Iniciar sesión
          </button>
          <div className="text-center mt-3">
            <button type="button" className="text-xs hover:opacity-60 transition-opacity" style={{ color: TEXT_S }}>
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          <div className="text-center mt-3">
            <span className="text-sm" style={{ color: TEXT_S }}>¿No tienes cuenta? </span>
            <button type="button" onClick={onRegister} className="text-sm font-semibold transition-opacity hover:opacity-60" style={{ color: GREEN }}>
              Regístrate aquí
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
}

// ─── Register Screen ──────────────────────────────────────────────────────────
function RegisterScreen({ onRegister, onLogin, onBack, accountType, setAccountType }) {
  const [errors, setErrors] = useState({});

  // Simplified user form
  const [uForm, setUForm] = useState({ firstName:"", lastName:"", email:"", password:"", confirmPassword:"", locality:"" });
  // Foundation form (unchanged)
  const [fForm, setFForm] = useState({ name:"", type:"Rescate y rehabilitación", responsible:"", nit:"", email:"", password:"", confirmPassword:"", phone:"", locality:"" });
  const [showPass, setShowPass] = useState(false);
  const [privacy, setPrivacy] = useState(false);

  const validateUser = () => {
    const e = {};
    if (!uForm.firstName.trim()) e.firstName = "El nombre es obligatorio.";
    if (!uForm.lastName.trim())  e.lastName  = "El apellido es obligatorio.";
    if (!uForm.email.trim())     e.email     = "El correo es obligatorio.";
    if (uForm.password.length < 6) e.password = "Mínimo 6 caracteres.";
    if (uForm.confirmPassword !== uForm.password) e.confirmPassword = "Las contraseñas no coinciden.";
    if (!uForm.locality) e.locality = "Selecciona tu localidad.";
    if (!privacy) e.privacy = "Debes aceptar la política de privacidad.";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const validateFoundation = () => {
    const e = {};
    if (!fForm.name.trim()) e.name = "El nombre es obligatorio.";
    if (!fForm.responsible.trim()) e.responsible = "El responsable es obligatorio.";
    if (!fForm.nit.trim())  e.nit  = "El NIT es obligatorio.";
    if (!fForm.email.trim()) e.email = "El correo es obligatorio.";
    if (fForm.password.length < 6) e.password = "Mínimo 6 caracteres.";
    if (fForm.confirmPassword !== fForm.password) e.confirmPassword = "Las contraseñas no coinciden.";
    if (!fForm.phone.trim()) e.phone = "El teléfono es obligatorio.";
    if (!fForm.locality) e.locality = "Selecciona la localidad.";
    if (!privacy) e.privacy = "Debes aceptar la política de privacidad.";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (accountType === "foundation" && !validateFoundation()) return;
    if (accountType === "user" && !validateUser()) return;
    onRegister(accountType, accountType === "user" ? uForm : fForm);
  };

  const ErrMsg = ({ field }) => errors[field] ? (
    <p className="text-xs mt-1 flex items-center gap-1" style={{ color: ERR_TEXT }}><AlertCircle className="w-3 h-3" />{errors[field]}</p>
  ) : null;

  const fieldCls = (_field) => `w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none`;
  const fieldStyle = (field) => ({ border: `1.5px solid ${errors[field] ? ERR_TEXT : BORDER}`, backgroundColor: WHITE, color: TEXT });

  return (
    <motion.div key="register" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
      className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: BG }}>
      <div className="max-w-lg w-full">
        <button onClick={onBack} className="text-sm mb-6 hover:opacity-60 transition-opacity" style={{ color: GREEN }}>← Volver</button>

        {/* Type toggle */}
        <div className="flex rounded-2xl p-1 mb-7" style={{ backgroundColor: `${TEXT}08` }}>
          {["user", "foundation"].map(t => (
            <button key={t} type="button" onClick={() => { setAccountType(t); setErrors({}); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ backgroundColor: accountType === t ? WHITE : "transparent", color: accountType === t ? GREEN_D : TEXT_S, boxShadow: accountType === t ? "0 2px 8px rgba(0,0,0,0.08)" : "none" }}>
              {t === "user" ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {t === "user" ? "Persona" : "Fundación"}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Crear cuenta</h1>
          <p className="text-sm mt-1" style={{ color: TEXT_S }}>
            {accountType === "foundation" ? "Registro de fundación — Estado inicial: En revisión" : "Únete a la comunidad de Patitas Perdidas"}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm" style={{ border: `1px solid ${BORDER}` }}>
          {/* Simplified user form (single step) */}
          {accountType === "user" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Nombre *</FieldLabel>
                  <input value={uForm.firstName} onChange={e => setUForm({...uForm, firstName: e.target.value})} placeholder="Juan" className={fieldCls("firstName")} style={fieldStyle("firstName")} />
                  <ErrMsg field="firstName" />
                </div>
                <div>
                  <FieldLabel>Apellido *</FieldLabel>
                  <input value={uForm.lastName} onChange={e => setUForm({...uForm, lastName: e.target.value})} placeholder="Pérez" className={fieldCls("lastName")} style={fieldStyle("lastName")} />
                  <ErrMsg field="lastName" />
                </div>
              </div>
              <div>
                <FieldLabel>Correo electrónico *</FieldLabel>
                <input type="email" value={uForm.email} onChange={e => setUForm({...uForm, email: e.target.value})} placeholder="juan@correo.com" className={fieldCls("email")} style={fieldStyle("email")} />
                <ErrMsg field="email" />
              </div>
              <div>
                <FieldLabel>Contraseña *</FieldLabel>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={uForm.password} onChange={e => setUForm({...uForm, password: e.target.value})} placeholder="Mínimo 6 caracteres" className={fieldCls("password") + " pr-11"} style={fieldStyle("password")} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
                  </button>
                </div>
                <ErrMsg field="password" />
              </div>
              <div>
                <FieldLabel>Confirmar contraseña *</FieldLabel>
                <input type="password" value={uForm.confirmPassword} onChange={e => setUForm({...uForm, confirmPassword: e.target.value})} placeholder="Repite la contraseña" className={fieldCls("confirmPassword")} style={fieldStyle("confirmPassword")} />
                <ErrMsg field="confirmPassword" />
              </div>
              <div>
                <FieldLabel>Ciudad / Localidad *</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                  <div className="px-3.5 py-3 rounded-xl text-sm font-medium" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: BG2, color: GREEN_D }}>
                    Bogotá
                  </div>
                  <select value={uForm.locality} onChange={e => setUForm({...uForm, locality: e.target.value})} className={fieldCls("locality")} style={fieldStyle("locality")}>
                    <option value="">Localidad</option>
                    {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <ErrMsg field="locality" />
              </div>
              <div className="flex items-start gap-3">
                <input type="checkbox" id="priv" checked={privacy} onChange={e => setPrivacy(e.target.checked)} className="mt-0.5 w-4 h-4 rounded" style={{ accentColor: GREEN }} />
                <label htmlFor="priv" className="text-xs leading-relaxed" style={{ color: TEXT_S }}>Acepto la política de privacidad y los términos de uso de Patitas Perdidas.</label>
              </div>
              <ErrMsg field="privacy" />
              <button type="submit" className="w-full py-3.5 rounded-2xl font-semibold text-white hover:opacity-90 transition-all" style={{ backgroundColor: GREEN }}>
                Crear cuenta
              </button>
            </form>
          )}

          {/* Foundation form */}
          {accountType === "foundation" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <FieldLabel>Nombre de la fundación *</FieldLabel>
                <input value={fForm.name} onChange={e => setFForm({...fForm, name: e.target.value})} placeholder="Ej: Patitas Felices Bogotá" className={fieldCls("name")} style={fieldStyle("name")} />
                <ErrMsg field="name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Tipo de fundación</FieldLabel>
                  <select value={fForm.type} onChange={e => setFForm({...fForm, type: e.target.value})} className={fieldCls("type")} style={fieldStyle("type")}>
                    {["Rescate y rehabilitación","Adopción responsable","Educación animal","Bienestar animal","Otro"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel>Nombre del responsable *</FieldLabel>
                  <input value={fForm.responsible} onChange={e => setFForm({...fForm, responsible: e.target.value})} placeholder="Tu nombre completo" className={fieldCls("responsible")} style={fieldStyle("responsible")} />
                  <ErrMsg field="responsible" />
                </div>
              </div>
              <div>
                <FieldLabel>NIT *</FieldLabel>
                <input value={fForm.nit} onChange={e => setFForm({...fForm, nit: e.target.value})} placeholder="900123456-1" className={fieldCls("nit")} style={fieldStyle("nit")} />
                <ErrMsg field="nit" />
              </div>
              <div>
                <FieldLabel>Correo electrónico *</FieldLabel>
                <input type="email" value={fForm.email} onChange={e => setFForm({...fForm, email: e.target.value})} placeholder="contacto@fundacion.com" className={fieldCls("email")} style={fieldStyle("email")} />
                <ErrMsg field="email" />
              </div>
              <div>
                <FieldLabel>Contraseña *</FieldLabel>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={fForm.password} onChange={e => setFForm({...fForm, password: e.target.value})} placeholder="Mínimo 6 caracteres" className={fieldCls("password") + " pr-11"} style={fieldStyle("password")} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
                  </button>
                </div>
                <ErrMsg field="password" />
              </div>
              <div>
                <FieldLabel>Confirmar contraseña *</FieldLabel>
                <input type="password" value={fForm.confirmPassword} onChange={e => setFForm({...fForm, confirmPassword: e.target.value})} placeholder="Repite la contraseña" className={fieldCls("confirmPassword")} style={fieldStyle("confirmPassword")} />
                <ErrMsg field="confirmPassword" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Teléfono *</FieldLabel>
                  <input type="tel" value={fForm.phone} onChange={e => setFForm({...fForm, phone: e.target.value})} placeholder="+57 310 000 0000" className={fieldCls("phone")} style={fieldStyle("phone")} />
                  <ErrMsg field="phone" />
                </div>
                <div>
                  <FieldLabel>Localidad *</FieldLabel>
                  <select value={fForm.locality} onChange={e => setFForm({...fForm, locality: e.target.value})} className={fieldCls("locality")} style={fieldStyle("locality")}>
                    <option value="">Selecciona</option>
                    {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <ErrMsg field="locality" />
                </div>
              </div>
              <div className="p-3 rounded-xl text-xs" style={{ backgroundColor: BG2, color: GREEN_D }}>
                <strong>Nota:</strong> Las fundaciones son revisadas antes de poder publicar adopciones y eventos. Tras el registro, tu estado inicial será <strong>"En revisión"</strong>.
              </div>
              <div className="flex items-start gap-3">
                <input type="checkbox" id="priv2" checked={privacy} onChange={e => setPrivacy(e.target.checked)} className="mt-0.5 w-4 h-4 rounded" style={{ accentColor: GREEN }} />
                <label htmlFor="priv2" className="text-xs leading-relaxed" style={{ color: TEXT_S }}>Acepto la política de privacidad y los términos de uso.</label>
              </div>
              <ErrMsg field="privacy" />
              <button type="submit" className="w-full py-3.5 rounded-2xl font-semibold text-white hover:opacity-90 transition-all" style={{ backgroundColor: GREEN }}>
                Crear cuenta de fundación
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-5">
          <span className="text-sm" style={{ color: TEXT_S }}>¿Ya tienes cuenta? </span>
          <button type="button" onClick={onLogin} className="text-sm font-semibold hover:opacity-60 transition-opacity" style={{ color: GREEN }}>Inicia sesión</button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
function ProfileScreen({
  userData, onBack, posts, foundations, favPosts, favFoundations, toggleFavPost, toggleFavFoundation,
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ email: userData.email || "", phone: userData.phone || "", locality: userData.locality || "", alias: userData.alias || "" });
  const [saved, setSaved] = useState(false);
  const [showDelete, setShowDelete]   = useState(false);
  const [showSuspend, setShowSuspend] = useState(false);
  const [suspendSent, setSuspendSent] = useState(false);
  const [profileTab, setProfileTab]   = useState("info");

  const info = [
    { label: "Nombres", val: userData.firstName },
    { label: "Apellidos", val: userData.lastName },
    { label: "Apodo", val: userData.alias || "—" },
    { label: "Fecha de nacimiento", val: userData.birthDate },
    { label: "Tipo de documento", val: userData.docType },
    { label: "Número de documento", val: userData.docNumber },
  ];

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      transition={{ type: "spring", damping: 26 }} className="min-h-screen" style={{ backgroundColor: BG }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <button onClick={onBack} className="text-sm mb-8 hover:opacity-60" style={{ color: GREEN }}>← Volver</button>

        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: BG2 }}>
            <User className="w-8 h-8" style={{ color: GREEN }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
              {userData.firstName} {userData.lastName}
            </h1>
            <p className="text-sm" style={{ color: TEXT_S }}>{userData.email}</p>
          </div>
        </div>

        {/* Profile tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-2xl" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          {[["info", "Mi perfil", <User className="w-3.5 h-3.5" key="u"/>], ["favoritos", "Mis favoritos", <Heart className="w-3.5 h-3.5" key="h"/>]].map(([tab, label, icon]) => (
            <button key={tab} onClick={() => setProfileTab(tab)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all"
              style={{
                backgroundColor: profileTab === tab ? WHITE : "transparent",
                color: profileTab === tab ? GREEN_D : TEXT_S,
                boxShadow: profileTab === tab ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}>
              {icon}{label}
            </button>
          ))}
        </div>

        {profileTab === "favoritos" && posts && foundations && (
          <FavoritesSection
            posts={posts} foundations={foundations}
            favPosts={favPosts ?? []} favFoundations={favFoundations ?? []}
            toggleFavPost={toggleFavPost ?? (() => {})}
            toggleFavFoundation={toggleFavFoundation ?? (() => {})}
          />
        )}

        {profileTab === "info" && <>
        {/* Read-only info */}
        <Card className="p-6 mb-4">
          <h2 className="font-bold mb-4" style={{ color: GREEN_D }}>Información personal</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {info.map(({ label, val }) => (
              <div key={label}>
                <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: TEXT_S }}>{label}</p>
                <p className="text-sm font-medium" style={{ color: TEXT }}>{val}</p>
              </div>
            ))}
          </div>
          <p className="text-xs mt-4" style={{ color: TEXT_S }}>Estos campos no son modificables por seguridad.</p>
        </Card>

        {/* Editable info */}
        <Card className="p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ color: GREEN_D }}>Información de contacto</h2>
            <button onClick={() => setEditing(!editing)} className="text-sm font-semibold transition-opacity hover:opacity-60" style={{ color: GREEN }}>
              {editing ? "Cancelar" : "Editar"}
            </button>
          </div>
          {editing ? (
            <div className="space-y-4">
              {[
                { label: "Correo electrónico", key: "email", type: "email" },
                { label: "Teléfono", key: "phone", type: "tel" },
                { label: "Apodo", key: "alias", type: "text" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <FieldLabel>{label}</FieldLabel>
                  <Input type={type} value={form[key]} onChange={v => setForm({...form, [key]: v})} />
                </div>
              ))}
              <div>
                <FieldLabel>Localidad</FieldLabel>
                <select value={form.locality} onChange={e => setForm({...form, locality: e.target.value})}
                  className="w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE }}>
                  {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <button onClick={() => { setSaved(true); setEditing(false); setTimeout(() => setSaved(false), 2000); }}
                className="w-full py-3 rounded-xl font-semibold text-white transition-all" style={{ backgroundColor: saved ? "#22C55E" : GREEN }}>
                {saved ? "✓ Guardado" : "Guardar cambios"}
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: "Correo", val: form.email },
                { label: "Teléfono", val: form.phone },
                { label: "Localidad", val: form.locality },
                { label: "Apodo", val: form.alias || "—" },
              ].map(({ label, val }) => (
                <div key={label}>
                  <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: TEXT_S }}>{label}</p>
                  <p className="text-sm font-medium" style={{ color: TEXT }}>{val}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Danger zone — Suspend */}
        <Card className="p-6">
          <h2 className="font-bold mb-2" style={{ color: TERRA_D }}>Zona de cuenta</h2>
          <p className="text-sm mb-4" style={{ color: TEXT_S }}>
            Suspender tu cuenta desactivará tu acceso temporalmente. Podrás reactivarla en cualquier momento contactando al equipo de soporte.
          </p>
          <button onClick={() => setShowSuspend(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: ERR_BG, color: TERRA_D }}>
            <UserX className="w-4 h-4" />Suspender mi cuenta
          </button>
        </Card>
        </> }
      </div>

      {/* Suspend modal */}
      <AnimatePresence>
        {showSuspend && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="max-w-sm w-full rounded-3xl p-8 shadow-2xl" style={{ backgroundColor: WHITE }}>

              {suspendSent ? (
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3" style={{ color: GREEN }} />
                  <h3 className="text-xl font-bold mb-2" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                    Cuenta suspendida
                  </h3>
                  <p className="text-sm mb-5" style={{ color: TEXT_S }}>
                    Tu cuenta ha sido suspendida. Tu sesión se cerrará. Para reactivarla, inicia sesión y sigue el proceso de reactivación.
                  </p>
                  <button onClick={() => { setShowSuspend(false); onBack(); }}
                    className="w-full py-3 rounded-xl font-semibold text-white" style={{ backgroundColor: GREEN }}>
                    Cerrar sesión
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: ERR_BG }}>
                      <UserX className="w-5 h-5" style={{ color: TERRA }} />
                    </div>
                    <h3 className="text-xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                      ¿Suspender cuenta?
                    </h3>
                  </div>
                  <p className="text-sm mb-6 leading-relaxed" style={{ color: TEXT_S }}>
                    Tu cuenta quedará inactiva temporalmente. No podrás iniciar sesión hasta que la reactivación sea aprobada por el equipo administrativo.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowSuspend(false)}
                      className="flex-1 py-3 rounded-xl font-semibold transition-all"
                      style={{ border: `1.5px solid ${BORDER}`, color: TEXT }}>
                      Cancelar
                    </button>
                    <button onClick={() => setSuspendSent(true)}
                      className="flex-1 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
                      style={{ backgroundColor: TERRA }}>
                      Sí, suspender
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Register Screen ──────────────────────────────────────────────────────────
function RegisterScreen({ onRegister, onLogin, onBack, accountType, setAccountType }) {
  const [errors, setErrors] = useState({});

  // Simplified user form
  const [uForm, setUForm] = useState({ firstName:"", lastName:"", email:"", password:"", confirmPassword:"", locality:"" });
  // Foundation form (unchanged)
  const [fForm, setFForm] = useState({ name:"", type:"Rescate y rehabilitación", responsible:"", nit:"", email:"", password:"", confirmPassword:"", phone:"", locality:"" });
  const [showPass, setShowPass] = useState(false);
  const [privacy, setPrivacy] = useState(false);

  const validateUser = () => {
    const e = {};
    if (!uForm.firstName.trim()) e.firstName = "El nombre es obligatorio.";
    if (!uForm.lastName.trim())  e.lastName  = "El apellido es obligatorio.";
    if (!uForm.email.trim())     e.email     = "El correo es obligatorio.";
    if (uForm.password.length < 6) e.password = "Mínimo 6 caracteres.";
    if (uForm.confirmPassword !== uForm.password) e.confirmPassword = "Las contraseñas no coinciden.";
    if (!uForm.locality) e.locality = "Selecciona tu localidad.";
    if (!privacy) e.privacy = "Debes aceptar la política de privacidad.";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const validateFoundation = () => {
    const e = {};
    if (!fForm.name.trim()) e.name = "El nombre es obligatorio.";
    if (!fForm.responsible.trim()) e.responsible = "El responsable es obligatorio.";
    if (!fForm.nit.trim())  e.nit  = "El NIT es obligatorio.";
    if (!fForm.email.trim()) e.email = "El correo es obligatorio.";
    if (fForm.password.length < 6) e.password = "Mínimo 6 caracteres.";
    if (fForm.confirmPassword !== fForm.password) e.confirmPassword = "Las contraseñas no coinciden.";
    if (!fForm.phone.trim()) e.phone = "El teléfono es obligatorio.";
    if (!fForm.locality) e.locality = "Selecciona la localidad.";
    if (!privacy) e.privacy = "Debes aceptar la política de privacidad.";
    setErrors(e); return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (accountType === "foundation" && !validateFoundation()) return;
    if (accountType === "user" && !validateUser()) return;
    onRegister(accountType, accountType === "user" ? uForm : fForm);
  };

  const ErrMsg = ({ field }) => errors[field] ? (
    <p className="text-xs mt-1 flex items-center gap-1" style={{ color: ERR_TEXT }}><AlertCircle className="w-3 h-3" />{errors[field]}</p>
  ) : null;

  const fieldCls = (_field) => `w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none`;
  const fieldStyle = (field) => ({ border: `1.5px solid ${errors[field] ? ERR_TEXT : BORDER}`, backgroundColor: WHITE, color: TEXT });

  return (
    <motion.div key="register" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
      transition={{ type: "spring", damping: 28, stiffness: 280 }}
      className="min-h-screen flex items-center justify-center p-6" style={{ backgroundColor: BG }}>
      <div className="max-w-lg w-full">
        <button onClick={onBack} className="text-sm mb-6 hover:opacity-60 transition-opacity" style={{ color: GREEN }}>← Volver</button>

        {/* Type toggle */}
        <div className="flex rounded-2xl p-1 mb-7" style={{ backgroundColor: `${TEXT}08` }}>
          {["user", "foundation"].map(t => (
            <button key={t} type="button" onClick={() => { setAccountType(t); setErrors({}); }}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all"
              style={{ backgroundColor: accountType === t ? WHITE : "transparent", color: accountType === t ? GREEN_D : TEXT_S, boxShadow: accountType === t ? "0 2px 8px rgba(0,0,0,0.08)" : "none" }}>
              {t === "user" ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
              {t === "user" ? "Persona" : "Fundación"}
            </button>
          ))}
        </div>

        <div className="mb-6">
          <h1 className="text-3xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Crear cuenta</h1>
          <p className="text-sm mt-1" style={{ color: TEXT_S }}>
            {accountType === "foundation" ? "Registro de fundación — Estado inicial: En revisión" : "Únete a la comunidad de Patitas Perdidas"}
          </p>
        </div>

        <div className="bg-white rounded-2xl p-8 shadow-sm" style={{ border: `1px solid ${BORDER}` }}>
          {/* Simplified user form (single step) */}
          {accountType === "user" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Nombre *</FieldLabel>
                  <input value={uForm.firstName} onChange={e => setUForm({...uForm, firstName: e.target.value})} placeholder="Juan" className={fieldCls("firstName")} style={fieldStyle("firstName")} />
                  <ErrMsg field="firstName" />
                </div>
                <div>
                  <FieldLabel>Apellido *</FieldLabel>
                  <input value={uForm.lastName} onChange={e => setUForm({...uForm, lastName: e.target.value})} placeholder="Pérez" className={fieldCls("lastName")} style={fieldStyle("lastName")} />
                  <ErrMsg field="lastName" />
                </div>
              </div>
              <div>
                <FieldLabel>Correo electrónico *</FieldLabel>
                <input type="email" value={uForm.email} onChange={e => setUForm({...uForm, email: e.target.value})} placeholder="juan@correo.com" className={fieldCls("email")} style={fieldStyle("email")} />
                <ErrMsg field="email" />
              </div>
              <div>
                <FieldLabel>Contraseña *</FieldLabel>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={uForm.password} onChange={e => setUForm({...uForm, password: e.target.value})} placeholder="Mínimo 6 caracteres" className={fieldCls("password") + " pr-11"} style={fieldStyle("password")} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
                  </button>
                </div>
                <ErrMsg field="password" />
              </div>
              <div>
                <FieldLabel>Confirmar contraseña *</FieldLabel>
                <input type="password" value={uForm.confirmPassword} onChange={e => setUForm({...uForm, confirmPassword: e.target.value})} placeholder="Repite la contraseña" className={fieldCls("confirmPassword")} style={fieldStyle("confirmPassword")} />
                <ErrMsg field="confirmPassword" />
              </div>
              <div>
                <FieldLabel>Ciudad / Localidad *</FieldLabel>
                <div className="grid grid-cols-2 gap-3">
                  <div className="px-3.5 py-3 rounded-xl text-sm font-medium" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: BG2, color: GREEN_D }}>
                    Bogotá
                  </div>
                  <select value={uForm.locality} onChange={e => setUForm({...uForm, locality: e.target.value})} className={fieldCls("locality")} style={fieldStyle("locality")}>
                    <option value="">Localidad</option>
                    {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <ErrMsg field="locality" />
              </div>
              <div className="flex items-start gap-3">
                <input type="checkbox" id="priv" checked={privacy} onChange={e => setPrivacy(e.target.checked)} className="mt-0.5 w-4 h-4 rounded" style={{ accentColor: GREEN }} />
                <label htmlFor="priv" className="text-xs leading-relaxed" style={{ color: TEXT_S }}>Acepto la política de privacidad y los términos de uso de Patitas Perdidas.</label>
              </div>
              <ErrMsg field="privacy" />
              <button type="submit" className="w-full py-3.5 rounded-2xl font-semibold text-white hover:opacity-90 transition-all" style={{ backgroundColor: GREEN }}>
                Crear cuenta
              </button>
            </form>
          )}

          {/* Foundation form */}
          {accountType === "foundation" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <FieldLabel>Nombre de la fundación *</FieldLabel>
                <input value={fForm.name} onChange={e => setFForm({...fForm, name: e.target.value})} placeholder="Ej: Patitas Felices Bogotá" className={fieldCls("name")} style={fieldStyle("name")} />
                <ErrMsg field="name" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Tipo de fundación</FieldLabel>
                  <select value={fForm.type} onChange={e => setFForm({...fForm, type: e.target.value})} className={fieldCls("type")} style={fieldStyle("type")}>
                    {["Rescate y rehabilitación","Adopción responsable","Educación animal","Bienestar animal","Otro"].map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <FieldLabel>Nombre del responsable *</FieldLabel>
                  <input value={fForm.responsible} onChange={e => setFForm({...fForm, responsible: e.target.value})} placeholder="Tu nombre completo" className={fieldCls("responsible")} style={fieldStyle("responsible")} />
                  <ErrMsg field="responsible" />
                </div>
              </div>
              <div>
                <FieldLabel>NIT *</FieldLabel>
                <input value={fForm.nit} onChange={e => setFForm({...fForm, nit: e.target.value})} placeholder="900123456-1" className={fieldCls("nit")} style={fieldStyle("nit")} />
                <ErrMsg field="nit" />
              </div>
              <div>
                <FieldLabel>Correo electrónico *</FieldLabel>
                <input type="email" value={fForm.email} onChange={e => setFForm({...fForm, email: e.target.value})} placeholder="contacto@fundacion.com" className={fieldCls("email")} style={fieldStyle("email")} />
                <ErrMsg field="email" />
              </div>
              <div>
                <FieldLabel>Contraseña *</FieldLabel>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={fForm.password} onChange={e => setFForm({...fForm, password: e.target.value})} placeholder="Mínimo 6 caracteres" className={fieldCls("password") + " pr-11"} style={fieldStyle("password")} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3.5 top-1/2 -translate-y-1/2">
                    {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
                  </button>
                </div>
                <ErrMsg field="password" />
              </div>
              <div>
                <FieldLabel>Confirmar contraseña *</FieldLabel>
                <input type="password" value={fForm.confirmPassword} onChange={e => setFForm({...fForm, confirmPassword: e.target.value})} placeholder="Repite la contraseña" className={fieldCls("confirmPassword")} style={fieldStyle("confirmPassword")} />
                <ErrMsg field="confirmPassword" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <FieldLabel>Teléfono *</FieldLabel>
                  <input type="tel" value={fForm.phone} onChange={e => setFForm({...fForm, phone: e.target.value})} placeholder="+57 310 000 0000" className={fieldCls("phone")} style={fieldStyle("phone")} />
                  <ErrMsg field="phone" />
                </div>
                <div>
                  <FieldLabel>Localidad *</FieldLabel>
                  <select value={fForm.locality} onChange={e => setFForm({...fForm, locality: e.target.value})} className={fieldCls("locality")} style={fieldStyle("locality")}>
                    <option value="">Selecciona</option>
                    {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                  <ErrMsg field="locality" />
                </div>
              </div>
              <div className="p-3 rounded-xl text-xs" style={{ backgroundColor: BG2, color: GREEN_D }}>
                <strong>Nota:</strong> Las fundaciones son revisadas antes de poder publicar adopciones y eventos. Tras el registro, tu estado inicial será <strong>"En revisión"</strong>.
              </div>
              <div className="flex items-start gap-3">
                <input type="checkbox" id="priv2" checked={privacy} onChange={e => setPrivacy(e.target.checked)} className="mt-0.5 w-4 h-4 rounded" style={{ accentColor: GREEN }} />
                <label htmlFor="priv2" className="text-xs leading-relaxed" style={{ color: TEXT_S }}>Acepto la política de privacidad y los términos de uso.</label>
              </div>
              <ErrMsg field="privacy" />
              <button type="submit" className="w-full py-3.5 rounded-2xl font-semibold text-white hover:opacity-90 transition-all" style={{ backgroundColor: GREEN }}>
                Crear cuenta de fundación
              </button>
            </form>
          )}
        </div>

        <div className="text-center mt-5">
          <span className="text-sm" style={{ color: TEXT_S }}>¿Ya tienes cuenta? </span>
          <button type="button" onClick={onLogin} className="text-sm font-semibold hover:opacity-60 transition-opacity" style={{ color: GREEN }}>Inicia sesión</button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Profile Screen ───────────────────────────────────────────────────────────
function ProfileScreen({
  userData, onBack, posts, foundations, favPosts, favFoundations, toggleFavPost, toggleFavFoundation,
}) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ email: userData.email || "", phone: userData.phone || "", locality: userData.locality || "", alias: userData.alias || "" });
  const [saved, setSaved] = useState(false);
  const [showDelete, setShowDelete]   = useState(false);
  const [showSuspend, setShowSuspend] = useState(false);
  const [suspendSent, setSuspendSent] = useState(false);
  const [profileTab, setProfileTab]   = useState("info");

  const info = [
    { label: "Nombres", val: userData.firstName },
    { label: "Apellidos", val: userData.lastName },
    { label: "Apodo", val: userData.alias || "—" },
    { label: "Fecha de nacimiento", val: userData.birthDate },
    { label: "Tipo de documento", val: userData.docType },
    { label: "Número de documento", val: userData.docNumber },
  ];

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      transition={{ type: "spring", damping: 26 }} className="min-h-screen" style={{ backgroundColor: BG }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <button onClick={onBack} className="text-sm mb-8 hover:opacity-60" style={{ color: GREEN }}>← Volver</button>

        {/* Avatar + name */}
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center" style={{ backgroundColor: BG2 }}>
            <User className="w-8 h-8" style={{ color: GREEN }} />
          </div>
          <div>
            <h1 className="text-2xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
              {userData.firstName} {userData.lastName}
            </h1>
            <p className="text-sm" style={{ color: TEXT_S }}>{userData.email}</p>
          </div>
        </div>

        {/* Profile tabs */}
        <div className="flex gap-1 mb-6 p-1 rounded-2xl" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          {[["info", "Mi perfil", <User className="w-3.5 h-3.5" key="u"/>], ["favoritos", "Mis favoritos", <Heart className="w-3.5 h-3.5" key="h"/>]].map(([tab, label, icon]) => (
            <button key={tab} onClick={() => setProfileTab(tab)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all"
              style={{
                backgroundColor: profileTab === tab ? WHITE : "transparent",
                color: profileTab === tab ? GREEN_D : TEXT_S,
                boxShadow: profileTab === tab ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
              }}>
              {icon}{label}
            </button>
          ))}
        </div>

        {profileTab === "favoritos" && posts && foundations && (
          <FavoritesSection
            posts={posts} foundations={foundations}
            favPosts={favPosts ?? []} favFoundations={favFoundations ?? []}
            toggleFavPost={toggleFavPost ?? (() => {})}
            toggleFavFoundation={toggleFavFoundation ?? (() => {})}
          />
        )}

        {profileTab === "info" && <>
        {/* Read-only info */}
        <Card className="p-6 mb-4">
          <h2 className="font-bold mb-4" style={{ color: GREEN_D }}>Información personal</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            {info.map(({ label, val }) => (
              <div key={label}>
                <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: TEXT_S }}>{label}</p>
                <p className="text-sm font-medium" style={{ color: TEXT }}>{val}</p>
              </div>
            ))}
          </div>
          <p className="text-xs mt-4" style={{ color: TEXT_S }}>Estos campos no son modificables por seguridad.</p>
        </Card>

        {/* Editable info */}
        <Card className="p-6 mb-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold" style={{ color: GREEN_D }}>Información de contacto</h2>
            <button onClick={() => setEditing(!editing)} className="text-sm font-semibold transition-opacity hover:opacity-60" style={{ color: GREEN }}>
              {editing ? "Cancelar" : "Editar"}
            </button>
          </div>
          {editing ? (
            <div className="space-y-4">
              {[
                { label: "Correo electrónico", key: "email", type: "email" },
                { label: "Teléfono", key: "phone", type: "tel" },
                { label: "Apodo", key: "alias", type: "text" },
              ].map(({ label, key, type }) => (
                <div key={key}>
                  <FieldLabel>{label}</FieldLabel>
                  <Input type={type} value={form[key]} onChange={v => setForm({...form, [key]: v})} />
                </div>
              ))}
              <div>
                <FieldLabel>Localidad</FieldLabel>
                <select value={form.locality} onChange={e => setForm({...form, locality: e.target.value})}
                  className="w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE }}>
                  {BOGOTA_LOCALIDADES.map(l => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <button onClick={() => { setSaved(true); setEditing(false); setTimeout(() => setSaved(false), 2000); }}
                className="w-full py-3 rounded-xl font-semibold text-white transition-all" style={{ backgroundColor: saved ? "#22C55E" : GREEN }}>
                {saved ? "✓ Guardado" : "Guardar cambios"}
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                { label: "Correo", val: form.email },
                { label: "Teléfono", val: form.phone },
                { label: "Localidad", val: form.locality },
                { label: "Apodo", val: form.alias || "—" },
              ].map(({ label, val }) => (
                <div key={label}>
                  <p className="text-xs font-semibold tracking-wider uppercase mb-1" style={{ color: TEXT_S }}>{label}</p>
                  <p className="text-sm font-medium" style={{ color: TEXT }}>{val}</p>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Danger zone — Suspend */}
        <Card className="p-6">
          <h2 className="font-bold mb-2" style={{ color: TERRA_D }}>Zona de cuenta</h2>
          <p className="text-sm mb-4" style={{ color: TEXT_S }}>
            Suspender tu cuenta desactivará tu acceso temporalmente. Podrás reactivarla en cualquier momento contactando al equipo de soporte.
          </p>
          <button onClick={() => setShowSuspend(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:opacity-90"
            style={{ backgroundColor: ERR_BG, color: TERRA_D }}>
            <UserX className="w-4 h-4" />Suspender mi cuenta
          </button>
        </Card>
        </> }
      </div>

      {/* Suspend modal */}
      <AnimatePresence>
        {showSuspend && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backgroundColor: "rgba(0,0,0,0.55)" }}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="max-w-sm w-full rounded-3xl p-8 shadow-2xl" style={{ backgroundColor: WHITE }}>

              {suspendSent ? (
                <div className="text-center">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3" style={{ color: GREEN }} />
                  <h3 className="text-xl font-bold mb-2" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                    Cuenta suspendida
                  </h3>
                  <p className="text-sm mb-5" style={{ color: TEXT_S }}>
                    Tu cuenta ha sido suspendida. Tu sesión se cerrará. Para reactivarla, inicia sesión y sigue el proceso de reactivación.
                  </p>
                  <button onClick={() => { setShowSuspend(false); onBack(); }}
                    className="w-full py-3 rounded-xl font-semibold text-white" style={{ backgroundColor: GREEN }}>
                    Cerrar sesión
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: ERR_BG }}>
                      <UserX className="w-5 h-5" style={{ color: TERRA }} />
                    </div>
                    <h3 className="text-xl font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                      ¿Suspender cuenta?
                    </h3>
                  </div>
                  <p className="text-sm mb-6 leading-relaxed" style={{ color: TEXT_S }}>
                    Tu cuenta quedará inactiva temporalmente. No podrás iniciar sesión hasta que la reactivación sea aprobada por el equipo administrativo.
                  </p>
                  <div className="flex gap-3">
                    <button onClick={() => setShowSuspend(false)}
                      className="flex-1 py-3 rounded-xl font-semibold transition-all"
                      style={{ border: `1.5px solid ${BORDER}`, color: TEXT }}>
                      Cancelar
                    </button>
                    <button onClick={() => setSuspendSent(true)}
                      className="flex-1 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90"
                      style={{ backgroundColor: TERRA }}>
                      Sí, suspender
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── My Posts Screen ──────────────────────────────────────────────────────────
function MyPostsScreen({ posts, onBack, onEdit }) {
  const myPosts = posts.filter(p => !p.foundationId); // simplified: show non-foundation posts as "mine"

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
      className="min-h-screen" style={{ backgroundColor: BG }}>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <button onClick={onBack} className="text-sm mb-8 hover:opacity-60" style={{ color: GREEN }}>← Volver</button>
        <h1 className="text-2xl font-bold mb-6" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Mis publicaciones</h1>
        {myPosts.length > 0 ? (
          <div className="space-y-4">
            {myPosts.map(p => (
              <Card key={p.id} className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge status={p.status} />
                      <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: BG2, color: GREEN_D }}>
                        {p.type === "lost" ? "Perdida" : p.type === "adoption" ? "Adopción" : "Evento"}
                      </span>
                    </div>
                    <h3 className="font-bold mb-1" style={{ color: TEXT }}>{p.title}</h3>
                    <p className="text-sm line-clamp-1" style={{ color: TEXT_S }}>{p.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs" style={{ color: TEXT_S }}>
                      <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{p.location}</span>
                      <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{p.date}</span>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {p.type === "lost" && p.status === "active" && (
                      <button className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all hover:opacity-90" style={{ backgroundColor: BG2, color: GREEN }}>
                        <CheckCheck className="w-3.5 h-3.5 inline mr-1" />Marcar encontrada
                      </button>
                    )}
                    <button className="text-xs px-3 py-1.5 rounded-lg font-semibold transition-all hover:opacity-90" style={{ backgroundColor: BG2, color: TEXT_S }}>
                      <Edit className="w-3.5 h-3.5 inline mr-1" />Editar
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState icon={<FileText className="w-8 h-8" />} title="No tienes publicaciones" desc="Crea tu primer reporte o publicación de adopción." />
        )}
      </div>
    </motion.div>
  );
}

// ─── Foundation Dashboard (Tenant) ────────────────────────────────────────────
function FoundationDashboard({ foundationData, posts, onBack, onLogout }) {
  const [tab, setTab] = useState("dashboard");

  const myPosts = posts.filter(p => p.foundationId === foundationData.id);
  const myAdoptions = myPosts.filter(p => p.type === "adoption");
  const myEvents = myPosts.filter(p => p.type === "event");
  const myLost = myPosts.filter(p => p.type === "lost");

  const TABS = [
    { id: "dashboard",  label: "Resumen",     icon: <BarChart2 className="w-4 h-4" /> },
    { id: "mascotas",   label: "Mascotas",    icon: <PawPrint className="w-4 h-4" /> },
    { id: "adopciones", label: "Adopciones",  icon: <HandHeart className="w-4 h-4" /> },
    { id: "donaciones", label: "Donaciones",  icon: <CreditCard className="w-4 h-4" /> },
    { id: "eventos",    label: "Eventos",     icon: <Megaphone className="w-4 h-4" /> },
  ];

  const kpis = [
    { label: "Mascotas publicadas", val: myPosts.length, icon: <PawPrint className="w-5 h-5" />, color: GREEN },
    { label: "En adopción",         val: myAdoptions.length, icon: <HandHeart className="w-5 h-5" />, color: TERRA },
    { label: "Eventos activos",     val: myEvents.filter(e => e.status === "active").length, icon: <Megaphone className="w-5 h-5" />, color: "#7C5CBF" },
    { label: "Adoptadas con éxito", val: myAdoptions.filter(p => p.status === "adopted").length, icon: <CheckCircle2 className="w-5 h-5" />, color: "#0EA5E9" },
  ];

  const chartData = [
    { label: "Adopción", value: myAdoptions.length },
    { label: "Perdidas", value: myLost.length },
    { label: "Eventos",  value: myEvents.length },
  ];

  const initials = (foundationData.name || "FD").split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col" style={{ backgroundColor: BG }}>

      {/* Header */}
      <header className="sticky top-0 z-20 shadow-sm" style={{ backgroundColor: GREEN_D }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shrink-0"
              style={{ backgroundColor: "rgba(255,255,255,0.2)", color: WHITE }}>
              {initials}
            </div>
            <div>
              <p className="text-xs font-semibold" style={{ color: "rgba(255,255,255,0.65)" }}>
                Panel de Administración
              </p>
              <p className="text-sm font-bold text-white leading-tight">
                {foundationData.name || "Mi Fundación"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-semibold"
              style={{ backgroundColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.85)" }}>
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 inline-block" />Tenant activo
            </span>
            <button onClick={onLogout}
              className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-xl font-semibold transition-all hover:opacity-80"
              style={{ backgroundColor: "rgba(255,255,255,0.12)", color: WHITE }}>
              <LogOut className="w-3.5 h-3.5" />Salir
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex gap-0.5 overflow-x-auto pb-0" style={{ borderTop: "1px solid rgba(255,255,255,0.1)" }}>
          {TABS.map(({ id, label, icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold whitespace-nowrap transition-all"
              style={{
                color: tab === id ? WHITE : "rgba(255,255,255,0.55)",
                borderBottom: tab === id ? `2px solid ${WHITE}` : "2px solid transparent",
              }}>
              {icon}{label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-8 w-full">
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

            {/* Dashboard */}
            {tab === "dashboard" && (
              <div>
                <div className="mb-6">
                  <h1 className="text-2xl font-bold" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                    Bienvenida, {foundationData.responsible?.split(" ")[0] || "equipo"} 👋
                  </h1>
                  <p className="text-sm mt-1" style={{ color: TEXT_S }}>
                    Aquí tienes el resumen de actividad de <strong>{foundationData.name}</strong>
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                  {kpis.map(({ label, val, icon, color }, i) => (
                    <Card key={i} className="p-5">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 text-white"
                        style={{ backgroundColor: color }}>
                        {icon}
                      </div>
                      <p className="text-3xl font-bold" style={{ color: GREEN_D }}>{val}</p>
                      <p className="text-xs mt-1" style={{ color: TEXT_S }}>{label}</p>
                    </Card>
                  ))}
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <Card className="p-6">
                    <h3 className="font-bold mb-4" style={{ color: TEXT }}>Publicaciones por tipo</h3>
                    <div style={{ height: 200 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                          <XAxis dataKey="label" tick={{ fontSize: 11, fill: TEXT_S }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: TEXT_S }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={{ borderRadius: 12, border: `1px solid ${BORDER}` }} />
                          <Bar dataKey="value" name="Total" fill={GREEN} radius={[6, 6, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </Card>

                  <Card className="p-6">
                    <h3 className="font-bold mb-4" style={{ color: TEXT }}>Información de la fundación</h3>
                    <div className="space-y-3">
                      {[
                        { label: "Tipo", val: foundationData.type || "—" },
                        { label: "NIT", val: foundationData.nit || "—" },
                        { label: "Localidad", val: foundationData.locality || "—" },
                        { label: "Responsable", val: foundationData.responsible || "—" },
                        { label: "Estado", val: foundationData.status === "active" ? "Activa ✓" : "En revisión" },
                      ].map(({ label, val }, i) => (
                        <div key={i} className="flex justify-between py-2" style={{ borderBottom: `1px solid ${BORDER}` }}>
                          <span className="text-sm" style={{ color: TEXT_S }}>{label}</span>
                          <span className="text-sm font-semibold" style={{ color: TEXT }}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              </div>
            )}

            {/* Mascotas */}
            {tab === "mascotas" && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                  Mascotas de {foundationData.name} ({myPosts.filter(p => p.type !== "event").length})
                </h2>
                {myPosts.filter(p => p.type !== "event").length === 0 ? (
                  <EmptyState icon={<PawPrint className="w-8 h-8" />} title="Sin publicaciones aún"
                    desc="Las mascotas que publiques aparecerán aquí." />
                ) : (
                  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                    {myPosts.filter(p => p.type !== "event").map(p => (
                      <Card key={p.id} className="overflow-hidden">
                        {p.photo && <img src={p.photo} alt={p.title} className="w-full h-36 object-cover" />}
                        <div className="p-4">
                          <p className="font-bold text-sm" style={{ color: TEXT }}>{p.title}</p>
                          <p className="text-xs mt-1 capitalize" style={{ color: TEXT_S }}>
                            {p.type} · {p.status}
                          </p>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Adopciones */}
            {tab === "adopciones" && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                  Solicitudes de adopción ({myAdoptions.length})
                </h2>
                {myAdoptions.length === 0 ? (
                  <EmptyState icon={<HandHeart className="w-8 h-8" />} title="Sin solicitudes"
                    desc="Las solicitudes de adopción aparecerán aquí." />
                ) : (
                  <Card className="overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr style={{ backgroundColor: BG2, borderBottom: `1px solid ${BORDER}` }}>
                          {["Mascota", "Estado", "Publicado"].map(h => (
                            <th key={h} className="text-left px-4 py-3 text-xs font-bold uppercase tracking-wider" style={{ color: TEXT_S }}>{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {myAdoptions.map((p, i) => (
                          <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                            <td className="px-4 py-3 text-sm font-medium" style={{ color: TEXT }}>{p.title}</td>
                            <td className="px-4 py-3"><Badge status={p.status} /></td>
                            <td className="px-4 py-3 text-sm" style={{ color: TEXT_S }}>{p.date}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </Card>
                )}
              </div>
            )}

            {/* Donaciones */}
            {tab === "donaciones" && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                  Donaciones recibidas
                </h2>
                <div className="grid sm:grid-cols-3 gap-4 mb-6">
                  {[
                    { label: "Total recibido", val: "$1.250.000", icon: <CreditCard className="w-5 h-5" /> },
                    { label: "Este mes", val: "$320.000", icon: <TrendingUp className="w-5 h-5" /> },
                    { label: "Donantes únicos", val: "28", icon: <Users className="w-5 h-5" /> },
                  ].map(({ label, val, icon }, i) => (
                    <Card key={i} className="p-5 flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white" style={{ backgroundColor: GREEN }}>
                        {icon}
                      </div>
                      <div>
                        <p className="text-xl font-bold" style={{ color: GREEN_D }}>{val}</p>
                        <p className="text-xs" style={{ color: TEXT_S }}>{label}</p>
                      </div>
                    </Card>
                  ))}
                </div>
                <EmptyState icon={<CreditCard className="w-8 h-8" />} title="Historial de donaciones"
                  desc="Los movimientos reales aparecerán una vez integres la pasarela de pagos." />
              </div>
            )}

            {/* Eventos */}
            {tab === "eventos" && (
              <div>
                <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>
                  Eventos de {foundationData.name} ({myEvents.length})
                </h2>
                {myEvents.length === 0 ? (
                  <EmptyState icon={<Megaphone className="w-8 h-8" />} title="Sin eventos publicados"
                    desc="Los eventos que crees aparecerán aquí." />
                ) : (
                  <div className="space-y-4">
                    {myEvents.map((e, i) => (
                      <Card key={i} className="p-5 flex items-center gap-4">
                        {e.photo && <img src={e.photo} alt={e.title} className="w-16 h-16 rounded-xl object-cover shrink-0" />}
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm" style={{ color: TEXT }}>{e.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>{e.location} · {e.date}</p>
                        </div>
                        <Badge status={e.status} />
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

          </motion.div>
        </AnimatePresence>
      </main>
    </motion.div>
  );
}

// ─── Admin Panel ──────────────────────────────────────────────────────────────
function AdminPanel({ posts, users, foundations, onBack }) {
  const [tab, setTab] = useState("dashboard");
  const [search, setSearch] = useState("");

  const TABS = [
    { id: "dashboard",    label: "Dashboard",       icon: <BarChart2 className="w-4 h-4" /> },
    { id: "clientes",     label: "Clientes",        icon: <Users className="w-4 h-4" /> },
    { id: "fundaciones",  label: "Fundaciones",     icon: <Building2 className="w-4 h-4" /> },
    { id: "perdidas",     label: "Mascotas perdidas",icon: <PawPrint className="w-4 h-4" /> },
    { id: "adopciones",   label: "Adopciones",      icon: <HandHeart className="w-4 h-4" /> },
    { id: "eventos",      label: "Eventos",          icon: <Megaphone className="w-4 h-4" /> },
    { id: "reportes",       label: "Reportes",           icon: <AlertCircle className="w-4 h-4" /> },
    { id: "reactivaciones", label: "Reactivaciones",     icon: <UserCheck className="w-4 h-4" /> },
    { id: "stats",          label: "Estadísticas",       icon: <TrendingUp className="w-4 h-4" /> },
    { id: "config",         label: "Configuración",      icon: <Settings className="w-4 h-4" /> },
  ];

  const pendingFoundations = foundations.filter(f => f.status === "reviewing");

  const chartData = [
    { label: "Perdidas", value: posts.filter(p => p.type === "lost").length },
    { label: "Adopciones", value: posts.filter(p => p.type === "adoption").length },
    { label: "Eventos", value: posts.filter(p => p.type === "event").length },
    { label: "Encontradas", value: posts.filter(p => p.status === "found").length },
    { label: "Adoptadas", value: posts.filter(p => p.status === "adopted").length },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="min-h-screen flex flex-col" style={{ backgroundColor: BG }}>
      <header className="sticky top-0 z-20" style={{ backgroundColor: GREEN_D }}>
        <div className="px-6 py-3.5 flex items-center gap-3">
          <button onClick={onBack} className="text-white opacity-70 hover:opacity-100 text-sm mr-2">← Volver</button>
          <ShieldCheck className="w-5 h-5 text-white opacity-70" />
          <span className="font-bold text-sm text-white" style={{ fontFamily: "'Fraunces', serif" }}>Panel Administrativo</span>
          {pendingFoundations.length > 0 && (
            <span className="ml-2 px-2 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: TERRA, color: WHITE }}>
              {pendingFoundations.length} pendiente{pendingFoundations.length > 1 ? "s" : ""}
            </span>
          )}
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-56 shrink-0 py-6" style={{ backgroundColor: WHITE, borderRight: `1px solid ${BORDER}` }}>
          {TABS.map(({ id, label, icon }) => (
            <button key={id} onClick={() => setTab(id)}
              className="flex items-center gap-3 px-5 py-3 text-sm font-medium text-left transition-all"
              style={{ backgroundColor: tab === id ? BG2 : "transparent", color: tab === id ? GREEN_D : TEXT_S, borderRight: tab === id ? `3px solid ${GREEN}` : "3px solid transparent" }}>
              {icon}{label}
              {id === "fundaciones" && pendingFoundations.length > 0 && (
                <span className="ml-auto text-xs px-1.5 py-0.5 rounded-full" style={{ backgroundColor: TERRA, color: WHITE }}>{pendingFoundations.length}</span>
              )}
            </button>
          ))}
        </aside>

        {/* Mobile tabs */}
        <div className="md:hidden flex flex-wrap gap-1.5 px-4 py-3 border-b w-full" style={{ borderColor: BORDER, backgroundColor: WHITE }}>
          {TABS.map(({ id, label }) => (
            <button key={id} onClick={() => setTab(id)} className="px-3 py-1.5 rounded-full text-xs font-semibold transition-all"
              style={{ backgroundColor: tab === id ? GREEN : BG2, color: tab === id ? WHITE : TEXT_S }}>
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Dashboard */}
          {tab === "dashboard" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Control General</h2>
                <span className="text-xs px-3 py-1.5 rounded-full font-semibold" style={{ backgroundColor: `${GREEN}15`, color: GREEN }}>
                  Actualizado ahora
                </span>
              </div>

              {/* KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: "Total adopciones", val: posts.filter(p => p.type === "adoption").length, sub: `${posts.filter(p => p.status === "adopted").length} completadas`, color: GREEN, icon: <HandHeart className="w-5 h-5" /> },
                  { label: "Mascotas reportadas perdidas", val: posts.filter(p => p.type === "lost").length, sub: `${posts.filter(p => p.status === "active" && p.type === "lost").length} activas`, color: TERRA, icon: <PawPrint className="w-5 h-5" /> },
                  { label: "Solicitudes pendientes", val: pendingFoundations.length + 3, sub: `${pendingFoundations.length} fundaciones · 3 adopciones`, color: "#f59e0b", icon: <Clock className="w-5 h-5" /> },
                  { label: "Visitas domiciliarias", val: 7, sub: "Agendadas esta semana", color: "#6366f1", icon: <Home className="w-5 h-5" /> },
                ].map(({ label, val, sub, color, icon }, i) => (
                  <Card key={i} className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${color}15`, color }}>
                        {icon}
                      </div>
                      <span className="text-3xl font-bold" style={{ color, fontFamily: "'Fraunces', serif" }}>{val}</span>
                    </div>
                    <p className="text-sm font-semibold" style={{ color: TEXT }}>{label}</p>
                    <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>{sub}</p>
                  </Card>
                ))}
              </div>

              {/* Moderation Table */}
              <Card className="mb-6 overflow-hidden">
                <div className="px-5 py-4 flex items-center justify-between" style={{ borderBottom: `1px solid ${BORDER}` }}>
                  <h3 className="font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Moderación de publicaciones</h3>
                  <span className="text-xs px-2.5 py-1 rounded-full font-semibold" style={{ backgroundColor: `${TERRA}15`, color: TERRA }}>
                    {posts.filter(p => p.status === "pending" || p.type === "adoption").length} para revisar
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ backgroundColor: BG2, borderBottom: `1px solid ${BORDER}` }}>
                        {["Publicación","Tipo","Fecha","Estado","Acciones rápidas"].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold tracking-wider uppercase" style={{ color: TEXT_S }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {posts.slice(0, 6).map((p, i) => (
                        <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }} className="hover:bg-gray-50 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              {p.photo && <img src={p.photo} className="w-8 h-8 rounded-lg object-cover shrink-0" alt="" />}
                              <span className="text-sm font-medium line-clamp-1" style={{ color: TEXT }}>{p.title}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                              style={{ backgroundColor: p.type === "adoption" ? `${GREEN}15` : p.type === "lost" ? `${TERRA}12` : BG2, color: p.type === "adoption" ? GREEN_D : p.type === "lost" ? TERRA : TEXT_S }}>
                              {p.type === "lost" ? "Perdida" : p.type === "adoption" ? "Adopción" : "Evento"}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-xs" style={{ color: TEXT_S }}>{p.date}</td>
                          <td className="px-4 py-3"><Badge status={p.status} /></td>
                          <td className="px-4 py-3">
                            <div className="flex gap-1.5">
                              <button className="text-xs px-2.5 py-1 rounded-lg font-semibold text-white transition-opacity hover:opacity-80" style={{ backgroundColor: GREEN }}>Aprobar</button>
                              <button className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-opacity hover:opacity-80" style={{ backgroundColor: ERR_BG, color: TERRA_D }}>Rechazar</button>
                              <button className="text-xs px-2.5 py-1 rounded-lg font-semibold transition-opacity hover:opacity-80" style={{ backgroundColor: BG2, color: TEXT_S }}>Suspender</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>

              {pendingFoundations.length > 0 && (
                <Card className="p-5 mb-6">
                  <h3 className="font-bold mb-4" style={{ color: TERRA_D }}>Fundaciones pendientes de aprobación ({pendingFoundations.length})</h3>
                  <div className="space-y-3">
                    {pendingFoundations.map(f => (
                      <div key={f.id} className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: BG }}>
                        <div>
                          <p className="font-semibold text-sm" style={{ color: TEXT }}>{f.name}</p>
                          <p className="text-xs" style={{ color: TEXT_S }}>NIT: {f.nit} · {f.responsible}</p>
                        </div>
                        <div className="flex gap-2">
                          <button className="text-xs px-3 py-1.5 rounded-lg font-semibold text-white" style={{ backgroundColor: GREEN }}>Aprobar</button>
                          <button className="text-xs px-3 py-1.5 rounded-lg font-semibold" style={{ backgroundColor: BG2, color: TEXT_S }}>Revisar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
              <Card className="p-6">
                <h3 className="font-bold mb-4" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Actividad de la plataforma</h3>
                <div style={{ height: 240 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} barGap={6}>
                      <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: TEXT_S }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: TEXT_S }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ borderRadius: 12, border: `1px solid ${BORDER}` }} cursor={{ fill: `${GREEN}08` }} />
                      <Bar dataKey="value" name="Cantidad" fill={GREEN} radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          )}

          {/* Clientes */}
          {tab === "clientes" && (
            <div>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Clientes ({users.length})</h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar cliente..." className="pl-9 pr-4 py-2 rounded-xl text-sm focus:outline-none" style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE }} />
                </div>
              </div>
              <Card className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr style={{ backgroundColor: BG2, borderBottom: `1px solid ${BORDER}` }}>
                        {["Nombre","Correo","Teléfono","Documento","Localidad","Estado","Acciones"].map(h => (
                          <th key={h} className="text-left px-4 py-3 text-xs font-bold tracking-wider uppercase" style={{ color: TEXT_S }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {users.filter(u => !search || u.firstName.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase())).map((u, i) => (
                        <tr key={i} style={{ borderBottom: `1px solid ${BORDER}` }}>
                          <td className="px-4 py-3 text-sm font-medium" style={{ color: TEXT }}>{u.firstName} {u.lastName}</td>
                          <td className="px-4 py-3 text-sm" style={{ color: TEXT_S }}>{u.email}</td>
                          <td className="px-4 py-3 text-sm" style={{ color: TEXT_S }}>{u.phone}</td>
                          <td className="px-4 py-3 text-sm" style={{ color: TEXT_S }}>{u.docNumber}


                            {/* Stats */}
          {tab === "stats" && (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Estadísticas</h2>
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h3 className="font-bold mb-4" style={{ color: TEXT }}>Por tipo de publicación</h3>
                  <div style={{ height: 240 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} barGap={4}>
                        <CartesianGrid strokeDasharray="3 3" stroke={BORDER} vertical={false} />
                        <XAxis dataKey="label" tick={{ fontSize: 10, fill: TEXT_S }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fontSize: 10, fill: TEXT_S }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ borderRadius: 12, border: `1px solid ${BORDER}` }} />
                        <Bar dataKey="value" name="Total" fill={TERRA} radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
                <Card className="p-6">
                  <h3 className="font-bold mb-4" style={{ color: TEXT }}>Resumen rápido</h3>
                  <div className="space-y-3">
                    {[
                      { label: "Usuarios activos", val: users.filter(u => u.status === "active").length },
                      { label: "Fundaciones activas", val: foundations.filter(f => f.status === "active").length },
                      { label: "Fundaciones en revisión", val: foundations.filter(f => f.status === "reviewing").length },
                      { label: "Mascotas encontradas", val: posts.filter(p => p.status === "found").length },
                      { label: "Adoptadas con éxito", val: posts.filter(p => p.status === "adopted").length },
                    ].map(({ label, val }, i) => (
                      <div key={i} className="flex items-center justify-between py-2" style={{ borderBottom: `1px solid ${BORDER}` }}>
                        <span className="text-sm" style={{ color: TEXT_S }}>{label}</span>
                        <span className="font-bold" style={{ color: GREEN_D }}>{val}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}

          {/* Config */}
          {tab === "config" && (
            <div>
              <h2 className="text-2xl font-bold mb-6" style={{ color: GREEN_D, fontFamily: "'Fraunces', serif" }}>Configuración</h2>
              <Card className="p-6">
                <p className="text-sm" style={{ color: TEXT_S }}>Configuración del sistema. Funcionalidad en desarrollo.</p>
              </Card>
            </div>
          )}
        </main>
      </div>
    </motion.div>
  );
}

// ─── Settings Screen ──────────────────────────────────────────────────────────
function SettingsScreen({ onBack }) {
  const [notif, setNotif] = useState({ onReport: true, onStatusChange: true, byEmail: false });
  const [priv, setPriv]   = useState({ showPhone: false, showEmail: false, publicProfile: true });

  const Toggle = ({ value, onChange, label }) => (
    <div className="flex items-center justify-between py-3" style={{ borderBottom: `1px solid ${BORDER}` }}>
      <span className="text-sm" style={{ color: TEXT }}>{label}</span>
      <button onClick={() => onChange(!value)} className="relative w-11 h-6 rounded-full transition-all" style={{ backgroundColor: value ? GREEN : `${TEXT}18` }}>
        <span className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all" style={{ left: value ? "calc(100% - 1.25rem)" : "0.25rem" }} />
      </button>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} className="min-h-screen" style={{ backgroundColor: BG }}>
      <div className="max-w-2xl mx-auto px-6 py-10">
        <button onClick={onBack} className="text-sm mb-8 hover:opacity-60" style={{ color: GREEN }}>← Volver</button>
        <h1 className="text-2xl font-bold mb-6" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Configuración</h1>

        <Card className="p-6 mb-4">
          <h3 className="font-bold mb-1" style={{ color: GREEN_D }}>Notificaciones</h3>
          <Toggle value={notif.onReport} onChange={v => setNotif({...notif, onReport: v})} label="Notificar cuando alguien responda mi reporte" />
          <Toggle value={notif.onStatusChange} onChange={v => setNotif({...notif, onStatusChange: v})} label="Notificar cambios de estado" />
          <Toggle value={notif.byEmail} onChange={v => setNotif({...notif, byEmail: v})} label="Recibir notificaciones por correo" />
        </Card>
        <Card className="p-6">
          <h3 className="font-bold mb-1" style={{ color: GREEN_D }}>Privacidad</h3>
          <Toggle value={priv.showPhone} onChange={v => setPriv({...priv, showPhone: v})} label="Mostrar teléfono en mis publicaciones" />
          <Toggle value={priv.showEmail} onChange={v => setPriv({...priv, showEmail: v})} label="Mostrar correo en mis publicaciones" />
          <Toggle value={priv.publicProfile} onChange={v => setPriv({...priv, publicProfile: v})} label="Perfil público" />
        </Card>
      </div>
    </motion.div>
  );
}

// ─── Suspended Account Modal ─────────────────────────────────────────────────
function SuspendedAccountModal({ onClose, onRequestReactivation }) {
  const [reason, setReason]   = useState("");
  const [sent, setSent]       = useState(false);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}>
      <motion.div initial={{ scale: 0.92, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.92, y: 20 }}
        transition={{ type: "spring", damping: 24 }}
        className="w-full max-w-md rounded-3xl p-8 shadow-2xl" style={{ backgroundColor: WHITE }}>

        {sent ? (
          <div className="text-center">
            <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: `${GREEN}15` }}>
              <CheckCircle2 className="w-8 h-8" style={{ color: GREEN }} />
            </div>
            <h3 className="text-xl font-bold mb-2" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
              Solicitud enviada
            </h3>
            <p className="text-sm leading-relaxed mb-6" style={{ color: TEXT_S }}>
              Tu solicitud de reactivación fue enviada al equipo de Patitas Perdidas. Te notificaremos por correo en un plazo de 24-48 horas.
            </p>
            <button onClick={onClose}
              className="w-full py-3 rounded-xl font-semibold text-white" style={{ backgroundColor: GREEN }}>
              Entendido
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ backgroundColor: ERR_BG }}>
                <Ban className="w-6 h-6" style={{ color: TERRA }} />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                  Cuenta suspendida
                </h3>
                <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>Tu acceso está temporalmente bloqueado</p>
              </div>
            </div>

            <p className="text-sm leading-relaxed mb-5" style={{ color: TEXT_S }}>
              Tu cuenta se encuentra suspendida temporalmente. Esto puede deberse a una infracción de nuestros términos de uso o a una solicitud de seguridad. Para reactivarla, envía una solicitud a los administradores.
            </p>

            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                Motivo de la solicitud de reactivación
              </label>
              <textarea value={reason} onChange={e => setReason(e.target.value)}
                rows={3} placeholder="Explica brevemente por qué deseas reactivar tu cuenta..."
                className="w-full px-3.5 py-3 rounded-xl text-sm focus:outline-none resize-none"
                style={{ border: `1.5px solid ${BORDER}`, color: TEXT }} />
            </div>

            <div className="flex gap-3">
              <button onClick={onClose}
                className="flex-1 py-3 rounded-xl font-semibold transition-all hover:opacity-70"
                style={{ border: `1.5px solid ${BORDER}`, color: TEXT_S }}>
                Cerrar
              </button>
              <button onClick={() => { if (reason.trim()) { setSent(true); onRequestReactivation(); } }}
                disabled={!reason.trim()}
                className="flex-1 py-3 rounded-xl font-semibold text-white transition-all hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: GREEN }}>
                Solicitar reactivación
              </button>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

// ─── Guest Login Modal ────────────────────────────────────────────────────────
function GuestLoginModal({ action, onLogin, onRegister, onClose }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 40 }}
        transition={{ type: "spring", damping: 26 }}
        className="w-full max-w-sm rounded-3xl p-7 shadow-2xl"
        style={{ backgroundColor: WHITE }}
        onClick={e => e.stopPropagation()}>

        <div className="text-center mb-5">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{ background: `linear-gradient(135deg, ${GREEN} 0%, ${GREEN_D} 100%)` }}>
            <Lock className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-xl font-bold mb-1.5" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
            Inicia sesión para continuar
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: TEXT_S }}>
            Para <strong style={{ color: GREEN_D }}>{action}</strong> necesitas una cuenta en Patitas Perdidas.
          </p>
        </div>

        <div className="space-y-3">
          <button onClick={onLogin}
            className="w-full py-3.5 rounded-2xl font-bold text-white transition-all hover:opacity-90 hover:scale-[1.01]"
            style={{ backgroundColor: GREEN, boxShadow: `0 4px 16px ${GREEN}35` }}>
            Iniciar sesión
          </button>
          <button onClick={onRegister}
            className="w-full py-3.5 rounded-2xl font-semibold transition-all hover:opacity-80"
            style={{ border: `2px solid ${GREEN}`, color: GREEN, backgroundColor: WHITE }}>
            Crear cuenta gratis
          </button>
          <button onClick={onClose}
            className="w-full py-2 text-sm font-medium transition-opacity hover:opacity-60"
            style={{ color: TEXT_S }}>
            Continuar como invitado
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Admin Login Screen ───────────────────────────────────────────────────────
function AdminLoginScreen({ onLogin, onBack }) {
  const [email, setEmail]         = useState("admin@patitasperdidas.com");
  const [pass, setPass]           = useState("");
  const [showPass, setShowPass]   = useState(false);
  const [twoFA, setTwoFA]         = useState(false);
  const [code, setCode]           = useState("");
  const [error, setError]         = useState("");
  const [loading, setLoading]     = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (twoFA && code !== "123456") { setError("Código 2FA incorrecto. Usa 123456 para la demo."); return; }
    setLoading(true);
    setTimeout(() => {
      const ok = onLogin(email, pass);
      setLoading(false);
      if (!ok) setError("Credenciales incorrectas. Solo administradores autorizados.");
    }, 900);
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center relative px-6 py-16"
      style={{ background: `linear-gradient(155deg, ${GREEN_D} 0%, #072b1c 50%, #0f4a32 100%)` }}>

      {/* Dot grid texture */}
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "28px 28px" }} />

      <button onClick={onBack}
        className="absolute top-6 left-6 flex items-center gap-1.5 text-sm font-semibold transition-opacity hover:opacity-80"
        style={{ color: "rgba(255,255,255,0.75)" }}>
        <ChevronLeft className="w-4 h-4" />Volver
      </button>

      {/* Header */}
      <div className="flex flex-col items-center mb-8 text-center">
        <div className="w-18 h-18 rounded-2xl flex items-center justify-center mb-5 shadow-2xl"
          style={{ width: 72, height: 72, backgroundColor: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)" }}>
          <ShieldCheck className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: "'Fraunces', serif" }}>
          Acceso Administrativo
        </h1>
        <p className="text-sm mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>
          Patitas Perdidas · Panel de Control General
        </p>
      </div>

      {/* Card */}
      <div className="w-full max-w-md rounded-3xl p-8 shadow-2xl" style={{ backgroundColor: WHITE }}>

        {/* Demo credentials block */}
        <div className="mb-6 p-4 rounded-2xl" style={{ backgroundColor: BG2, border: `1px solid ${BORDER}` }}>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: GREEN }} />
            <p className="text-xs font-bold uppercase tracking-wide" style={{ color: GREEN_D }}>Acceso Demo</p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <p className="font-semibold mb-0.5" style={{ color: TEXT_S }}>Correo</p>
              <p className="font-mono font-bold" style={{ color: TEXT }}>admin@patitasperdidas.com</p>
            </div>
            <div>
              <p className="font-semibold mb-0.5" style={{ color: TEXT_S }}>Contraseña</p>
              <p className="font-mono font-bold" style={{ color: TEXT }}>admin2024</p>
            </div>
          </div>
          <button type="button"
            onClick={() => { setEmail("admin@patitasperdidas.com"); setPass("admin2024"); }}
            className="mt-3 w-full py-1.5 rounded-xl text-xs font-bold transition-all hover:opacity-90"
            style={{ backgroundColor: GREEN, color: WHITE }}>
            Autocompletar credenciales
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="p-3 rounded-xl text-sm flex items-start gap-2" style={{ backgroundColor: ERR_BG, color: ERR_TEXT }}>
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />{error}
            </div>
          )}

          {/* Email */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
              Correo institucional
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} required
                className="w-full pl-10 pr-4 py-3 rounded-xl text-sm focus:outline-none"
                style={{ border: `1.5px solid ${BORDER}`, color: TEXT }}
                placeholder="admin@patitasperdidas.com" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
              Contraseña
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 pointer-events-none" style={{ color: TEXT_S }} />
              <input type={showPass ? "text" : "password"} value={pass} onChange={e => setPass(e.target.value)} required
                className="w-full pl-10 pr-10 py-3 rounded-xl text-sm focus:outline-none"
                style={{ border: `1.5px solid ${BORDER}`, color: TEXT }}
                placeholder="••••••••" />
              <button type="button" onClick={() => setShowPass(s => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 hover:opacity-70">
                {showPass ? <EyeOff className="w-4 h-4" style={{ color: TEXT_S }} /> : <Eye className="w-4 h-4" style={{ color: TEXT_S }} />}
              </button>
            </div>
          </div>

          {/* 2FA toggle */}
          <label className="flex items-start gap-3 cursor-pointer p-3 rounded-xl transition-colors hover:bg-gray-50">
            <div className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all"
              style={{ backgroundColor: twoFA ? GREEN : "transparent", border: `2px solid ${twoFA ? GREEN : BORDER}` }}
              onClick={() => setTwoFA(v => !v)}>
              {twoFA && <CheckCircle2 className="w-3 h-3 text-white" />}
            </div>
            <input type="checkbox" className="hidden" checked={twoFA} onChange={e => setTwoFA(e.target.checked)} />
            <div>
              <p className="text-sm font-semibold" style={{ color: TEXT }}>Autenticación de dos factores (2FA)</p>
              <p className="text-xs leading-relaxed mt-0.5" style={{ color: TEXT_S }}>
                Se enviará un código de 6 dígitos a tu correo institucional.
              </p>
            </div>
          </label>

          {/* 2FA code input */}
          <AnimatePresence>
            {twoFA && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden">
                <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>
                  Código 2FA
                </label>
                <input type="text" maxLength={6} value={code} onChange={e => setCode(e.target.value.replace(/\D/g, ""))}
                  className="w-full text-center py-3.5 rounded-xl text-2xl font-mono tracking-[0.6em] focus:outline-none"
                  style={{ border: `2px solid ${GREEN}`, color: GREEN_D }}
                  placeholder="000000" />
                <p className="text-xs mt-1.5 text-center" style={{ color: TEXT_S }}>
                  Código demo: <strong style={{ color: GREEN_D }}>123456</strong>
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <button type="submit" disabled={loading}
            className="w-full py-3.5 rounded-xl font-bold text-white transition-all hover:opacity-90 disabled:opacity-60"
            style={{ backgroundColor: GREEN_D, boxShadow: `0 4px 20px ${GREEN}35` }}>
            {loading ? "Verificando acceso..." : "Ingresar al Panel"}
          </button>
        </form>

        <div className="mt-6 pt-5" style={{ borderTop: `1px solid ${BORDER}` }}>
          <div className="flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" style={{ color: GREEN }} />
            <span className="text-xs font-semibold" style={{ color: GREEN }}>Conexión SSL/TLS cifrada</span>
          </div>
          <p className="text-xs text-center mt-1" style={{ color: TEXT_S }}>
            Solo personal autorizado. Accesos monitoreados y registrados.
          </p>
        </div>
      </div>

      <p className="mt-8 text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
        Patitas Perdidas Admin v2.0 · Bogotá, Colombia
      </p>
    </motion.div>
  );
}

// ─── Adoption Requirements Modal (Ley 1774) ───────────────────────────────────
function AdoptionRequirementsModal({ pet, fnd, onStart, onClose }) {
  const [open, setOpen] = useState(0);

  const reqs = [
    {
      icon: <IdCard className="w-5 h-5" />,
      title: "Documentos de identidad",
      color: "#2563eb",
      items: [
        "Ser mayor de edad (18 años o más)",
        "Fotocopia vigente de la Cédula de Ciudadanía",
        "Recibo de servicio público reciente (agua, luz o gas) a tu nombre",
      ],
    },
    {
      icon: <Home className="w-5 h-5" />,
      title: "Vivienda y permisos",
      color: "#7c3aed",
      items: [
        "Escritura de propiedad o carta notariada del arrendador autorizando mascotas",
        "Video o fotos del espacio donde vivirá la mascota (sala, patio, zona de descanso)",
      ],
    },
    {
      icon: <Users className="w-5 h-5" />,
      title: "Consenso familiar y entrevista",
      color: "#0891b2",
      items: [
        "Aprobación y consentimiento de todos los miembros del hogar",
        "Disponibilidad de tiempo para el cuidado y seguimiento de la mascota",
        "Entrevista presencial o virtual con el equipo de la fundación",
      ],
    },
    {
      icon: <CheckCircle2 className="w-5 h-5" />,
      title: "Implementos para el día de entrega",
      color: TERRA,
      items: [
        "Para gatos: guacal o transportadora reglamentaria",
        "Para perros: collar, correa y bozal si aplica (según tamaño y raza)",
        "Cita veterinaria agendada para las primeras 48 horas post-adopción",
      ],
    },
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.65)", backdropFilter: "blur(4px)" }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <motion.div initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
        transition={{ type: "spring", damping: 26 }}
        className="w-full max-w-lg rounded-3xl overflow-hidden shadow-2xl"
        style={{ backgroundColor: WHITE, maxHeight: "92vh", overflowY: "auto" }}
        onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="sticky top-0 z-10 px-6 pt-6 pb-4" style={{ backgroundColor: WHITE, borderBottom: `1px solid ${BORDER}` }}>
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <span className="text-xs font-black tracking-widest uppercase px-2.5 py-1 rounded-full"
                style={{ backgroundColor: `${GREEN}12`, color: GREEN }}>
                Ley 1774 de Colombia
              </span>
              <h2 className="text-xl font-bold mt-2 leading-snug" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
                ¿Qué necesitas para adoptar<br />una mascota?
              </h2>
            </div>
            <button onClick={onClose} className="w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-100 transition-colors shrink-0">
              <X className="w-5 h-5" style={{ color: TEXT_S }} />
            </button>
          </div>
          {/* Pet chip */}
          {pet && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-2xl" style={{ backgroundColor: BG2 }}>
              {pet.photo && <img src={pet.photo} className="w-10 h-10 rounded-xl object-cover shrink-0" alt="" />}
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: TEXT }}>{pet.title}</p>
                <p className="text-xs" style={{ color: TEXT_S }}>{fnd?.name ?? pet.location}</p>
              </div>
              <span className="ml-auto text-xs font-bold px-2.5 py-1 rounded-xl shrink-0"
                style={{ backgroundColor: `${GREEN}15`, color: GREEN }}>EN ADOPCIÓN</span>
            </div>
          )}
        </div>

        {/* Accordion */}
        <div className="px-6 py-4 space-y-2.5">
          {reqs.map((req, i) => (
            <div key={i} className="rounded-2xl overflow-hidden transition-shadow"
              style={{ border: `1px solid ${open === i ? req.color + "40" : BORDER}` }}>
              <button className="w-full flex items-center gap-3 px-4 py-4 text-left"
                onClick={() => setOpen(open === i ? null : i)}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                  style={{ backgroundColor: open === i ? req.color + "15" : BG2, color: open === i ? req.color : TEXT_S }}>
                  {req.icon}
                </div>
                <span className="flex-1 font-semibold text-sm" style={{ color: TEXT }}>{req.title}</span>
                <ChevronDown className="w-4 h-4 shrink-0 transition-transform"
                  style={{ color: TEXT_S, transform: open === i ? "rotate(180deg)" : "none" }} />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }}
                    className="overflow-hidden">
                    <div className="px-4 pb-4" style={{ borderTop: `1px solid ${BORDER}` }}>
                      <ul className="mt-3 space-y-2.5">
                        {req.items.map((item, j) => (
                          <li key={j} className="flex items-start gap-2.5 text-sm leading-relaxed" style={{ color: TEXT_S }}>
                            <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold"
                              style={{ backgroundColor: req.color + "15", color: req.color }}>{j + 1}</span>
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Legal note */}
        <div className="mx-6 mb-4 p-3.5 rounded-2xl" style={{ backgroundColor: `${GREEN}08`, border: `1px solid ${GREEN}20` }}>
          <p className="text-xs leading-relaxed" style={{ color: TEXT_S }}>
            <strong style={{ color: GREEN_D }}>Ley 1774 de 2016:</strong> En Colombia los animales son seres sintientes sujetos de especial protección.
            El incumplimiento de los compromisos de adopción puede implicar sanciones legales contempladas en el Código Penal Colombiano.
          </p>
        </div>

        {/* CTA */}
        <div className="px-6 pb-6">
          <button onClick={onStart}
            className="w-full py-4 rounded-2xl font-bold text-white flex items-center justify-center gap-2 transition-all hover:opacity-90 hover:scale-[1.01]"
            style={{ backgroundColor: GREEN, boxShadow: `0 6px 24px ${GREEN}40` }}>
            Entendido, Iniciar Solicitud de Adopción
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Adoption Flow Screen (4-step wizard) ─────────────────────────────────────
function AdoptionFlowScreen({ pet, fnd, onBack, onComplete }) {
  const [step, setStep] = useState(1);

  // Step 1
  const [form1, setForm1] = useState({ fullName: "", docType: "CC", docNumber: "", phone: "", email: "", homeType: "Casa", neighborhood: "", locality: "", hasOtherPets: "No" });
  const [docs, setDocs] = useState({});

  // Step 2
  const today = new Date();
  const [calMonth, setCalMonth]       = useState(today.getMonth());
  const [calYear, setCalYear]         = useState(today.getFullYear());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedTime, setSelectedTime] = useState(null);
  const [modality, setModality]       = useState("presencial");

  // Step 3 — signature canvas
  const sigRef   = useRef(null);
  const drawing  = useRef(false);
  const lastPt   = useRef(null);
  const [hasSig, setHasSig]           = useState(false);
  const [terms, setTerms]             = useState(false);
  const [submitted, setSubmitted]     = useState(false);

  // Step 4 — post-adoption
  const [photos, setPhotos]           = useState({});

  // ── helpers ──
  const daysInMonth = (m, y) => new Date(y, m + 1, 0).getDate();
  const firstDay    = (m, y) => new Date(y, m, 1).getDay();
  const MONTHS = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const TIMES  = ["09:00 AM","10:00 AM","11:00 AM","02:30 PM","03:30 PM","04:30 PM"];

  const getPoint = (e) => {
    const canvas = sigRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if ("touches" in e && e.touches.length > 0) {
      const t = e.touches[0];
      return { x: t.clientX - rect.left, y: t.clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const startDraw = (e) => {
    e.preventDefault();
    drawing.current = true;
    lastPt.current = getPoint(e);
  };
  const draw = (e) => {
    e.preventDefault();
    if (!drawing.current || !sigRef.current) return;
    const ctx = sigRef.current.getContext("2d");
    if (!ctx) return;
    const pt = getPoint(e);
    if (!pt || !lastPt.current) return;
    ctx.beginPath();
    ctx.moveTo(lastPt.current.x, lastPt.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = GREEN_D;
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
    lastPt.current = pt;
    setHasSig(true);
  };
  const endDraw = () => { drawing.current = false; lastPt.current = null; };
  const clearSig = () => {
    const canvas = sigRef.current;
    if (!canvas) return;
    canvas.getContext("2d")?.clearRect(0, 0, canvas.width, canvas.height);
    setHasSig(false);
  };

  const handleDocDrop = (key, e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setDocs(d => ({ ...d, [key]: ev.target?.result ?? null }));
    reader.readAsDataURL(file);
  };
  const handleDocClick = (key) => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*,.pdf,.mp4,.mov";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => setDocs(d => ({ ...d, [key]: ev.target?.result ?? null }));
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const STEP_LABELS = ["Solicitud", "Cita", "Contrato", "Seguimiento"];
  const progressPct = ((step - 1) / 3) * 100;

  // ── Step 1 ──
  const renderStep1 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-1" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Datos del adoptante</h3>
        <p className="text-sm" style={{ color: TEXT_S }}>Completa tus datos personales para iniciar el proceso.</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {[
          { label: "Nombre completo", key: "fullName", placeholder: "Tu nombre completo" },
          { label: "Número de documento", key: "docNumber", placeholder: "Número de cédula" },
          { label: "Teléfono / WhatsApp", key: "phone", placeholder: "+57 300 000 0000" },
          { label: "Correo electrónico", key: "email", placeholder: "correo@ejemplo.com" },
          { label: "Barrio", key: "neighborhood", placeholder: "Tu barrio" },
          { label: "Localidad", key: "locality", placeholder: "Tu localidad en Bogotá" },
        ].map(({ label, key, placeholder }) => (
          <div key={key}>
            <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>{label}</label>
            <input value={form1[key]} onChange={e => setForm1(f => ({ ...f, [key]: e.target.value }))}
              placeholder={placeholder}
              className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
              style={{ border: `1.5px solid ${BORDER}`, color: TEXT }} />
          </div>
        ))}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>Tipo de vivienda</label>
          <select value={form1.homeType} onChange={e => setForm1(f => ({ ...f, homeType: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
            style={{ border: `1.5px solid ${BORDER}`, color: TEXT, backgroundColor: WHITE }}>
            {["Casa", "Apartamento", "Finca", "Otro"].map(v => <option key={v}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: TEXT_S }}>¿Tienes otras mascotas?</label>
          <select value={form1.hasOtherPets} onChange={e => setForm1(f => ({ ...f, hasOtherPets: e.target.value }))}
            className="w-full px-3.5 py-2.5 rounded-xl text-sm focus:outline-none"
            style={{ border: `1.5px solid ${BORDER}`, color: TEXT, backgroundColor: WHITE }}>
            {["No", "Sí — perro(s)", "Sí — gato(s)", "Sí — varias"].map(v => <option key={v}>{v}</option>)}
          </select>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-bold mb-1" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Carga de documentos</h3>
        <p className="text-sm mb-4" style={{ color: TEXT_S }}>Arrastra los archivos o haz clic para seleccionarlos desde tu dispositivo.</p>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { key: "cedula",  label: "Cédula de Ciudadanía", icon: <IdCard className="w-6 h-6" />,         note: "JPG, PNG o PDF" },
            { key: "recibo",  label: "Recibo de Servicio Público", icon: <FileText className="w-6 h-6" />, note: "JPG, PNG o PDF" },
            { key: "permiso", label: "Permiso del Arrendador", icon: <Home className="w-6 h-6" />,         note: "JPG, PNG o PDF — si aplica" },
            { key: "video",   label: "Video del Hogar", icon: <Camera className="w-6 h-6" />,              note: "MP4, MOV o enlace" },
          ].map(({ key, label, icon, note }) => (
            <div key={key}
              onDrop={e => handleDocDrop(key, e)}
              onDragOver={e => e.preventDefault()}
              onClick={() => handleDocClick(key)}
              className="relative rounded-2xl flex flex-col items-center justify-center gap-2 py-5 px-4 text-center cursor-pointer transition-all hover:shadow-md"
              style={{ border: `2px dashed ${docs[key] ? GREEN : BORDER}`, backgroundColor: docs[key] ? `${GREEN}08` : BG }}>
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: docs[key] ? `${GREEN}15` : BG2, color: docs[key] ? GREEN : TEXT_S }}>
                {docs[key] ? <CheckCircle2 className="w-6 h-6" /> : icon}
              </div>
              <p className="text-xs font-semibold leading-tight" style={{ color: docs[key] ? GREEN_D : TEXT }}>{label}</p>
              <p className="text-xs" style={{ color: TEXT_S }}>{docs[key] ? "Archivo cargado ✓" : note}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── Step 2 ──
  const renderStep2 = () => {
    const days = daysInMonth(calMonth, calYear);
    const first = firstDay(calMonth, calYear);
    const cells = Array.from({ length: first + days }, (_, i) => i < first ? null : i - first + 1);
    const todayStr = `${calYear}-${String(calMonth + 1).padStart(2,"0")}-${String(today.getDate()).padStart(2,"0")}`;

    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-bold mb-1" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Agenda tu cita</h3>
          <p className="text-sm" style={{ color: TEXT_S }}>Selecciona fecha, horario y modalidad de tu preferencia.</p>
        </div>

        {/* Modality */}
        <div className="grid grid-cols-2 gap-3">
          {[["presencial", "Visita Domiciliaria", <Home className="w-5 h-5" key="h"/>], ["virtual", "Entrevista Virtual", <Users className="w-5 h-5" key="u"/>]].map(([val, label, icon]) => (
            <button key={val} onClick={() => setModality(val)}
              className="flex flex-col items-center gap-2 py-4 px-3 rounded-2xl text-sm font-semibold transition-all"
              style={{
                border: `2px solid ${modality === val ? GREEN : BORDER}`,
                backgroundColor: modality === val ? `${GREEN}10` : WHITE,
                color: modality === val ? GREEN_D : TEXT_S,
              }}>
              {icon}{label}
            </button>
          ))}
        </div>

        {/* Calendar */}
        <div className="rounded-2xl p-4" style={{ border: `1px solid ${BORDER}`, backgroundColor: WHITE }}>
          <div className="flex items-center justify-between mb-4">
            <button onClick={() => { if (calMonth === 0) { setCalMonth(11); setCalYear(y => y - 1); } else setCalMonth(m => m - 1); }}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronLeft className="w-4 h-4" style={{ color: TEXT_S }} />
            </button>
            <span className="text-sm font-bold" style={{ color: TEXT }}>{MONTHS[calMonth]} {calYear}</span>
            <button onClick={() => { if (calMonth === 11) { setCalMonth(0); setCalYear(y => y + 1); } else setCalMonth(m => m + 1); }}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <ArrowRight className="w-4 h-4" style={{ color: TEXT_S }} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {["Do","Lu","Ma","Mi","Ju","Vi","Sá"].map(d => (
              <div key={d} className="text-center text-xs font-bold py-1" style={{ color: TEXT_S }}>{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const dateStr = `${calYear}-${String(calMonth + 1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
              const isPast = dateStr < todayStr;
              const isSel = selectedDate === dateStr;
              const isToday = dateStr === todayStr;
              return (
                <button key={i} disabled={isPast}
                  onClick={() => { setSelectedDate(dateStr); setSelectedTime(null); }}
                  className="aspect-square flex items-center justify-center rounded-xl text-xs font-medium transition-all disabled:opacity-30"
                  style={{
                    backgroundColor: isSel ? GREEN : isToday ? `${GREEN}15` : "transparent",
                    color: isSel ? WHITE : isToday ? GREEN_D : TEXT,
                    fontWeight: isSel || isToday ? "700" : "500",
                  }}>
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time slots */}
        {selectedDate && (
          <div>
            <p className="text-sm font-bold mb-3" style={{ color: TEXT }}>
              Horarios disponibles — {new Date(selectedDate + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {TIMES.map(t => (
                <button key={t} onClick={() => setSelectedTime(t)}
                  className="py-2.5 px-3 rounded-xl text-sm font-semibold transition-all"
                  style={{
                    border: `1.5px solid ${selectedTime === t ? GREEN : BORDER}`,
                    backgroundColor: selectedTime === t ? GREEN : WHITE,
                    color: selectedTime === t ? WHITE : TEXT,
                  }}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedDate && selectedTime && (
          <div className="p-4 rounded-2xl flex items-start gap-3" style={{ backgroundColor: `${GREEN}10`, border: `1px solid ${GREEN}30` }}>
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" style={{ color: GREEN }} />
            <div>
              <p className="text-sm font-bold" style={{ color: GREEN_D }}>Cita seleccionada</p>
              <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>
                {modality === "presencial" ? "Visita domiciliaria presencial" : "Entrevista virtual por videollamada"} · {new Date(selectedDate + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long", year: "numeric" })} · {selectedTime}
              </p>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ── Step 3 ──
  const renderStep3 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-1" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>Contrato de Adopción Responsable</h3>
        <p className="text-sm" style={{ color: TEXT_S }}>Lee el contrato con atención antes de firmar. Scroll para ver todo el contenido.</p>
      </div>

      {/* Contract scroll */}
      <div className="rounded-2xl overflow-hidden" style={{ border: `1px solid ${BORDER}` }}>
        <div className="px-5 py-3 flex items-center gap-2" style={{ backgroundColor: BG2, borderBottom: `1px solid ${BORDER}` }}>
          <FileText className="w-4 h-4" style={{ color: GREEN }} />
          <span className="text-sm font-bold" style={{ color: GREEN_D }}>Contrato de Adopción Responsable — Patitas Perdidas</span>
        </div>
        <div className="p-5 overflow-y-auto text-xs leading-relaxed space-y-4" style={{ maxHeight: 260, color: TEXT_S }}>
          <p><strong style={{ color: TEXT }}>CLÁUSULA PRIMERA — Identidad y compromiso de cuidado.</strong> El/la adoptante declara bajo la gravedad del juramento que la mascota adoptada recibirá atención veterinaria preventiva y curativa cuando sea necesario, garantizando su bienestar físico y emocional en todo momento.</p>
          <p><strong style={{ color: TEXT }}>CLÁUSULA SEGUNDA — Prohibición de abandono.</strong> Queda estrictamente prohibido abandonar al animal en la vía pública, en refugios no autorizados o entregarlo a terceros sin previa autorización escrita de la fundación. En caso de no poder continuar con el cuidado, el adoptante se compromete a notificar a la fundación con un mínimo de 15 días de antelación.</p>
          <p><strong style={{ color: TEXT }}>CLÁUSULA TERCERA — Vacunación y esterilización.</strong> El adoptante se compromete a mantener el esquema de vacunación al día según la edad y especie del animal, y a realizar la esterilización en caso de que el animal aún no haya sido esterilizado, dentro de los 6 meses siguientes a la adopción.</p>
          <p><strong style={{ color: TEXT }}>CLÁUSULA CUARTA — Visitas de seguimiento.</strong> El adoptante autoriza a la fundación a realizar visitas de seguimiento programadas a los 8 días, 1 mes, 3 meses y 6 meses posteriores a la entrega, con el fin de verificar las condiciones de bienestar del animal.</p>
          <p><strong style={{ color: TEXT }}>CLÁUSULA QUINTA — Marco legal.</strong> Este contrato se rige bajo la Ley 1774 de 2016 (Código Penal — bienestar animal) y la Ley 84 de 1989 (Estatuto Nacional de Protección de los Animales) de la República de Colombia.</p>
          <p><strong style={{ color: TEXT }}>CLÁUSULA SEXTA — Incumplimiento.</strong> El incumplimiento de las cláusulas anteriores faculta a la fundación para recuperar al animal y reportar la situación ante las autoridades competentes (Alcaldía Local, Secretaría Distrital de Ambiente y demás entidades).</p>
        </div>
      </div>

      {/* Signature pad */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <p className="text-sm font-bold" style={{ color: TEXT }}>Firma digital manuscrita</p>
          <button onClick={clearSig} className="text-xs font-semibold hover:opacity-70 transition-opacity" style={{ color: TERRA }}>
            Limpiar
          </button>
        </div>
        <div className="rounded-2xl overflow-hidden" style={{ border: `2px solid ${hasSig ? GREEN : BORDER}` }}>
          <canvas ref={sigRef} width={500} height={150}
            className="w-full touch-none cursor-crosshair block"
            style={{ backgroundColor: hasSig ? `${GREEN}04` : BG }}
            onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
            onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw} />
        </div>
        {!hasSig && (
          <p className="text-xs mt-1.5 text-center" style={{ color: TEXT_S }}>
            Dibuja tu firma con el dedo o el cursor en el recuadro de arriba
          </p>
        )}
      </div>

      {/* Terms checkbox */}
      <label className="flex items-start gap-3 cursor-pointer">
        <div className="mt-0.5 w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-all"
          style={{ backgroundColor: terms ? GREEN : "transparent", border: `2px solid ${terms ? GREEN : BORDER}` }}
          onClick={() => setTerms(v => !v)}>
          {terms && <CheckCircle2 className="w-3 h-3 text-white" />}
        </div>
        <input type="checkbox" className="hidden" checked={terms} onChange={e => setTerms(e.target.checked)} />
        <p className="text-sm leading-relaxed" style={{ color: TEXT_S }}>
          He leído, entendido y acepto el <strong style={{ color: GREEN_D }}>Contrato de Adopción Responsable</strong> y me comprometo a cumplir con todas las cláusulas establecidas conforme a la Ley 1774 de 2016.
        </p>
      </label>
    </div>
  );

  // ── Step 4 ──
  const MILESTONES = [
    { key: "solicitud", label: "Solicitud enviada",  date: "Hoy", done: true },
    { key: "cita",      label: "Cita agendada",       date: selectedDate ?? "—", done: !!selectedDate },
    { key: "aprobado",  label: "Solicitud aprobada",  date: "Pendiente", done: submitted },
    { key: "entregado", label: "Mascota entregada",   date: "Pendiente", done: false },
  ];

  const FOLLOW_UPS = [
    { key: "8dias",   label: "Foto a los 8 días",   period: "8 días post-adopción" },
    { key: "1mes",    label: "Foto al mes",          period: "1 mes post-adopción" },
    { key: "3meses",  label: "Foto a los 3 meses",  period: "3 meses post-adopción" },
    { key: "6meses",  label: "Foto a los 6 meses",  period: "6 meses post-adopción" },
  ];

  const handlePhotoUpload = (key) => {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*";
    input.onchange = () => {
      const file = input.files?.[0]; if (!file) return;
      const reader = new FileReader();
      reader.onload = ev => setPhotos(p => ({ ...p, [key]: ev.target?.result ?? null }));
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const renderStep4 = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-bold mb-1" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>
          ¡Solicitud enviada con éxito!
        </h3>
        <p className="text-sm" style={{ color: TEXT_S }}>
          Rastrea el estado de tu trámite y sube las fotos de seguimiento en los momentos indicados.
        </p>
      </div>

      {/* Pet summary */}
      <div className="flex items-center gap-4 p-4 rounded-2xl" style={{ backgroundColor: BG2 }}>
        {pet.photo && <img src={pet.photo} className="w-14 h-14 rounded-2xl object-cover shrink-0" alt="" />}
        <div>
          <p className="font-bold" style={{ color: TEXT, fontFamily: "'Fraunces', serif" }}>{pet.title}</p>
          <p className="text-xs mt-0.5" style={{ color: TEXT_S }}>{fnd?.name ?? "Adoptante particular"}</p>
          <span className="inline-block mt-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: `${GREEN}15`, color: GREEN }}>EN PROCESO</span>
        </div>
      </div>

      {/* Progress track */}
      <div>
        <p className="text-sm font-bold mb-4" style={{ color: TEXT }}>Estado del trámite</p>
        <div className="relative">
          {/* Progress bar */}
          <div className="absolute top-5 left-5 right-5 h-0.5" style={{ backgroundColor: BORDER }}>
            <div className="h-full transition-all duration-500"
              style={{ width: `${(MILESTONES.filter(m => m.done).length - 1) / 3 * 100}%`, backgroundColor: GREEN }} />
          </div>
          <div className="grid grid-cols-4 gap-1 relative z-10">
            {MILESTONES.map((m, i) => (
              <div key={m.key} className="flex flex-col items-center gap-2">
                <div className="w-10 h-10 rounded-full flex items-center justify-center transition-all"
                  style={{ backgroundColor: m.done ? GREEN : BG2, border: `2px solid ${m.done ? GREEN : BORDER}` }}>
                  {m.done
                    ? <CheckCircle2 className="w-5 h-5 text-white" />
                    : <span className="text-xs font-bold" style={{ color: TEXT_S }}>{i + 1}</span>}
                </div>
                <p className="text-xs font-semibold text-center leading-tight" style={{ color: m.done ? GREEN_D : TEXT_S }}>{m.label}</p>
                <p className="text-xs text-center" style={{ color: TEXT_S }}>{m.date}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Follow-up photos */}
      <div>
        <p className="text-sm font-bold mb-1" style={{ color: TEXT }}>Bitácora de seguimiento</p>
        <p className="text-xs mb-4" style={{ color: TEXT_S }}>
          Sube una foto de {pet.title.split(" ")[0]} en cada período. Esto ayuda a la fundación a verificar su bienestar.
        </p>
        <div className="grid grid-cols-2 gap-3">
          {FOLLOW_UPS.map(f => (
            <div key={f.key} onClick={() => handlePhotoUpload(f.key)}
              className="relative rounded-2xl overflow-hidden cursor-pointer transition-all hover:shadow-md aspect-square flex flex-col items-center justify-center gap-1.5"
              style={{ border: `2px dashed ${photos[f.key] ? GREEN : BORDER}`, backgroundColor: photos[f.key] ? "transparent" : BG }}>
              {photos[f.key]
                ? <img src={photos[f.key]} className="absolute inset-0 w-full h-full object-cover" alt="" />
                : <>
                    <Camera className="w-7 h-7" style={{ color: TEXT_S }} />
                    <p className="text-xs font-bold text-center px-3" style={{ color: TEXT }}>{f.label}</p>
                    <p className="text-xs text-center px-3" style={{ color: TEXT_S }}>{f.period}</p>
                  </>
              }
              {photos[f.key] && (
                <div className="absolute inset-0 bg-black/30 flex items-end p-2">
                  <span className="text-xs font-bold text-white bg-black/50 px-2 py-0.5 rounded-lg">{f.label}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen" style={{ backgroundColor: BG }}>
      {/* Header & stepper */}
      <div className="sticky top-0 z-10 px-4 py-4 shadow-sm" style={{ backgroundColor: WHITE, borderBottom: `1px solid ${BORDER}` }}>
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-between mb-4">
            <button onClick={onBack} className="flex items-center gap-1 text-sm font-semibold hover:opacity-70" style={{ color: GREEN }}>
              <ChevronLeft className="w-4 h-4" />Volver
            </button>
            <span className="text-xs font-bold uppercase tracking-wider" style={{ color: TEXT_S }}>
              Paso {step} de 4 · {STEP_LABELS[step - 1]}
            </span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: BG2 }}>
            <div className="h-full transition-all duration-300" style={{ width: `${progressPct}%`, backgroundColor: GREEN }} />
          </div>
        </div>
      </div>

      {/* Step content */}
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card className="p-6 sm:p-8 mb-6">
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}
          {step === 4 && renderStep4()}
        </Card>

        {/* Navigation buttons */}
        <div className="flex items-center justify-between gap-4">
          {step > 1 && step < 4 ? (
            <button onClick={() => setStep(s => s - 1)}
              className="px-6 py-3.5 rounded-2xl text-sm font-semibold transition-all hover:opacity-75"
              style={{ border: `1.5px solid ${BORDER}`, backgroundColor: WHITE, color: TEXT }}>
              ← Anterior
            </button>
          ) : <div />}

          {step < 3 && (
            <button onClick={() => setStep(s => s + 1)}
              className="ml-auto px-7 py-3.5 rounded-2xl text-sm font-bold text-white flex items-center gap-2 transition-all hover:opacity-90"
              style={{ backgroundColor: GREEN }}>
              Siguiente <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {step === 3 && (
            <button
              disabled={!hasSig || !terms}
              onClick={() => { setSubmitted(true); setStep(4); }}
              className="ml-auto px-7 py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90 disabled:opacity-40"
              style={{ backgroundColor: GREEN }}>
              Enviar solicitud
            </button>
          )}

          {step === 4 && (
            <button onClick={onComplete}
              className="ml-auto px-7 py-3.5 rounded-2xl text-sm font-bold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: GREEN }}>
              Finalizar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}