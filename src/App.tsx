import React, { useState, useMemo } from 'react';
import {
  MapPin, Search, Wrench, Truck, ShieldCheck, Star, Clock, Calendar,
  Sun, Moon, Globe, CheckCircle2, X, ChevronRight, Phone, Car,
  AlertCircle, SlidersHorizontal, LayoutDashboard, Compass,
  Navigation, DollarSign, UserCheck, Ban, Check, Sparkles, Info
} from 'lucide-react';

// ============================================================================
// BILINGUAL DICTIONARY (EN / ES)
// ============================================================================
const TRANSLATIONS = {
  en: {
    brandSub: 'Concept Prototype',
    customerView: 'Explore',
    mechanicPortal: 'Mechanic Portal',
    zipPlaceholder: 'ZIP (e.g. 33880)',
    allServices: 'All Services',
    searchTitle: 'Find trusted mechanics in Winter Haven, FL',
    allModes: 'All',
    shopMode: 'Physical Shop',
    mobileMode: 'Mobile Mechanic',
    availableToday: 'Available Today',
    aseVerified: 'ASE Verified',
    rating48: '4.8+ Rating',
    under5mi: 'Under 5 mi',
    resultsCount: (n) => `${n} ${n === 1 ? 'mechanic' : 'mechanics'} found`,
    diagnosticFrom: 'Diag. from',
    milesAway: 'mi',
    pausedBadge: 'Paused Today',
    availableNowBadge: 'Available Today',
    quickSlots: 'Next available:',
    noSlotsToday: 'Check calendar for times',
    viewProfile: 'View Profile & Book',
    close: 'Close',
    coverageArea: 'Coverage Area',
    verifiedBadges: 'Credentials & Trust',
    ratingBreakdown: 'Rating Breakdown',
    punctuality: 'Punctuality',
    honesty: 'Honesty',
    quality: 'Quality',
    serviceMenu: 'Services & Base Estimates',
    selectDate: '1. Select Date',
    selectTime: '2. Select Time Slot',
    booked: 'Booked',
    blocked: 'Blocked',
    vehicleDetails: '3. Vehicle Details (Optional)',
    vehiclePlaceholder: 'Year, Make, Model (e.g., 2021 Honda Civic)',
    notesPlaceholder: 'Brief note about the issue...',
    confirmBooking: 'Confirm Appointment',
    bookingSummary: 'Appointment Summary',
    payDirectlyNote: 'No payment is processed online. Payment is settled directly with the mechanic after service.',
    bookingSuccessTitle: 'Appointment Confirmed!',
    bookingSuccessDesc: 'This time slot has been automatically blocked in the calendar and sent to the Mechanic Dashboard.',
    backToExplore: 'Back to Explore',
    viewInDashboard: 'See in Mechanic Portal',
    // Mechanic Dashboard
    portalTitle: 'Pro Workspace',
    previewingAs: 'Previewing as:',
    statusOnline: 'Online · Accepting Bookings',
    statusPaused: 'Paused Today',
    kpiToday: "Today's Appts",
    kpiRevenue: 'Est. Revenue (Ref.)',
    kpiPending: 'Pending Requests',
    kpiRating: 'Rating',
    upcomingAppts: 'Appointments Queue',
    noAppts: 'No appointments scheduled yet.',
    accept: 'Accept',
    decline: 'Decline',
    markOnWay: 'On the Way',
    markInService: 'In Service',
    markCompleted: 'Complete',
    statusLabels: {
      pending: 'Pending',
      confirmed: 'Confirmed',
      on_the_way: 'On the Way',
      in_service: 'In Service',
      completed: 'Completed',
      declined: 'Declined',
    },
    scheduleManager: 'Quick Schedule Block Manager',
    scheduleManagerDesc: 'Click any slot to manually block or unblock it. Changes reflect immediately in the Customer View calendar.',
    // Map
    mapTitle: 'Winter Haven, FL',
    mapLegendShop: 'Shop',
    mapLegendMobile: 'Mobile',
    mapLegendAvail: 'Available Today',
    allZips: 'All ZIPs',
    // Services
    services: {
      all: 'All Services',
      brakes: 'Brakes',
      diagnostics: 'Diagnostics',
      oil: 'Oil Change',
      ac: 'A/C Repair',
      battery: 'Battery',
      tires: 'Tires',
      engine: 'Engine',
      electrical: 'Electrical',
    },
    // Legal Disclaimer
    legalNotice: 'Norvak Labs develops the technology platform only. Norvak Labs does not manage mechanical services, employ mechanics, or process payments.',
    legalBadge: 'Conceptual Prototype · Simulated Data · No Backend',
  },
  es: {
    brandSub: 'Prototipo Conceptual',
    customerView: 'Explorar',
    mechanicPortal: 'Portal Mecánico',
    zipPlaceholder: 'ZIP (ej. 33880)',
    allServices: 'Todos los servicios',
    searchTitle: 'Encuentra mecánicos confiables en Winter Haven, FL',
    allModes: 'Todos',
    shopMode: 'Taller Físico',
    mobileMode: 'A Domicilio',
    availableToday: 'Disponible Hoy',
    aseVerified: 'ASE Verificado',
    rating48: 'Calificación 4.8+',
    under5mi: 'Menos de 5 mi',
    resultsCount: (n) => `${n} ${n === 1 ? 'mecánico encontrado' : 'mecánicos encontrados'}`,
    diagnosticFrom: 'Diag. desde',
    milesAway: 'mi',
    pausedBadge: 'En Pausa Hoy',
    availableNowBadge: 'Disponible Hoy',
    quickSlots: 'Próximos horarios:',
    noSlotsToday: 'Ver calendario completo',
    viewProfile: 'Ver Perfil y Reservar',
    close: 'Cerrar',
    coverageArea: 'Área de Cobertura',
    verifiedBadges: 'Credenciales y Confianza',
    ratingBreakdown: 'Desglose de Calificación',
    punctuality: 'Puntualidad',
    honesty: 'Honestidad',
    quality: 'Calidad',
    serviceMenu: 'Servicios y Estimados Base',
    selectDate: '1. Selecciona Fecha',
    selectTime: '2. Selecciona Horario',
    booked: 'Reservado',
    blocked: 'Bloqueado',
    vehicleDetails: '3. Datos del Vehículo (Opcional)',
    vehiclePlaceholder: 'Año, Marca, Modelo (ej. 2021 Honda Civic)',
    notesPlaceholder: 'Nota breve sobre el problema...',
    confirmBooking: 'Confirmar Cita',
    bookingSummary: 'Resumen de la Cita',
    payDirectlyNote: 'No se procesan pagos en línea. El pago se acuerda y liquida directamente con el mecánico tras el servicio.',
    bookingSuccessTitle: '¡Cita Confirmada!',
    bookingSuccessDesc: 'Este horario se bloqueó automáticamente en el calendario y ya aparece en el Dashboard del Mecánico.',
    backToExplore: 'Volver a Explorar',
    viewInDashboard: 'Ver en Portal Mecánico',
    // Mechanic Dashboard
    portalTitle: 'Espacio Pro',
    previewingAs: 'Previsualizando como:',
    statusOnline: 'En Línea · Aceptando Citas',
    statusPaused: 'En Pausa Hoy',
    kpiToday: 'Citas Hoy',
    kpiRevenue: 'Ingreso Est. (Ref.)',
    kpiPending: 'Pendientes',
    kpiRating: 'Calificación',
    upcomingAppts: 'Cola de Citas',
    noAppts: 'No hay citas programadas aún.',
    accept: 'Aceptar',
    decline: 'Rechazar',
    markOnWay: 'En Camino',
    markInService: 'En Revisión',
    markCompleted: 'Completar',
    statusLabels: {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      on_the_way: 'En Camino',
      in_service: 'En Revisión',
      completed: 'Completada',
      declined: 'Rechazada',
    },
    scheduleManager: 'Gestor Rápido de Horarios',
    scheduleManagerDesc: 'Haz clic en cualquier bloque para bloquearlo o desbloquearlo manualmente. Se refleja al instante en la Vista del Cliente.',
    // Map
    mapTitle: 'Winter Haven, FL',
    mapLegendShop: 'Taller',
    mapLegendMobile: 'Móvil',
    mapLegendAvail: 'Disponible Hoy',
    allZips: 'Todos ZIP',
    // Services
    services: {
      all: 'Todos los servicios',
      brakes: 'Frenos',
      diagnostics: 'Diagnóstico',
      oil: 'Cambio de Aceite',
      ac: 'Aire Acondicionado',
      battery: 'Batería',
      tires: 'Neumáticos',
      engine: 'Motor',
      electrical: 'Sistema Eléctrico',
    },
    // Legal Disclaimer
    legalNotice: 'Norvak Labs desarrolla únicamente la plataforma tecnológica. Norvak Labs no administra servicios mecánicos, no emplea mecánicos ni procesa pagos.',
    legalBadge: 'Prototipo Conceptual · Datos Simulados · Sin Backend',
  },
};

