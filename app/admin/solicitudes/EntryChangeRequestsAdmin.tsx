'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Clock3, FileText, RefreshCw, Search } from 'lucide-react';

type RequestStatus =
  | 'enviado'
  | 'nueva'
  | 'en_revision'
  | 'aprobado'
  | 'aprobado_respuesta_enviada'
  | 'rechazado'
  | 'reembolso_realizado'
  | 'cambio_realizado';

interface StatusHistoryItem {
  status: RequestStatus;
  changedAt: string;
  changedBy: string;
}

interface EntryChangeRequest {
  id: string;
  name: string;
  email: string;
  dni: string;
  phone: string;
  choice: string;
  bank?: string;
  accountNumber?: string;
  cci?: string;
  status: RequestStatus;
  createdAt: string;
  updatedAt: string;
  statusHistory: StatusHistoryItem[];
}

const statuses: { value: RequestStatus; label: string }[] = [
  { value: 'enviado', label: 'Enviado' },
  { value: 'nueva', label: 'Nueva' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'aprobado_respuesta_enviada', label: 'Aprobado · respuesta enviada por correo' },
  { value: 'rechazado', label: 'Rechazado' },
  { value: 'reembolso_realizado', label: 'Reembolso realizado' },
  { value: 'cambio_realizado', label: 'Cambio realizado' },
];

const choiceLabels: Record<string, string> = {
  refund: 'Reembolso del 100 %',
  ultra_2027: 'VIP / Ultra Experience · Ultra Perú 2027',
  david_guetta_vip: 'VIP · David Guetta',
};

