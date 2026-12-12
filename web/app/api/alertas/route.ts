import { NextResponse } from 'next/server';
import { conLimite, langDe, leerJson, respuestaError } from '../_lib/http';
import { calcularEstados, compararEstados, validarVigilancias } from '@/lib/alertas.mjs';
import { ATRIBUCION_DATOS, ATRIBUCION_ONCHAIN, ATRIBUCION_URL, clienteCompartido, resolverPerfil } from '@/lib/proyecto.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const body = await leerJson(req);
    const vigilancias = body.vigilancias ?? [];
    const lang = langDe(body.lang);
    validarVigilancias({ vigilancias, lang });
    const perfil = resolverPerfil(body.perfil);
    const estados = await calcularEstados({ cliente: clienteCompartido(), vigilancias, perfil, lang });
    const cambios = compararEstados({ vigilancias, ultimos: body.ultimos ?? {}, estados, lang });
    return NextResponse.json({ cambios, estados, atribucion: ATRIBUCION_DATOS, atribucionOnchain: ATRIBUCION_ONCHAIN, atribucionUrl: ATRIBUCION_URL });
  } catch (e) {
    return respuestaError(e);
  }
}
