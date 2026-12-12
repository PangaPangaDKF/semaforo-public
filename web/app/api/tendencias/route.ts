import { NextResponse } from 'next/server';
import { conLimite, respuestaError } from '../_lib/http';
import { clienteCompartido, tendenciasDeMercado } from '@/lib/proyecto.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

// GET /api/tendencias?lang= : the home list (contract v5), cached 10 min and shared, max 8, one row per mint.
// `lang` is accepted per the contract; the names come from GeckoTerminal and are language-neutral.
export async function GET(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    return NextResponse.json(await tendenciasDeMercado({ cliente: clienteCompartido() }));
  } catch (e) {
    return respuestaError(e);
  }
}
