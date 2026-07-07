import React, { useState, useMemo } from "react";
import {
  Shield, Calendar, Landmark, MapPin, BookOpen, ClipboardCheck,
  AlertTriangle, CheckCircle2, Circle, ChevronRight, Bell, Search,
  Building2, TrendingUp, FileText, Scale, Users, Globe2, Calculator,
  Crown, Zap, Lock, MessageCircle, BarChart3, Sparkles, Check, Briefcase, Phone, ArrowRight
} from "lucide-react";

// ------------------------------------------------------------------
// FISCALIA · Plataforma de cumplimiento tributario — Colombia (MVP)
// Nota: fechas y tarifas son ilustrativas. Verificar siempre el
// calendario oficial DIAN vigente y los estatutos de cada municipio.
// ------------------------------------------------------------------

const EMERALD = "#0B6E4F";
const EMERALD_DK = "#07402F";
const GOLD = "#C99B2F";
const PAPER = "#FAF9F5";
const INK = "#1C2321";

const OBLIGACIONES_NACIONALES = [
  {
    id: "renta-pj",
    nombre: "Impuesto de Renta — Personas Jurídicas",
    norma: "E.T. arts. 5–364; tarifa general 35% (art. 240 E.T.)",
    tipo: "Sustancial",
    periodicidad: "Anual (2 cuotas grandes contribuyentes: 3)",
    riesgoSiIncumple: "Sanción por extemporaneidad (art. 641 E.T.): 5% del impuesto por mes o fracción, hasta 100%. Intereses moratorios (art. 635).",
  },
  {
    id: "iva",
    nombre: "IVA — Declaración y pago",
    norma: "E.T. arts. 420 y ss.; periodicidad art. 600 E.T.",
    tipo: "Sustancial",
    periodicidad: "Bimestral o cuatrimestral según ingresos",
    riesgoSiIncumple: "Responsabilidad penal por omisión de agente recaudador (art. 402 C.P.) si se cobra y no se consigna.",
  },
  {
    id: "retefuente",
    nombre: "Retención en la fuente",
    norma: "E.T. arts. 365–419",
    tipo: "Sustancial",
    periodicidad: "Mensual",
    riesgoSiIncumple: "Declaración sin pago total = ineficaz (art. 580-1 E.T.). Riesgo penal art. 402 C.P.",
  },
  {
    id: "exogena",
    nombre: "Información exógena (medios magnéticos)",
    norma: "Resolución anual DIAN (art. 631 E.T.)",
    tipo: "Formal",
    periodicidad: "Anual",
    riesgoSiIncumple: "Sanción art. 651 E.T.: hasta 7.500 UVT por no enviar, enviar con errores o extemporáneamente. Una de las sanciones más frecuentes.",
  },
  {
    id: "fe",
    nombre: "Facturación electrónica y documentos soporte",
    norma: "Art. 616-1 E.T.; Resolución DIAN 000165/2023 y modificatorias",
    tipo: "Formal",
    periodicidad: "Permanente (tiempo real)",
    riesgoSiIncumple: "Cierre del establecimiento (art. 657 E.T.) y sanción art. 652-1. Principal detonante de visitas DIAN.",
  },
  {
    id: "nomina-e",
    nombre: "Nómina electrónica",
    norma: "Resolución DIAN 000013/2021 y modificatorias",
    tipo: "Formal",
    periodicidad: "Mensual (primeros 10 días hábiles)",
    riesgoSiIncumple: "Desconocimiento de costos y deducciones laborales en renta.",
  },
  {
    id: "rut",
    nombre: "RUT actualizado",
    norma: "E.T. arts. 555-2, 658-3",
    tipo: "Formal",
    periodicidad: "Permanente",
    riesgoSiIncumple: "Sanción de 1 UVT por día de desactualización (art. 658-3). Dato inconsistente = programa de fiscalización.",
  },
];

const CIUDADES = [
  {
    ciudad: "Bogotá D.C.",
    ica: "Tarifas 4,14 a 13,8 x mil según actividad (Decreto 352/2002, Acuerdo 780/2020)",
    periodicidad: "Bimestral (régimen común) / Anual (preferencial)",
    reteica: "Sí — agentes retenedores designados",
    otros: "Predial unificado, avisos y tableros (15% del ICA), sobretasa bomberil",
    portal: "oficinavirtual.shd.gov.co",
  },
  {
    ciudad: "Medellín",
    ica: "Tarifas 2 a 10 x mil según CIIU (Acuerdo 066/2017)",
    periodicidad: "Anual con anticipos bimestrales según contribuyente",
    reteica: "Sí — autorretención para algunos regímenes",
    otros: "Predial, avisos y tableros, alumbrado público",
    portal: "medellin.gov.co (Portal Tributario)",
  },
  {
    ciudad: "Cali",
    ica: "Tarifas 3,3 a 11 x mil (Acuerdo 434/2017)",
    periodicidad: "Anual / bimestral según monto",
    reteica: "Sí",
    otros: "Predial, sobretasa ambiental, estampillas municipales",
    portal: "cali.gov.co/hacienda",
  },
  {
    ciudad: "Barranquilla",
    ica: "Tarifas 3 a 10 x mil (Estatuto Tributario Distrital)",
    periodicidad: "Bimestral régimen común",
    reteica: "Sí — sistema de retenciones amplio",
    otros: "Predial, estampilla pro-hospitales, alumbrado",
    portal: "barranquilla.gov.co",
  },
];

// Vencimientos ilustrativos por último dígito del NIT
const CALENDARIO = (digito) => {
  const d = parseInt(digito, 10);
  const dia = (base) => base + (isNaN(d) ? 0 : (9 - d));
  return [
    { mes: "Cada mes", obligacion: "Retención en la fuente", dia: `Día hábil ~${7 + (isNaN(d) ? 0 : 9 - d) % 10 + 1} según NIT`, ambito: "Nacional" },
    { mes: "Cada mes", obligacion: "Nómina electrónica", dia: "10 primeros días hábiles", ambito: "Nacional" },
    { mes: "Bimestral", obligacion: "IVA (grandes ingresos)", dia: `Segunda semana del mes siguiente, según NIT ${digito || "—"}`, ambito: "Nacional" },
    { mes: "Bimestral", obligacion: "ICA Bogotá (régimen común)", dia: "Mes vencido, según calendario SHD", ambito: "Territorial" },
    { mes: "Abril–Mayo", obligacion: "Renta personas jurídicas (1ª cuota)", dia: `Según dos últimos dígitos del NIT`, ambito: "Nacional" },
    { mes: "May–Jun", obligacion: "Información exógena AG anterior", dia: "Según resolución anual DIAN", ambito: "Nacional" },
    { mes: "Ago–Oct", obligacion: "Renta personas naturales", dia: "Según dos últimos dígitos de cédula", ambito: "Nacional" },
  ];
};

const CHECKLIST = [
  { id: 1, texto: "RUT actualizado (actividad económica, responsabilidades, dirección, correo)", peso: 10 },
  { id: 2, texto: "Facturación electrónica operando y validada ante DIAN sin rechazos recurrentes", peso: 15 },
  { id: 3, texto: "Conciliación mensual entre facturación electrónica, contabilidad e IVA declarado", peso: 15 },
  { id: 4, texto: "Retenciones declaradas Y pagadas en su totalidad (sin declaraciones ineficaces)", peso: 15 },
  { id: 5, texto: "Información exógena del último año presentada sin errores", peso: 10 },
  { id: 6, texto: "ICA declarado en TODOS los municipios donde hay actividad (territorialidad)", peso: 10 },
  { id: 7, texto: "Nómina electrónica transmitida cada mes", peso: 5 },
  { id: 8, texto: "Documentos soporte con no obligados a facturar generados correctamente", peso: 5 },
  { id: 9, texto: "Ingresos declarados coinciden con exógena de terceros y medios de pago", peso: 10 },
  { id: 10, texto: "Beneficiarios finales reportados en el RUB (Registro Único de Beneficiarios)", peso: 5 },
];

const NORMATIVA = [
  { titulo: "Estatuto Tributario Nacional", desc: "Decreto 624 de 1989. Columna vertebral: renta, IVA, retención, procedimiento y sanciones.", tags: ["Nacional"] },
  { titulo: "Ley 2277 de 2022 (Reforma Tributaria)", desc: "Tasa mínima de tributación (TTD 15%), impuesto al patrimonio, ganancias ocasionales 15%.", tags: ["Nacional", "Reforma"] },
  { titulo: "Art. 631 E.T. + Resolución anual exógena", desc: "Obligados, contenido técnico y plazos de la información exógena.", tags: ["Formal"] },
  { titulo: "Resolución 000165 de 2023 (DIAN)", desc: "Sistema de facturación electrónica: factura, notas, documento soporte, POS con límites.", tags: ["Formal", "FE"] },
  { titulo: "Ley 14 de 1983 + Decreto 1333/1986", desc: "Marco nacional del ICA, avisos y tableros y predial que desarrollan los municipios.", tags: ["Territorial"] },
  { titulo: "Ley 1819 de 2016, arts. 342–346", desc: "Base gravable y territorialidad del ICA: dónde se entiende realizada la actividad.", tags: ["Territorial", "ICA"] },
  { titulo: "Art. 641–651 E.T. (Régimen sancionatorio)", desc: "Extemporaneidad, corrección, inexactitud (100%–200%) y sanción por no enviar información.", tags: ["Sanciones"] },
  { titulo: "Art. 869 E.T. (Abuso tributario / GAAR)", desc: "Cláusula general antiabuso: la DIAN puede recaracterizar operaciones sin propósito comercial.", tags: ["Fiscalización"] },
  { titulo: "Arts. 592–594-3 E.T. + Decreto de plazos", desc: "Quiénes NO están obligados a declarar renta: topes de 1.400 y 4.500 UVT para personas naturales.", tags: ["Personas Naturales"] },
  { titulo: "Resolución 000238 de 2025 (DIAN)", desc: "Fija la UVT 2026 en $52.374 (variación IPC 5,17%). Base de sanciones, topes y tarifas.", tags: ["UVT", "Nacional"] },
  { titulo: "Arts. 260-1 a 260-11 E.T.", desc: "Régimen de precios de transferencia: vinculación, métodos, documentación comprobatoria, declaración informativa y sanciones.", tags: ["Precios de Transferencia"] },
  { titulo: "Decreto 1625/2016, arts. 1.2.2.1.1 y ss.", desc: "Reglamento único tributario: contenido del informe local, maestro y país por país.", tags: ["Precios de Transferencia", "Formal"] },
];

