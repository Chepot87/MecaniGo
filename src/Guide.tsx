import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Calendar, CircleHelp, Compass, MapPin, Wrench, X, Zap } from 'lucide-react'
import type { Language } from './demoState'

const steps = [
  {
    icon: MapPin,
    es: { title: '¿Dónde necesitas ayuda?', text: 'Escribe tu ZIP de 5 dígitos (por ejemplo, 00603 o 33880), o toca Ubicarme para usar tu ubicación.', tip: 'Puedes cambiar de ZIP cuando viajes.' },
    en: { title: 'Where do you need help?', text: 'Enter your 5-digit ZIP (for example, 00603 or 33880), or tap Locate me to use your location.', tip: 'You can change your ZIP whenever you travel.' },
  },
  {
    icon: Wrench,
    es: { title: 'Elige qué necesita tu carro', text: 'Selecciona un servicio, como frenos, cambio de aceite o diagnóstico. Luego toca Buscar.', tip: 'Elige Todos si todavía no sabes qué necesita.' },
    en: { title: 'Choose what your car needs', text: 'Select a service, such as brakes, an oil change or diagnostics. Then tap Search.', tip: 'Choose All Services if you are not sure yet.' },
  },
  {
    icon: Compass,
    es: { title: 'Encuentra tu mecánico', text: 'Toca un punto del mapa o una ficha de los resultados. Compara precios, distancia y servicios.', tip: 'Taller Físico significa que llevas el carro. A Domicilio significa que el mecánico va a ti.' },
    en: { title: 'Find your mechanic', text: 'Tap a pin on the map or a result card. Compare prices, distance and services.', tip: 'Physical Shop means you take your car there. Mobile Mechanic means they come to you.' },
  },
  {
    icon: Calendar,
    es: { title: '¿Quieres hacer una cita?', text: 'Selecciona Planificar cita. Abre el perfil, elige el servicio, la fecha y la hora, y solicita tu cita.', tip: 'La solicitud queda pendiente hasta que el mecánico la acepte.' },
    en: { title: 'Want to book a visit?', text: 'Select Plan a visit. Open a profile, choose your service, date and time, then request the appointment.', tip: 'The request stays pending until the mechanic accepts it.' },
  },
  {
    icon: Zap,
    es: { title: '¿Necesitas ayuda ahora?', text: 'Selecciona Ayuda ahora para ver quién está disponible en ese momento. Toca Llamar o Mensaje para simular el contacto.', tip: 'En el Portal Mecánico puedes probar cómo se reciben solicitudes. Toca el logo de MechaniGo para regresar al inicio.' },
    en: { title: 'Need help right now?', text: 'Select Help now to see who is currently available. Tap Call or Message to simulate contact.', tip: 'In the Mechanic Portal you can try receiving requests. Tap the MechaniGo logo to return home.' },
  },
]

export default function Guide({ lang, onClose, onStart }: {
  lang: Language
  onClose: () => void
  onStart: () => void
}) {
  const es = lang === 'es'
  const [step, setStep] = useState(0)
  const dialogRef = useRef<HTMLElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const current = steps[step]
  const copy = current[lang]
  const Icon = current.icon
  const last = step === steps.length - 1
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
      if (event.key !== 'Tab') return
      const controls = [...(dialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled)') ?? [])]
      const first = controls[0], last = controls[controls.length - 1]
      if (!first || !last) return
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', handleKey)
    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleKey)
      opener?.focus({ preventScroll: true })
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-sm p-3 sm:p-6"
      onClick={onClose}>
      <section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="guide-title"
        className="guide-dialog w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white dark:bg-[#161B22] dark:border-slate-700 shadow-2xl p-5 sm:p-6"
        onClick={event => event.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="guide-title" className="flex items-center gap-2 text-base font-bold">
            <CircleHelp size={20} className="text-sky-600 dark:text-cyan-300 shrink-0" />
            {es ? 'Cómo usar MechaniGo' : 'How to use MechaniGo'}
          </h2>
          <button ref={closeRef} type="button" aria-label={es ? 'Cerrar guía' : 'Close guide'} onClick={onClose}
            className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 shrink-0">
            <X size={18} />
          </button>
        </div>
        <div className="flex items-center gap-2 mt-4" aria-label={es ? 'Progreso de la guía' : 'Guide progress'}>
          {steps.map((_, index) => <span key={index} aria-hidden="true"
            className={`h-1.5 flex-1 rounded-full ${index <= step ? 'bg-sky-600 dark:bg-cyan-300' : 'bg-slate-200 dark:bg-slate-700'}`} />)}
        </div>
        <div className="py-5 space-y-3" aria-live="polite">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            {es ? 'Paso' : 'Step'} {step + 1} {es ? 'de' : 'of'} {steps.length}
          </p>
          <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-sky-50 text-sky-700 dark:bg-slate-800 dark:text-cyan-300">
            <Icon size={24} strokeWidth={2} aria-hidden="true" />
          </div>
          <h3 className="text-xl font-bold leading-snug">{copy.title}</h3>
          <p className="text-base leading-relaxed text-slate-700 dark:text-slate-200">{copy.text}</p>
          <p className="text-sm leading-relaxed rounded-xl p-3 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            {copy.tip}
          </p>
        </div>
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400 mb-4">
          {es ? 'Esta es una demo: negocios, precios, contactos y citas son ficticios. No se realizan llamadas, reservas ni pagos reales.' : 'This is a demo: businesses, prices, contacts and appointments are fictional. No actual calls, bookings or payments are made.'}
        </p>
        <div className="flex items-center gap-2">
          <button type="button" className="primary secondary flex-1" onClick={() => setStep(n => n - 1)} disabled={step === 0}>
            <ArrowLeft size={15} /> {es ? 'Atrás' : 'Back'}
          </button>
          <button type="button" className="primary flex-1" onClick={last ? onStart : () => setStep(n => n + 1)}>
            {last ? (es ? 'Empezar' : 'Get started') : (es ? 'Siguiente' : 'Next')} <ArrowRight size={15} />
          </button>
        </div>
      </section>
    </div>
  )
}
