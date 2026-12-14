import { NextResponse } from 'next/server';
import { conLimite, langDe, leerJson, respuestaError } from '../_lib/http';
import { clienteCompartido, investigarToken, resolverPerfil } from '@/lib/proyecto.mjs';
import { rpcCompartido } from '@/lib/rpc.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Contract v9: the Gecko research agent for one token (docs/CONTRATO_API.md). Stateless, read-only. */
export async function POST(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const body = await leerJson(req);
    const mint = String(body.mint ?? '').trim();
    const lang = langDe(body.lang);
    const perfil = resolverPerfil(body.perfil);
    return NextResponse.json(await investigarToken({ cliente: clienteCompartido(), rpc: rpcCompartido(), mint, perfil, lang }));
  } catch (e) {
    return respuestaError(e);
  }
}