function statusLabel(status: string) {
  return statuses.find((item) => item.value === status)?.label || 'Estado desconocido';
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Fecha no disponible';
  return new Intl.DateTimeFormat('es-PE', {
    timeZone: 'America/Lima',
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

function statusStyle(status: string) {
  if (status === 'enviado') return 'border-cyan-400/30 bg-cyan-400/10 text-cyan-300';
  if (status === 'nueva') return 'border-amber-400/30 bg-amber-400/10 text-amber-300';
  if (status === 'en_revision') return 'border-blue-400/30 bg-blue-400/10 text-blue-300';
  if (status === 'rechazado') return 'border-red-400/30 bg-red-400/10 text-red-300';
  if (status === 'reembolso_realizado' || status === 'cambio_realizado') {
    return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
  return 'border-violet-400/30 bg-violet-400/10 text-violet-300';
}

export default function EntryChangeRequestsAdmin() {
  const [requests, setRequests] = useState<EntryChangeRequest[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState('todas');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await fetch('/api/admin/entry-change-requests', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No pudimos cargar las solicitudes.');
      setRequests(result);
      setSelectedId((current) => current && result.some((item: EntryChangeRequest) => item.id === current) ? current : null);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'No pudimos cargar las solicitudes.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const selectedRequest = requests.find((request) => request.id === selectedId) || null;
  const filteredRequests = useMemo(() => {
    const term = search.trim().toLowerCase();
    return requests.filter((request) => {
      const matchesStatus = filter === 'todas' || request.status === filter;
      const matchesSearch = !term || [request.name, request.email, request.dni, request.phone]
        .some((value) => value.toLowerCase().includes(term));
      return matchesStatus && matchesSearch;
    });
  }, [filter, requests, search]);

  async function updateStatus(status: RequestStatus) {
    if (!selectedRequest || status === selectedRequest.status) return;
    setSaving(true);
    setError('');
    try {
      const response = await fetch('/api/admin/entry-change-requests', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedRequest.id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'No pudimos actualizar el estado.');

      const historyItem: StatusHistoryItem = {
        status,
        changedAt: result.updatedAt,
        changedBy: 'Tú',
      };
      setRequests((current) => current.map((request) => request.id === selectedRequest.id
        ? { ...request, status, updatedAt: result.updatedAt, statusHistory: [...(request.statusHistory || []), historyItem] }
        : request));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : 'No pudimos actualizar el estado.');
    } finally {
      setSaving(false);
    }
  }

  const countForStatus = (status: RequestStatus) => requests.filter((request) => request.status === status).length;

  return (
    <div className="space-y-7 text-white">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-pink-500/10 p-3 text-pink-400"><FileText className="h-6 w-6" /></div>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Solicitudes de entradas</h1>
            <p className="mt-1 text-sm text-gray-400">Martin Garrix en Perú · Reembolsos y cambios</p>
          </div>
        </div>
        <button type="button" onClick={() => void loadRequests()} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium hover:bg-white/5 disabled:opacity-50">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} /> Actualizar
        </button>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-[#0a0a0a] p-4">
          <p className="text-xs text-gray-400">Total de solicitudes</p>
          <p className="mt-1 text-2xl font-bold">{requests.length}</p>
        </div>
        <div className="rounded-xl border border-amber-400/20 bg-[#0a0a0a] p-4">
          <p className="flex items-center gap-1.5 text-xs text-cyan-300"><Clock3 className="h-3.5 w-3.5" /> Enviadas</p>
          <p className="mt-1 text-2xl font-bold">{countForStatus('enviado')}</p>
        </div>
        <div className="rounded-xl border border-blue-400/20 bg-[#0a0a0a] p-4">
          <p className="flex items-center gap-1.5 text-xs text-blue-300"><AlertCircle className="h-3.5 w-3.5" /> En revisión</p>
          <p className="mt-1 text-2xl font-bold">{countForStatus('en_revision')}</p>
        </div>
        <div className="rounded-xl border border-emerald-400/20 bg-[#0a0a0a] p-4">
          <p className="flex items-center gap-1.5 text-xs text-emerald-300"><CheckCircle2 className="h-3.5 w-3.5" /> Cerradas</p>
          <p className="mt-1 text-2xl font-bold">
            {requests.filter((request) => ['aprobado_respuesta_enviada', 'rechazado', 'reembolso_realizado', 'cambio_realizado'].includes(request.status)).length}
          </p>
        </div>
      </div>

      {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.1fr)_minmax(360px,0.9fr)]">
        <section className="min-w-0 overflow-hidden rounded-xl border border-white/10 bg-[#0a0a0a]">
          <div className="space-y-3 border-b border-white/10 p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nombre, DNI, correo o teléfono" className="w-full rounded-lg border border-white/10 bg-black py-2.5 pl-9 pr-3 text-sm outline-none placeholder:text-gray-600 focus:border-pink-500/50" />
            </div>
            <select value={filter} onChange={(event) => setFilter(event.target.value)} className="w-full rounded-lg border border-white/10 bg-black px-3 py-2.5 text-sm text-white outline-none focus:border-pink-500/50">
              <option value="todas">Todos los estados</option>
              {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
            </select>
          </div>
          <div className="max-h-[720px] overflow-y-auto divide-y divide-white/5">
            {loading ? (
              <p className="p-8 text-center text-sm text-gray-400">Cargando solicitudes…</p>
            ) : filteredRequests.length === 0 ? (
              <p className="p-8 text-center text-sm text-gray-400">
                {requests.length ? 'No hay solicitudes que coincidan con la búsqueda.' : 'Aún no hay solicitudes registradas.'}
              </p>
            ) : filteredRequests.map((request) => (
              <button key={request.id} type="button" onClick={() => setSelectedId(request.id)} className={`block w-full p-4 text-left transition hover:bg-white/[0.03] ${selectedId === request.id ? 'bg-pink-500/[0.07]' : ''}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{request.name}</p>
                    <p className="mt-1 truncate text-xs text-gray-400">{request.email} · DNI {request.dni}</p>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusStyle(request.status)}`}>{statusLabel(request.status)}</span>
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
                  <span>{choiceLabels[request.choice] || request.choice}</span>
                  <span>{formatDate(request.createdAt)}</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="min-w-0 rounded-xl border border-white/10 bg-[#0a0a0a]">
          {!selectedRequest ? (
            <div className="flex min-h-72 flex-col items-center justify-center p-8 text-center">
              <FileText className="h-10 w-10 text-gray-600" />
              <p className="mt-3 font-medium">Selecciona una solicitud</p>
              <p className="mt-1 text-sm text-gray-500">Aquí verás la información completa y podrás actualizar su estado.</p>
            </div>
          ) : (
            <>
              <div className="border-b border-white/10 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-gray-500">Solicitud recibida</p>
                    <h2 className="mt-1 text-xl font-bold">{selectedRequest.name}</h2>
                    <p className="mt-1 text-xs text-gray-400">{formatDate(selectedRequest.createdAt)}</p>
                  </div>
                  <span className={`rounded-full border px-2.5 py-1 text-xs font-medium ${statusStyle(selectedRequest.status)}`}>{statusLabel(selectedRequest.status)}</span>
                </div>
              </div>

              <div className="space-y-5 p-5">
                <div>
                  <label htmlFor="request-status" className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500">Actualizar estado</label>
                  <select id="request-status" value={selectedRequest.status} disabled={saving} onChange={(event) => void updateStatus(event.target.value as RequestStatus)} className="w-full rounded-lg border border-white/10 bg-black px-3 py-2.5 text-sm text-white outline-none focus:border-pink-500/50 disabled:opacity-60">
                    {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
                  </select>
                  {selectedRequest.status === 'aprobado_respuesta_enviada' && (
                    <p className="mt-2 text-xs text-amber-300">Confirma este estado solo después de enviar la respuesta por correo.</p>
                  )}
                  {saving && <p className="mt-1 text-xs text-gray-500">Guardando…</p>}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div><p className="text-xs text-gray-500">Correo</p><p className="mt-1 break-all text-sm">{selectedRequest.email}</p></div>
                  <div><p className="text-xs text-gray-500">DNI</p><p className="mt-1 text-sm">{selectedRequest.dni}</p></div>
                  <div><p className="text-xs text-gray-500">Teléfono / WhatsApp</p><p className="mt-1 text-sm">{selectedRequest.phone}</p></div>
                  <div><p className="text-xs text-gray-500">Solicitud elegida</p><p className="mt-1 text-sm">{choiceLabels[selectedRequest.choice] || selectedRequest.choice}</p></div>
                </div>

                {selectedRequest.choice === 'refund' && (
                  <div className="rounded-lg border border-white/10 bg-black/40 p-4">
                    <h3 className="text-sm font-semibold">Datos para el reembolso</h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div><p className="text-xs text-gray-500">Banco</p><p className="mt-1 text-sm">{selectedRequest.bank || 'No indicado'}</p></div>
                      <div><p className="text-xs text-gray-500">Número de cuenta</p><p className="mt-1 break-all text-sm">{selectedRequest.accountNumber || 'No indicado'}</p></div>
                      <div className="sm:col-span-2"><p className="text-xs text-gray-500">CCI</p><p className="mt-1 break-all text-sm">{selectedRequest.cci || 'No indicado'}</p></div>
                    </div>
                  </div>
                )}

                <div className="border-t border-white/10 pt-4">
                  <h3 className="text-sm font-semibold">Historial de estado</h3>
                  <ol className="mt-3 space-y-3">
                    {(selectedRequest.statusHistory || []).slice().reverse().map((item, index) => (
                      <li key={`${item.changedAt}-${index}`} className="flex gap-3 text-sm">
                        <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-pink-400" />
                        <div>
                          <p>{statusLabel(item.status)} <span className="text-gray-500">· {item.changedBy}</span></p>
                          <p className="mt-0.5 text-xs text-gray-500">{formatDate(item.changedAt)}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <p className="text-xs leading-relaxed text-gray-500">
                  El seguimiento público muestra únicamente el estado. Los cambios se guardan en el historial de esta solicitud.
                </p>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
