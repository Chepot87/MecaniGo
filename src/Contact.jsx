import React, { useState } from 'react'
import { Phone, MessageSquare, CheckCircle2, X } from 'lucide-react'

export default function Contact({ provider, lang, initial, onClose, onSend }) {
  const es = lang === 'es'
  const [channel, setChannel] = useState(initial)
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  const call = channel === 'call'
  const submit = () => {
    if (!provider.avail.now || sent) return
    onSend({ mechanicId: provider.id, channel, message: call ? '' : message.trim() })
    setSent(true)
  }
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-2 bg-slate-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-name"
        className="max-h-[92dvh] overflow-auto bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 space-y-4 shadow-xl"
      >
        <div className="flex justify-between gap-2 items-start">
          <div>
            <h2 className="font-bold text-xl" id="contact-name">
              {provider.name}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-300">
              {provider.mode === 'mobile'
                ? es
                  ? 'A domicilio'
                  : 'Mobile service'
                : es
                  ? 'Taller físico'
                  : 'Repair shop'}{' '}
              · {provider.distance} mi
            </p>
          </div>
          <button autoFocus onClick={onClose} aria-label={es ? 'Cerrar' : 'Close'} className="p-2">
            <X size={20} />
          </button>
        </div>
        {sent ? (
          <div role="status" className="space-y-4">
            <CheckCircle2 className="text-emerald-500" size={32} />
            <p className="font-semibold">
              {call
                ? es
                  ? 'Llamada simulada'
                  : 'Call simulated'
                : es
                  ? 'Mensaje de prueba enviado'
                  : 'Demo message sent'}
            </p>
            <p className="text-sm">
              {es
                ? 'Puedes verlo en el portal del mecánico. No se contactó a nadie ni se despachó asistencia.'
                : 'Check the mechanic portal. Nobody was contacted and no assistance was dispatched.'}
            </p>
            <button className="primary w-full" onClick={onClose}>
              {es ? 'Volver a resultados' : 'Back to results'}
            </button>
          </div>
        ) : (
          <>
            <div className="switch">
              <button aria-pressed={call} onClick={() => setChannel('call')}>
                <Phone size={16} />
                {es ? 'Llamar' : 'Call'}
              </button>
              <button aria-pressed={!call} onClick={() => setChannel('message')}>
                <MessageSquare size={16} />
                {es ? 'Mensaje' : 'Message'}
              </button>
            </div>
            {!call && (
              <textarea
                className="w-full rounded-xl border border-slate-300 p-3 text-base"
                maxLength={280}
                rows={3}
                aria-label={es ? 'Mensaje de prueba' : 'Demo message'}
                placeholder={
                  es ? 'Ej. Mi carro no enciende. ¿Puedes venir?' : 'My car will not start. Can you come out?'
                }
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            )}
            <p className="rounded-xl bg-sky-50 dark:bg-sky-950 text-sky-900 dark:text-sky-100 p-3 text-sm">
              {es
                ? 'Perfil ficticio. Esta prueba se queda en tu dispositivo. No llama ni envía mensajes reales.'
                : 'Fictional profile. This demo stays on your device. No actual calls or texts.'}
            </p>
            <button
              className="primary w-full"
              onClick={submit}
              disabled={!provider.avail.now || (!call && !message.trim())}
            >
              {!provider.avail.now
                ? es
                  ? 'Ya no disponible'
                  : 'No longer available'
                : call
                  ? es
                    ? 'Simular llamada'
                    : 'Simulate call'
                  : es
                    ? 'Enviar mensaje de prueba'
                    : 'Send demo message'}
            </button>
          </>
        )}
      </section>
    </div>
  )
}
