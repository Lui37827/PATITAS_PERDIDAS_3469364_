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

