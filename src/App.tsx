import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react'
import {
  MapPin,
  CircleHelp,
  Search,
  Wrench,
  Truck,
  ShieldCheck,
  Star,
  Clock,
  Calendar,
  Sun,
  Moon,
  Globe,
  CheckCircle2,
  X,
  ChevronRight,
  Phone,
  Car,
  AlertCircle,
  LayoutDashboard,
  Compass,
  SlidersHorizontal,
  DollarSign,
  Ban,
  Check,
  Sparkles,
  Info,
  Zap,
  MessageSquare,
  LocateFixed,
  Heart,
  RotateCcw,
} from 'lucide-react'
import brandMark from '../brand/logo.svg?inline'
import wordmarkDark from '../brand/wordmark.svg?inline'
import wordmarkLight from '../brand/wordmark-light.svg?inline'
import WinterHavenMap from './map/Map'
import Contact from './Contact'
import Guide from './Guide'
import { providers, catalogProviders } from './providers'
import { loadDemo, saveDemo, seedDemo, type Language, type Appointment, type DemoMessage, type DemoCatalogs } from './demoState'
import { estimatePrice, type VehicleClass } from './estimate'
import { TRANSLATIONS } from './translations'
import { CENTER, inMapCoverage, matchesSearchArea, miles, zips } from './location'
import { lookupZip } from './zipData'
import {
  TIME_SLOTS,
  localClock,
  calendar,
  availability,
  slotState,
  manualKey,
  managerState,
  managerAppointment,
  formatDate,
  duration,
} from './schedule'

