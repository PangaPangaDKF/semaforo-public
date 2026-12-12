import { NextResponse } from 'next/server';
import { conLimite, langDe, leerJson, respuestaError } from '../_lib/http';
import { clienteCompartido, informeCompleto, resolverPerfil } from '@/lib/proyecto.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const body = await leerJson(req);
    const mint = String(body.mint ?? '').trim();
    const lang = langDe(body.lang);
    const perfil = resolverPerfil(body.perfil);
    return NextResponse.json(await informeCompleto({ cliente: clienteCompartido(), mint, perfil, lang }));
  } catch (e) {
    return respuestaError(e);
  }
}
