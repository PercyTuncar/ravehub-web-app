import { NextRequest, NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/firebase/admin';
import {
  ENTRY_REQUEST_BANKS,
  ENTRY_REQUEST_CHOICES,
  ENTRY_REQUEST_OPEN_AT,
  RequestRateLimitError,
  enforceEntryRequestRateLimit,
  normalizeDni,
} from '@/lib/entry-change-requests';

export const dynamic = 'force-dynamic';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const phonePattern = /^9\d{8}$/;
const accountPattern = /^\d{10,20}$/;
const cciPattern = /^\d{20}$/;
const privateNoStoreHeaders = { 'Cache-Control': 'private, no-store' };

export async function POST(request: NextRequest) {
  if (Date.now() < Date.parse(ENTRY_REQUEST_OPEN_AT)) {
    return NextResponse.json(
      { error: 'El formulario estará habilitado desde el 7 de diciembre a las 6:00 p. m. (hora de Perú).' },
      { status: 403 },
    );
  }

  try {
    const body = await request.json();
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const dni = normalizeDni(body.dni);
    const phone = typeof body.phone === 'string' ? body.phone.replace(/\D/g, '') : '';
    const choice = body.choice;
    const bank = body.bank;
    const accountNumber = typeof body.accountNumber === 'string' ? body.accountNumber.replace(/\D/g, '') : '';
    const cci = typeof body.cci === 'string' ? body.cci.replace(/\D/g, '') : '';

    const validName = name.length >= 5 && name.length <= 120 && name.split(/\s+/).length >= 2;
    if (
      !validName ||
      !emailPattern.test(email) ||
      email.length > 254 ||
      !/^\d{8}$/.test(dni) ||
      !phonePattern.test(phone) ||
      !ENTRY_REQUEST_CHOICES.includes(choice) ||
      body.consent !== true
    ) {
      return NextResponse.json(
        { error: 'Revisa tus datos: nombre, correo, DNI, celular, opción y autorización son obligatorios.' },
        { status: 400 },
      );
    }

    if (
      choice === 'refund' &&
      (!ENTRY_REQUEST_BANKS.includes(bank) ||
        !accountPattern.test(accountNumber) ||
        !cciPattern.test(cci))
    ) {
      return NextResponse.json(
        { error: 'Para solicitar un reembolso, ingresa un banco, una cuenta válida y un CCI de 20 dígitos.' },
        { status: 400 },
      );
    }

    const db = await getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: 'El servicio no está disponible en este momento.' },
        { status: 503, headers: privateNoStoreHeaders },
      );
    }

    await enforceEntryRequestRateLimit(db, request, 'submit', 3, 60 * 60 * 1000);

    const createdAt = new Date().toISOString();
    const requestData = {
      name,
      email,
      dni,
      phone,
      choice,
      ...(choice === 'refund' ? { bank, accountNumber, cci } : {}),
      consentAt: createdAt,
      status: 'enviado',
      createdAt,
      updatedAt: createdAt,
      statusHistory: [
        {
          status: 'enviado',
          changedAt: createdAt,
          changedBy: 'Cliente',
        },
      ],
    };

    await db.collection('entryChangeRequests').add(requestData);

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    if (error instanceof RequestRateLimitError) {
      return NextResponse.json({ error: error.message }, { status: 429 });
    }
    console.error('Error creating entry change request:', error);
    return NextResponse.json(
      { error: 'No pudimos registrar tu solicitud. Inténtalo nuevamente.' },
      { status: 500 },
    );
  }
}

export async function GET(request: NextRequest) {
  const dni = normalizeDni(request.nextUrl.searchParams.get('dni'));
  if (!/^\d{8}$/.test(dni)) {
    return NextResponse.json(
      { error: 'Ingresa un DNI válido de 8 dígitos.' },
      { status: 400, headers: privateNoStoreHeaders },
    );
  }

  try {
    const db = await getAdminDb();
    if (!db) {
      return NextResponse.json(
        { error: 'El servicio no está disponible en este momento.' },
        { status: 503, headers: privateNoStoreHeaders },
      );
    }

    await enforceEntryRequestRateLimit(db, request, 'lookup', 6, 15 * 60 * 1000);

    const snapshot = await db
      .collection('entryChangeRequests')
      .where('dni', '==', dni)
      .get();

    if (snapshot.empty) {
      return NextResponse.json({ found: false }, { headers: privateNoStoreHeaders });
    }

    const latestRequest = snapshot.docs
      .map((document: { data: () => { createdAt?: string; status?: string; updatedAt?: string } }) =>
        document.data(),
      )
      .sort((left: { createdAt?: string }, right: { createdAt?: string }) =>
        (right.createdAt || '').localeCompare(left.createdAt || ''),
      )[0];

    return NextResponse.json(
      {
        found: true,
        status: latestRequest.status,
        updatedAt: latestRequest.updatedAt || latestRequest.createdAt || null,
      },
      { headers: privateNoStoreHeaders },
    );
  } catch (error) {
    if (error instanceof RequestRateLimitError) {
      return NextResponse.json(
        { error: error.message },
        { status: 429, headers: privateNoStoreHeaders },
      );
    }
    console.error('Error looking up entry change request:', error);
    return NextResponse.json(
      { error: 'No pudimos consultar tu solicitud en este momento.' },
      { status: 500, headers: privateNoStoreHeaders },
    );
  }
}
