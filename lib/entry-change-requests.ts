import 'server-only';

import { createHmac } from 'node:crypto';
import type { Firestore } from 'firebase-admin/firestore';

const DEFAULT_ENTRY_REQUEST_OPEN_AT = '2026-12-07T18:00:00-05:00';
const developmentOpenAt = process.env.ENTRY_REQUEST_OPEN_AT;
export const ENTRY_REQUEST_OPEN_AT =
  process.env.NODE_ENV === 'development' &&
  developmentOpenAt &&
  Number.isFinite(Date.parse(developmentOpenAt))
    ? developmentOpenAt
    : DEFAULT_ENTRY_REQUEST_OPEN_AT;

export const ENTRY_REQUEST_STATUSES = [
  { value: 'enviado', label: 'Enviado' },
  { value: 'nueva', label: 'Nueva' },
  { value: 'en_revision', label: 'En revisión' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'aprobado_respuesta_enviada', label: 'Aprobado · respuesta enviada por correo' },
  { value: 'rechazado', label: 'Rechazado' },
  { value: 'reembolso_realizado', label: 'Reembolso realizado' },
  { value: 'cambio_realizado', label: 'Cambio realizado' },
] as const;

export type EntryRequestStatus = (typeof ENTRY_REQUEST_STATUSES)[number]['value'];

export const ENTRY_REQUEST_CHOICES = [
  'refund',
  'ultra_2027',
  'david_guetta_vip',
] as const;

export const ENTRY_REQUEST_BANKS = [
  'Interbank',
  'BCP',
  'Scotiabank',
  'BBVA',
] as const;

export class RequestRateLimitError extends Error {
  constructor() {
    super('Se alcanzó el límite de intentos. Inténtalo más tarde.');
    this.name = 'RequestRateLimitError';
  }
}

export function isEntryRequestStatus(value: unknown): value is EntryRequestStatus {
  return ENTRY_REQUEST_STATUSES.some((status) => status.value === value);
}

export function normalizeDni(value: unknown): string {
  return typeof value === 'string' ? value.replace(/\D/g, '') : '';
}

export async function enforceEntryRequestRateLimit(
  db: Firestore,
  request: Request,
  scope: 'lookup' | 'submit',
  limit: number,
  windowMs: number,
) {
  const forwardedIp = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const ipAddress = request.headers.get('x-real-ip')?.trim() || forwardedIp || 'local';
  const secret = process.env.FIREBASE_PRIVATE_KEY;
  if (!secret) {
    throw new Error('FIREBASE_PRIVATE_KEY no está configurado para limitar solicitudes.');
  }

  const rateLimitId = createHmac('sha256', secret)
    .update(`${scope}:${ipAddress}`)
    .digest('hex');
  const rateLimitRef = db.collection('entryRequestRateLimits').doc(rateLimitId);
  const now = Date.now();

  await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(rateLimitRef);
    const savedAttempts: unknown = snapshot.data()?.attempts;
    const attempts = Array.isArray(savedAttempts)
      ? savedAttempts.filter(
          (attempt): attempt is number =>
            typeof attempt === 'number' && attempt > now - windowMs,
        )
      : [];

    if (attempts.length >= limit) {
      throw new RequestRateLimitError();
    }

    transaction.set(
      rateLimitRef,
      { attempts: [...attempts, now], updatedAt: new Date(now).toISOString() },
      { merge: true },
    );
  });
}