// UVT oficiales (Resoluciones DIAN). AG = año gravable.
const UVT = { 2024: 47065, 2025: 49799, 2026: 52374 };
const UVT_AG = 2025;      // año gravable que se declara en 2026
const UVT_VIGENTE = 2026; // UVT para sanciones y trámites de 2026

const fmt = (n) => "$" + Math.round(n).toLocaleString("es-CO");

// Topes art. 592 E.T. y Decreto de plazos — si se supera CUALQUIERA, se declara
const TOPES_PN = [
  { id: "patrimonio", criterio: "Patrimonio bruto a 31 de diciembre", uvt: 4500, campo: "Patrimonio bruto" },
  { id: "ingresos", criterio: "Ingresos brutos del año", uvt: 1400, campo: "Ingresos brutos" },
  { id: "tarjetas", criterio: "Consumos con tarjeta de crédito", uvt: 1400, campo: "Consumos con tarjeta" },
  { id: "compras", criterio: "Compras y consumos totales", uvt: 1400, campo: "Compras y consumos" },
  { id: "consignaciones", criterio: "Consignaciones bancarias, depósitos o inversiones", uvt: 1400, campo: "Consignaciones" },
];

const PT_OBLIGACIONES = [
  {
    titulo: "Declaración informativa de precios de transferencia",
    detalle: "Obligados: contribuyentes de renta con patrimonio bruto ≥ 100.000 UVT o ingresos brutos ≥ 61.000 UVT que realicen operaciones con vinculados del exterior, vinculados en zona franca, o con jurisdicciones no cooperantes / regímenes preferenciales (en este último caso sin importar los topes).",
    norma: "Art. 260-9 E.T.",
  },
  {
    titulo: "Documentación comprobatoria — Informe Local",
    detalle: "Análisis funcional y económico de cada tipo de operación. Se documenta el tipo de operación cuyo monto anual supere 45.000 UVT (10.000 UVT si es con jurisdicciones no cooperantes).",
    norma: "Art. 260-5 num. 1 E.T.; D. 1625/2016",
  },
  {
    titulo: "Documentación comprobatoria — Informe Maestro",
    detalle: "Visión global del grupo multinacional: estructura, intangibles, financiación y política de precios. Obligatorio para quienes pertenezcan a grupos multinacionales y deban presentar informe local.",
    norma: "Art. 260-5 num. 2 E.T.",
  },
  {
    titulo: "Informe País por País (CbC)",
    detalle: "Para matrices de grupos multinacionales con ingresos consolidados ≥ 81.000.000 UVT, o entidades designadas. Incluye la notificación CbC de las filiales colombianas.",
    norma: "Art. 260-5 num. 2 lit. c E.T.",
  },
];

const PT_METODOS = [
  { sigla: "PC", nombre: "Precio comparable no controlado", uso: "Commodities y bienes con comparables directos (obligatorio para commodities salvo justificación)." },
  { sigla: "PR", nombre: "Precio de reventa", uso: "Distribuidores que revenden sin agregar valor sustancial." },
  { sigla: "CA", nombre: "Costo adicionado", uso: "Manufactura o servicios prestados a vinculados." },
  { sigla: "MTU", nombre: "Márgenes transaccionales de utilidad", uso: "El más usado en la práctica: compara rentabilidad operativa contra comparables." },
  { sigla: "PU", nombre: "Partición de utilidades", uso: "Operaciones altamente integradas o con intangibles valiosos compartidos." },
];

// Calendario OFICIAL renta personas naturales AG 2025 (Comunicado DIAN 090/2026,
// Decreto 2229/2023). Del 12-ago al 26-oct-2026, por los DOS últimos dígitos del
// NIT/cédula (sin dígito de verificación). Fechas por día hábil, verificadas
// contra los anclajes publicados: 12-ago→01-02, 1-sep→27-28, 28-sep→65-66,
// 1-oct→67-68, 26-oct→99-00.
const RENTA_PN_2026 = (() => {
  const fechas = [
    "2026-08-12","2026-08-13","2026-08-14","2026-08-18","2026-08-19","2026-08-20","2026-08-21","2026-08-24","2026-08-25","2026-08-26","2026-08-27","2026-08-28","2026-08-31",
    "2026-09-01","2026-09-02","2026-09-03","2026-09-04","2026-09-07","2026-09-08","2026-09-09","2026-09-10","2026-09-11","2026-09-14","2026-09-15","2026-09-16","2026-09-17","2026-09-18","2026-09-21","2026-09-22","2026-09-23","2026-09-24","2026-09-25","2026-09-28",
    "2026-10-01","2026-10-02","2026-10-05","2026-10-06","2026-10-07","2026-10-08","2026-10-09","2026-10-13","2026-10-14","2026-10-15","2026-10-16","2026-10-19","2026-10-20","2026-10-21","2026-10-22","2026-10-23","2026-10-26",
  ];
  return fechas.map((f, i) => {
    const d1 = String((i * 2 + 1) % 100).padStart(2, "0");
    const d2 = String((i * 2 + 2) % 100).padStart(2, "0");
    return { digitos: `${d1} y ${d2}`, d1, d2, fecha: f };
  });
})();

const fechaCol = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });
const diasFaltan = (iso) => Math.ceil((new Date(iso + "T23:59:59") - new Date()) / 86400000);

const KIT_DOCS = [
  "RUT actualizado (si nunca has declarado, inscríbete gratis en dian.gov.co)",
  "Certificado de ingresos y retenciones de tu(s) empleador(es) — formulario 220",
  "Certificados bancarios: saldos a 31-dic-2025, rendimientos y retenciones",
  "Certificado de aportes a salud, pensión y cesantías",
  "Certificado de intereses de crédito de vivienda y de medicina prepagada",
  "Soportes de dependientes (registro civil, certificado de estudios)",
  "Tu información exógena: descarga lo que terceros reportaron de ti en el portal DIAN",
  "Declaración del año pasado (si la presentaste), para justificar variación patrimonial",
];

const DEDUCCIONES_TOP = [
  { que: "Renta exenta laboral del 25%", detalle: "Sobre pagos laborales depurados, con límite anual en UVT. La aplican casi todos los asalariados y muchos la calculan mal o la pierden.", ahorro: "Alta" },
  { que: "Dependientes", detalle: "Hasta 10% del ingreso bruto laboral (con tope mensual en UVT) por hijos, cónyuge o padres a cargo; y además 72 UVT anuales por dependiente (hasta 4) por fuera del límite del 40%.", ahorro: "Alta" },
  { que: "Intereses de crédito de vivienda", detalle: "Deducibles hasta 1.200 UVT anuales. Solo tienes que pedir el certificado a tu banco.", ahorro: "Alta" },
  { que: "Medicina prepagada", detalle: "Hasta 16 UVT mensuales por pagos a medicina prepagada o seguros de salud.", ahorro: "Media" },
  { que: "1% de compras con factura electrónica", detalle: "Hasta 240 UVT por pedir factura electrónica a tu nombre en compras personales del año. No exige relación con tu trabajo.", ahorro: "Media" },
  { que: "4x1000 (GMF)", detalle: "El 50% de lo pagado por el gravamen a los movimientos financieros es deducible, con certificado del banco.", ahorro: "Baja" },
];

const PLANES = [
  {
    id: "gratis",
    nombre: "Contribuyente",
    precio: "Gratis",
    sub: "para siempre",
    color: "#fff",
    destacado: false,
    features: [
      "Calendario tributario por NIT",
      "Simulador ¿debo declarar renta?",
      "Conversor UVT y topes vigentes",
      "Biblioteca normativa básica",
      "1 empresa / 1 usuario",
    ],
    cta: "Empezar gratis",
  },
  {
    id: "pro",
    nombre: "Pro",
    precio: "$59.900",
    sub: "COP / mes · menos que 1 hora de un contador",
    color: GOLD,
    destacado: true,
    features: [
      "Todo lo del plan gratis",
      "Alertas por WhatsApp y correo 15, 5 y 1 día antes de cada vencimiento",
      "Semáforo de riesgo DIAN con plan de acción paso a paso",
      "Simulador de sanciones en pesos (arts. 641, 651, 260-11)",
      "Conexión con tu facturación electrónica: conciliación automática vs. IVA declarado",
      "Carpeta de defensa: soportes listos si llega un requerimiento",
      "Hasta 3 empresas · ICA en 12 ciudades",
    ],
    cta: "Prueba 14 días gratis",
  },
  {
    id: "firmas",
    nombre: "Firmas & Contadores",
    precio: "$399.900",
    sub: "COP / mes · portafolio ilimitado",
    color: EMERALD,
    destacado: false,
    features: [
      "Todo lo del plan Pro",
      "Panel multi-cliente: 100+ NITs con semáforo consolidado",
      "Reportes white-label en PDF con tu logo para tus clientes",
      "Matriz de precios de transferencia por cliente",
      "API + exportes a Excel para tu software contable",
      "Usuarios ilimitados con roles y auditoría",
      "Soporte prioritario con tributarista",
    ],
    cta: "Agendar demo",
  },
];

