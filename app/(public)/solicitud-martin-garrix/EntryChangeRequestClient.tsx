'use client';

import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Clock3, Search, ShieldCheck, TicketCheck } from 'lucide-react';

type RequestStatus =
  | 'enviado'
  | 'nueva'
  | 'en_revision'
  | 'aprobado'
  | 'aprobado_respuesta_enviada'
  | 'rechazado'
  | 'reembolso_realizado'
  | 'cambio_realizado';

const statusLabels: Record<RequestStatus, string> = {
  enviado: 'Enviado',
  nueva: 'Solicitud nueva',
  en_revision: 'En revisión',
  aprobado: 'Aprobado',
  aprobado_respuesta_enviada: 'Aprobado · respuesta enviada por correo',
  rechazado: 'Rechazado',
  reembolso_realizado: 'Reembolso realizado',
  cambio_realizado: 'Cambio realizado',
};

const options = [
  { value: 'refund', label: 'Solicitar reembolso del 100 %', detail: 'Se procesa en 30 a 90 días hábiles.' },
  { value: 'ultra_2027', label: 'Cambiar por VIP o Ultra Experience', detail: 'Para Ultra Perú 2027, según tu zona de Martin Garrix.' },
  { value: 'david_guetta_vip', label: 'Cambiar por VIP para David Guetta', detail: 'Entrada VIP para el evento de David Guetta.' },
] as const;

const banks = ['Interbank', 'BCP', 'Scotiabank', 'BBVA'] as const;
const pad = (value: number) => String(value).padStart(2, '0');

function getStatusLabel(status: string): string {
  return Object.prototype.hasOwnProperty.call(statusLabels, status)
    ? statusLabels[status as RequestStatus]
    : 'Estado actualizado';
}

function formatLimaDate(date: Date) {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    dateStyle: 'long',
    timeStyle: 'short',
  }).format(date);
}

