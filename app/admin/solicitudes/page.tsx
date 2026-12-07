import { getCurrentUser } from '@/lib/auth-admin';
import { redirect } from 'next/navigation';
import EntryChangeRequestsAdmin from './EntryChangeRequestsAdmin';

export const metadata = {
  title: 'Solicitudes de entradas | Ravehub Admin',
  robots: { index: false, follow: false },
};

export default async function EntryChangeRequestsPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?redirect=/admin/solicitudes');
  if (user.role !== 'admin') redirect('/admin');
  return <EntryChangeRequestsAdmin />;
}