const DOLOR_ROI = [
  { dolor: "Sanción mínima DIAN 2026", valor: 10 * UVT[2026], nota: "10 UVT — el error más pequeño ya cuesta esto" },
  { dolor: "Exógena con errores (tope art. 651)", valor: 7500 * UVT[2026], nota: "hasta 7.500 UVT" },
  { dolor: "Un mes de extemporaneidad en renta", valor: null, nota: "5% del impuesto a cargo, por mes" },
  { dolor: "Plan Pro, un año completo", valor: 59900 * 12, nota: "se paga solo evitando UNA sanción mínima al año" },
];

const TESTIMONIOS = [
  { quien: "Contadora independiente, 40 clientes — Bogotá", texto: "Antes vivía con miedo a que se me pasara una exógena. Ahora el panel me muestra los 40 NITs en un semáforo." },
  { quien: "Gerente pyme importadora — Medellín", texto: "El módulo de precios de transferencia nos mostró que estábamos obligados y no lo sabíamos. Eso solo ya pagó 5 años de la app." },
  { quien: "Restaurante con 3 sedes — Cali y Palmira", texto: "No sabíamos que debíamos ICA en dos municipios. Nos llegó el aviso de la app antes que el de la Secretaría de Hacienda." },
];

const PT_SANCIONES = [
  { evento: "Extemporaneidad en documentación (dentro de 5 días hábiles)", sancion: "0,05% del valor de las operaciones, tope 417 UVT" },
  { evento: "Extemporaneidad posterior", sancion: "0,2% por mes, tope 1.667 UVT por mes; máximo 20.000 UVT" },
  { evento: "Inconsistencias en la documentación", sancion: "1% de las operaciones inconsistentes, tope 3.800 UVT" },
  { evento: "Omisión de información en documentación", sancion: "2% de las operaciones omitidas, tope 5.000 UVT (más desconocimiento de costos y deducciones)" },
  { evento: "No presentar la declaración informativa", sancion: "Emplazamiento + 4% de las operaciones, tope 20.000 UVT" },
];

function Riesgo({ score }) {
  const nivel = score >= 85 ? { t: "BAJO", c: EMERALD, msg: "Perfil de bajo riesgo de fiscalización. Mantén las conciliaciones mensuales." }
    : score >= 60 ? { t: "MEDIO", c: GOLD, msg: "Hay brechas que la DIAN cruza automáticamente. Prioriza los puntos pendientes." }
    : { t: "ALTO", c: "#B3261E", msg: "Alta probabilidad de requerimiento o visita. Corrige antes de que llegue un emplazamiento." };
  const R = 84, C = 2 * Math.PI * R;
  return (
    <div className="flex flex-col items-center">
      <svg width="220" height="220" viewBox="0 0 220 220" role="img" aria-label={`Riesgo ${nivel.t}, puntaje ${score} de 100`}>
        <circle cx="110" cy="110" r={R} fill="none" stroke="#E7E4DC" strokeWidth="16" />
        <circle cx="110" cy="110" r={R} fill="none" stroke={nivel.c} strokeWidth="16"
          strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - score / 100)}
          transform="rotate(-90 110 110)" style={{ transition: "stroke-dashoffset .8s ease, stroke .4s" }} />
        <text x="110" y="104" textAnchor="middle" fontSize="44" fontWeight="700" fill={INK} fontFamily="Georgia, serif">{score}</text>
        <text x="110" y="132" textAnchor="middle" fontSize="13" letterSpacing="2" fill={nivel.c} fontWeight="700">RIESGO {nivel.t}</text>
      </svg>
      <p className="text-sm text-center max-w-xs mt-2" style={{ color: "#4A524E" }}>{nivel.msg}</p>
    </div>
  );
}