// ============================================================================
// DATE & TIME SLOTS
// ============================================================================
const DATES = [
  { id: '2026-12-26', labelEn: 'Today', labelEs: 'Hoy', sub: 'Dec 26' },
  { id: '2026-12-27', labelEn: 'Sun', labelEs: 'Dom', sub: 'Dec 27' },
  { id: '2026-12-28', labelEn: 'Mon', labelEs: 'Lun', sub: 'Dec 28' },
  { id: '2026-12-29', labelEn: 'Tue', labelEs: 'Mar', sub: 'Dec 29' },
  { id: '2026-12-30', labelEn: 'Wed', labelEs: 'Mié', sub: 'Dec 30' },
];

const TIME_SLOTS = ['08:00 AM', '09:30 AM', '11:00 AM', '01:00 PM', '02:30 PM', '04:00 PM', '05:30 PM'];

// ============================================================================
// INITIAL FICTIONAL DATA (WINTER HAVEN, FL)
// ============================================================================
const INITIAL_MECHANICS = [
  {
    id: 'm1',
    name: 'Apex Auto Care',
    initials: 'AA',
    gradient: 'from-sky-500 to-cyan-600',
    mode: 'shop',
    zip: '33880',
    addressEn: '1240 Cypress Gardens Blvd, Winter Haven, FL 33880',
    addressEs: '1240 Cypress Gardens Blvd, Winter Haven, FL 33880',
    distance: 1.8,
    diagFee: 65,
    rating: 4.9,
    reviewsCount: 84,
    aseVerified: true,
    insured: true,
    isOnline: true,
    specialties: ['brakes', 'diagnostics', 'oil', 'ac'],
    mapPos: { x: 46, y: 58 }, // SVG coordinate %
    bioEn: 'Full-service family-owned automotive shop near Cypress Gardens Blvd specializing in precision diagnostics, brake systems, and preventative maintenance.',
    bioEs: 'Taller automotriz familiar cerca de Cypress Gardens Blvd especializado en diagnóstico computarizado, sistemas de frenos y mantenimiento preventivo.',
    ratingsDetail: { punctuality: 4.9, honesty: 5.0, quality: 4.8 },
    servicesMenu: [
      { id: 'diagnostics', price: 65 },
      { id: 'brakes', price: 145 },
      { id: 'oil', price: 68 },
      { id: 'ac', price: 95 },
    ],
  },
  {
    id: 'm2',
    name: 'Carlos Méndez Móvil',
    initials: 'CM',
    gradient: 'from-emerald-500 to-teal-600',
    mode: 'mobile',
    zip: '33880',
    addressEn: 'Mobile Service · 15 mi radius (33880 / 33881 / 33884)',
    addressEs: 'Servicio Móvil · Radio de 15 mi (33880 / 33881 / 33884)',
    distance: 0.9,
    diagFee: 55,
    rating: 4.9,
    reviewsCount: 62,
    aseVerified: true,
    insured: true,
    isOnline: true,
    specialties: ['diagnostics', 'battery', 'oil', 'brakes'],
    mapPos: { x: 35, y: 42 },
    bioEn: 'Certified bilingual mobile mechanic bringing dealer-grade scanning tools straight to your driveway or workplace across Winter Haven.',
    bioEs: 'Mecánico móvil certificado y bilingüe. Llevo herramientas de diagnóstico profesional directamente a tu casa o trabajo en todo Winter Haven.',
    ratingsDetail: { punctuality: 5.0, honesty: 4.9, quality: 4.9 },
    servicesMenu: [
      { id: 'diagnostics', price: 55 },
      { id: 'battery', price: 45 },
      { id: 'oil', price: 72 },
      { id: 'brakes', price: 135 },
    ],
  },
  {
    id: 'm3',
    name: 'Chain of Lakes Garage',
    initials: 'CL',
    gradient: 'from-indigo-500 to-blue-700',
    mode: 'shop',
    zip: '33884',
    addressEn: '4105 US Hwy 27 S, Winter Haven, FL 33884',
    addressEs: '4105 US Hwy 27 S, Winter Haven, FL 33884',
    distance: 4.6,
    diagFee: 75,
    rating: 4.7,
    reviewsCount: 119,
    aseVerified: true,
    insured: true,
    isOnline: true,
    specialties: ['ac', 'engine', 'diagnostics'],
    mapPos: { x: 74, y: 66 },
    bioEn: 'Heavy-duty engine diagnostics and Florida-ready A/C specialists located conveniently along the Hwy 27 corridor.',
    bioEs: 'Especialistas en diagnóstico de motor y sistemas de aire acondicionado preparados para el calor de Florida, ubicados en la Hwy 27.',
    ratingsDetail: { punctuality: 4.6, honesty: 4.7, quality: 4.8 },
    servicesMenu: [
      { id: 'ac', price: 89 },
      { id: 'engine', price: 110 },
      { id: 'diagnostics', price: 75 },
    ],
  },
  {
    id: 'm4',
    name: 'Polk Wrench Express',
    initials: 'PW',
    gradient: 'from-amber-500 to-orange-600',
    mode: 'mobile',
    zip: '33881',
    addressEn: 'Mobile Unit · Havendale Blvd & North Winter Haven',
    addressEs: 'Unidad Móvil · Havendale Blvd y Norte de Winter Haven',
    distance: 3.1,
    diagFee: 50,
    rating: 4.6,
    reviewsCount: 39,
    aseVerified: false,
    insured: true,
    isOnline: true,
    specialties: ['tires', 'brakes', 'battery'],
    mapPos: { x: 52, y: 26 },
    bioEn: 'Fast roadside and driveway assistance for tire replacements, brake pads, and dead batteries throughout the Havendale area.',
    bioEs: 'Asistencia rápida a domicilio para cambio de neumáticos, pastillas de freno y baterías en toda la zona de Havendale Blvd.',
    ratingsDetail: { punctuality: 4.7, honesty: 4.6, quality: 4.5 },
    servicesMenu: [
      { id: 'tires', price: 40 },
      { id: 'brakes', price: 125 },
      { id: 'battery', price: 40 },
    ],
  },
  {
    id: 'm5',
    name: 'Haven Precision Motors',
    initials: 'HP',
    gradient: 'from-slate-600 to-slate-800',
    mode: 'shop',
    zip: '33880',
    addressEn: '215 Central Ave W, Downtown Winter Haven, FL 33880',
    addressEs: '215 Central Ave W, Downtown Winter Haven, FL 33880',
    distance: 2.2,
    diagFee: 85,
    rating: 4.9,
    reviewsCount: 51,
    aseVerified: true,
    insured: true,
    isOnline: false,
    specialties: ['electrical', 'diagnostics', 'engine'],
    mapPos: { x: 40, y: 36 },
    bioEn: 'Boutique diagnostic shop in Downtown Winter Haven focused on complex electrical troubleshooting, hybrids, and European imports.',
    bioEs: 'Taller boutique en Downtown Winter Haven enfocado en fallas eléctricas complejas, híbridos y vehículos europeos.',
    ratingsDetail: { punctuality: 4.9, honesty: 4.9, quality: 5.0 },
    servicesMenu: [
      { id: 'electrical', price: 95 },
      { id: 'diagnostics', price: 85 },
      { id: 'engine', price: 130 },
    ],
  },
];

