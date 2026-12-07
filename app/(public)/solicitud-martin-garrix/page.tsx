import type { Metadata } from 'next';
import { ENTRY_REQUEST_OPEN_AT } from '@/lib/entry-change-requests';
import EntryChangeRequestClient from './EntryChangeRequestClient';

export const metadata: Metadata = {
  title: 'Solicitud de reembolso o cambio de entrada | Ravehub',
  description: 'Registra o consulta tu solicitud relacionada con tu entrada para Martin Garrix en Perú.',
  robots: { index: false, follow: false },
};

export default function EntryChangeRequestPage() {
  return <EntryChangeRequestClient openAt={ENTRY_REQUEST_OPEN_AT} />;
}