export default function App() {
  const [tab, setTab] = useState("naturales");
  const [nit, setNit] = useState("3");
  const [digitos, setDigitos] = useState("");
  const [checks, setChecks] = useState({ 1: true, 2: true, 5: true, 7: true });
  const [ciudad, setCiudad] = useState(0);
  const [busqueda, setBusqueda] = useState("");
  const [pn, setPn] = useState({ patrimonio: "", ingresos: "", tarjetas: "", compras: "", consignaciones: "", iva: false });
  const [convPesos, setConvPesos] = useState("");
  const [convAnio, setConvAnio] = useState(2026);
  const [plan, setPlan] = useState("gratis"); // gratis | pro | firmas
  const [sancionBase, setSancionBase] = useState("");
  const [sancionMeses, setSancionMeses] = useState(1);
  const esPro = plan !== "gratis";

  const score = useMemo(() =>
    CHECKLIST.reduce((s, c) => s + (checks[c.id] ? c.peso : 0), 0), [checks]);

  const pendientes = CHECKLIST.filter(c => !checks[c.id]).sort((a, b) => b.peso - a.peso);

  const normFiltrada = NORMATIVA.filter(n =>
    (n.titulo + n.desc + n.tags.join(" ")).toLowerCase().includes(busqueda.toLowerCase()));

  const tabs = [
    { id: "naturales", label: "⭐ Renta 2026", icon: Users },
    { id: "panel", label: "Panel", icon: Shield },
    { id: "calendario", label: "Calendario", icon: Calendar },
    { id: "nacional", label: "Nacional", icon: Landmark },
    { id: "territorial", label: "Territorial", icon: MapPin },
    { id: "precios", label: "Precios de Transf.", icon: Globe2 },
    { id: "normativa", label: "Normativa", icon: BookOpen },
    { id: "diagnostico", label: "Diagnóstico", icon: ClipboardCheck },
    { id: "planes", label: "Planes", icon: Crown },
    { id: "asesoria", label: "Asesoría", icon: Briefcase },
  ];

  return (
    <div className="min-h-screen" style={{ background: PAPER, color: INK, fontFamily: "'Inter','Helvetica Neue',sans-serif" }}>
      {/* Header */}
      <header style={{ background: EMERALD_DK }} className="text-white">
        <div className="max-w-6xl mx-auto px-5 py-5 flex items-center justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded flex items-center justify-center" style={{ background: GOLD }}>
              <Scale size={24} color={EMERALD_DK} />
            </div>
            <div>
              <h1 className="text-xl tracking-tight" style={{ fontFamily: "Georgia, serif", fontWeight: 700 }}>
                Impuestos<span style={{ color: GOLD }}>AlDía</span> <span style={{ color: GOLD, fontSize: "0.8em" }}>✓</span>
              </h1>
              <p className="text-xs opacity-80">Tu fecha de renta 2026, si estás obligado, y cero sanciones de la DIAN</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs bg-white/10 rounded px-3 py-2">
              <Bell size={14} color={GOLD} />
              <span>{pendientes.length} brechas detectadas</span>
            </div>
            {esPro ? (
              <span className="flex items-center gap-1.5 text-xs px-3 py-2 rounded font-semibold" style={{ background: GOLD, color: EMERALD_DK }}>
                <Crown size={14} /> Plan {plan === "pro" ? "Pro" : "Firmas"}
              </span>
            ) : (
              <button onClick={() => setTab("planes")}
                className="flex items-center gap-1.5 text-xs px-3 py-2 rounded font-semibold"
                style={{ background: GOLD, color: EMERALD_DK }}>
                <Zap size={14} /> Prueba Pro gratis
              </button>
            )}
          </div>
        </div>
        <nav className="max-w-6xl mx-auto px-5 flex gap-1 overflow-x-auto">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className="flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap"
              style={{
                borderBottom: tab === t.id ? `3px solid ${GOLD}` : "3px solid transparent",
                color: tab === t.id ? "#fff" : "rgba(255,255,255,.65)",
                fontWeight: tab === t.id ? 600 : 400,
              }}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-5 py-8">
        {/* ---------------- PANEL ---------------- */}
        {tab === "panel" && (
          <div className="grid md:grid-cols-2 gap-6">
            <section className="rounded-lg p-6 border" style={{ borderColor: "#E3E0D7", background: "#fff" }}>
              <h2 className="text-lg mb-1" style={{ fontFamily: "Georgia, serif" }}>Semáforo de riesgo DIAN</h2>
              <p className="text-xs mb-4" style={{ color: "#6B736E" }}>Calculado con el diagnóstico de cumplimiento (pestaña Diagnóstico)</p>
              <Riesgo score={score} />
              <button onClick={() => setTab("asesoria")}
                className="mt-4 w-full py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                style={{ background: score < 85 ? GOLD : "#F1EFE7", color: score < 85 ? EMERALD_DK : "#5C6360" }}>
                <Briefcase size={15} /> {score < 85 ? "Que un consultor revise mi caso — Diagnóstico 360°" : "Conocer los servicios de la firma"}
              </button>
            </section>
            <section className="rounded-lg p-6 border" style={{ borderColor: "#E3E0D7", background: "#fff" }}>
              <h2 className="text-lg mb-4" style={{ fontFamily: "Georgia, serif" }}>Brechas prioritarias</h2>
              {pendientes.length === 0 && (
                <p className="text-sm flex items-center gap-2" style={{ color: EMERALD }}>
                  <CheckCircle2 size={16} /> Sin brechas registradas. Excelente.
                </p>
              )}
              <ul className="space-y-3">
                {pendientes.slice(0, 5).map(p => (
                  <li key={p.id} className="flex gap-3 items-start text-sm">
                    <AlertTriangle size={16} color={p.peso >= 15 ? "#B3261E" : GOLD} className="mt-0.5 shrink-0" />
                    <div>
                      <span>{p.texto}</span>
                      <span className="ml-2 text-xs px-2 py-0.5 rounded-full" style={{ background: "#F3EFE4", color: "#7A6A33" }}>
                        impacto {p.peso}/100
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
              <button onClick={() => setTab("diagnostico")}
                className="mt-5 text-sm flex items-center gap-1 font-semibold" style={{ color: EMERALD }}>
                Ir al diagnóstico completo <ChevronRight size={15} />
              </button>
            </section>
            <section className="md:col-span-2 rounded-lg p-6 border" style={{ borderColor: "#E3E0D7", background: EMERALD_DK, color: "#fff" }}>
              <h2 className="text-lg mb-3" style={{ fontFamily: "Georgia, serif", color: GOLD }}>Por qué llega la DIAN (y cómo evitarlo)</h2>
              <div className="grid sm:grid-cols-3 gap-5 text-sm">
                <div className="flex gap-3"><TrendingUp size={18} color={GOLD} className="shrink-0 mt-0.5" />
                  <p><b>Cruces de información.</b> La DIAN compara tu declaración contra la exógena de tus clientes, bancos y la facturación electrónica en tiempo real. Toda inconsistencia genera un programa de fiscalización.</p></div>
                <div className="flex gap-3"><FileText size={18} color={GOLD} className="shrink-0 mt-0.5" />
                  <p><b>Omisiones formales.</b> RUT desactualizado, exógena con errores o facturación rechazada disparan visitas de control (art. 684 E.T.) y cierres de establecimiento.</p></div>
                <div className="flex gap-3"><Building2 size={18} color={GOLD} className="shrink-0 mt-0.5" />
                  <p><b>Territorialidad ignorada.</b> Operar en un municipio sin declarar ICA allí es la causa #1 de requerimientos de secretarías de hacienda.</p></div>
              </div>
            </section>
            {!esPro && (
              <button onClick={() => setTab("planes")}
                className="md:col-span-2 rounded-lg border-2 border-dashed p-4 flex items-center justify-between gap-3 text-left"
                style={{ borderColor: GOLD, background: "#FDFBF4" }}>
                <div className="flex items-center gap-3 text-sm">
                  <Zap size={18} color={GOLD} className="shrink-0" />
                  <span><b>¿Y si se te pasa un vencimiento?</b> Con Pro recibes alertas por WhatsApp 15, 5 y 1 día antes, y la sanción mínima de la DIAN en 2026 ya vale {fmt(10 * UVT[2026])}.</span>
                </div>
                <span className="text-sm font-bold whitespace-nowrap" style={{ color: EMERALD }}>Ver planes →</span>
              </button>
            )}
          </div>
        )}

        {/* ---------------- CALENDARIO ---------------- */}
        {tab === "calendario" && (
          <section>
            <div className="flex items-end justify-between flex-wrap gap-4 mb-6">
              <div>
                <h2 className="text-2xl" style={{ fontFamily: "Georgia, serif" }}>Calendario tributario 2026</h2>
                <p className="text-sm" style={{ color: "#6B736E" }}>Los plazos exactos dependen del último dígito del NIT y de la resolución anual de la DIAN.</p>
              </div>
              <label className="text-sm flex items-center gap-2">
                Último dígito del NIT
                <select value={nit} onChange={e => setNit(e.target.value)}
                  className="border rounded px-3 py-2 bg-white" style={{ borderColor: "#CFCBBF" }}>
                  {[..."0123456789"].map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </label>
            </div>
            <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "#E3E0D7" }}>
              <table className="w-full text-sm bg-white">
                <thead>
                  <tr style={{ background: "#F1EFE7" }}>
                    {["Periodo", "Obligación", "Vencimiento (referencial)", "Ámbito"].map(h =>
                      <th key={h} className="text-left px-4 py-3 font-semibold" style={{ color: EMERALD_DK }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {CALENDARIO(nit).map((r, i) => (
                    <tr key={i} className="border-t" style={{ borderColor: "#EFEDE5" }}>
                      <td className="px-4 py-3 font-medium">{r.mes}</td>
                      <td className="px-4 py-3">{r.obligacion}</td>
                      <td className="px-4 py-3">{r.dia}</td>
                      <td className="px-4 py-3">
                        <span className="text-xs px-2 py-1 rounded-full"
                          style={{ background: r.ambito === "Nacional" ? "#E4F0EA" : "#F3EFE4", color: r.ambito === "Nacional" ? EMERALD : "#7A6A33" }}>
                          {r.ambito}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs mt-3" style={{ color: "#8A8F8A" }}>
              ⚠ Referencial. Confirma cada plazo en el Decreto de plazos vigente (Minhacienda) y en muisca.dian.gov.co.
            </p>
          </section>
        )}

        {/* ---------------- NACIONAL ---------------- */}
        {tab === "nacional" && (
          <section>
            <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif" }}>Obligaciones nacionales (DIAN)</h2>
            <p className="text-sm mb-6" style={{ color: "#6B736E" }}>Formales (informar, facturar, inscribirse) y sustanciales (pagar el tributo).</p>
            <div className="grid md:grid-cols-2 gap-4">
              {OBLIGACIONES_NACIONALES.map(o => (
                <article key={o.id} className="rounded-lg border p-5 bg-white" style={{ borderColor: "#E3E0D7" }}>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-semibold">{o.nombre}</h3>
                    <span className="text-xs px-2 py-1 rounded-full shrink-0"
                      style={{ background: o.tipo === "Sustancial" ? "#E4F0EA" : "#F3EFE4", color: o.tipo === "Sustancial" ? EMERALD : "#7A6A33" }}>
                      {o.tipo}
                    </span>
                  </div>
                  <p className="text-xs mb-2" style={{ color: "#6B736E" }}>{o.norma} · {o.periodicidad}</p>
                  <p className="text-sm flex gap-2"><AlertTriangle size={15} color={GOLD} className="shrink-0 mt-0.5" />{o.riesgoSiIncumple}</p>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ---------------- TERRITORIAL ---------------- */}
        {tab === "territorial" && (
          <section>
            <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif" }}>Tributos territoriales</h2>
            <p className="text-sm mb-5" style={{ color: "#6B736E" }}>Cada municipio tiene su propio estatuto. Regla de oro (Ley 1819/2016, art. 343): el ICA se declara donde se realiza la actividad, no donde está la sede.</p>
            <div className="flex gap-2 flex-wrap mb-5">
              {CIUDADES.map((c, i) => (
                <button key={c.ciudad} onClick={() => setCiudad(i)}
                  className="px-4 py-2 rounded-full text-sm border"
                  style={{
                    background: ciudad === i ? EMERALD : "#fff",
                    color: ciudad === i ? "#fff" : INK,
                    borderColor: ciudad === i ? EMERALD : "#CFCBBF",
                    fontWeight: ciudad === i ? 600 : 400,
                  }}>
                  {c.ciudad}
                </button>
              ))}
            </div>
            {(() => {
              const c = CIUDADES[ciudad];
              return (
                <div className="rounded-lg border bg-white p-6" style={{ borderColor: "#E3E0D7" }}>
                  <h3 className="text-lg mb-4 flex items-center gap-2" style={{ fontFamily: "Georgia, serif" }}>
                    <MapPin size={18} color={EMERALD} /> {c.ciudad}
                  </h3>
                  <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                    <div><dt className="font-semibold mb-1" style={{ color: EMERALD_DK }}>ICA</dt><dd>{c.ica}</dd></div>
                    <div><dt className="font-semibold mb-1" style={{ color: EMERALD_DK }}>Periodicidad</dt><dd>{c.periodicidad}</dd></div>
                    <div><dt className="font-semibold mb-1" style={{ color: EMERALD_DK }}>ReteICA</dt><dd>{c.reteica}</dd></div>
                    <div><dt className="font-semibold mb-1" style={{ color: EMERALD_DK }}>Otros tributos</dt><dd>{c.otros}</dd></div>
                    <div className="sm:col-span-2"><dt className="font-semibold mb-1" style={{ color: EMERALD_DK }}>Portal de la Secretaría de Hacienda</dt><dd>{c.portal}</dd></div>
                  </dl>
                </div>
              );
            })()}
          </section>
        )}

        {/* ---------------- PERSONAS NATURALES ---------------- */}
        {tab === "naturales" && (() => {
          const uvtAG = UVT[UVT_AG];
          const num = (v) => parseFloat(String(v).replace(/[.,\s$]/g, "")) || 0;
          const superados = TOPES_PN.filter(t => num(pn[t.id]) > t.uvt * uvtAG);
          const algunDato = TOPES_PN.some(t => pn[t.id] !== "") || pn.iva;
          const obligado = superados.length > 0 || pn.iva;
          const uvtCalc = num(convPesos) / UVT[convAnio];
          return (
            <section>
              {/* HERO: tu fecha exacta */}
              <div className="rounded-xl p-6 sm:p-8 text-white mb-8" style={{ background: `linear-gradient(135deg, ${EMERALD_DK}, ${EMERALD})` }}>
                <p className="text-xs tracking-widest font-bold mb-1" style={{ color: GOLD }}>TEMPORADA DE RENTA 2026 · YA EMPEZÓ LA CUENTA REGRESIVA</p>
                <h2 className="text-2xl sm:text-3xl mb-2" style={{ fontFamily: "Georgia, serif" }}>
                  ¿Cuándo te toca declarar? Escribe los 2 últimos dígitos de tu cédula
                </h2>
                <p className="text-sm opacity-85 mb-5">Calendario oficial DIAN (Comunicado 090 de 2026): del 12 de agosto al 26 de octubre. Sin el dígito de verificación.</p>
                <div className="flex gap-3 items-center flex-wrap">
                  <input
                    value={digitos}
                    onChange={e => setDigitos(e.target.value.replace(/\D/g, "").slice(0, 2))}
                    placeholder="Ej: 47"
                    inputMode="numeric"
                    aria-label="Dos últimos dígitos de tu cédula"
                    className="text-3xl text-center rounded-lg px-4 py-3 w-32 font-bold"
                    style={{ color: EMERALD_DK, fontFamily: "Georgia, serif", letterSpacing: "0.2em" }}
                  />
                  {digitos.length === 2 && (() => {
                    const fila = RENTA_PN_2026.find(r => r.d1 === digitos || r.d2 === digitos);
                    if (!fila) return null;
                    const dias = diasFaltan(fila.fecha);
                    const urgente = dias <= 15;
                    return (
                      <div className="flex-1 min-w-[240px] rounded-lg p-4" style={{ background: "rgba(255,255,255,.12)" }}>
                        <p className="text-sm">Tu plazo máximo (dígitos {fila.digitos}):</p>
                        <p className="text-xl font-bold capitalize" style={{ color: GOLD, fontFamily: "Georgia, serif" }}>
                          {fechaCol(fila.fecha)} de 2026
                        </p>
                        <p className="text-sm mt-1">
                          {dias > 0
                            ? <>Faltan <b style={{ color: urgente ? "#FFB4A8" : "#fff" }}>{dias} días</b>. {urgente ? "⚠ No lo dejes para el final: el portal DIAN colapsa en fechas de vencimiento." : "Puedes presentarla antes — la fecha es el plazo máximo, no el día obligatorio."}</>
                            : <b style={{ color: "#FFB4A8" }}>⚠ Tu plazo ya venció. Cada mes de retraso suma 5% de sanción (mínimo {fmt(10 * UVT[2026])}). Declara ya para frenar el contador.</b>}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif" }}>Personas naturales — ¿Quién declara renta?</h2>
              <p className="text-sm mb-6" style={{ color: "#6B736E" }}>
                Año gravable {UVT_AG} (se declara en {UVT_AG + 1}) con UVT {UVT_AG} = <b>{fmt(uvtAG)}</b>.
                Basta superar <b>uno solo</b> de estos topes —o ser responsable de IVA— para quedar obligado (art. 592 E.T.).
              </p>

              <div className="grid lg:grid-cols-2 gap-6">
                {/* Tabla de topes */}
                <div>
                  <div className="overflow-x-auto rounded-lg border" style={{ borderColor: "#E3E0D7" }}>
                    <table className="w-full text-sm bg-white">
                      <thead>
                        <tr style={{ background: "#F1EFE7" }}>
                          {["Criterio", "Tope UVT", `Tope en pesos (${UVT_AG})`].map(h =>
                            <th key={h} className="text-left px-4 py-3 font-semibold" style={{ color: EMERALD_DK }}>{h}</th>)}
                        </tr>
                      </thead>
                      <tbody>
                        {TOPES_PN.map(t => (
                          <tr key={t.id} className="border-t" style={{ borderColor: "#EFEDE5" }}>
                            <td className="px-4 py-3">{t.criterio}</td>
                            <td className="px-4 py-3 font-medium">{t.uvt.toLocaleString("es-CO")}</td>
                            <td className="px-4 py-3">{fmt(t.uvt * uvtAG)}</td>
                          </tr>
                        ))}
                        <tr className="border-t" style={{ borderColor: "#EFEDE5" }}>
                          <td className="px-4 py-3">Ser responsable de IVA al cierre del año</td>
                          <td className="px-4 py-3 font-medium" colSpan={2}>Obliga sin importar montos</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* Valores UVT y conversor */}
                  <div className="rounded-lg border bg-white p-5 mt-5" style={{ borderColor: "#E3E0D7" }}>
                    <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
                      <Calculator size={16} color={EMERALD} /> UVT históricas y conversor
                    </h3>
                    <div className="flex gap-2 flex-wrap mb-4">
                      {Object.entries(UVT).map(([a, v]) => (
                        <span key={a} className="text-xs px-3 py-1.5 rounded-full" style={{ background: a == UVT_VIGENTE ? EMERALD : "#F1EFE7", color: a == UVT_VIGENTE ? "#fff" : "#5C6360", fontWeight: a == UVT_VIGENTE ? 700 : 400 }}>
                          UVT {a}: {fmt(v)}
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2 items-center flex-wrap text-sm">
                      <input value={convPesos} onChange={e => setConvPesos(e.target.value)} placeholder="Valor en pesos"
                        inputMode="numeric" className="border rounded px-3 py-2 w-40" style={{ borderColor: "#CFCBBF" }} />
                      <select value={convAnio} onChange={e => setConvAnio(e.target.value)} className="border rounded px-3 py-2 bg-white" style={{ borderColor: "#CFCBBF" }}>
                        {Object.keys(UVT).map(a => <option key={a} value={a}>UVT {a}</option>)}
                      </select>
                      <span className="font-semibold" style={{ color: EMERALD_DK }}>
                        = {convPesos ? uvtCalc.toLocaleString("es-CO", { maximumFractionDigits: 1 }) : "—"} UVT
                      </span>
                    </div>
                  </div>
                </div>

                {/* Simulador */}
                <div className="rounded-lg border bg-white p-6" style={{ borderColor: "#E3E0D7" }}>
                  <h3 className="text-lg mb-1" style={{ fontFamily: "Georgia, serif" }}>Simulador: ¿estoy obligado a declarar?</h3>
                  <p className="text-xs mb-4" style={{ color: "#6B736E" }}>Ingresa tus cifras del año gravable {UVT_AG} en pesos (sin puntos).</p>
                  <div className="space-y-3">
                    {TOPES_PN.map(t => {
                      const supera = num(pn[t.id]) > t.uvt * uvtAG && pn[t.id] !== "";
                      return (
                        <label key={t.id} className="block text-sm">
                          <span className="flex justify-between items-center mb-1">
                            <span>{t.campo}</span>
                            {supera && <span className="text-xs font-semibold" style={{ color: "#B3261E" }}>supera el tope</span>}
                          </span>
                          <input value={pn[t.id]} inputMode="numeric"
                            onChange={e => setPn(s => ({ ...s, [t.id]: e.target.value }))}
                            placeholder={`Tope: ${fmt(t.uvt * uvtAG)}`}
                            className="w-full border rounded px-3 py-2"
                            style={{ borderColor: supera ? "#B3261E" : "#CFCBBF" }} />
                        </label>
                      );
                    })}
                    <label className="flex items-center gap-2 text-sm pt-1">
                      <input type="checkbox" checked={pn.iva} onChange={e => setPn(s => ({ ...s, iva: e.target.checked }))} />
                      Soy responsable de IVA
                    </label>
                  </div>
                  <div className="mt-5 rounded-lg p-4 text-sm"
                    style={{ background: !algunDato ? "#F1EFE7" : obligado ? "#FBEAE8" : "#E4F0EA", color: !algunDato ? "#5C6360" : obligado ? "#8C1D18" : EMERALD_DK }}>
                    {!algunDato && "Diligencia al menos un campo para evaluar tu situación."}
                    {algunDato && obligado && (
                      <span className="flex gap-2"><AlertTriangle size={18} className="shrink-0" />
                        <span><b>Obligado a declarar renta.</b> {pn.iva ? "Ser responsable de IVA obliga por sí solo. " : ""}
                        {superados.length > 0 && `Superas: ${superados.map(s => s.campo.toLowerCase()).join(", ")}.`} Presenta el formulario 210 dentro del calendario según los dos últimos dígitos de tu cédula; declarar no siempre implica pagar.
                        <button onClick={() => setTab("asesoria")} className="block mt-2 font-bold underline" style={{ color: "#8C1D18" }}>
                          → Quiero que un contador la haga por mí (desde $189.900)
                        </button></span></span>
                    )}
                    {algunDato && !obligado && (
                      <span className="flex gap-2"><CheckCircle2 size={18} className="shrink-0" />
                        <span><b>Con estos datos, no estarías obligado.</b> Aun así puedes declarar voluntariamente (art. 6 E.T.) para recuperar retenciones que te hayan practicado.</span></span>
                    )}
                  </div>
                </div>
              </div>

              {/* KIT DECLARANTE + DEDUCCIONES (valor premium) */}
              <div className="grid lg:grid-cols-2 gap-6 mt-8">
                <div className="rounded-xl border bg-white p-6" style={{ borderColor: "#E3E0D7" }}>
                  <h3 className="text-lg mb-1 flex items-center gap-2" style={{ fontFamily: "Georgia, serif" }}>
                    <ClipboardCheck size={18} color={EMERALD} /> Kit del declarante: reúne esto ANTES de tu fecha
                  </h3>
                  <p className="text-xs mb-4" style={{ color: "#6B736E" }}>El 80% del estrés de declarar es no tener los papeles. Con esto llegas listo.</p>
                  <ul className="space-y-2 text-sm">
                    {KIT_DOCS.map((d, i) => (
                      <li key={i} className="flex gap-2 items-start">
                        <Check size={15} color={EMERALD} className="shrink-0 mt-0.5" /> <span>{d}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border bg-white p-6 relative overflow-hidden" style={{ borderColor: GOLD, borderWidth: 2 }}>
                  <h3 className="text-lg mb-1 flex items-center gap-2" style={{ fontFamily: "Georgia, serif" }}>
                    <Sparkles size={18} color={GOLD} /> Deducciones que la gente deja sobre la mesa
                    {!esPro && <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full" style={{ background: "#F3EFE4", color: "#7A6A33" }}><Lock size={11} /> PRO</span>}
                  </h3>
                  <p className="text-xs mb-4" style={{ color: "#6B736E" }}>Cada una puede bajar tu impuesto cientos de miles o millones de pesos. Verifica límites con tu contador.</p>
                  <div className="space-y-3 text-sm">
                    {DEDUCCIONES_TOP.map((d, i) => {
                      const bloqueada = !esPro && i >= 2;
                      return (
                        <div key={d.que} className="rounded-lg border p-3" style={{ borderColor: "#EFEDE5", filter: bloqueada ? "blur(4px)" : "none", userSelect: bloqueada ? "none" : "auto" }}>
                          <div className="flex justify-between items-center gap-2">
                            <b>{d.que}</b>
                            <span className="text-xs px-2 py-0.5 rounded-full shrink-0"
                              style={{ background: d.ahorro === "Alta" ? "#E4F0EA" : "#F3EFE4", color: d.ahorro === "Alta" ? EMERALD : "#7A6A33" }}>
                              ahorro {d.ahorro.toLowerCase()}
                            </span>
                          </div>
                          <p style={{ color: "#4A524E" }}>{d.detalle}</p>
                        </div>
                      );
                    })}
                  </div>
                  {!esPro && (
                    <div className="absolute inset-x-0 bottom-0 pt-16 pb-5 flex justify-center" style={{ background: "linear-gradient(transparent, #fff 55%)" }}>
                      <button onClick={() => setTab("planes")}
                        className="flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm shadow-lg"
                        style={{ background: GOLD, color: EMERALD_DK }}>
                        <Zap size={16} /> Ver las 6 deducciones con Pro — desde $59.900/mes
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* CALENDARIO COMPLETO */}
              <h3 className="text-lg mt-10 mb-3" style={{ fontFamily: "Georgia, serif" }}>Calendario completo de vencimientos (oficial DIAN 2026)</h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-6 rounded-xl border bg-white p-5" style={{ borderColor: "#E3E0D7" }}>
                {["agosto", "septiembre", "octubre"].map((mesNombre, mi) => (
                  <div key={mesNombre}>
                    <p className="font-bold text-sm mb-2 capitalize" style={{ color: EMERALD_DK }}>{mesNombre} 2026</p>
                    <ul className="text-sm mb-4">
                      {RENTA_PN_2026.filter(r => new Date(r.fecha + "T12:00:00").getMonth() === 7 + mi).map(r => {
                        const esTuyo = digitos.length === 2 && (r.d1 === digitos || r.d2 === digitos);
                        return (
                          <li key={r.digitos} className="flex justify-between py-1 px-2 rounded"
                            style={{ background: esTuyo ? "#FBF3DC" : "transparent", fontWeight: esTuyo ? 700 : 400, borderBottom: "1px solid #F1EFE7" }}>
                            <span>Dígitos {r.digitos}</span>
                            <span style={{ color: "#5C6360" }}>{new Date(r.fecha + "T12:00:00").toLocaleDateString("es-CO", { day: "2-digit", month: "short" })}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              <p className="text-xs mt-3" style={{ color: "#8A8F8A" }}>
                Fuente: calendario tributario DIAN 2026 (Decreto 2229 de 2023, Comunicado 090 de 2026). Si tu saldo a pagar es inferior a 41 UVT, se paga en una sola cuota el mismo día de la presentación.
              </p>
            </section>
          );
        })()}

        {/* ---------------- PRECIOS DE TRANSFERENCIA ---------------- */}
        {tab === "precios" && (
          <section>
            <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif" }}>Precios de transferencia</h2>
            <p className="text-sm mb-6 max-w-3xl" style={{ color: "#6B736E" }}>
              Régimen de los arts. 260-1 a 260-11 E.T.: las operaciones con <b>vinculados del exterior, zonas francas y jurisdicciones no cooperantes</b> deben pactarse como entre partes independientes (plena competencia). Es el terreno clásico de las Big Four — y uno de los focos de fiscalización internacional de la DIAN.
            </p>

            {/* Umbrales clave */}
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              {[
                { n: "100.000 UVT", d: `Patrimonio bruto (~${fmt(100000 * UVT[UVT_AG])}) que obliga al régimen`, },
                { n: "61.000 UVT", d: `Ingresos brutos (~${fmt(61000 * UVT[UVT_AG])}) que obligan al régimen`, },
                { n: "10.000 UVT", d: "Operaciones con jurisdicciones no cooperantes: se documentan sin importar patrimonio o ingresos", },
              ].map(k => (
                <div key={k.n} className="rounded-lg p-5 text-white" style={{ background: EMERALD_DK }}>
                  <p className="text-2xl" style={{ fontFamily: "Georgia, serif", color: GOLD }}>{k.n}</p>
                  <p className="text-xs mt-1 opacity-90">{k.d}</p>
                </div>
              ))}
            </div>

            {/* Obligaciones */}
            <h3 className="text-lg mb-3" style={{ fontFamily: "Georgia, serif" }}>Las cuatro obligaciones del régimen</h3>
            <div className="grid md:grid-cols-2 gap-4 mb-8">
              {PT_OBLIGACIONES.map(o => (
                <article key={o.titulo} className="rounded-lg border bg-white p-5" style={{ borderColor: "#E3E0D7" }}>
                  <h4 className="font-semibold text-sm mb-1">{o.titulo}</h4>
                  <p className="text-xs mb-2" style={{ color: EMERALD }}>{o.norma}</p>
                  <p className="text-sm" style={{ color: "#4A524E" }}>{o.detalle}</p>
                </article>
              ))}
            </div>

            {/* Métodos */}
            <h3 className="text-lg mb-3" style={{ fontFamily: "Georgia, serif" }}>Métodos de plena competencia (art. 260-3 E.T.)</h3>
            <div className="overflow-x-auto rounded-lg border mb-8" style={{ borderColor: "#E3E0D7" }}>
              <table className="w-full text-sm bg-white">
                <thead>
                  <tr style={{ background: "#F1EFE7" }}>
                    {["Método", "Nombre", "Cuándo se usa"].map(h =>
                      <th key={h} className="text-left px-4 py-3 font-semibold" style={{ color: EMERALD_DK }}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {PT_METODOS.map(m => (
                    <tr key={m.sigla} className="border-t" style={{ borderColor: "#EFEDE5" }}>
                      <td className="px-4 py-3 font-bold" style={{ color: EMERALD }}>{m.sigla}</td>
                      <td className="px-4 py-3 font-medium">{m.nombre}</td>
                      <td className="px-4 py-3">{m.uso}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Sanciones */}
            <h3 className="text-lg mb-3" style={{ fontFamily: "Georgia, serif" }}>Régimen sancionatorio (art. 260-11 E.T.)</h3>
            <div className="space-y-2 mb-4">
              {PT_SANCIONES.map(s => (
                <div key={s.evento} className="rounded-lg border bg-white p-4 flex gap-3 text-sm items-start" style={{ borderColor: "#E3E0D7" }}>
                  <AlertTriangle size={16} color={GOLD} className="shrink-0 mt-0.5" />
                  <div className="flex-1"><b>{s.evento}.</b> <span style={{ color: "#4A524E" }}>{s.sancion}</span></div>
                </div>
              ))}
            </div>
            <div className="rounded-lg p-4 text-sm" style={{ background: "#F3EFE4", color: "#5C4E1F" }}>
              <b>Alerta práctica:</b> la omisión de la documentación comprobatoria no solo genera multa: permite a la DIAN <b>desconocer costos y deducciones</b> de las operaciones no documentadas, con efecto directo en el impuesto de renta. La documentación vence generalmente en septiembre del año siguiente al gravable, según los últimos dígitos del NIT.
            </div>
          </section>
        )}

        {/* ---------------- NORMATIVA ---------------- */}
        {tab === "normativa" && (
          <section>
            <h2 className="text-2xl mb-4" style={{ fontFamily: "Georgia, serif" }}>Biblioteca normativa</h2>
            <div className="flex items-center gap-2 mb-5 border rounded-lg px-3 py-2 bg-white max-w-md" style={{ borderColor: "#CFCBBF" }}>
              <Search size={16} color="#8A8F8A" />
              <input value={busqueda} onChange={e => setBusqueda(e.target.value)}
                placeholder="Buscar por norma, tema o palabra clave…"
                className="flex-1 outline-none text-sm bg-transparent" />
            </div>
            <div className="space-y-3">
              {normFiltrada.map(n => (
                <article key={n.titulo} className="rounded-lg border bg-white p-4 flex gap-3" style={{ borderColor: "#E3E0D7" }}>
                  <BookOpen size={18} color={EMERALD} className="shrink-0 mt-1" />
                  <div>
                    <h3 className="font-semibold text-sm">{n.titulo}</h3>
                    <p className="text-sm" style={{ color: "#4A524E" }}>{n.desc}</p>
                    <div className="flex gap-1.5 mt-1.5">
                      {n.tags.map(t => <span key={t} className="text-xs px-2 py-0.5 rounded-full" style={{ background: "#F1EFE7", color: "#5C6360" }}>{t}</span>)}
                    </div>
                  </div>
                </article>
              ))}
              {normFiltrada.length === 0 && <p className="text-sm" style={{ color: "#6B736E" }}>Sin resultados para "{busqueda}". Prueba con otro término, por ejemplo "ICA" o "sanciones".</p>}
            </div>
          </section>
        )}

        {/* ---------------- DIAGNÓSTICO ---------------- */}
        {tab === "diagnostico" && (
          <section className="max-w-3xl">
            <h2 className="text-2xl mb-1" style={{ fontFamily: "Georgia, serif" }}>Diagnóstico de cumplimiento</h2>
            <p className="text-sm mb-6" style={{ color: "#6B736E" }}>Marca lo que tu empresa cumple hoy. El puntaje alimenta el semáforo del panel: cada punto refleja un cruce real que hace la DIAN.</p>
            <ul className="space-y-2 mb-6">
              {CHECKLIST.map(c => {
                const on = !!checks[c.id];
                return (
                  <li key={c.id}>
                    <button onClick={() => setChecks(s => ({ ...s, [c.id]: !s[c.id] }))}
                      className="w-full text-left flex items-start gap-3 rounded-lg border p-4 bg-white"
                      style={{ borderColor: on ? EMERALD : "#E3E0D7", background: on ? "#F2F8F5" : "#fff" }}>
                      {on ? <CheckCircle2 size={20} color={EMERALD} className="shrink-0" /> : <Circle size={20} color="#B9B5A8" className="shrink-0" />}
                      <span className="text-sm flex-1">{c.texto}</span>
                      <span className="text-xs shrink-0 mt-0.5" style={{ color: "#8A8F8A" }}>{c.peso} pts</span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="rounded-lg p-5 text-white flex items-center justify-between flex-wrap gap-3" style={{ background: EMERALD_DK }}>
              <div>
                <p className="text-sm opacity-80">Puntaje de cumplimiento</p>
                <p className="text-3xl" style={{ fontFamily: "Georgia, serif", color: GOLD }}>{score} / 100</p>
              </div>
              <button onClick={() => setTab("panel")} className="px-4 py-2 rounded text-sm font-semibold" style={{ background: GOLD, color: EMERALD_DK }}>
                Ver semáforo de riesgo
              </button>
            </div>
          </section>
        )}
        {/* ---------------- PLANES (COMERCIAL) ---------------- */}
        {tab === "planes" && (() => {
          const num = (v) => parseFloat(String(v).replace(/[.,\s$]/g, "")) || 0;
          const sancion = Math.max(num(sancionBase) * 0.05 * sancionMeses, 10 * UVT[2026]);
          return (
            <section>
              {/* Hero comercial */}
              <div className="text-center max-w-2xl mx-auto mb-10">
                <p className="text-xs tracking-widest font-bold mb-2" style={{ color: GOLD }}>TU DEPARTAMENTO TRIBUTARIO, EN EL BOLSILLO</p>
                <h2 className="text-3xl mb-3" style={{ fontFamily: "Georgia, serif" }}>
                  Una sanción de la DIAN cuesta más que <span style={{ color: EMERALD }}>10 años</span> de esta app
                </h2>
                <p className="text-sm" style={{ color: "#6B736E" }}>
                  Las grandes firmas cobran por hora. Nosotros vigilamos tus obligaciones nacionales y territoriales 24/7,
                  te avisamos antes de cada vencimiento y te dejamos la carpeta lista por si la DIAN pregunta.
                </p>
              </div>

              {/* Pricing */}
              <div className="grid md:grid-cols-3 gap-5 mb-12 items-stretch">
                {PLANES.map(p => (
                  <div key={p.id} className="rounded-xl border flex flex-col p-6 relative bg-white"
                    style={{
                      borderColor: p.destacado ? GOLD : "#E3E0D7",
                      borderWidth: p.destacado ? 2 : 1,
                      boxShadow: p.destacado ? "0 8px 30px rgba(201,155,47,.18)" : "none",
                      transform: p.destacado ? "scale(1.02)" : "none",
                    }}>
                    {p.destacado && (
                      <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs font-bold px-3 py-1 rounded-full"
                        style={{ background: GOLD, color: EMERALD_DK }}>MÁS ELEGIDO</span>
                    )}
                    <h3 className="font-semibold">{p.nombre}</h3>
                    <p className="text-3xl mt-1" style={{ fontFamily: "Georgia, serif", color: EMERALD_DK }}>{p.precio}</p>
                    <p className="text-xs mb-4" style={{ color: "#8A8F8A" }}>{p.sub}</p>
                    <ul className="space-y-2 text-sm flex-1 mb-5">
                      {p.features.map(f => (
                        <li key={f} className="flex gap-2 items-start">
                          <Check size={15} color={EMERALD} className="shrink-0 mt-0.5" /> <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button onClick={() => setPlan(p.id === "gratis" ? "gratis" : p.id)}
                      className="w-full py-2.5 rounded-lg text-sm font-semibold"
                      style={{
                        background: plan === p.id ? "#E4F0EA" : p.destacado ? GOLD : EMERALD,
                        color: plan === p.id ? EMERALD : p.destacado ? EMERALD_DK : "#fff",
                      }}>
                      {plan === p.id ? "✓ Tu plan actual" : p.cta}
                    </button>
                  </div>
                ))}
              </div>

              {/* Barra de pago */}
              <div className="rounded-xl border p-5 mb-12 flex flex-wrap items-center justify-between gap-4 bg-white" style={{ borderColor: "#E3E0D7" }}>
                <div className="text-sm">
                  <p className="font-semibold flex items-center gap-2" style={{ color: EMERALD_DK }}>
                    <Zap size={16} color={GOLD} /> Paga en 30 segundos con Nequi, Bancolombia, PSE o tarjeta
                  </p>
                  <p className="text-xs mt-1" style={{ color: "#6B736E" }}>
                    Te llega el link de pago seguro por WhatsApp. Activación inmediata, factura electrónica incluida y cancelas cuando quieras.
                  </p>
                </div>
                <a href="https://wa.me/573000000000?text=Hola%2C%20quiero%20activar%20el%20plan%20Pro%20de%20ImpuestosAlD%C3%ADa%20para%20mi%20renta%202026"
                  target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm"
                  style={{ background: "#25D366", color: "#fff" }}>
                  <MessageCircle size={16} /> Activar Pro por WhatsApp
                </a>
              </div>

              {/* ROI: el costo de no tenerla */}
              <div className="rounded-xl p-6 text-white mb-12" style={{ background: EMERALD_DK }}>
                <h3 className="text-lg mb-4 flex items-center gap-2" style={{ fontFamily: "Georgia, serif", color: GOLD }}>
                  <BarChart3 size={18} /> El costo de NO tenerla (UVT 2026: {fmt(UVT[2026])})
                </h3>
                <div className="grid sm:grid-cols-4 gap-4 text-sm">
                  {DOLOR_ROI.map(d => (
                    <div key={d.dolor} className="bg-white/10 rounded-lg p-4">
                      <p className="text-xl" style={{ fontFamily: "Georgia, serif", color: GOLD }}>
                        {d.valor ? fmt(d.valor) : "5% / mes"}
                      </p>
                      <p className="font-semibold text-xs mt-1">{d.dolor}</p>
                      <p className="text-xs opacity-75 mt-0.5">{d.nota}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Simulador de sanciones — gancho premium */}
              <div className="rounded-xl border p-6 mb-12 bg-white relative overflow-hidden" style={{ borderColor: "#E3E0D7" }}>
                <h3 className="text-lg mb-1 flex items-center gap-2" style={{ fontFamily: "Georgia, serif" }}>
                  <Calculator size={18} color={EMERALD} /> Simulador de sanción por extemporaneidad (art. 641 E.T.)
                  {!esPro && <span className="flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full" style={{ background: "#F3EFE4", color: "#7A6A33" }}><Lock size={11} /> PRO</span>}
                </h3>
                <p className="text-xs mb-4" style={{ color: "#6B736E" }}>5% del impuesto a cargo por mes o fracción de retraso, mínimo 10 UVT.</p>
                <div className="grid sm:grid-cols-3 gap-3 items-end" style={{ filter: esPro ? "none" : "blur(4px)", pointerEvents: esPro ? "auto" : "none" }}>
                  <label className="text-sm">Impuesto a cargo (pesos)
                    <input value={sancionBase} onChange={e => setSancionBase(e.target.value)} inputMode="numeric"
                      placeholder="Ej: 12000000" className="w-full border rounded px-3 py-2 mt-1" style={{ borderColor: "#CFCBBF" }} />
                  </label>
                  <label className="text-sm">Meses de retraso: <b>{sancionMeses}</b>
                    <input type="range" min="1" max="20" value={sancionMeses}
                      onChange={e => setSancionMeses(+e.target.value)} className="w-full mt-2" />
                  </label>
                  <div className="rounded-lg p-3 text-center" style={{ background: "#FBEAE8" }}>
                    <p className="text-xs" style={{ color: "#8C1D18" }}>Sanción estimada</p>
                    <p className="text-xl font-bold" style={{ color: "#8C1D18", fontFamily: "Georgia, serif" }}>
                      {sancionBase ? fmt(Math.min(sancion, num(sancionBase))) : fmt(10 * UVT[2026])}
                    </p>
                  </div>
                </div>
                {!esPro && (
                  <div className="absolute inset-0 flex items-center justify-center" style={{ background: "rgba(250,249,245,.55)" }}>
                    <button onClick={() => setPlan("pro")}
                      className="flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-sm shadow-lg"
                      style={{ background: GOLD, color: EMERALD_DK }}>
                      <Sparkles size={16} /> Desbloquear con Pro — 14 días gratis
                    </button>
                  </div>
                )}
              </div>

              {/* Prueba social */}
              <h3 className="text-lg mb-4 text-center" style={{ fontFamily: "Georgia, serif" }}>Quienes ya duermen tranquilos</h3>
              <div className="grid md:grid-cols-3 gap-4 mb-10">
                {TESTIMONIOS.map(t => (
                  <blockquote key={t.quien} className="rounded-lg border bg-white p-5 text-sm" style={{ borderColor: "#E3E0D7" }}>
                    <MessageCircle size={16} color={GOLD} className="mb-2" />
                    <p className="mb-3" style={{ color: "#4A524E" }}>"{t.texto}"</p>
                    <footer className="text-xs font-semibold" style={{ color: EMERALD_DK }}>{t.quien}</footer>
                  </blockquote>
                ))}
              </div>
              <p className="text-center text-xs" style={{ color: "#8A8F8A" }}>
                Testimonios ilustrativos del prototipo · Garantía: si una alerta nuestra falla y te sancionan por ese vencimiento, te devolvemos el año completo.
              </p>
            </section>
          );
        })()}

        {/* ---------------- ASESORÍA (LA FIRMA) ---------------- */}
        {tab === "asesoria" && (
          <section>
            {/* Hero de la firma */}
            <div className="text-center max-w-2xl mx-auto mb-10">
              <p className="text-xs tracking-widest font-bold mb-2" style={{ color: GOLD }}>IMPUESTOSALDÍA CONSULTORES</p>
              <h2 className="text-3xl mb-3" style={{ fontFamily: "Georgia, serif" }}>
                La firma que las grandes no ven venir
              </h2>
              <p className="text-sm" style={{ color: "#6B736E" }}>
                Contadores públicos titulados + la tecnología de esta app. Atendemos a las personas y pymes
                que las grandes firmas ignoran, a una fracción del precio y con respuesta en horas, no semanas.
              </p>
            </div>

            {/* Cómo funciona: el embudo en 3 pasos */}
            <div className="grid sm:grid-cols-3 gap-4 mb-10">
              {[
                { paso: "1", titulo: "Usa la app gratis", desc: "Consulta tu fecha, verifica si estás obligado y mide tu riesgo en el semáforo." },
                { paso: "2", titulo: "Pide tu Diagnóstico 360", desc: "Un consultor revisa TU caso real: exógena, RUT, deducciones y riesgos. Informe escrito + videollamada." },
                { paso: "3", titulo: "Asesoría formal", desc: "Si necesitas más, pasas con el mismo consultor. El valor del diagnóstico se descuenta al 100%." },
              ].map((p, i) => (
                <div key={p.paso} className="rounded-xl border bg-white p-5 relative" style={{ borderColor: "#E3E0D7" }}>
                  <span className="absolute -top-3 left-5 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
                    style={{ background: EMERALD, color: "#fff" }}>{p.paso}</span>
                  <h3 className="font-semibold text-sm mt-3 mb-1">{p.titulo}</h3>
                  <p className="text-sm" style={{ color: "#4A524E" }}>{p.desc}</p>
                  {i < 2 && <ArrowRight size={18} color={GOLD} className="hidden sm:block absolute -right-3 top-1/2 -translate-y-1/2 z-10" />}
                </div>
              ))}
            </div>

            {/* EL PRODUCTO ESTRELLA: Diagnóstico 360 */}
            <div className="rounded-xl p-6 sm:p-8 text-white mb-10" style={{ background: `linear-gradient(135deg, ${EMERALD_DK}, ${EMERALD})`, border: `2px solid ${GOLD}` }}>
              <div className="flex flex-wrap gap-6 items-center justify-between">
                <div className="max-w-xl">
                  <p className="text-xs tracking-widest font-bold mb-1" style={{ color: GOLD }}>EL PRODUCTO ESTRELLA</p>
                  <h3 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif" }}>Diagnóstico Fiscal 360°</h3>
                  <ul className="text-sm space-y-1.5 opacity-95">
                    <li className="flex gap-2"><Check size={15} color={GOLD} className="shrink-0 mt-0.5" /> Revisión de tu RUT, exógena y cruces DIAN por un contador titulado</li>
                    <li className="flex gap-2"><Check size={15} color={GOLD} className="shrink-0 mt-0.5" /> Informe escrito: tus riesgos, tus deducciones perdidas y tu plan de acción</li>
                    <li className="flex gap-2"><Check size={15} color={GOLD} className="shrink-0 mt-0.5" /> Videollamada de 45 minutos para resolver TU caso</li>
                    <li className="flex gap-2"><Check size={15} color={GOLD} className="shrink-0 mt-0.5" /> Si contratas cualquier servicio después, el diagnóstico se abona al 100%</li>
                  </ul>
                </div>
                <div className="text-center">
                  <p className="text-4xl" style={{ fontFamily: "Georgia, serif", color: GOLD }}>$249.900</p>
                  <p className="text-xs opacity-80 mb-3">pago único · entrega en 72 horas</p>
                  <a href="https://wa.me/573000000000?text=Hola%2C%20quiero%20mi%20Diagn%C3%B3stico%20Fiscal%20360%20de%20ImpuestosAlD%C3%ADa"
                    target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm"
                    style={{ background: GOLD, color: EMERALD_DK }}>
                    <Phone size={16} /> Agendar mi diagnóstico
                  </a>
                  <p className="text-xs opacity-70 mt-2">Pagas con Nequi, PSE o tarjeta</p>
                </div>
              </div>
            </div>

            {/* UNIDAD DE DEFENSA DIAN */}
            <div className="rounded-xl border-2 p-6 sm:p-8 mb-10 bg-white" style={{ borderColor: "#B3261E" }}>
              <p className="text-xs tracking-widest font-bold mb-1" style={{ color: "#B3261E" }}>UNIDAD DE DEFENSA · FISCALIZACIÓN DIAN</p>
              <h3 className="text-2xl mb-2" style={{ fontFamily: "Georgia, serif" }}>¿Te llegó carta de la DIAN? No respondas solo.</h3>
              <p className="text-sm mb-6 max-w-2xl" style={{ color: "#4A524E" }}>
                Cada etapa del proceso tiene un término legal que corre desde la notificación. Responder mal — o tarde — puede
                convertir una duda en una sanción del 100% al 200% del impuesto. Nuestro equipo atiende cada etapa:
              </p>

              {/* Línea de vida del proceso */}
              <div className="space-y-3 mb-6">
                {[
                  { etapa: "Visita de fiscalización o inspección tributaria", plazo: "Te acompañamos EN la visita", desc: "Un profesional presente o en línea durante la diligencia: qué exhibir, qué consta en el acta y qué no estás obligado a entregar en ese momento." },
                  { etapa: "Requerimiento ordinario de información", plazo: "Término del requerimiento", desc: "Preparamos la respuesta completa y soportada. No responder trae sanción del art. 651 E.T." },
                  { etapa: "Requerimiento especial (art. 703 E.T.)", plazo: "3 meses para responder", desc: "La DIAN propone modificar tu declaración. Es EL momento decisivo del proceso: aquí se gana o se pierde. Respuesta técnica con contador y abogado." },
                  { etapa: "Liquidación oficial de revisión (art. 702 E.T.)", plazo: "Recurso: 2 meses", desc: "Interponemos el recurso de reconsideración con toda la argumentación probatoria y jurisprudencial." },
                  { etapa: "Pliego de cargos y resoluciones sanción", plazo: "Según acto: 1 mes típico", desc: "Descargos técnicos y solicitud de reducción de sanciones cuando la ley lo permite (arts. 640, 651 E.T.)." },
                ].map((e, i) => (
                  <div key={e.etapa} className="flex gap-3 items-start rounded-lg border p-4" style={{ borderColor: "#F0E4E2", background: "#FDFAF9" }}>
                    <span className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5"
                      style={{ background: "#B3261E", color: "#fff" }}>{i + 1}</span>
                    <div className="text-sm flex-1">
                      <div className="flex flex-wrap justify-between gap-2">
                        <b>{e.etapa}</b>
                        <span className="text-xs px-2 py-0.5 rounded-full font-semibold shrink-0" style={{ background: "#FBEAE8", color: "#8C1D18" }}>⏱ {e.plazo}</span>
                      </div>
                      <p style={{ color: "#4A524E" }}>{e.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Compromisos (lo que SÍ garantizamos) */}
              <div className="grid sm:grid-cols-3 gap-3 mb-6 text-sm">
                {[
                  "Respuesta radicada dentro del término legal, garantizado",
                  "Tarifa fija conocida ANTES de empezar — sin sorpresas por horas",
                  "Ningún cliente atiende una visita o requerimiento solo",
                ].map(c => (
                  <div key={c} className="flex gap-2 items-start rounded-lg p-3" style={{ background: "#F1EFE7" }}>
                    <Check size={15} color={EMERALD} className="shrink-0 mt-0.5" /> <span>{c}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm" style={{ color: "#6B736E" }}>
                  <b style={{ color: INK }}>Urgencias:</b> si ya te notificaron, cada día cuenta. Primera revisión del documento <b>sin costo</b> en menos de 24 horas.
                </p>
                <a href="https://wa.me/573000000000?text=URGENTE%3A%20me%20lleg%C3%B3%20una%20notificaci%C3%B3n%20de%20la%20DIAN%20y%20necesito%20defensa"
                  target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-sm"
                  style={{ background: "#B3261E", color: "#fff" }}>
                  <Phone size={16} /> SOS DIAN — enviar mi notificación ya
                </a>
              </div>
            </div>

            {/* Menú de servicios de la firma */}
            <h3 className="text-lg mb-4" style={{ fontFamily: "Georgia, serif" }}>Servicios de la firma</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {[
                { s: "Declaración de renta personas naturales", p: "desde $189.900", d: "Elaboración, revisión de deducciones y presentación. Con garantía: si hay sanción por error nuestro, la asumimos." },
                { s: "Planeación tributaria anual", p: "desde $890.000", d: "Estrategia legal para pagar lo justo el próximo año: aportes voluntarios, AFC, dependientes, estructura de ingresos." },
                { s: "Defensa DIAN integral (ver Unidad de Defensa)", p: "tarifa fija por etapa", d: "Visitas, requerimientos especiales, liquidaciones oficiales, pliegos de cargos y recursos de reconsideración." },
                { s: "Impuestos pyme (renta, IVA, ICA, exógena)", p: "desde $490.000/mes", d: "Tu departamento de impuestos tercerizado, con el panel de la app incluido." },
                { s: "Precios de transferencia", p: "cotización", d: "Declaración informativa e informe local para pymes con vinculados del exterior, a precio pyme." },
                { s: "Actualización de RUT y trámites DIAN", p: "desde $79.900", d: "Responsabilidades, actividades económicas, firma electrónica y RUB sin filas ni enredos." },
              ].map(sv => (
                <article key={sv.s} className="rounded-lg border bg-white p-5 flex flex-col" style={{ borderColor: "#E3E0D7" }}>
                  <h4 className="font-semibold text-sm mb-1">{sv.s}</h4>
                  <p className="text-lg mb-2" style={{ fontFamily: "Georgia, serif", color: EMERALD }}>{sv.p}</p>
                  <p className="text-sm flex-1" style={{ color: "#4A524E" }}>{sv.d}</p>
                </article>
              ))}
            </div>

            <div className="rounded-lg p-4 text-sm text-center" style={{ background: "#F1EFE7", color: "#5C6360" }}>
              Todos los servicios son prestados por contadores públicos con tarjeta profesional vigente y abogados tributaristas aliados.
              La app es la herramienta; las personas firman y responden.
            </div>
          </section>
        )}

      </main>

      <footer className="border-t mt-10" style={{ borderColor: "#E3E0D7" }}>
        <div className="max-w-6xl mx-auto px-5 py-5 text-xs" style={{ color: "#8A8F8A" }}>
          Herramienta de orientación. No sustituye la asesoría de un contador público o abogado tributarista, ni garantiza la ausencia de fiscalización.
          Verifica siempre las fuentes oficiales: DIAN (muisca.dian.gov.co) y la Secretaría de Hacienda de cada municipio. Próxima fase: LATAM 🌎
        </div>
      </footer>
    </div>
  );
}