// Key format: `${mechanicId}_${dateId}_${timeSlot}`
const INITIAL_BLOCKED_SLOTS = {
  'm1_2026-12-26_09:30 AM': 'booked',
  'm1_2026-12-26_01:00 PM': 'booked',
  'm1_2026-12-27_11:00 AM': 'manual',
  'm2_2026-12-26_08:00 AM': 'booked',
  'm2_2026-12-26_02:30 PM': 'booked',
  'm3_2026-12-26_11:00 AM': 'booked',
  'm4_2026-12-26_09:30 AM': 'booked',
  'm5_2026-12-26_01:00 PM': 'manual',
};

const INITIAL_APPOINTMENTS = [
  {
    id: 'apt-101',
    mechanicId: 'm1',
    customerName: 'Elena Ramírez',
    vehicle: '2020 Toyota RAV4',
    serviceId: 'brakes',
    price: 145,
    dateId: '2026-12-26',
    timeSlot: '09:30 AM',
    status: 'confirmed',
    notes: 'Squeaking sound when braking.',
  },
  {
    id: 'apt-102',
    mechanicId: 'm1',
    customerName: 'Marcus Vance',
    vehicle: '2019 Ford F-150',
    serviceId: 'diagnostics',
    price: 65,
    dateId: '2026-12-26',
    timeSlot: '01:00 PM',
    status: 'pending',
    notes: 'Check engine light turned on yesterday.',
  },
  {
    id: 'apt-103',
    mechanicId: 'm2',
    customerName: 'Sofía Torres',
    vehicle: '2022 Honda Civic',
    serviceId: 'battery',
    price: 45,
    dateId: '2026-12-26',
    timeSlot: '08:00 AM',
    status: 'on_the_way',
    notes: 'Car won’t start in driveway.',
  },
  {
    id: 'apt-104',
    mechanicId: 'm3',
    customerName: 'David Chen',
    vehicle: '2018 Nissan Rogue',
    serviceId: 'ac',
    price: 89,
    dateId: '2026-12-26',
    timeSlot: '11:00 AM',
    status: 'confirmed',
    notes: 'AC blowing warm air.',
  },
];