function formatLimaTime(date: Date) {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

function formatLimaCalendarDate(date: Date) {
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function EntryChangeRequestClient({ openAt }: { openAt: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [choice, setChoice] = useState('');
  const [activeTab, setActiveTab] = useState<'send' | 'lookup'>('send');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [lookupDni, setLookupDni] = useState('');
  const [lookingUp, setLookingUp] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [lookupResult, setLookupResult] = useState<{
    found: boolean;
    status?: string;
    updatedAt?: string | null;
  } | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      const difference = Date.parse(openAt) - Date.now();
      setIsOpen(difference <= 0);
      setSecondsLeft(Math.max(0, Math.floor(difference / 1000)));
    };

    updateCountdown();
    const timer = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timer);
  }, [openAt]);

  async function submitRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError('');

    if (Date.now() < Date.parse(openAt)) {
      setIsOpen(false);
      setSubmitError('El formulario aún no está habilitado.');
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: formData.get('name'),
      email: formData.get('email'),
      dni: formData.get('dni'),
      phone: formData.get('phone'),
      choice,
      bank: formData.get('bank'),
      accountNumber: formData.get('accountNumber'),
      cci: formData.get('cci'),
      consent: formData.get('consent') === 'on',
    };

    setSubmitting(true);
    try {
      const response = await fetch('/api/entry-change-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No pudimos registrar tu solicitud.');

      setSubmitted(true);
      form.reset();
      setChoice('');
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'No pudimos registrar tu solicitud.');
    } finally {
      setSubmitting(false);
    }
  }

  async function lookupRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLookupError('');
    setLookupResult(null);

    const dni = lookupDni.replace(/\D/g, '');
    if (!/^\d{8}$/.test(dni)) {
      setLookupError('Ingresa un DNI válido de 8 dígitos.');
      return;
    }

    setLookingUp(true);
    try {
      const response = await fetch(`/api/entry-change-requests?dni=${encodeURIComponent(dni)}`, {
        cache: 'no-store',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No pudimos consultar tu solicitud.');
      setLookupResult(result);
    } catch (error) {
      setLookupError(error instanceof Error ? error.message : 'No pudimos consultar tu solicitud.');
    } finally {
      setLookingUp(false);
    }
  }

  const hours = Math.floor(secondsLeft / 3600);
  const minutes = Math.floor((secondsLeft % 3600) / 60);
  const seconds = secondsLeft % 60;
  const openingDate = new Date(openAt);

  return (
    <main className="min-h-screen bg-[#1c1738] px-4 py-10 text-[#f7f4ef] sm:py-14">
      <div className="mx-auto max-w-2xl">
        <div className="mb-6 flex items-center gap-3 text-sm font-medium text-[#cfc9e6]">
          <TicketCheck className="h-5 w-5 text-[#ff3b6b]" />
          Ravehub · Martin Garrix en Perú
        </div>
        <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
          Solicitud de reembolso o cambio de entrada
        </h1>
        <p className="mt-3 max-w-xl text-[#cfc9e6]">
          Registra tu solicitud si tu código QR aún no se habilitó, o consulta el estado de una solicitud enviada.
        </p>

        <div className="mt-8 rounded-2xl bg-[#f7f4ef] p-5 text-[#17142b] shadow-2xl shadow-black/20 sm:p-8">
          <div className="mb-6 grid grid-cols-2 gap-2 rounded-xl bg-[#ebe7f0] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('send')}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${activeTab === 'send' ? 'bg-white shadow-sm' : 'text-[#6b6785]'}`}
            >
              Enviar solicitud
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('lookup')}
              className={`rounded-lg px-3 py-2.5 text-sm font-semibold transition ${activeTab === 'lookup' ? 'bg-white shadow-sm' : 'text-[#6b6785]'}`}
            >
              Consultar estado
            </button>
          </div>

          {activeTab === 'send' ? (
            submitted ? (
              <div className="py-8 text-center" role="status">
                <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
                <h2 className="mt-4 text-2xl font-bold">Solicitud enviada</h2>
                <p className="mx-auto mt-2 max-w-md text-[#6b6785]">
                  Enviamos tu solicitud y guardamos la información. Puedes consultar el estado desde esta misma página usando tu DNI.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setActiveTab('lookup');
                  }}
                  className="mt-6 rounded-xl bg-[#ff3b6b] px-5 py-3 font-bold text-white hover:bg-[#ed315e]"
                >
                  Consultar mi solicitud
                </button>
              </div>
            ) : !isOpen ? (
              <section aria-live="polite">
                <div className="flex items-start gap-3">
                  <Clock3 className="mt-1 h-6 w-6 shrink-0 text-[#ff3b6b]" />
                  <div>
                    <h2 className="text-xl font-bold">El formulario se habilita a las {formatLimaTime(openingDate)}</h2>
                    <p className="mt-1 text-sm text-[#6b6785]">
                      {formatLimaCalendarDate(openingDate)}, hora de Perú. La hora se actualizará automáticamente.
                    </p>
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3 text-center">
                  {[
                    { value: pad(hours), label: 'horas' },
                    { value: pad(minutes), label: 'minutos' },
                    { value: pad(seconds), label: 'segundos' },
                  ].map((item) => (
                    <div key={item.label} className="rounded-xl border border-[#dcd6e6] bg-white p-3">
                      <strong className="block text-3xl tabular-nums">{item.value}</strong>
                      <span className="text-xs text-[#6b6785]">{item.label}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 text-center text-xs text-[#6b6785]">
                  Hora actual en Lima: {formatLimaDate(new Date())}
                </p>
              </section>
            ) : (
              <>
                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
                  Solo se aprobarán solicitudes de personas que hayan pagado el 100 % de su entrada dentro de las fechas límite.
                </div>
                <form onSubmit={submitRequest} className="space-y-5">
                  <div>
                    <label htmlFor="request-name" className="mb-1.5 block text-sm font-semibold">Nombre completo</label>
                    <input id="request-name" name="name" type="text" autoComplete="name" minLength={5} maxLength={120} required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b] focus:ring-2 focus:ring-[#ff3b6b]/20" />
                  </div>
                  <div>
                    <label htmlFor="request-email" className="mb-1.5 block text-sm font-semibold">Correo electrónico</label>
                    <input id="request-email" name="email" type="email" autoComplete="email" maxLength={254} required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b] focus:ring-2 focus:ring-[#ff3b6b]/20" />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="request-dni" className="mb-1.5 block text-sm font-semibold">DNI</label>
                      <input id="request-dni" name="dni" type="text" inputMode="numeric" maxLength={8} pattern="\d{8}" required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b] focus:ring-2 focus:ring-[#ff3b6b]/20" />
                    </div>
                    <div>
                      <label htmlFor="request-phone" className="mb-1.5 block text-sm font-semibold">Teléfono / WhatsApp</label>
                      <input id="request-phone" name="phone" type="tel" inputMode="numeric" maxLength={9} pattern="9\d{8}" placeholder="9 dígitos" required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b] focus:ring-2 focus:ring-[#ff3b6b]/20" />
                    </div>
                  </div>

                  <fieldset>
                    <legend className="mb-2 text-sm font-semibold">¿Qué deseas hacer?</legend>
                    <div className="space-y-2">
                      {options.map((option) => (
                        <label key={option.value} className={`flex cursor-pointer gap-3 rounded-xl border bg-white p-3.5 transition ${choice === option.value ? 'border-[#ff3b6b] ring-1 ring-[#ff3b6b]' : 'border-[#dcd6e6] hover:border-[#b8afc8]'}`}>
                          <input type="radio" name="choice" value={option.value} checked={choice === option.value} onChange={() => setChoice(option.value)} required className="mt-1 accent-[#ff3b6b]" />
                          <span>
                            <span className="block text-sm font-semibold">{option.label}</span>
                            <span className="mt-0.5 block text-xs text-[#6b6785]">{option.detail}</span>
                          </span>
                        </label>
                      ))}
                    </div>
                  </fieldset>

                  {choice === 'refund' && (
                    <fieldset className="space-y-4 border-t border-dashed border-[#dcd6e6] pt-5">
                      <legend className="mb-3 text-sm font-semibold">Datos para el reembolso</legend>
                      <div>
                        <label htmlFor="request-bank" className="mb-1.5 block text-sm font-semibold">Banco</label>
                        <select id="request-bank" name="bank" required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b]">
                          <option value="">Selecciona tu banco</option>
                          {banks.map((bank) => <option key={bank} value={bank}>{bank}</option>)}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="request-account" className="mb-1.5 block text-sm font-semibold">Número de cuenta</label>
                        <input id="request-account" name="accountNumber" type="text" inputMode="numeric" minLength={10} maxLength={20} pattern="\d{10,20}" placeholder="Solo números" required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b]" />
                      </div>
                      <div>
                        <label htmlFor="request-cci" className="mb-1.5 block text-sm font-semibold">Número de cuenta interbancario (CCI)</label>
                        <input id="request-cci" name="cci" type="text" inputMode="numeric" maxLength={20} pattern="\d{20}" placeholder="20 dígitos" required className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b]" />
                        <p className="mt-1.5 text-xs text-[#6b6785]">La cuenta debe estar a nombre del titular de la entrada.</p>
                      </div>
                    </fieldset>
                  )}

                  <label className="flex items-start gap-2.5 text-xs leading-relaxed text-[#6b6785]">
                    <input type="checkbox" name="consent" required className="mt-0.5 accent-[#ff3b6b]" />
                    <span>
                      Autorizo el tratamiento de mis datos personales para gestionar esta solicitud. Consulta nuestra{' '}
                      <a href="/privacidad" className="font-semibold text-[#17142b] underline">política de privacidad</a>.
                    </span>
                  </label>

                  {submitError && <p role="alert" className="text-sm font-medium text-red-700">{submitError}</p>}
                  <button type="submit" disabled={submitting} className="w-full rounded-xl bg-[#ff3b6b] px-4 py-3.5 font-bold text-white transition hover:bg-[#ed315e] disabled:cursor-wait disabled:opacity-60">
                    {submitting ? 'Enviando solicitud…' : 'Enviar solicitud'}
                  </button>
                  <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#6b6785]">
                    <ShieldCheck className="h-4 w-4" /> Tus datos se usan únicamente para atender tu solicitud.
                  </p>
                </form>
              </>
            )
          ) : (
            <section>
              <h2 className="text-xl font-bold">Consulta tu solicitud</h2>
              <p className="mt-1 text-sm text-[#6b6785]">Ingresa el DNI que registraste. Solo mostraremos el estado, no tus datos personales.</p>
              <form onSubmit={lookupRequest} className="mt-5 space-y-3">
                <label htmlFor="lookup-dni" className="block text-sm font-semibold">DNI</label>
                <input
                  id="lookup-dni"
                  type="text"
                  inputMode="numeric"
                  maxLength={8}
                  pattern="\d{8}"
                  value={lookupDni}
                  onChange={(event) => setLookupDni(event.target.value.replace(/\D/g, '').slice(0, 8))}
                  placeholder="8 dígitos"
                  required
                  className="w-full rounded-xl border border-[#dcd6e6] bg-white px-3.5 py-3 outline-none focus:border-[#ff3b6b] focus:ring-2 focus:ring-[#ff3b6b]/20"
                />
                {lookupError && <p role="alert" className="text-sm font-medium text-red-700">{lookupError}</p>}
                <button type="submit" disabled={lookingUp} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff3b6b] px-4 py-3.5 font-bold text-white transition hover:bg-[#ed315e] disabled:cursor-wait disabled:opacity-60">
                  <Search className="h-4 w-4" />
                  {lookingUp ? 'Consultando…' : 'Consultar estado'}
                </button>
              </form>
              {lookupResult && (
                <div className={`mt-5 rounded-xl border p-4 ${lookupResult.found ? 'border-[#dcd6e6] bg-white' : 'border-amber-200 bg-amber-50'}`} role="status">
                  {lookupResult.found ? (
                    <>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[#6b6785]">Estado de tu solicitud</p>
                      <p className="mt-1 text-lg font-bold text-[#17142b]">{getStatusLabel(lookupResult.status || '')}</p>
                      {lookupResult.updatedAt && (
                        <p className="mt-1 text-xs text-[#6b6785]">
                          Actualizado: {formatLimaDate(new Date(lookupResult.updatedAt))}
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-sm text-amber-950">No encontramos una solicitud registrada con ese DNI.</p>
                  )}
                </div>
              )}
            </section>
          )}
        </div>

        <p className="mt-5 text-center text-xs text-[#cfc9e6]">
          Si tienes un saldo pendiente, el QR no se generará hasta completar el pago.
        </p>
      </div>
    </main>
  );
}