export default function App() {
  const [initial] = useState(() => loadDemo(localClock().today))
  const [lang, setLang] = useState<Language>(initial.lang)
  const es = lang === 'es'
  const t = TRANSLATIONS[lang]
  const [darkMode, setDarkMode] = useState(initial.darkMode)
  const [activeView, setActiveView] = useState('customer')
  const [guideOpen, setGuideOpen] = useState(false)
  const closeGuide = useCallback(() => setGuideOpen(false), [])
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [urgent, setUrgent] = useState(false)
  const [clock, setClock] = useState(() => localClock())
  const DATES = useMemo(() => calendar(clock.today, lang), [clock.today, lang])
  const [catalogs, setCatalogs] = useState<DemoCatalogs>(initial.catalogs)
  const [pauses, setPauses] = useState(initial.pauses)
  const [appointments, setAppointments] = useState<Appointment[]>(initial.appointments)
  const [manual, setManual] = useState<Record<string,boolean>>(initial.manual)
  const [favorites, setFavorites] = useState<string[]>(initial.favorites)
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [storageAvailable, setStorageAvailable] = useState(true)
  const [vehicleClass, setVehicleClass] = useState<VehicleClass>('compact')
  const state = { appointments, manual, clock }
  const [zipFilter, setZipFilter] = useState('')
  const [zipLookup, setZipLookup] = useState<{
    zip: string; status: 'loading' | 'found' | 'missing' | 'error'; point: [number, number] | null
  } | null>(null)
  const [position, setPosition] = useState<[number, number] | null>(null)
  const [gpsState, setGpsState] = useState('')
  const gpsRequest = useRef(0)
  const [serviceFilter, setServiceFilter] = useState('all')
  const [searchRequest, setSearchRequest] = useState(0)
  const [homeRequest, setHomeRequest] = useState(0)
  const resultsRef = useRef<HTMLDivElement>(null)
  const [modeFilter, setModeFilter] = useState('all')
  const [chipAvailToday, setChipAvailToday] = useState(false)
  const [chipAse, setChipAse] = useState(false)
  const [chipHighRating, setChipHighRating] = useState(false)
  const [chipNear, setChipNear] = useState(false)
  const [hoveredMechanicId, setHoveredMechanicId] = useState(null)
  const [selectedId, setSelectedId] = useState(null)
  const [date, setBookingDate] = useState(clock.today)
  const bookingDate = DATES.some((d) => d.id === date) ? date : clock.today
  const [bookingSlot, setBookingSlot] = useState(null)
  const [bookingServiceId, setBookingServiceId] = useState('diagnostics')
  const [vehicleInput, setVehicleInput] = useState('')
  const [notesInput, setNotesInput] = useState('')
  const [receipt, setReceipt] = useState<Appointment | null>(null)
  const [activeMechanicId, setActiveMechanicId] = useState('m1')
  const [selectedDay, setScheduleDate] = useState(clock.today)
  const scheduleDate = DATES.some((day) => day.id === selectedDay) ? selectedDay : clock.today
  const [contact, setContact] = useState<{id: string; channel: string} | null>(null)
  const [inbox, setInbox] = useState<DemoMessage[]>(initial.inbox)
  const extraCount = [chipAvailToday, chipAse, chipHighRating, chipNear, favoritesOnly].filter(Boolean).length
  const needsZipLookup = zipFilter.length === 5 && !zips[zipFilter]
  // A slow ZIP response must never become the position for a different ZIP.
  const currentZipLookup = zipLookup?.zip === zipFilter ? zipLookup : null
  const zipStatus = needsZipLookup ? currentZipLookup?.status || 'loading' : ''
  const zipPoint = zipStatus === 'found' ? currentZipLookup.point : null
  const origin = position || zips[zipFilter] || zipPoint || null
  // A recognized non-local ZIP receives a stable fictional catalog. Unknown
  // or incomplete codes never generate providers. Keep visited catalogs so
  // demo bookings, inbox and favorites work after changing ZIP or reloading.
  const currentCatalogs = useMemo(() => zipFilter && zipPoint && !zips[zipFilter]
    ? { ...catalogs, [zipFilter]: zipPoint as [number, number] }
    : catalogs, [catalogs, zipFilter, zipPoint])
  const mechanics = useMemo(() => [...providers, ...catalogProviders(currentCatalogs)]
    .map(m => ({ ...m, pauseDate: pauses[m.id] ?? null })), [currentCatalogs, pauses])
  useEffect(() => {
    if (currentCatalogs !== catalogs && !catalogs[zipFilter]) setCatalogs(currentCatalogs)
  }, [currentCatalogs, catalogs, zipFilter])
  const incompleteZip = zipFilter.length > 0 && zipFilter.length < 5
  const searchReady = gpsState !== 'search' && (!zipFilter || !!origin)
  const locationLabel = zipFilter && origin
    ? zipFilter
    : gpsState === 'pin'
      ? es ? 'el punto marcado' : 'your pin'
      : es ? 'tu ubicación' : 'your location'
  const nearLocation = es
    ? gpsState === 'pin' ? 'del punto marcado' : 'de ' + locationLabel
    : locationLabel
  const resultsLocation = origin
    ? zipFilter ? 'ZIP ' + zipFilter : (es ? 'Cerca ' + nearLocation : 'Near ' + nearLocation)
    : zipFilter ? 'ZIP ' + zipFilter : 'Winter Haven, FL'
  const busyLabels = es
    ? { booked: 'Reservado', manual: 'Bloqueado', paused: 'En pausa', past: 'Pasó', tooLate: 'No cabe' }
    : { booked: 'Booked', manual: 'Blocked', paused: 'Paused', past: 'Past', tooLate: 'Too late' }

  useEffect(() => {
    setStorageAvailable(saveDemo({
      version: 1, lang, darkMode, appointments, manual, favorites, inbox,
      pauses, catalogs: currentCatalogs,
    }))
  }, [lang, darkMode, appointments, manual, favorites, inbox, pauses, currentCatalogs])
  function toggleFavorite(id: string) {
    setFavorites(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }
  function resetDemo() {
    if (!window.confirm(es ? '¿Reiniciar citas, favoritos y preferencias de esta demo?' : 'Reset this demo’s appointments, favorites and preferences?')) return
    const now = localClock()
    const seed = seedDemo(now.today)
    setClock(now); setLang(seed.lang); setDarkMode(seed.darkMode)
    setAppointments(seed.appointments); setManual(seed.manual); setFavorites([])
    setCatalogs({}); setPauses(seed.pauses)
    setInbox([]); setFavoritesOnly(false); setContact(null); setSelectedId(null); setReceipt(null)
    setUrgent(false); setActiveView('customer'); setActiveMechanicId('m1'); setScheduleDate(now.today)
    resetFilters()
  }
  useEffect(() => {
    document.documentElement.lang = lang
    document.title = es ? 'PitLinks by Norvak · Prototipo' : 'PitLinks by Norvak · Prototype'
  }, [lang])
  useEffect(() => {
    const tick = () =>
      setClock((prev) => {
        const next = localClock()
        return prev.today === next.today && prev.minute === next.minute ? prev : next
      })
    const timer = setInterval(tick, 10000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  useEffect(() => {
    setBookingSlot(null)
  }, [clock.today])
  useEffect(() => {
    if (!selectedId && !contact) return
    const opener = document.activeElement as HTMLElement | null
    const key = (e) => {
      if (e.key === 'Escape') {
        setSelectedId(null)
        setContact(null)
      }
      if (e.key === 'Tab') {
        const fields = document.querySelectorAll<HTMLElement>('[role=dialog] :is(button,input,textarea,select):not(:disabled)')
        if (!fields.length) return
        const first = fields[0],
          last = fields[fields.length - 1]
        if (e.shiftKey && first === document.activeElement) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && last === document.activeElement) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', key)
    const dialog = document.querySelector<HTMLElement>('[role=dialog]')
    dialog?.focus()
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', key)
      opener?.focus({ preventScroll: true })
    }
  }, [selectedId, contact])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [activeView, homeRequest])
  useEffect(() => {
    if (!searchRequest || !resultsRef.current) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    resultsRef.current.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' })
  }, [searchRequest])
  function runSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!searchReady) return
    // Filters already update the directory immediately. The explicit action
    // refits the map and takes the customer directly to the results.
    setHoveredMechanicId(null)
    setFiltersOpen(false)
    setSearchRequest(n => n + 1)
  }
  function changeZip(value) {
    gpsRequest.current++
    setGpsState('')
    setPosition(null)
    setZipFilter(value.replace(/\D/g, '').slice(0, 5))
  }
  useEffect(() => {
    if (!needsZipLookup) return
    let live = true
    setZipLookup({ zip: zipFilter, status: 'loading', point: null })
    lookupZip(zipFilter)
      .then((point) => {
        if (!live) return
        if (point?.length === 2 && inMapCoverage(point as [number, number])) {
          setZipLookup({ zip: zipFilter, status: 'found', point: point as [number, number] })
        } else {
          setZipLookup({ zip: zipFilter, status: 'missing', point: null })
        }
      })
      .catch(() => {
        if (!live) return
        setZipLookup({ zip: zipFilter, status: 'error', point: null })
      })
    return () => {
      live = false
    }
  }, [zipFilter, needsZipLookup])
  function handleMapPoint(point) {
    gpsRequest.current++
    setZipFilter('')
    setPosition(point)
    setGpsState('pin')
  }
  function locate() {
    const id = ++gpsRequest.current
    if (position) {
      changeZip('')
      return
    }
    const fail = () => {
      if (gpsRequest.current === id) setGpsState('error')
    }
    if (!navigator.geolocation) return fail()
    setGpsState('search')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (id !== gpsRequest.current) return
        const point: [number, number] = [coords.latitude, coords.longitude]
        if (!inMapCoverage(point)) return fail()
        setZipFilter('')
        setPosition(point)
        setGpsState('')
      },
      fail,
      { timeout: 8000, maximumAge: 0 },
    )
  }
  function resetFilters() {
    changeZip('')
    setModeFilter('all')
    setServiceFilter('all')
    setChipAvailToday(false)
    setChipNear(false)
    setChipAse(false)
    setChipHighRating(false)
    setFavoritesOnly(false)
  }

  // The brand is a safe way back to Explore, not a demo-data reset.
  // Remount the map to also leave pin-picking, expanded and panned views.
  function goHome() {
    setGuideOpen(false)
    resetFilters()
    setZipLookup(null)
    setFiltersOpen(false)
    setUrgent(false)
    setHoveredMechanicId(null)
    setSelectedId(null)
    setContact(null)
    setReceipt(null)
    setActiveView('customer')
    setHomeRequest(n => n + 1)
  }

  const all = mechanics.map((m) => {
    const service =
      m.servicesMenu.find((s) => s.id === serviceFilter) || m.servicesMenu.find((s) => s.id === 'diagnostics')
    const dist = miles((origin || CENTER) as [number, number], m.point as [number, number])
    return {
      ...m,
      service: service.id,
      price: service.price,
      distance: dist.toFixed(1),
      dist,
      avail: availability(m, service.id, DATES, state),
      isOnline: m.pauseDate !== clock.today,
    }
  })
  const nearbyMechanics = all.filter(m => {
    if (zipFilter && !zips[zipFilter]) return !!zipPoint && m.id.startsWith('demo-') && m.zip === zipFilter
    if (!origin && !zipFilter) return !m.id.startsWith('demo-')
    return matchesSearchArea(m, zipFilter, origin)
  })
  const noMechanicsNear = !!origin && nearbyMechanics.length === 0
  const matchingMechanics = nearbyMechanics.filter((m) => {
    if (favoritesOnly && !favorites.includes(m.id)) return false
    if (serviceFilter !== 'all' && m.service !== serviceFilter) return false
    if (modeFilter !== 'all' && m.mode !== modeFilter) return false
    if (urgent ? !m.avail.now : chipAvailToday && !m.avail.today) return false
    return (!chipAse || m.aseVerified) && (!chipHighRating || m.rating >= 4.8) && (!chipNear || m.dist < 5)
  })
  matchingMechanics.sort((a, b) => a.dist - b.dist)
  const filteredMechanics = matchingMechanics.slice(0, 12)

  const selectedMechanic = all.find((m) => m.id === selectedId)
  const activeMechanic = all.find((m) => m.id === activeMechanicId)
  const mechanicAppointments = appointments.filter((a) => a.mechanicId === activeMechanicId)
  const myAppointments = appointments.filter((a) => a.mine)
  const activeMessages = inbox.filter((msg) => msg.mechanicId === activeMechanicId)
  const validSlot =
    selectedMechanic &&
    bookingSlot &&
    !slotState(selectedMechanic, bookingDate, bookingSlot, bookingServiceId, state)

  function openMechanicProfile(m, slot = null) {
    if (urgent) {
      setContact({ id: m.id, channel: 'call' })
      return
    }
    setSelectedId(m.id)
    setBookingDate(m.avail.first?.id || clock.today)
    setBookingSlot(slot)
    setBookingServiceId(m.service)
    setVehicleClass('compact')
    setVehicleInput('')
    setNotesInput('')
    setReceipt(null)
  }
  function handleConfirmBooking() {
    const now = localClock()
    setClock(now)
    if (
      !validSlot ||
      slotState(selectedMechanic, bookingDate, bookingSlot, bookingServiceId, { ...state, clock: now })
    )
      return
    const chosen = selectedMechanic.servicesMenu.find((s) => s.id === bookingServiceId)
    const job: Appointment = {
      id: 'request-' + Date.now(),
      mine: true,
      mechanicId: selectedId,
      vehicle: vehicleInput.trim(),
      serviceId: chosen.id,
      price: chosen.price,
      dateId: bookingDate,
      timeSlot: bookingSlot,
      status: 'pending',
      notes: notesInput.trim(),
    }
    setAppointments((prev) => [job, ...prev])
    setReceipt(job)
    setActiveMechanicId(selectedId)
    setScheduleDate(bookingDate)
    document.querySelector('[role=dialog]')?.scrollTo(0, 0)
  }
  const toggleMechanicOnline = (id) =>
    setPauses((list) =>
      ({ ...list, [id]: list[id] === clock.today ? null : clock.today }),
    )
  const updateAppointmentStatus = (id, status) =>
    setAppointments((list) => list.map((a) => (a.id === id ? { ...a, status } : a)))
  function toggleManualBlock(id, day, slot) {
    const key = manualKey(id, day, slot)
    setManual((prev) => ({ ...prev, [key]: !prev[key] }))
  }
  const managerService = activeMechanic.service
  const todayApptsCount = mechanicAppointments.filter(
    (a) => a.dateId === clock.today && a.status !== 'declined',
  ).length
  const estRevenue = mechanicAppointments
    .filter((a) => a.dateId === clock.today && !['pending', 'declined'].includes(a.status))
    .reduce((sum, a) => sum + a.price, 0)
  const pendingCount = mechanicAppointments.filter((a) => a.status === 'pending').length
  return (
    <div
      className={`min-h-screen transition-colors duration-200 font-sans ${
        darkMode ? 'dark bg-[#101010] text-slate-100' : 'bg-[#F8F9FA] text-slate-900'
      }`}
    >
      {/* ================================================================= */}
      {/* TOP NAVIGATION BAR                                                */}
      {/* ================================================================= */}
      <header
        className={`sticky top-0 z-40 border-b backdrop-blur-md ${
          darkMode ? 'bg-[#101010]/90 border-slate-800' : 'bg-white/90 border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          {/* Brand — official vector assets; inlined for the portable demo. */}
          <button type="button" onClick={goHome} aria-label={es ? 'PitLinks by Norvak — Inicio' : 'PitLinks by Norvak — Home'}
            title={es ? 'Volver al inicio' : 'Back to home'}
            className="flex items-center gap-2 shrink-0 text-left rounded-lg" data-testid="pitlinks-brand">
            <span className="w-9 h-9 shrink-0 rounded-xl bg-[#101112] flex items-center justify-center border border-white/10">
              <img src={brandMark} alt="" aria-hidden="true" className="w-7 h-7" data-testid="brand-mark" />
            </span>
            <span className="leading-tight">
              <span className="flex items-center gap-2">
                <img
                  src={darkMode ? wordmarkLight : wordmarkDark}
                  alt="PitLinks by Norvak"
                  className="block w-[96px] sm:w-[104px] h-auto shrink-0"
                  data-testid="brand-wordmark"
                />
                <span
                  className={`hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border ${
                    darkMode
                      ? 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                      : 'bg-sky-50 text-sky-700 border-sky-200'
                  }`}
                >
                  <Sparkles className="w-2.5 h-2.5" /> {t.brandSub}
                </span>
              </span>
              <span className={`block lg:hidden text-[10px] whitespace-nowrap ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.brandSub}
              </span>
            </span>
          </button>

          {/* View Switcher */}
          <div
            className={`hidden md:flex items-center p-1 rounded-xl border ${
              darkMode ? 'bg-[#161B22] border-slate-800' : 'bg-slate-100 border-slate-200'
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

          {/* Right Controls: Guide, Language & Theme */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button type="button" onClick={() => setGuideOpen(true)}
              className={`flex items-center justify-center gap-1 rounded-xl border h-9 px-2 text-xs font-semibold transition ${darkMode ? 'bg-[#161B22] border-slate-700 text-slate-200 hover:border-cyan-400' : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'}`}
              aria-label={es ? 'Guía de PitLinks' : 'PitLinks guide'} aria-haspopup="dialog" title={es ? 'Guía de PitLinks' : 'PitLinks guide'} data-testid="guide-toggle">
              <CircleHelp className="w-4 h-4 text-sky-500" />
              <span className="hidden min-[370px]:inline">{es ? 'Guía' : 'Help'}</span>
            </button>
            <button
              onClick={() => setLang(lang === 'es' ? 'en' : 'es')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                darkMode
                  ? 'bg-[#161B22] border-slate-700 text-slate-200 hover:border-cyan-400'
                  : 'bg-white border-slate-200 text-slate-700 hover:border-sky-400'
              }`}
              title={es ? 'Cambiar idioma' : 'Toggle Language'}
              data-testid="language-toggle"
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
              title={es ? 'Cambiar tema' : 'Toggle Dark Mode'}
              data-testid="theme-toggle"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

      </header>
        {/* Mobile View Switcher */}
        <nav aria-label={es ? 'Navegación principal' : 'Main navigation'} className="mobile-view-nav md:hidden">
          <button
            aria-current={activeView === 'customer' ? 'page' : undefined}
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
            aria-current={activeView === 'mechanic' ? 'page' : undefined}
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
        </nav>


      {/* ================================================================= */}
      {/* VIEW 1: CUSTOMER EXPLORE (SPLIT VIEW MAP + DIRECTORY)             */}
      {/* ================================================================= */}
      {activeView === 'customer' && (
        <main className="explore-main max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
          <section className="search-panel mb-3 space-y-2">
            <div className="flex gap-2 flex-col sm:flex-row sm:items-center sm:justify-between">
              <h1 className="font-bold text-xl lg:text-2xl tracking-tight">
                {origin
                  ? es
                    ? `Mecánicos cerca ${nearLocation}`
                    : `Mechanics near ${nearLocation}`
                  : zipFilter
                    ? (es ? 'Busca mecánicos' : 'Find mechanics')
                    : t.searchTitle}
              </h1>
              <div className="switch intent-switch" aria-label={es ? 'Tipo de búsqueda' : 'Search type'}>
                <button
                  aria-pressed={urgent}
                  onClick={() => {
                    setUrgent(true)
                    setChipAvailToday(false)
                  }}
                >
                  <Zap size={16} />
                  {es ? 'Ayuda ahora' : 'Help now'}
                </button>
                <button aria-pressed={!urgent} onClick={() => setUrgent(false)}>
                  <Calendar size={16} />
                  {es ? 'Planificar cita' : 'Plan a visit'}
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 min-h-4">
              {urgent
                ? (es ? 'Contacto inmediato · Simulado' : 'Immediate contact · Simulated')
                : (es ? 'Elige un horario · Reserva simulada' : 'Choose a time · Simulated booking')}
            </p>
            {myAppointments.length > 0 && (
              <details
                open
                className="rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 dark:bg-sky-950 dark:border-sky-800 text-sm"
              >
                <summary className="cursor-pointer font-semibold">
                  {es ? 'Mis solicitudes' : 'My requests'} ({myAppointments.length})
                </summary>
                {myAppointments.map((a) => (
                  <div key={a.id} className="flex justify-between flex-wrap gap-1 mt-2 text-xs">
                    <span>
                      {all.find((m) => m.id === a.mechanicId).name} · {t.services[a.serviceId]} · {formatDate(a.dateId, lang)} ·{' '}
                      {a.timeSlot}
                    </span>
                    <strong>{t.statusLabels[a.status]}</strong>
                  </div>
                ))}
              </details>
            )}
            <div className="search-tools">
              <form className="search-box" onSubmit={runSearch} aria-label={es ? 'Buscar mecánicos' : 'Find mechanics'}>
                <label>
                  <MapPin size={17} />
                  <input
                    inputMode="numeric"
                    aria-label="ZIP"
                    maxLength={5}
                    value={zipFilter}
                    placeholder={
                      gpsState === 'pin'
                        ? es
                          ? 'Punto en el mapa'
                          : 'Pinned location'
                        : position
                          ? es
                            ? 'Mi ubicación'
                            : 'My location'
                          : t.zipPlaceholder
                    }
                    onChange={(e) => changeZip(e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  onClick={locate}
                  aria-pressed={!!position}
                  disabled={gpsState === 'search'}
                  className="locate"
                >
                  <LocateFixed size={17} />
                  {gpsState === 'search'
                    ? '…'
                    : position
                      ? es
                        ? 'Quitar'
                        : 'Clear'
                      : es
                        ? 'Ubicarme'
                        : 'Locate me'}
                </button>
                <label className="search-service">
                  <Wrench size={16} />
                  <select
                    value={serviceFilter}
                    aria-label={es ? 'Servicio' : 'Service'}
                    onChange={(e) => setServiceFilter(e.target.value)}
                  >
                    {Object.entries(t.services).map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <button className="search-submit" type="submit" disabled={!searchReady}>
                  <Search size={17} />
                  {es ? 'Buscar' : 'Search'}
                </button>
              </form>
              <div className="switch modes">
                {([
                  ['all', t.allModes, null],
                  ['shop', t.shopMode, Wrench],
                  ['mobile', t.mobileMode, Truck],
                ] as const).map(([id, label, Icon]) => (
                  <button key={id} aria-pressed={modeFilter === id} onClick={() => setModeFilter(id)}>
                    {Icon && <Icon size={15} />} {label}
                  </button>
                ))}
              </div>
            </div>
            {gpsState === 'error' && (
              <p role="status" className="text-sm">
                {es
                  ? 'No se pudo obtener tu ubicación. Selecciona un ZIP.'
                  : 'Location unavailable. Choose a ZIP.'}
              </p>
            )}
            {incompleteZip && (
              <p role="status" className="text-sm">
                {es ? 'Escribe los 5 dígitos del ZIP.' : 'Enter all 5 ZIP digits.'}
              </p>
            )}
            {zipStatus === 'loading' && (
              <p role="status" className="text-sm">
                {es ? 'Buscando ZIP…' : 'Looking up ZIP…'}
              </p>
            )}
            {zipStatus === 'missing' && (
              <p role="status" className="text-sm">
                {es
                  ? `No encontramos el ZIP ${zipFilter} en los datos locales. Usa “Ubicarme” o marca un punto en el mapa.`
                  : `ZIP ${zipFilter} is not in the local data. Use “Locate me” or drop a pin on the map.`}
              </p>
            )}
            {zipStatus === 'error' && (
              <p role="status" className="text-sm">
                {es
                  ? 'No se pudieron cargar los datos ZIP. Usa “Ubicarme” o marca un punto en el mapa.'
                  : 'ZIP data could not load. Use “Locate me” or drop a pin on the map.'}
              </p>
            )}
            <div className="demo-zip-row flex items-center flex-wrap gap-2">
              <div className="zip-group">
                {[...Object.keys(zips), '00603', '00604'].map((z) => (
                  <button
                    key={z}
                    aria-pressed={zipFilter === z}
                    onClick={() => changeZip(z === zipFilter ? '' : z)}
                  >
                    {z}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {(origin || !zipFilter) && (es ? 'Distancia directa desde ' : 'Straight-line miles from ')}
                {gpsState === 'pin'
                  ? es
                    ? 'el punto marcado'
                    : 'your pin'
                  : position
                    ? es
                      ? 'tu ubicación'
                      : 'your location'
                    : origin && zipFilter
                      ? 'ZIP ' + zipFilter
                      : zipFilter
                        ? ''
                        : es
                        ? 'el centro'
                        : 'downtown'}
              </p>
            </div>
            <div className="lg:hidden flex items-center justify-end">
              <button
                className="flex items-center gap-2 font-semibold text-sm text-sky-700 dark:text-cyan-300"
                aria-expanded={filtersOpen}
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                <SlidersHorizontal size={15} />
                {es ? 'Filtros' : 'Filters'}
                {extraCount > 0 && ' (' + extraCount + ')'}
              </button>
            </div>
            <div className="filter-row" data-open={filtersOpen}>
              <button className={urgent ? 'invisible' : ''} disabled={urgent} aria-hidden={urgent || undefined}
                aria-pressed={chipAvailToday} onClick={() => setChipAvailToday(!chipAvailToday)}>
                {t.availableToday}
              </button>
              <button aria-pressed={chipAse} onClick={() => setChipAse(!chipAse)}>
                {t.aseVerified}
              </button>
              <button aria-pressed={chipHighRating} onClick={() => setChipHighRating(!chipHighRating)}>
                {t.rating48}
              </button>
              <button aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)}><Heart size={13} /> {es ? 'Favoritos' : 'Favorites'}</button>
              <button aria-pressed={chipNear} onClick={() => setChipNear(!chipNear)}>
                {t.under5mi}
              </button>
              {filteredMechanics.length > 0 && (zipFilter ||
                position ||
                serviceFilter !== 'all' ||
                modeFilter !== 'all' ||
                chipAse ||
                chipHighRating ||
                chipNear ||
                chipAvailToday || favoritesOnly) && <button onClick={resetFilters}>{t.reset}</button>}
            </div>
          </section>
          <div ref={resultsRef} className="results-anchor" data-testid="search-results">
            <div className="search-results-summary" role="status" aria-atomic="true">
              <div className="min-w-0">
                <p className="font-bold text-base" data-testid="map-service-label">{t.services[serviceFilter]}</p>
                <p className="text-xs text-slate-600 dark:text-slate-300">{resultsLocation}</p>
              </div>
              <span className="font-semibold text-sm text-sky-700 dark:text-cyan-300 text-right shrink-0">
                {t.resultsCount(filteredMechanics.length)}
              </span>
            </div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-start">
            <div className={'lg:col-span-5 lg:order-2 lg:sticky lg:top-20'}>
              <WinterHavenMap
                key={homeRequest}
                mechanics={filteredMechanics}
                activeId={hoveredMechanicId}
                onHover={setHoveredMechanicId}
                onSelect={(m) => openMechanicProfile(m)}
                darkMode={darkMode}
                lang={lang}
                origin={origin}
                onPick={handleMapPoint}
                urgent={urgent}
                searchRequest={searchRequest}
                serviceLabel={t.services[serviceFilter === 'all' ? 'diagnostics' : serviceFilter]}
              />
              <div className="geo-key">
                <Truck size={14} />
                {t.mapLegendMobile}
                <Wrench size={14} />
                {t.mapLegendShop}
                <span>{es ? 'Pines ficticios · aprox.' : 'Fictional pins · approx.'}</span>
              </div>
            </div>
            {/* Directory Cards */}
            <div
              className={
                'lg:col-span-7 lg:order-1 grid grid-cols-1 gap-4 ' +
                (filteredMechanics.length > 1 ? 'sm:grid-cols-2' : '')
              }
            >
              {filteredMechanics.map((m, index) => {
                const isHovered = hoveredMechanicId === m.id
                const nextSlots = m.avail.first?.slots.slice(0, 2) || []
                const available = urgent || m.avail.today
                const label = urgent
                  ? es
                    ? 'Disponible ahora'
                    : 'Available now'
                  : m.avail.today
                    ? t.availableToday
                    : m.isOnline
                      ? es
                        ? 'Sin cupo hoy'
                        : 'Full today'
                      : t.pausedBadge

                return (
                  <article
                    key={m.id}
                    onMouseEnter={() => setHoveredMechanicId(m.id)}
                    onMouseLeave={() => setHoveredMechanicId(null)}
                    onClick={() => setHoveredMechanicId(m.id)}
                    className={`group rounded-2xl p-4 border transition-all duration-200 flex flex-col justify-between ${filteredMechanics.length % 2 === 1 && index === filteredMechanics.length - 1 ? 'sm:col-span-2' : ''} ${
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
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${m.gradient} text-white font-bold flex items-center justify-center text-sm shadow-sm shrink-0`}
                          >
                            {m.initials}
                          </div>
                          <div>
                            <h3 className="font-bold text-sm sm:text-base leading-snug">{m.name}</h3>
                            <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-400">{es ? 'Demo · Ficticio' : 'Demo · Fictional'}</span>
                            <div className="flex flex-wrap items-center gap-1.5 text-xs mt-0.5">
                              <span className="flex items-center gap-0.5 font-semibold text-amber-500 tabular-nums">
                                <Star className="w-3.5 h-3.5 fill-amber-500" /> {m.rating.toFixed(1)}
                              </span>
                              <span className={darkMode ? 'text-slate-400' : 'text-slate-600'}>
                                ({m.reviewsCount})
                              </span>
                              <span className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
                                · {m.distance} {t.milesAway}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right max-w-[30%] pl-1">
                          <button aria-label={es ? 'Favorito: ' + m.name : 'Favorite: ' + m.name} aria-pressed={favorites.includes(m.id)}
                            onClick={e => {e.stopPropagation(); toggleFavorite(m.id)}} className="favorite-button">
                            <Heart size={17} fill={favorites.includes(m.id) ? 'currentColor' : 'none'} />
                          </button>
                          <p className={`text-[10px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                            {serviceFilter === 'all' ? t.diagnosticFrom : t.services[m.service]}
                          </p>
                          <p
                            className={`text-base font-bold tabular-nums ${
                              darkMode ? 'text-cyan-300' : 'text-sky-600'
                            }`}
                          >
                            ${m.price}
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
                          {m.mode === 'shop' ? <Wrench className="w-3 h-3" /> : <Truck className="w-3 h-3" />}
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
                              darkMode ? 'bg-cyan-400/10 text-cyan-300' : 'bg-sky-50 text-sky-700'
                            }`}
                          >
                            <ShieldCheck className="w-3 h-3" /> ASE
                          </span>
                        )}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold ${
                            available
                              ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
                              : 'bg-slate-500/15 text-slate-500'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              available ? 'bg-emerald-500' : 'bg-slate-400'
                            }`}
                          />
                          {label}
                        </span>
                      </div>

                      {m.mode === 'shop' && <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">{es ? m.addressEs : m.addressEn}</p>}
                      {m.onCall && <p className="text-xs text-emerald-700 dark:text-emerald-300 mb-2">{es ? '24 h · Horario simulado' : '24h · Simulated hours'}</p>}
                      {m.mode === 'mobile' && <p className="text-xs text-slate-600 dark:text-slate-300 mb-3">{es ? 'Atiende' : 'Serves'} {m.coverage.join(' · ')}</p>}
                      {!urgent && (
                        <div className="mb-3">
                          <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                            {nextSlots.length
                              ? (es ? 'Próximas citas' : 'Next openings') +
                                ' · ' +
                                m.avail.first.label +
                                ' ' +
                                m.avail.first.sub
                              : es
                                ? 'Sin cupo en los próximos 7 días'
                                : 'No openings in the next 7 days'}
                          </p>
                          <div className="flex gap-2">
                            {nextSlots.map((slot) => (
                              <button
                                key={slot}
                                onClick={() => openMechanicProfile(m, slot)}
                                className="quick-slot"
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    {urgent ? (
                      <div className="grid grid-cols-2 gap-2 mt-auto">
                        <button className="primary" onClick={() => setContact({ id: m.id, channel: 'call' })}>
                          <Phone size={15} />
                          {es ? 'Llamar' : 'Call'}
                        </button>
                        <button
                          className="primary secondary"
                          onClick={() => setContact({ id: m.id, channel: 'message' })}
                        >
                          <MessageSquare size={15} />
                          {es ? 'Mensaje' : 'Message'}
                        </button>
                      </div>
                    ) : (
                      <button className="primary w-full mt-auto" onClick={(e) => { e.stopPropagation(); openMechanicProfile(m) }}>
                        {t.viewProfile}
                        <ChevronRight size={15} />
                      </button>
                    )}
                  </article>
                )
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
                    {noMechanicsNear
                      ? es
                        ? `Todavía no hay mecánicos en PitLinks cerca ${nearLocation}. Prueba un ZIP válido para explorar talleres ficticios en esa zona.`
                        : `No PitLinks mechanics near ${nearLocation} yet. Try a valid ZIP to explore fictional shops in that area.`
                      : zipFilter && !origin
                        ? es
                          ? 'Selecciona un ZIP válido, usa tu ubicación o marca un punto.'
                          : 'Choose a valid ZIP, use your location, or drop a pin.'
                        : urgent
                      ? es
                        ? 'No hay mecánicos disponibles ahora con esos filtros.'
                        : 'Nobody is available now with those filters.'
                        : es
                          ? 'Sin resultados con esos filtros. Prueba otro servicio o ajusta los filtros.'
                          : 'No matches for those filters. Try a different service or adjust your filters.'}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2 justify-center">
                    <button className="primary secondary" onClick={resetFilters}>
                      {es ? 'Limpiar filtros' : 'Reset filters'}
                    </button>
                    {urgent && (
                      <button className="primary" onClick={() => setUrgent(false)}>
                        {es ? 'Ver otras fechas' : 'See other days'}
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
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
              darkMode ? 'bg-[#161B22] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
            }`}
          >
            <div className="flex flex-wrap items-center gap-3">
              <div
                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${activeMechanic.gradient} text-white font-bold flex items-center justify-center`}
              >
                {activeMechanic.initials}
              </div>
              <div>
                <p className={`text-[11px] font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                  {t.portalTitle} · {t.previewingAs}
                </p>
                <select
                  value={activeMechanicId}
                  aria-label={es ? 'Seleccionar mecánico' : 'Choose mechanic'}
                  onChange={(e) => setActiveMechanicId(e.target.value)}
                  className={`text-sm max-w-[75vw] sm:text-lg font-bold bg-transparent focus:outline-none cursor-pointer ${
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
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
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
              { label: t.kpiRating, value: activeMechanic.rating.toFixed(1), icon: Star, color: 'text-amber-500' },
            ].map((kpi, idx) => {
              const Icon = kpi.icon
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-4 ${
                    darkMode ? 'bg-[#161B22] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-xs font-medium ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                      {kpi.label}
                    </span>
                    <Icon className={`w-4 h-4 ${kpi.color}`} />
                  </div>
                  <p className="text-2xl font-bold tabular-nums">{kpi.value}</p>
                </div>
              )
            })}
          </div>

          {/* Dashboard Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Appointments Queue */}
            <section
              className={`lg:col-span-7 rounded-2xl border p-4 sm:p-5 ${
                darkMode ? 'bg-[#161B22] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <h2 className="text-base font-bold mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4 text-sky-500" />
                {t.upcomingAppts}
              </h2>

              {activeMessages.map((msg, i) => (
                <div key={i} className="p-3 mb-3 text-sm border border-sky-300 rounded-xl break-words">
                  <strong>
                    {msg.channel === 'whatsapp'
                      ? (es ? 'WhatsApp simulado' : 'Simulated WhatsApp')
                      : msg.channel === 'call'
                      ? es
                        ? 'Llamada simulada'
                        : 'Simulated call'
                      : es
                        ? 'Mensaje de prueba'
                        : 'Demo message'}
                  </strong>{' '}
                  · {msg.time}
                  {msg.message && <p>{msg.message}</p>}
                </div>
              ))}
              <div className="space-y-3">
                {mechanicAppointments.length === 0 ? (
                  <p className={`text-sm py-6 text-center ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                    {t.noAppts}
                  </p>
                ) : (
                  mechanicAppointments.map((apt) => {
                    const statusStyle = {
                      pending: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
                      confirmed: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
                      on_the_way: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
                      in_service: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
                      completed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400',
                      declined: 'bg-slate-500/15 text-slate-500 line-through',
                    }[apt.status]

                    return (
                      <div
                        key={apt.id}
                        className={`rounded-xl border p-4 transition ${
                          darkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50/70 border-slate-200'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-2">
                          <div>
                            <h3 className="font-bold text-sm break-words">
                              {apt.mine
                                ? es
                                  ? 'Cliente demo (tú)'
                                  : 'Demo customer (you)'
                                : apt.customerName}
                            </h3>
                            <p
                              className={`text-xs break-all flex items-center gap-1.5 mt-0.5 ${
                                darkMode ? 'text-slate-400' : 'text-slate-600'
                              }`}
                            >
                              <Car className="w-3.5 h-3.5" />{' '}
                              {apt.vehicle || (es ? 'Vehículo por confirmar' : 'Vehicle TBD')}
                            </p>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${statusStyle}`}
                          >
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
                            {formatDate(apt.dateId, lang)} · {apt.timeSlot}
                          </span>
                        </div>

                        {apt.notes && (
                          <p
                            className={`text-xs break-words italic mb-3 ${
                              darkMode ? 'text-slate-400' : 'text-slate-500'
                            }`}
                          >
                            “{es && apt.notesEs ? apt.notesEs : apt.notes}”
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
                              onClick={() =>
                                updateAppointmentStatus(
                                  apt.id,
                                  activeMechanic.mode === 'mobile' ? 'on_the_way' : 'in_service',
                                )
                              }
                              className="px-3 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold transition flex items-center gap-1 border border-sky-600"
                            >
                              <ChevronRight size={14} /> {activeMechanic.mode === 'mobile' ? t.markOnWay : t.markInService}
                            </button>
                          )}
                          {apt.status === 'on_the_way' && (
                            <button
                              onClick={() => updateAppointmentStatus(apt.id, 'in_service')}
                              className="px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-600 text-slate-950 text-xs font-semibold transition flex items-center gap-1 border border-cyan-600"
                            >
                              <ChevronRight size={14} /> {t.markInService}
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
                    )
                  })
                )}
              </div>
            </section>

            {/* Quick Schedule Block Manager */}
            <section
              className={`lg:col-span-5 rounded-2xl border p-4 sm:p-5 ${
                darkMode ? 'bg-[#161B22] border-slate-800' : 'bg-white border-slate-200 shadow-sm'
              }`}
            >
              <h2 className="text-base font-bold mb-1 flex items-center gap-2">
                <Ban className="w-4 h-4 text-sky-500" />
                {t.scheduleManager}
              </h2>
              <p className={`text-xs mb-4 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                {t.scheduleManagerDesc} · {t.services[managerService]}
              </p>

              <p className="text-xs font-semibold mb-3 text-slate-700 dark:text-slate-300">
                {activeMechanic.avail.today ? t.availableToday : activeMechanic.isOnline ? (es ? 'Sin cupo hoy' : 'Full today') : t.pausedBadge}
                {' · '}
                {activeMechanic.avail.now ? (es ? 'Disponible ahora' : 'Available now') : (es ? 'No disponible ahora' : 'Unavailable now')}
              </p>
              {/* Date Picker Pills */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 mb-3">
                {DATES.map((d) => (
                  <button
                    key={d.id}
                    aria-pressed={scheduleDate === d.id}
                    onClick={() => setScheduleDate(d.id)}
                    className={`px-2 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition ${
                      scheduleDate === d.id
                        ? darkMode
                          ? 'bg-cyan-400 text-slate-950 border-cyan-400'
                          : 'bg-sky-500 text-white border-sky-500'
                        : darkMode
                          ? 'bg-slate-900 text-slate-300 border-slate-800'
                          : 'bg-slate-50 text-slate-600 border-slate-200'
                    }`}
                  >
                    {d.label} · {d.sub}
                  </button>
                ))}
              </div>

              {/* Slot Grid */}
              <div className="grid grid-cols-2 gap-2">
                {TIME_SLOTS.map((slot) => {
                  const status = managerState(activeMechanic, scheduleDate, slot, managerService, state)
                  const conflict = managerAppointment(activeMechanic, scheduleDate, slot, managerService, state)
                  const ownsBlock = !!manual[manualKey(activeMechanic.id, scheduleDate, slot)]
                  return (
                    <button
                      key={slot}
                      disabled={!!status && !(status === 'manual' && ownsBlock)}
                      onClick={() => toggleManualBlock(activeMechanic.id, scheduleDate, slot)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold tabular-nums border flex items-center justify-between transition ${
                        status === 'booked'
                          ? 'bg-slate-200/70 dark:bg-slate-800/60 border-slate-300 dark:border-slate-700 text-slate-400 cursor-not-allowed'
                          : status === 'manual'
                            ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400'
                            : status
                              ? 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed'
                              : darkMode
                              ? 'bg-slate-900 border-slate-700 text-emerald-400 hover:border-amber-400'
                              : 'bg-emerald-50/70 border-emerald-200 text-emerald-700 hover:border-amber-400'
                      }`}
                    >
                      <span className={status === 'booked' ? 'line-through' : ''}>{slot}</span>
                      <span className="text-[10px] uppercase text-right">
                        {status ? busyLabels[status] : 'OK'}
                        {conflict && <span className="block normal-case font-normal">{es ? 'Cita' : 'Appt'} · {conflict.timeSlot}</span>}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          </div>
        </main>
      )}

      {/* ================================================================= */}
      {/* MECHANIC PROFILE & BOOKING MODAL                                  */}
      {/* ================================================================= */}
      {contact && (
        <Contact
          initial={contact.channel}
          provider={all.find((m) => m.id === contact.id)}
          zip={zipFilter.length === 5 ? zipFilter : all.find((m) => m.id === contact.id).zip}
          service={t.services[all.find((m) => m.id === contact.id).service]}
          lang={lang}
          onClose={() => setContact(null)}
          onSend={(msg) => {
            setActiveMechanicId(msg.mechanicId)
            setInbox((prev) => [
              {
                ...msg,
                time: new Date().toLocaleTimeString('en-US', {
                  timeZone: 'America/New_York',
                  hour: 'numeric',
                  minute: '2-digit',
                }),
              },
              ...prev,
            ])
          }}
        />
      )}
      {selectedMechanic && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedId(null)
          }}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/60 backdrop-blur-sm"
        >
          <div
            role="dialog"
            tabIndex={-1}
            aria-modal="true"
            aria-labelledby="profile-heading"
            className={`w-full sm:max-w-2xl max-h-[92dvh] overflow-y-auto booking-scroll rounded-t-3xl sm:rounded-3xl border shadow-2xl ${
              darkMode
                ? 'bg-[#161B22] border-slate-700 text-slate-100'
                : 'bg-white border-slate-200 text-slate-900'
            }`}
          >
            {/* Modal Top Bar */}
            <div
              className={`sticky top-0 z-10 px-5 py-4 border-b flex items-center justify-between backdrop-blur-md ${
                darkMode ? 'bg-[#161B22]/90 border-slate-800' : 'bg-white/90 border-slate-200'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-gradient-to-br ${selectedMechanic.gradient} text-white font-bold flex items-center justify-center text-sm`}
                >
                  {selectedMechanic.initials}
                </div>
                <div>
                  <h2 id="profile-heading" className="font-bold text-base leading-tight">
                    {selectedMechanic.name}
                  </h2>
                  <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    {lang === 'es' ? selectedMechanic.addressEs : selectedMechanic.addressEn}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedId(null)}
                aria-label={t.close}
                className={`p-2 rounded-full transition ${
                  darkMode ? 'hover:bg-slate-800' : 'hover:bg-slate-100'
                }`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {receipt ? (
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
                    darkMode ? 'bg-slate-900 border-slate-800' : 'bg-slate-50 border-slate-200'
                  }`}
                >
                  <div className="flex justify-between">
                    <span className="text-slate-500">{t.bookingSummary}</span>
                    <span className="font-bold">{selectedMechanic.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600 dark:text-slate-300">{t.services[bookingServiceId]} · {es ? 'Base demo' : 'Demo base'}</span>
                    <span className="font-bold">
                      ${selectedMechanic.servicesMenu.find((s) => s.id === bookingServiceId)?.price}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">{es ? 'Fecha / Hora' : 'Date / Time'}</span>
                    <span className="font-bold">
                      {formatDate(receipt.dateId, lang)} · {receipt.timeSlot}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
                  <button
                    onClick={() => setSelectedId(null)}
                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold border transition ${
                      darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    {t.backToExplore}
                  </button>
                  <button
                    onClick={() => {
                      setActiveMechanicId(selectedMechanic.id)
                      setSelectedId(null)
                      setScheduleDate(receipt.dateId)
                      setActiveView('mechanic')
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
              <div className="p-5 sm:p-6 pb-10 sm:pb-10 space-y-6">
                {/* Bio & Ratings */}
                <div>
                  <p
                    className={`text-sm leading-relaxed mb-3 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}
                  >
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
                        <p className="font-bold text-sm tabular-nums text-amber-500">★ {r.val.toFixed(1)}</p>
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
                        aria-pressed={bookingServiceId === srv.id}
                        onClick={() => {
                          setBookingServiceId(srv.id)
                          if (
                            bookingSlot &&
                            slotState(selectedMechanic, bookingDate, bookingSlot, srv.id, state)
                          )
                            setBookingSlot(null)
                        }}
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

                <section className="rounded-xl border p-4 border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 space-y-3" aria-label={es ? 'Estimador demo' : 'Demo estimator'}>
                  <h3 className="text-sm font-bold">{es ? 'Estimador de precio · Demo' : 'Price estimate · Demo'}</h3>
                  <label className="block text-xs font-semibold">{es ? 'Tipo de vehículo' : 'Vehicle type'}
                    <select className="block w-full rounded-lg border p-2 mt-1 bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-600" value={vehicleClass} onChange={e => setVehicleClass(e.target.value as VehicleClass)}>
                      <option value="compact">{es ? 'Sedán / compacto' : 'Sedan / compact'}</option>
                      <option value="suv">SUV</option><option value="truck">Pickup</option>
                    </select>
                  </label>
                  {(() => {
                    const estimate = estimatePrice(selectedMechanic.servicesMenu.find(s => s.id === bookingServiceId).price, bookingServiceId, vehicleClass)
                    return <div className="grid grid-cols-2 gap-2 text-xs tabular-nums" aria-live="polite">
                      <span>{es ? 'Piezas' : 'Parts'}</span><strong className="text-right">${estimate.parts.low}–${estimate.parts.high}</strong>
                      <span>{es ? 'Mano de obra' : 'Labor'}</span><strong className="text-right">${estimate.labor.low}–${estimate.labor.high}</strong>
                      <span className="font-bold">{es ? 'Total estimado' : 'Estimated total'}</span><strong data-testid="estimate-total" className="text-right text-sky-700 dark:text-cyan-300">${estimate.total.low}–${estimate.total.high}</strong>
                    </div>
                  })()}
                  <p className="text-xs text-slate-600 dark:text-slate-300">{es ? 'Estimado ficticio en USD, calculado a partir del precio base de ejemplo. El mecánico confirma el precio final; no es una cotización real.' : 'Fictional USD estimate based on the sample base price. The mechanic confirms the final price; this is not a real quote.'}</p>
                </section>
                {/* Calendar Date Selector */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    {t.selectDate} · {duration(selectedMechanic, bookingServiceId)} min{' '}
                    {selectedMechanic.mode === 'mobile' && (es ? 'con traslado' : 'including travel')}
                  </h3>
                  <div className="flex gap-2 overflow-x-auto pb-2 booking-scroll">
                    {DATES.map((d) => (
                      <button
                        key={d.id}
                        aria-pressed={bookingDate === d.id}
                        onClick={() => {
                          setBookingDate(d.id)
                          setBookingSlot(null)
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
                        <div>{d.label}</div>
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
                      const blockState = slotState(
                        selectedMechanic,
                        bookingDate,
                        slot,
                        bookingServiceId,
                        state,
                      )
                      const isBlocked = Boolean(blockState)
                      const isSelected = bookingSlot === slot && !isBlocked

                      return (
                        <button
                          key={slot}
                          aria-pressed={isSelected}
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
                              {busyLabels[blockState]}
                            </span>
                          )}
                        </button>
                      )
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
                    maxLength={80}
                    aria-label={t.vehicleDetails}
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
                    maxLength={300}
                    aria-label={t.notesPlaceholder}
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
                  disabled={!validSlot}
                  onClick={handleConfirmBooking}
                  className={`w-full py-3.5 rounded-xl font-bold text-sm transition ${
                    !validSlot
                      ? 'bg-slate-300 dark:bg-slate-800 text-slate-500 cursor-not-allowed'
                      : darkMode
                        ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950'
                        : 'bg-sky-500 hover:bg-sky-600 text-white shadow-md'
                  }`}
                >
                  {t.confirmBooking} {validSlot ? `· ${bookingSlot}` : ''}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {guideOpen && <Guide lang={lang} onClose={closeGuide} onStart={goHome} />}

      {/* ================================================================= */}
      {/* FOOTER WITH LEGAL NOTICE                                          */}
      {/* ================================================================= */}
      <footer
        className={`mt-12 border-t py-6 px-4 sm:px-6 ${
          darkMode ? 'border-slate-800 bg-[#0d1117]' : 'border-slate-200 bg-white'
        }`}
      >
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="space-y-1">
            <p className={`text-xs font-medium ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              {t.legalNotice}
            </p>
            <p className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              © 2026 PitLinks by Norvak · Simple. Effective. Beautiful. · v0.5.0
            </p>
            <p className={`text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
              {es ? 'Datos ZIP: U.S. Census Bureau y ' : 'ZIP data: U.S. Census Bureau and '}
              <a href="https://www.geonames.org" target="_blank" rel="noreferrer" className="underline">
                GeoNames
              </a>{' '}
              (CC BY 4.0)
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 items-center">
          <button onClick={resetDemo} className="flex items-center gap-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold"><RotateCcw size={13}/>{es ? 'Reiniciar demo' : 'Reset demo'}</button>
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
        </div>
        <p className="text-xs text-center mt-2 text-slate-600 dark:text-slate-300">{storageAvailable ? (es ? 'Demo guardada en este navegador. Usa solo datos ficticios.' : 'Demo saved in this browser. Use fictional data only.') : (es ? 'Almacenamiento no disponible; los cambios solo duran esta sesión.' : 'Storage unavailable; changes last only for this session.')}</p>
      </footer>
    </div>
  )
}