// ============================================================================
// STYLIZED WINTER HAVEN INTERACTIVE MAP COMPONENT
// ============================================================================
function WinterHavenMap({
  mechanics,
  activeId,
  onHover,
  onSelect,
  darkMode,
  t,
  selectedZip,
  onZipClick,
}) {
  const bg = darkMode ? '#0d1117' : '#eef4f8';
  const roadColor = darkMode ? '#21262d' : '#cbd5e1';
  const roadHighlight = darkMode ? '#30363d' : '#94a3b8';
  const lakeColor = darkMode ? '#102a43' : '#bae6fd';
  const labelColor = darkMode ? '#64748b' : '#475569';
  const zipBg = darkMode ? 'rgba(0, 229, 255, 0.08)' : 'rgba(14, 165, 233, 0.08)';
  const zipBorder = darkMode ? 'rgba(0, 229, 255, 0.28)' : 'rgba(14, 165, 233, 0.35)';

  return (
    <div
      className={`relative w-full h-full min-h-[360px] lg:min-h-[600px] rounded-2xl overflow-hidden border select-none ${
        darkMode ? 'border-slate-800 bg-[#0d1117]' : 'border-slate-200 bg-[#eef4f8]'
      }`}
    >
      {/* Top Map Label */}
      <div className="absolute top-3 left-3 z-20 flex flex-wrap items-center gap-2">
        <div
          className={`px-3 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md border flex items-center gap-1.5 shadow-sm ${
            darkMode
              ? 'bg-slate-900/80 border-slate-700 text-slate-100'
              : 'bg-white/90 border-slate-200 text-slate-800'
          }`}
        >
          <Navigation className="w-3.5 h-3.5 text-sky-500" />
          {t.mapTitle}
        </div>
        <div className="flex items-center gap-1">
          {['all', '33880', '33881', '33884'].map((z) => (
            <button
              key={z}
              onClick={() => onZipClick(z === 'all' ? '' : z)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition border backdrop-blur-md ${
                (z === 'all' && !selectedZip) || selectedZip === z
                  ? darkMode
                    ? 'bg-cyan-400 text-slate-950 border-cyan-300 font-semibold'
                    : 'bg-sky-500 text-white border-sky-500 font-semibold'
                  : darkMode
                  ? 'bg-slate-900/75 text-slate-300 border-slate-700 hover:border-cyan-400/50'
                  : 'bg-white/85 text-slate-600 border-slate-200 hover:border-sky-400'
              }`}
            >
              {z === 'all' ? t.allZips : z}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive SVG Stylized Geography */}
      <svg viewBox="0 0 100 100" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice">
        <rect x="0" y="0" width="100" height="100" fill={bg} />

        {/* Subtle Grid */}
        <defs>
          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
            <path
              d="M 10 0 L 0 0 0 10"
              fill="none"
              stroke={darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(15,23,42,0.04)'}
              strokeWidth="0.3"
            />
          </pattern>
        </defs>
        <rect width="100" height="100" fill="url(#grid)" />

        {/* ZIP Zones */}
        <circle
          cx="42"
          cy="45"
          r="24"
          fill={selectedZip === '33880' ? zipBg : 'transparent'}
          stroke={selectedZip === '33880' ? zipBorder : 'transparent'}
          strokeWidth="0.6"
          strokeDasharray="2 1.5"
        />
        <circle
          cx="54"
          cy="22"
          r="19"
          fill={selectedZip === '33881' ? zipBg : 'transparent'}
          stroke={selectedZip === '33881' ? zipBorder : 'transparent'}
          strokeWidth="0.6"
          strokeDasharray="2 1.5"
        />
        <circle
          cx="75"
          cy="68"
          r="20"
          fill={selectedZip === '33884' ? zipBg : 'transparent'}
          stroke={selectedZip === '33884' ? zipBorder : 'transparent'}
          strokeWidth="0.6"
          strokeDasharray="2 1.5"
        />

        {/* Iconic Winter Haven Lakes */}
        {/* Lake Howard */}
        <path
          d="M22 36 Q28 29 36 33 Q40 41 33 48 Q24 51 20 43 Z"
          fill={lakeColor}
          opacity="0.9"
        />
        <text x="29" y="42" fontSize="2.3" fill={labelColor} textAnchor="middle" fontWeight="500">
          Lake Howard
        </text>
        {/* Lake Eloise */}
        <path
          d="M52 68 Q62 63 68 72 Q65 82 54 80 Q47 75 52 68 Z"
          fill={lakeColor}
          opacity="0.9"
        />
        <text x="58" y="75" fontSize="2.3" fill={labelColor} textAnchor="middle" fontWeight="500">
          Lake Eloise
        </text>
        {/* Lake May / Mirror */}
        <ellipse cx="48" cy="46" rx="4.5" ry="3.2" fill={lakeColor} opacity="0.85" />
        {/* Lake Rochelle (North) */}
        <path
          d="M35 12 Q45 8 50 16 Q44 22 34 18 Z"
          fill={lakeColor}
          opacity="0.8"
        />

        {/* Major Road Corridors */}
        {/* Havendale Blvd */}
        <path d="M5 24 Q35 28 70 22" fill="none" stroke={roadHighlight} strokeWidth="1.2" />
        <text x="19" y="22.8" fontSize="2.1" fill={labelColor} fontWeight="600">
          Havendale Blvd
        </text>
        {/* Hwy 17 */}
        <path d="M44 5 L42 52 L38 95" fill="none" stroke={roadColor} strokeWidth="1.3" />
        <text x="45" y="14" fontSize="2" fill={labelColor} fontWeight="600">
          Hwy 17
        </text>
        {/* Cypress Gardens Blvd */}
        <path d="M18 58 Q48 56 88 60" fill="none" stroke={roadHighlight} strokeWidth="1.4" />
        <text x="64" y="55" fontSize="2.1" fill={labelColor} fontWeight="600">
          Cypress Gardens Blvd
        </text>
        {/* US Hwy 27 */}
        <path d="M78 4 L74 52 L79 96" fill="none" stroke={roadHighlight} strokeWidth="1.6" />
        <text x="80" y="34" fontSize="2.2" fill={labelColor} fontWeight="600">
          US Hwy 27
        </text>

        {/* Subtle ZIP Labels */}
        <text x="32" y="64" fontSize="2.4" fill={darkMode ? '#475569' : '#94a3b8'} fontWeight="700">
          33880
        </text>
        <text x="60" y="16" fontSize="2.4" fill={darkMode ? '#475569' : '#94a3b8'} fontWeight="700">
          33881
        </text>
        <text x="68" y="84" fontSize="2.4" fill={darkMode ? '#475569' : '#94a3b8'} fontWeight="700">
          33884
        </text>
      </svg>

      {/* Interactive Smart Markers overlaid on SVG coords */}
      {mechanics.map((m) => {
        const isActive = activeId === m.id;
        return (
          <button
            key={m.id}
            style={{
              left: `${m.mapPos.x}%`,
              top: `${m.mapPos.y}%`,
            }}
            onMouseEnter={() => onHover(m.id)}
            onMouseLeave={() => onHover(null)}
            onClick={() => onSelect(m)}
            className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 transition-all duration-200 flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-lg border font-semibold text-xs tabular-nums ${
              isActive
                ? darkMode
                  ? 'scale-115 bg-cyan-400 text-slate-950 border-white z-30 ring-4 ring-cyan-400/30'
                  : 'scale-115 bg-sky-500 text-white border-white z-30 ring-4 ring-sky-500/30'
                : m.isOnline
                ? darkMode
                  ? 'bg-slate-900 text-white border-slate-700 hover:border-cyan-400'
                  : 'bg-white text-slate-900 border-slate-200 hover:border-sky-500'
                : darkMode
                ? 'bg-slate-800/80 text-slate-400 border-slate-700'
                : 'bg-slate-100/90 text-slate-500 border-slate-300'
            }`}
          >
            {m.mode === 'shop' ? (
              <Wrench className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <Truck className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>${m.diagFee}</span>
            {m.isOnline && (
              <span
                className={`w-2 h-2 rounded-full ${
                  isActive ? 'bg-emerald-950' : 'bg-emerald-500'
                }`}
              />
            )}
          </button>
        );
      })}

      {/* Bottom Legend */}
      <div
        className={`absolute bottom-3 left-3 right-3 sm:right-auto z-20 flex flex-wrap items-center gap-3 px-3 py-2 rounded-xl text-[11px] font-medium backdrop-blur-md border ${
          darkMode
            ? 'bg-slate-900/85 border-slate-700 text-slate-300'
            : 'bg-white/90 border-slate-200 text-slate-600'
        }`}
      >
        <span className="flex items-center gap-1">
          <Wrench className="w-3.5 h-3.5 text-sky-500" /> {t.mapLegendShop}
        </span>
        <span className="flex items-center gap-1">
          <Truck className="w-3.5 h-3.5 text-sky-500" /> {t.mapLegendMobile}
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> {t.mapLegendAvail}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const [lang, setLang] = useState('es'); // Default ES since user requested in Spanish
  const [darkMode, setDarkMode] = useState(false); // Default Light Mode for outdoor readability
  const [activeView, setActiveView] = useState('customer'); // 'customer' | 'mechanic'

  // Shared Live State
  const [mechanics, setMechanics] = useState(INITIAL_MECHANICS);
  const [blockedSlots, setBlockedSlots] = useState(INITIAL_BLOCKED_SLOTS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);

  // Customer Filters
  const [zipFilter, setZipFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [modeFilter, setModeFilter] = useState('all'); // 'all' | 'shop' | 'mobile'
  const [chipAvailToday, setChipAvailToday] = useState(false);
  const [chipAse, setChipAse] = useState(false);
  const [chipHighRating, setChipHighRating] = useState(false);
  const [chipNear, setChipNear] = useState(false);

  // Map & Modal State
  const [hoveredMechanicId, setHoveredMechanicId] = useState(null);
  const [selectedMechanic, setSelectedMechanic] = useState(null);
  const [bookingDate, setBookingDate] = useState(DATES[0].id);
  const [bookingSlot, setBookingSlot] = useState(null);
  const [bookingServiceId, setBookingServiceId] = useState('diagnostics');
  const [vehicleInput, setVehicleInput] = useState('');
  const [notesInput, setNotesInput] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Mechanic Portal State
  const [activeMechanicId, setActiveMechanicId] = useState('m1');
  const [scheduleDate, setScheduleDate] = useState(DATES[0].id);

  const t = TRANSLATIONS[lang];

  // Filtered Mechanics for Customer View
  const filteredMechanics = useMemo(() => {
    return mechanics.filter((m) => {
      if (zipFilter.trim() && m.zip !== zipFilter.trim()) return false;
      if (serviceFilter !== 'all' && !m.specialties.includes(serviceFilter)) return false;
      if (modeFilter !== 'all' && m.mode !== modeFilter) return false;
      if (chipAvailToday && !m.isOnline) return false;
      if (chipAse && !m.aseVerified) return false;
      if (chipHighRating && m.rating < 4.8) return false;
      if (chipNear && m.distance >= 5) return false;
      return true;
    });
  }, [mechanics, zipFilter, serviceFilter, modeFilter, chipAvailToday, chipAse, chipHighRating, chipNear]);

  const activeMechanic = mechanics.find((m) => m.id === activeMechanicId) || mechanics[0];
  const mechanicAppointments = appointments.filter((a) => a.mechanicId === activeMechanic.id);

  // Open Mechanic Profile Modal
  const openMechanicProfile = (mechanic, preselectedSlot = null) => {
    setSelectedMechanic(mechanic);
    setBookingDate(DATES[0].id);
    setBookingSlot(preselectedSlot);
    setBookingServiceId(mechanic.servicesMenu[0]?.id || 'diagnostics');
    setVehicleInput('');
    setNotesInput('');
    setBookingSuccess(false);
  };

  // Confirm Booking (Customer View -> Auto-blocks calendar & pushes to Dashboard)
  const handleConfirmBooking = () => {
    if (!selectedMechanic || !bookingSlot) return;
    const slotKey = `${selectedMechanic.id}_${bookingDate}_${bookingSlot}`;
    if (blockedSlots[slotKey]) return;

    const chosenService =
      selectedMechanic.servicesMenu.find((s) => s.id === bookingServiceId) ||
      selectedMechanic.servicesMenu[0];

    const newAppointment = {
      id: `apt-${Date.now()}`,
      mechanicId: selectedMechanic.id,
      customerName: lang === 'es' ? 'Cliente Demo (Tú)' : 'Demo Customer (You)',
      vehicle: vehicleInput.trim() || (lang === 'es' ? 'Vehículo por confirmar' : 'Vehicle TBD'),
      serviceId: chosenService.id,
      price: chosenService.price,
      dateId: bookingDate,
      timeSlot: bookingSlot,
      status: 'pending',
      notes: notesInput.trim(),
    };

    // 1. Auto-block slot
    setBlockedSlots((prev) => ({
      ...prev,
      [slotKey]: 'booked',
    }));

    // 2. Push to Mechanic Dashboard
    setAppointments((prev) => [newAppointment, ...prev]);

    // 3. Show Success Ticket
    setBookingSuccess(true);
  };

  // Mechanic Portal Actions
  const toggleMechanicOnline = (id) => {
    setMechanics((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isOnline: !m.isOnline } : m))
    );
  };

  const updateAppointmentStatus = (aptId, newStatus) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === aptId ? { ...a, status: newStatus } : a))
    );
  };

  const toggleManualBlock = (mechanicId, dateId, slot) => {
    const key = `${mechanicId}_${dateId}_${slot}`;
    setBlockedSlots((prev) => {
      const copy = { ...prev };
      if (copy[key] === 'manual') {
        delete copy[key];
      } else if (!copy[key]) {
        copy[key] = 'manual';
      }
      return copy;
    });
  };

  // Helper: Get next 2 available slots for a mechanic today
  const getNextSlots = (mechanicId) => {
    const todayId = DATES[0].id;
    return TIME_SLOTS.filter((slot) => !blockedSlots[`${mechanicId}_${todayId}_${slot}`]).slice(0, 2);
  };

  // KPI calculations for Mechanic Dashboard
  const todayApptsCount = mechanicAppointments.filter(
    (a) => a.dateId === DATES[0].id && a.status !== 'declined'
  ).length;
  const estRevenue = mechanicAppointments
    .filter((a) => a.status !== 'declined')
    .reduce((sum, a) => sum + a.price, 0);
  const pendingCount = mechanicAppointments.filter((a) => a.status === 'pending').length;

  return (
    <div
      className={`min-h-screen transition-colors duration-200 font-sans ${
        darkMode ? 'bg-[#101010] text-slate-100' : 'bg-[#F8F9FA] text-slate-900'
      }`}
    >
      {/* ================================================================= */}
      {/* TOP NAVIGATION BAR                                                */}
      {/* ================================================================= */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          darkMode
            ? 'bg-[#101010]/90 border-slate-800'
            : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${
                darkMode
                  ? 'bg-cyan-400 text-slate-950'
                  : 'bg-sky-500 text-white'
              }`}
            >
              NA
            </div>
            <div className="leading-tight">
              <div className="font-bold tracking-tight text-sm sm:text-base flex items-center gap-2">
                <span>Norvak Auto</span>
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${
                    darkMode
                      ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                      : 'bg-sky-50 text-sky-700 border-sky-200'
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5" /> {t.brandSub}
                </span>
              </div>
              <p className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                by Norvak Labs · Winter Haven, FL
              </p>
            </div>
          </div>

          {/* View Switcher */}
          <div
            className={`hidden md:flex items-center p-1 rounded-xl border ${
              darkMode
                ? 'bg-[#161B22] border-slate-800'
                : 'bg-slate-100 border-slate-200'
            }`}
          >
            <button
              onClick={() => setActiveView('customer')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                activeView === 'customer'
                  ? darkMode
                    ? 'bg-cyan-400 text-slate-950 shadow'
                    : 'bg-white text-slate-900 shadow-sm'
                  : darkMode
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Compass className="w-3.5 h-3.5" /> {t.customerView}
            </button>
            <button
              onClick={() => setActiveView('mechanic')}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition relative ${
                activeView === 'mechanic'
                  ? darkMode
                    ? 'bg-cyan-400 text-slate-950 shadow'
                    : 'bg-white text-slate-900 shadow-sm'
                  : darkMode
                  ? 'text-slate-400 hover:text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" /> {t.mechanicPortal}
              {pendingCount > 0 && (
                <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 text-[10px] font-bold">
                  {pendingCount}
                </span>
              )}
            </button>
          </div>

          {/* Right Controls: Language & Theme */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                darkMode
                  ? 'bg-[#161B22] border-slate-700 text-slate-200 hover:border-cyan-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
              }`}
              title="Toggle Language"
            >
              <Globe className="w-3.5 h-3.5 text-sky-500" />
              <span>{lang === 'es' ? 'ES' : 'EN'}</span>
            </button>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-xl border transition ${
                darkMode
                  ? 'bg-[#161B22] border-slate-700 text-cyan-300 hover:border-cyan-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
              }`}
              title="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile View Switcher */}
        <div className="md:hidden px-4 pb-2.5 flex gap-2">
          <button
            onClick={() => setActiveView('customer')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition ${
              activeView === 'customer'
                ? darkMode
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                  : 'bg-sky-500 text-white border-sky-500'
                : darkMode
                ? 'bg-[#161B22] text-slate-300 border-slate-800'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" /> {t.customerView}
          </button>
          <button
            onClick={() => setActiveView('mechanic')}
            className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold border transition ${
              activeView === 'mechanic'
                ? darkMode
                  ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                  : 'bg-sky-500 text-white border-sky-500'
                : darkMode
                ? 'bg-[#161B22] text-slate-300 border-slate-800'
                : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" /> {t.mechanicPortal}
          </button>
        </div>
      </header>

      {/* ================================================================= */}
      {/* VIEW 1: CUSTOMER EXPLORE (SPLIT VIEW MAP + DIRECTORY)             */}
      {/* ================================================================= */}
      {activeView === 'customer' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          {/* Search & Filters Capsule */}
          <section className="mb-5 space-y-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              {t.searchTitle}
            </h1>

            <div className="flex flex-col lg:flex-row lg:items-center gap-3">
              {/* Search Capsule */}
              <div
                className={`flex flex-1 flex-col sm:flex-row items-stretch sm:items-center p-1.5 rounded-2xl border shadow-sm ${
                  darkMode
                    ? 'bg-[#161B22] border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                <div className="flex items-center gap-2 px-3 py-2 flex-1 border-b sm:border-b-0 sm:border-r border-slate-200/70 dark:border-slate-700/70">
                  <MapPin className="w-4 h-4 text-sky-500 shrink-0" />
                  <input
                    type="text"
                    value={zipFilter}
                    onChange={(e) => setZipFilter(e.target.value)}
                    placeholder={t.zipPlaceholder}
                    maxLength={5}
                    className={`w-full bg-transparent text-sm focus:outline-none tabular-nums ${
                      darkMode ? 'placeholder-slate-500' : 'placeholder-slate-400'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-2 px-3 py-2 flex-1">
                  <Wrench className="w-4 h-4 text-sky-500 shrink-0" />
                  <select
                    value={serviceFilter}
                    onChange={(e) => setServiceFilter(e.target.value)}
                    className={`w-full bg-transparent text-sm focus:outline-none cursor-pointer ${
                      darkMode ? 'text-slate-100 bg-[#161B22]' : 'text-slate-800 bg-white'
                    }`}
                  >
                    {Object.entries(t.services).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Mode Toggle */}
              <div
                className={`flex items-center p-1 rounded-2xl border shrink-0 ${
                  darkMode
                    ? 'bg-[#161B22] border-slate-800'
                    : 'bg-white border-slate-200'
                }`}
              >
                {[
                  { id: 'all', label: t.allModes },
                  { id: 'shop', label: t.shopMode, icon: Wrench },
                  { id: 'mobile', label: t.mobileMode, icon: Truck },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setModeFilter(item.id)}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition ${
                        modeFilter === item.id
                          ? darkMode
                            ? 'bg-cyan-400 text-slate-950'
                            : 'bg-sky-500 text-white'
                          : darkMode
                          ? 'text-slate-400 hover:text-white'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {Icon && <Icon className="w-3.5 h-3.5" />}
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Chip Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[
                { active: chipAvailToday, toggle: () => setChipAvailToday(!chipAvailToday), label: t.availableToday },
                { active: chipAse, toggle: () => setChipAse(!chipAse), label: t.aseVerified },
                { active: chipHighRating, toggle: () => setChipHighRating(!chipHighRating), label: t.rating48 },
                { active: chipNear, toggle: () => setChipNear(!chipNear), label: t.under5mi },
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={chip.toggle}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
                    chip.active
                      ? darkMode
                        ? 'bg-cyan-400/15 text-cyan-300 border-cyan-400/50'
                        : 'bg-sky-50 text-sky-700 border-sky-400'
                      : darkMode
                      ? 'bg-[#161B22] text-slate-300 border-slate-800 hover:border-slate-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-400'
                  }`}
                >
                  {chip.label}
                </button>
              ))}
              <span
                className={`ml-auto text-xs font-medium tabular-nums ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {t.resultsCount(filteredMechanics.length)}
              </span>
            </div>
          </section>

          {/* Split View: Directory (Left) + Interactive Map (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Map shows first on mobile for quick spatial overview */}
            <div className="lg:col-span-5 lg:order-2 lg:sticky lg:top-20">
              <WinterHavenMap
                mechanics={filteredMechanics}
                activeId={hoveredMechanicId}
                onHover={setHoveredMechanicId}
                onSelect={(m) => openMechanicProfile(m)}
                darkMode={darkMode}
                t={t}
                selectedZip={zipFilter}
                onZipClick={(z) => setZipFilter(z)}
              />
            </div>

            {/* Directory Cards */}
            <div className="lg:col-span-7 lg:order-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredMechanics.map((m) => {
                const isHovered = hoveredMechanicId === m.id;
                const nextSlots = m.isOnline ? getNextSlots(m.id) : [];

                return (
                  <article
                    key={m.id}
                    onMouseEnter={() => setHoveredMechanicId(m.id)}
                    onMouseLeave={() => setHoveredMechanicId(null)}
                    className={`group rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${
                      isHovered
                        ? darkMode
                          ? 'bg-[#161B22] border-cyan-400 shadow-lg shadow-cyan-500/10'
                          : 'bg-white border-sky-500 shadow-lg shadow-sky-500/10'
                        : darkMode
                        ? 'bg-[#161B22] border-slate-800 hover:border-slate-700'
                        : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                    }`}
                  >
                    <div>
                      {/* Card Header */}
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.gradient} text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0`}
                          >
                            {m.initials}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm sm:text-base leading-snug">
                              {m.name}
                            </h3>
                            <div className="flex items-center gap-2 text-xs mt-0.5">
                              <span className="flex items-center gap-0.5 font-semibold text-amber-500 tabular-nums">
                                <Star className="w-3.5 h-3.5 fill-amber-500" /> {m.rating}
                              </span>
                              <span className={darkMode ? 'text-slate-500' : 'text-slate-400'}>
                                ({m.reviewsCount})
                              </span>
                              <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
                                · {m.distance} {t.milesAway}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {t.diagnosticFrom}
                          </p>
                          <p
                            className={`text-base font-bold tabular-nums ${
                              darkMode ? 'text-cyan-300' : 'text-sky-600'
                            }`}
                          >
                            ${m.diagFee}
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap items-center gap-1.5 mb-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-medium border ${
                            darkMode
                              ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                              : 'bg-slate-100 border-slate-200 text-slate-700'
                          }`}
                        >
                          {m.mode === 'shop' ? (
                            <Wrench className="w-3 h-3" />
                          ) : (
                            <Truck className="w-3 h-3" />
                          )}
                          {m.mode === 'shop' ? t.shopMode : t.mobileMode}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium tabular-nums border ${
                            darkMode
                              ? 'bg-slate-800/80 border-slate-700 text-slate-400'
                              : 'bg-slate-50 border-slate-200 text-slate-600'
                          }`}
                        >
                          ZIP {m.zip}
                        </span>
                        {m.aseVerified && (
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                              darkMode
                                ? 'bg-cyan-400/10 text-cyan-300'
                                : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" /> ASE
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            m.isOnline
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-slate-500/15 text-slate-500'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              m.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {m.isOnline ? t.availableNowBadge : t.pausedBadge}
                        </span>
                      </div>

                      {/* Quick Time Slots */}
                      <div className="mb-3">
                        <p
                          className={`text-[11px] mb-1.5 ${
                            darkMode ? 'text-slate-400' : 'text-slate-500'
                          }`}
                        >
                          {nextSlots.length > 0 ? t.quickSlots : t.noSlotsToday}
                        </p>
                        {nextSlots.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {nextSlots.map((slot) => (
                              <button
                                key={slot}
                                onClick={() => openMechanicProfile(m, slot)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold tabular-nums border transition ${
                                  darkMode
                                    ? 'bg-slate-900 border-slate-700 text-cyan-300 hover:bg-cyan-400 hover:text-slate-950'
                                    : 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-500 hover:text-white'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Action Button */}
                    <button
                      onClick={() => openMechanicProfile(m)}
                      className={`w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition ${
                        darkMode
                          ? 'bg-slate-800 hover:bg-cyan-400 text-white hover:text-slate-950'
                          : 'bg-slate-900 hover:bg-sky-500 text-white'
                      }`}
                    >
                      {t.viewProfile} <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </article>
                );
              })}

              {filteredMechanics.length === 0 && (
                <div
                  className={`col-span-full rounded-2xl border p-8 text-center ${
                    darkMode
                      ? 'bg-[#161B22] border-slate-800 text-slate-400'
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  <Search className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm font-medium">
                    {lang === 'es'
                      ? 'No hay mecánicos con esos filtros. Prueba limpiar el ZIP o cambiar de categoría.'
                      : 'No mechanics match those filters. Try clearing the ZIP or changing category.'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </main>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: MECHANIC PORTAL (DASHBOARD)                               */}
      {/* ================================================================= */}
      {activeView === 'mechanic' && (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          {/* Header Bar: Switch Mechanic + Availability Toggle */}
          <div
            className={`rounded-2xl border p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              darkMode
                ? 'bg-[#161B22] border-slate-800'
                : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activeMechanic.gradient} text-white font-bold flex items-center justify-center`}
              >
                {activeMechanic.initials}
              </div>
              <div>
                <p
                  className={`text-[11px] font-medium ${
                    darkMode ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  {t.portalTitle} · {t.previewingAs}
                </p>
                <select
                  value={activeMechanicId}
                  onChange={(e) => setActiveMechanicId(e.target.value)}
                  className={`text-base sm:text-lg font-bold bg-transparent focus:outline-none cursor-pointer ${
                    darkMode ? 'text-white bg-[#161B22]' : 'text-slate-900 bg-white'
                  }`}
                >
                  {mechanics.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name} ({m.zip})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => toggleMechanicOnline(activeMechanic.id)}
              className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 border transition ${
                activeMechanic.isOnline
                  ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                  : 'bg-slate-500/15 text-slate-500 border-slate-400/30 hover:bg-slate-500/25'
              }`}
            >
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  activeMechanic.isOnline ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              {activeMechanic.isOnline ? t.statusOnline : t.statusPaused}
            </button>
          </div>

          {/* KPI Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: t.kpiToday, value: todayApptsCount, icon: Calendar, color: 'text-sky-500' },
              { label: t.kpiRevenue, value: `$${estRevenue}`, icon: DollarSign, color: 'text-emerald-500' },
              { label: t.kpiPending, value: pendingCount, icon: AlertCircle, color: 'text-amber-500' },
              { label: t.kpiRating, value: activeMechanic.rating, icon: Star, color: 'text-amber-500' },
            ].map((kpi, idx) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-4 ${
                    darkMode
                      ? 'bg-[#161B22] border-slate-800'
                      : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className={`text-xs font-medium ${
                        darkMode ? 'text-slate-400' : 'text-slate-500'
                      }`}
                    >
                      {kpi.label}
                    </span>
                    <Icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <p className="text-2xl font-bold tabular-nums">{kpi.value}</p>
                </div>
              );
            })}
          </div>

          {/* Dashboard Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Appointments Queue */}
            <section
              className={`lg:col-span-7 rounded-2xl border p-4 sm:p-5 ${
                darkMode
                  ? 'bg-[#161B22] border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <h2 className="text-base font-bold mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-500" />
                {t.upcomingAppts}
              </h2>

              <div className="space-y-3">
                {mechanicAppointments.length === 0 ? (
                  <p className={`text-sm py-6 text-center ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                    {t.noAppts}
                  </p>
                ) : (
                  mechanicAppointments.map((apt) => {
                    const statusStyle = {
                      pending: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                      confirmed: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
                      on_the_way: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
                      in_service: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
                      completed: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
                      declined: 'bg-slate-500/15 text-slate-500 line-through',
                    }[apt.status];

                    return (
                      <div
                        key={apt.id}
                        className={`rounded-xl border p-4 transition ${
                          darkMode
                            ? 'bg-slate-900/60 border-slate-800'
                            : 'bg-slate-50/70 border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                          <div>
                            <h3 className="font-bold text-sm">{apt.customerName}</h3>
                            <p
                              className={`text-xs flex items-center gap-1.5 mt-0.5 ${
                                darkMode ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              <Car className="w-3.5 h-3.5" /> {apt.vehicle}
                            </p>
                          </div>
                          <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusStyle}`}>
                            {t.statusLabels[apt.status]}
                          </span>
                        </div>

                        <div
                          className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mb-3 tabular-nums ${
                            darkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          <span className="font-semibold">
                            {t.services[apt.serviceId] || apt.serviceId} · ${apt.price}
                          </span>
                          <span>
                            {apt.dateId} · {apt.timeSlot}
                          </span>
                        </div>

                        {apt.notes && (
                          <p
                            className={`text-xs italic mb-3 ${
                              darkMode ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            “{apt.notes}”
                          </p>
                        )}

                        {/* Interactive Status Buttons */}
                        <div className="flex flex-wrap gap-2">
                          {apt.status === 'pending' && (
                            <>
                              <button
                                onClick={() => updateAppointmentStatus(apt.id, 'confirmed')}
                                className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1 transition"
                              >
                                <Check className="w-3.5 h-3.5" /> {t.accept}
                              </button>
                              <button
                                onClick={() => updateAppointmentStatus(apt.id, 'declined')}
                                className="px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-800 hover:bg-red-500/20 hover:text-red-500 text-xs font-semibold transition"
                              >
                                {t.decline}
                              </button>
                            </>
                          )}
                          {apt.status === 'confirmed' && (
                            <button
                              onClick={() => updateAppointmentStatus(apt.id, 'on_the_way')}
                              className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition"
                            >
                              {t.markOnWay}
                            </button>
                          )}
                          {apt.status === 'on_the_way' && (
                            <button
                              onClick={() => updateAppointmentStatus(apt.id, 'in_service')}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-xs font-semibold transition"
                            >
                              {t.markInService}
                            </button>
                          )}
                          {apt.status === 'in_service' && (
                            <button
                              onClick={() => updateAppointmentStatus(apt.id, 'completed')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition"
                            >
                              {t.markCompleted}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>

            {/* Quick Schedule Block Manager */}
            <section
              className={`lg:col-span-5 rounded-2xl border p-4 sm:p-5 ${
                darkMode
                  ? 'bg-[#161B22] border-slate-800'
                  : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <h2 className="text-base font-bold mb-1 flex items-center gap-2">
                <Ban className="w-4 h-4 text-sky-500" />
                {t.scheduleManager}
              </h2>
              <p
                className={`text-xs mb-4 ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {t.scheduleManagerDesc}
              </p>

              {/* Date Picker Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-2 mb-3">
                {DATES.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setScheduleDate(d.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 border transition ${
                      scheduleDate === d.id
                        ? darkMode
                          ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                          : 'bg-sky-500 text-white border-sky-500'
                        : darkMode
                        ? 'bg-slate-900 text-slate-300 border-slate-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {lang === 'es' ? d.labelEs : d.labelEn} · {d.sub}
                  </button>
                ))}
              </div>

              {/* Slot Grid */}
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const key = `${activeMechanic.id}_${scheduleDate}_${slot}`;
                  const state = blockedSlots[key]; // undefined | 'booked' | 'manual'

                  return (
                    <button
                      key={slot}
                      disabled={state === 'booked'}
                      onClick={() => toggleManualBlock(activeMechanic.id, scheduleDate, slot)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold tabular-nums border flex items-center justify-between transition ${
                        state === 'booked'
                          ? 'bg-slate-200/70 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700 text-slate-400 line-through cursor-not-allowed'
                          : state === 'manual'
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                          : darkMode
                          ? 'bg-slate-900 border-slate-700 text-emerald-400 hover:border-amber-400'
                          : 'bg-emerald-50/70 border-emerald-200 text-emerald-700 hover:border-amber-400'
                      }`}
                    >
                      <span>{slot}</span>
                      <span className="text-[10px] uppercase">
                        {state === 'booked'
                          ? t.booked
                          : state === 'manual'
                          ? t.blocked
                          : 'OK'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ================================================================= */}
      {/* MECHANIC PROFILE & BOOKING MODAL                                  */}
      {/* ================================================================= */}
      {selectedMechanic && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm">
          <div
            className={`w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl border shadow-2xl ${
              darkMode
                ? 'bg-[#161B22] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Modal Top Bar */}
            <div
              className={`sticky top-0 z-10 px-5 py-4 border-b flex items-center justify-between backdrop-blur-md ${
                darkMode
                  ? 'bg-[#161B22]/90 border-slate-800'
                  : 'bg-white/90 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${selectedMechanic.gradient} text-white font-bold flex items-center justify-center text-sm`}
                >
                  {selectedMechanic.initials}
                </div>
                <div>
                  <h2 className="font-bold text-base leading-tight">
                    {selectedMechanic.name}
                  </h2>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {lang === 'es' ? selectedMechanic.addressEs : selectedMechanic.addressEn}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedMechanic(null)}
                className={`p-2 rounded-full transition ${
                  darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingSuccess ? (
              /* Confirmation Ticket */
              <div className="p-6 sm:p-8 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 mx-auto flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <h3 className="text-xl font-bold">{t.bookingSuccessTitle}</h3>
                <p className={`text-sm max-w-md mx-auto ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                  {t.bookingSuccessDesc}
                </p>

                <div
                  className={`max-w-sm mx-auto rounded-2xl border p-4 text-left text-xs space-y-2 tabular-nums ${
                    darkMode
                      ? 'bg-slate-900 border-slate-800'
                      : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t.bookingSummary}</span>
                    <span className="font-bold">{selectedMechanic.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t.services[bookingServiceId]}</span>
                    <span className="font-bold">
                      ${selectedMechanic.servicesMenu.find((s) => s.id === bookingServiceId)?.price}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Fecha / Hora</span>
                    <span className="font-bold">
                      {bookingDate} · {bookingSlot}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
                  <button
                    onClick={() => setSelectedMechanic(null)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition ${
                      darkMode
                        ? 'border-slate-700 hover:bg-slate-800'
                        : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {t.backToExplore}
                  </button>
                  <button
                    onClick={() => {
                      setActiveMechanicId(selectedMechanic.id);
                      setSelectedMechanic(null);
                      setActiveView('mechanic');
                    }}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition ${
                      darkMode
                        ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                        : 'bg-sky-500 text-white hover:bg-sky-600'
                    }`}
                  >
                    {t.viewInDashboard}
                  </button>
                </div>
              </div>
            ) : (
              /* Profile + Booking Form */
              <div className="p-5 sm:p-6 space-y-6">
                {/* Bio & Ratings */}
                <div>
                  <p className={`text-sm leading-relaxed mb-3 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                    {lang === 'es' ? selectedMechanic.bioEs : selectedMechanic.bioEn}
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { label: t.punctuality, val: selectedMechanic.ratingsDetail.punctuality },
                      { label: t.honesty, val: selectedMechanic.ratingsDetail.honesty },
                      { label: t.quality, val: selectedMechanic.ratingsDetail.quality },
                    ].map((r, i) => (
                      <div
                        key={i}
                        className={`rounded-xl p-2.5 text-center border ${
                          darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <p className="text-[11px] text-slate-500">{r.label}</p>
                        <p className="font-bold text-sm tabular-nums text-amber-500">★ {r.val}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Service Menu */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    {t.serviceMenu}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedMechanic.servicesMenu.map((srv) => (
                      <button
                        key={srv.id}
                        onClick={() => setBookingServiceId(srv.id)}
                        className={`px-3.5 py-2.5 rounded-xl border text-left flex items-center justify-between text-xs font-semibold transition ${
                          bookingServiceId === srv.id
                            ? darkMode
                              ? 'bg-cyan-400/15 border-cyan-400 text-cyan-300'
                              : 'bg-sky-50 border-sky-500 text-sky-700'
                            : darkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-300'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{t.services[srv.id]}</span>
                        <span className="tabular-nums">${srv.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Calendar Date Selector */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    {t.selectDate}
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {DATES.map((d) => (
                      <button
                        key={d.id}
                        onClick={() => {
                          setBookingDate(d.id);
                          setBookingSlot(null);
                        }}
                        className={`px-3.5 py-2 rounded-xl border text-xs shrink-0 transition ${
                          bookingDate === d.id
                            ? darkMode
                              ? 'bg-cyan-400 text-slate-950 border-cyan-400 font-bold'
                              : 'bg-sky-500 text-white border-sky-500 font-bold'
                            : darkMode
                            ? 'bg-slate-900 border-slate-800 text-slate-300'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <div>{lang === 'es' ? d.labelEs : d.labelEn}</div>
                        <div className="text-[10px] opacity-80">{d.sub}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Time Slots (Booked/Blocked appear Grayed Out & Strikethrough) */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    {t.selectTime}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const key = `${selectedMechanic.id}_${bookingDate}_${slot}`;
                      const blockState = blockedSlots[key];
                      const isBlocked = Boolean(blockState);
                      const isSelected = bookingSlot === slot;

                      return (
                        <button
                          key={slot}
                          disabled={isBlocked}
                          onClick={() => setBookingSlot(slot)}
                          className={`py-2.5 px-2 rounded-xl border text-xs font-semibold tabular-nums transition flex flex-col items-center justify-center ${
                            isBlocked
                              ? 'bg-slate-200/80 dark:bg-slate-800/70 border-slate-300 dark:border-slate-700 text-slate-400 line-through cursor-not-allowed'
                              : isSelected
                              ? darkMode
                                ? 'bg-cyan-400 text-slate-950 border-cyan-400 ring-2 ring-cyan-400/40'
                                : 'bg-sky-500 text-white border-sky-500 ring-2 ring-sky-500/30'
                              : darkMode
                              ? 'bg-slate-900 border-slate-700 text-slate-200 hover:border-cyan-400'
                              : 'bg-white border-slate-200 text-slate-800 hover:border-sky-500'
                          }`}
                        >
                          <span>{slot}</span>
                          {isBlocked && (
                            <span className="text-[9px] uppercase font-bold no-underline">
                              {blockState === 'manual' ? t.blocked : t.booked}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Vehicle Details */}
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {t.vehicleDetails}
                  </h3>
                  <input
                    type="text"
                    value={vehicleInput}
                    onChange={(e) => setVehicleInput(e.target.value)}
                    placeholder={t.vehiclePlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                      darkMode
                        ? 'bg-slate-900 border-slate-700 focus:border-cyan-400'
                        : 'bg-slate-50 border-slate-200 focus:border-sky-500'
                    }`}
                  />
                  <input
                    type="text"
                    value={notesInput}
                    onChange={(e) => setNotesInput(e.target.value)}
                    placeholder={t.notesPlaceholder}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                      darkMode
                        ? 'bg-slate-900 border-slate-700 focus:border-cyan-400'
                        : 'bg-slate-50 border-slate-200 focus:border-sky-500'
                    }`}
                  />
                </div>

                {/* Direct Payment Notice & Confirm */}
                <div
                  className={`rounded-xl p-3 text-[11px] flex items-start gap-2 border ${
                    darkMode
                      ? 'bg-slate-900/70 border-slate-800 text-slate-400'
                      : 'bg-sky-50/70 border-sky-100 text-slate-600'
                  }`}
                >
                  <Info className="w-4 h-4 text-sky-500 shrink-0 mt-0.5" />
                  <span>{t.payDirectlyNote}</span>
                </div>

                <button
                  disabled={!bookingSlot}
                  onClick={handleConfirmBooking}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition ${
                    !bookingSlot
                      ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                      : darkMode
                      ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                      : 'bg-sky-500 hover:bg-sky-600 text-white shadow-md'
                  }`}
                >
                  {t.confirmBooking} {bookingSlot ? `· ${bookingSlot}` : ''}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* FOOTER WITH LEGAL NOTICE                                          */}
      {/* ================================================================= */}
      <footer
        className={`mt-12 border-t py-6 px-4 sm:px-6 ${
          darkMode ? 'border-slate-800 bg-[#0d1117]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-1">
            <p className={`text-xs font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              {t.legalNotice}
            </p>
            <p className={`text-[11px] ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              © 2026 Norvak Labs · Simple. Effective. Beautiful.
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[10px] font-semibold border shrink-0 ${
              darkMode
                ? 'bg-slate-900 border-slate-700 text-slate-400'
                : 'bg-slate-100 border-slate-200 text-slate-500'
            }`}
          >
            {t.legalBadge}
          </span>
        </div>
      </footer>
    </div>
  );
}