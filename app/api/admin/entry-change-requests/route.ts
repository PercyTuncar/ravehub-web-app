import { NextRequest, NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth-admin';
import { getAdminDb } from '@/lib/firebase/admin';

async function getAuthorizedUser() {
  const user = await getCurrentUser();
  if (!user) return { response: NextResponse.json({ error: 'Sesión requerida.' }, { status: 401 }) };
  if (user.role !== 'admin') {
    return { response: NextResponse.json({ error: 'No autorizado.' }, { status: 403 }) };
  }
  return { user };
}

export async function GET() {
  const authorization = await getAuthorizedUser();
  if (authorization.response) return authorization.response;

  try {
    const db = await getAdminDb();
    if (!db) {
      return NextResponse.json({ error: 'La base de datos no está disponible.' }, { status: 503 });
    }

    const snapshot = await db
      .collection('entryChangeRequests')
      .orderBy('createdAt', 'desc')
      .get();

    return NextResponse.json(
      snapshot.docs.map((document: { id: string; data: () => Record<string, unknown> }) => ({
        id: document.id,
        ...document.data(),
      })),
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    console.error('Error listing entry change requests:', error);
    return NextResponse.json(
      { error: 'No pudimos cargar las solicitudes.' },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  const authorization = await getAuthorizedUser();
  if (authorization.response) return authorization.response;

  try {
    const { id, status } = await request.json();
    if (
      typeof id !== 'string' ||
      !/^[A-Za-z0-9_-]{1,150}$/.test(id) ||
      typeof status !== 'string' ||
      ![
        'enviado',
        'nueva',
        'en_revision',
        'aprobado',
        'aprobado_respuesta_enviada',
        'rechazado',
        'reembolso_realizado',
        'cambio_realizado',
      ].includes(status)
    ) {
      return NextResponse.json({ error: 'La solicitud o el estado no son válidos.' }, { status: 400 });
    }

    const db = await getAdminDb();
    if (!db) {
      return NextResponse.json({ error: 'La base de datos no está disponible.' }, { status: 503 });
    }

    const documentRef = db.collection('entryChangeRequests').doc(id);
    const updatedAt = new Date().toISOString();
    const wasUpdated = await db.runTransaction(async (transaction: {
      get: (ref: unknown) => Promise<{ exists: boolean; data: () => Record<string, unknown> | undefined }>;
      update: (ref: unknown, data: Record<string, unknown>) => void;
    }) => {
      const document = await transaction.get(documentRef);
      if (!document.exists) return false;

      const current = document.data() || {};
      const history = Array.isArray(current.statusHistory) ? current.statusHistory : [];
      const user = authorization.user;
      transaction.update(documentRef, {
        status,
        updatedAt,
        statusHistory: [
          ...history,
          {
            status,
            changedAt: updatedAt,
            changedBy: user?.email || user?.id || 'Administrador',
          },
        ],
      });
      return true;
    });

    if (!wasUpdated) {
      return NextResponse.json({ error: 'No encontramos esa solicitud.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, updatedAt });
  } catch (error) {
    console.error('Error updating entry change request:', error);
    return NextResponse.json(
      { error: 'No pudimos actualizar el estado de la solicitud.' },
      { status: 500 },
    );
  }
}
