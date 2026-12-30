// Fictional sample profiles. Points are for illustration only.
const originalProviders = [
  {
    id: 'm1',
    name: 'Apex Auto Care',
    initials: 'AA',
    gradient: 'from-sky-500 to-cyan-600',
    mode: 'shop',
    zip: '33880',
    addressEn: 'Cypress Gardens Blvd · Winter Haven, FL',
    addressEs: 'Cypress Gardens Blvd · Winter Haven, FL',
    point: [28.004, -81.719],
    rating: 4.9,
    reviewsCount: 84,
    aseVerified: true,
    insured: true,
    bioEn:
      'Full-service family-owned automotive shop near Cypress Gardens Blvd specializing in precision diagnostics, brake systems, and preventative maintenance.',
    bioEs:
      'Taller automotriz familiar cerca de Cypress Gardens Blvd especializado en diagnóstico computarizado, sistemas de frenos y mantenimiento preventivo.',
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
    addressEn: 'Mobile · 33880, 33881, 33884',
    addressEs: 'A domicilio · 33880, 33881, 33884',
    point: [28.0138, -81.7549],
    coverage: ['33880', '33881', '33884'],
    rating: 4.9,
    reviewsCount: 62,
    aseVerified: true,
    insured: true,
    bioEn:
      'Certified bilingual mobile mechanic bringing dealer-grade scanning tools straight to your driveway or workplace across Winter Haven.',
    bioEs:
      'Mecánico móvil certificado y bilingüe. Llevo herramientas de diagnóstico profesional directamente a tu casa o trabajo en todo Winter Haven.',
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
    addressEn: 'Dundee Rd · Winter Haven, FL',
    addressEs: 'Dundee Rd · Winter Haven, FL',
    point: [28.0225, -81.676],
    rating: 4.7,
    reviewsCount: 119,
    aseVerified: true,
    insured: true,
    bioEn:
      'Heavy-duty engine diagnostics and Florida-ready A/C specialists located conveniently along the Dundee Road corridor.',
    bioEs:
      'Especialistas en diagnóstico de motor y sistemas de aire acondicionado preparados para el calor de Florida, ubicados en Dundee Road.',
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
    addressEn: '24h mobile service · 33880, 33881',
    addressEs: 'A domicilio 24 h · 33880, 33881',
    point: [28.0462, -81.752],
    coverage: ['33880', '33881'],
    onCall: true,
    rating: 4.6,
    reviewsCount: 39,
    aseVerified: false,
    insured: true,
    bioEn:
      'Fast roadside and driveway assistance for tire replacements, brake pads, and dead batteries throughout the Havendale area.',
    bioEs:
      'Asistencia rápida a domicilio para cambio de neumáticos, pastillas de freno y baterías en toda la zona de Havendale Blvd.',
    ratingsDetail: { punctuality: 4.7, honesty: 4.6, quality: 4.5 },
    servicesMenu: [
      { id: 'tires', price: 40 },
      { id: 'diagnostics', price: 50 },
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
    addressEn: 'Downtown · Winter Haven, FL',
    addressEs: 'Centro · Winter Haven, FL',
    point: [28.0282, -81.7304],
    rating: 4.9,
    reviewsCount: 51,
    aseVerified: true,
    insured: true,
    bioEn:
      'Boutique diagnostic shop in Downtown Winter Haven focused on complex electrical troubleshooting, hybrids, and European imports.',
    bioEs:
      'Taller boutique en Downtown Winter Haven enfocado en fallas eléctricas complejas, híbridos y vehículos europeos.',
    ratingsDetail: { punctuality: 4.9, honesty: 4.9, quality: 5.0 },
    servicesMenu: [
      { id: 'electrical', price: 95 },
      { id: 'diagnostics', price: 85 },
      { id: 'engine', price: 130 },
    ],
  },
]


// Fictional profiles only. Names, local numbers, ratings and credentials are
// simulated. Every generated ZIP catalog is stable and contains distinct
// service mixes; its coordinates are illustrations near the ZIP reference,
// not verified addresses, postal polygons or actual shops.
const catalogTemplates = [
  { name: 'Torque District', mode: 'shop', open: true, services: { diagnostics: 79, brakes: 139, tires: 55 } },
  { name: 'Greenline Lube', mode: 'shop', open: false, services: { diagnostics: 49, oil: 59, battery: 49 } },
  { name: 'PitStop Tire Lab', mode: 'shop', open: true, services: { diagnostics: 59, tires: 45, battery: 55 } },
  { name: 'Bright Spark Auto', mode: 'shop', open: false, services: { diagnostics: 89, electrical: 105, battery: 65, engine: 145 } },
  { name: 'Wrench & Go', mode: 'mobile', open: true, services: { diagnostics: 69, oil: 79, brakes: 129, tires: 59 } },
  { name: 'Coolshift Garage', mode: 'shop', open: false, services: { diagnostics: 72, ac: 99, engine: 119 } },
  { name: 'Roadside Circuit', mode: 'mobile', open: true, services: { diagnostics: 62, electrical: 85, battery: 48 } },
  { name: 'Northstar Motor Lab', mode: 'shop', open: false, services: { diagnostics: 92, brakes: 159, engine: 135, ac: 115 } },
  { name: 'Quickbay Service', mode: 'shop', open: false, services: { diagnostics: 58, oil: 64, tires: 49 } },
]
const gradients = [
  'from-rose-500 to-pink-700', 'from-lime-600 to-emerald-700', 'from-sky-500 to-indigo-700',
  'from-violet-500 to-purple-700', 'from-teal-500 to-cyan-700', 'from-amber-500 to-orange-700',
  'from-slate-500 to-slate-800', 'from-blue-600 to-indigo-800', 'from-pink-500 to-rose-700',
]
function sampleProfile(template, zip, point, id, index, name, priceOffset = 0) {
  const mobile = template.mode === 'mobile'
  const number = 101 + index
  const rating = [4.8, 4.7, 4.9, 4.6, 4.8, 4.9, 4.5, 4.8, 4.7][index % 9]
  const addressEn = mobile ? `Mobile coverage · ZIP ${zip} (demo)` : `Demo bay ${number} · ZIP ${zip} (fictional address)`
  const addressEs = mobile ? `Servicio a domicilio · ZIP ${zip} (demo)` : `Local demo ${number} · ZIP ${zip} (dirección ficticia)`
  return {
    id, name, initials: name.split(/\s+/).slice(0, 2).map(word => word[0]).join(''),
    gradient: gradients[index % 9], mode: template.mode, zip, point, addressEn, addressEs,
    coverage: mobile ? [zip] : undefined,
    onCall: template.open, rating, reviewsCount: 21 + index * 11,
    aseVerified: index % 3 !== 1, insured: true,
    bioEn: mobile
      ? 'Fictional mobile mechanic with a simulated service area and appointment calendar.'
      : 'Fictional neighborhood automotive shop with a simulated service menu and appointment calendar.',
    bioEs: mobile
      ? 'Mecánico móvil ficticio con zona de servicio y calendario de citas simulados.'
      : 'Taller automotriz ficticio con catálogo de servicios y calendario de citas simulados.',
    ratingsDetail: { punctuality: rating, honesty: Math.min(5, rating + .1), quality: rating },
    servicesMenu: Object.entries(template.services).map(([id, price]) => ({ id, price: price + priceOffset })),
  }
}
const localPoints = [
  [27.9865, -81.7555], [28.0160, -81.7010], [27.9935, -81.7780],
  [28.0380, -81.7015], [27.9775, -81.7185], [28.0365, -81.7825],
  [28.0050, -81.6910],
]
export const providers = [
  ...originalProviders,
  ...localPoints.map((point, index) => sampleProfile(catalogTemplates[index], '33880', point,
    'm' + (index + 6), index, catalogTemplates[index].name)),
]

export function generateZipProviders(zip, center) {
  const seed = Number(zip)
  const rotation = (seed % 360) * Math.PI / 180
  const offset = (seed % 5) * 2
  const prefix = ['Metro', 'Vista', 'Summit', 'Nova', 'Atlas', 'Harbor', 'Crest'][seed % 7]
  return catalogTemplates.map((template, index) => {
    const angle = rotation + index * Math.PI * 2 / catalogTemplates.length
    // Place the nine markers in a spread-out ring around the known reference.
    const radius = index % 2 === 0 ? .033 : .021
    const lat = Math.max(-84.99, Math.min(84.99, center[0] + Math.sin(angle) * radius))
    const lng = ((center[1] + Math.cos(angle) * radius / Math.max(.2, Math.cos(center[0] * Math.PI / 180)) + 540) % 360) - 180
    const name = `${prefix} ${template.name} · ${zip}`
    return sampleProfile(template, zip, [lat, lng], `demo-${zip}-${index}`, index, name, offset)
  })
}
export function catalogProviders(catalogs) {
  return Object.entries(catalogs).flatMap(([zip, point]) => generateZipProviders(zip, point))
}

export const sampleAppointments = (today) => [
  {
    id: 'apt-101',
    mechanicId: 'm1',
    customerName: 'Elena Ramírez',
    vehicle: '2020 Toyota RAV4',
    serviceId: 'brakes',
    price: 145,
    dateId: today,
    timeSlot: '09:30 AM',
    status: 'confirmed',
    notes: 'Squeaking sound when braking.',
    notesEs: 'Chirrido al frenar.',
  },
  {
    id: 'apt-102',
    mechanicId: 'm1',
    customerName: 'Marcus Vance',
    vehicle: '2019 Ford F-150',
    serviceId: 'diagnostics',
    price: 65,
    dateId: today,
    timeSlot: '01:00 PM',
    status: 'pending',
    notes: 'Check engine light turned on yesterday.',
    notesEs: 'La luz de revisión del motor se encendió ayer.',
  },
  {
    id: 'apt-103',
    mechanicId: 'm2',
    customerName: 'Sofía Torres',
    vehicle: '2022 Honda Civic',
    serviceId: 'battery',
    price: 45,
    dateId: today,
    timeSlot: '08:00 AM',
    status: 'confirmed',
    notes: 'Car won’t start in driveway.',
    notesEs: 'El auto no arranca en la entrada de la casa.',
  },
  {
    id: 'apt-104',
    mechanicId: 'm3',
    customerName: 'David Chen',
    vehicle: '2018 Nissan Rogue',
    serviceId: 'ac',
    price: 89,
    dateId: today,
    timeSlot: '11:00 AM',
    status: 'confirmed',
    notes: 'AC blowing warm air.',
    notesEs: 'El aire acondicionado expulsa aire caliente.',
  },
]
