import { NextResponse } from 'next/server';
import { conLimite, respuestaError } from '../_lib/http';
import { ATRIBUCION_DATOS, ATRIBUCION_URL, buscarProyectos, clienteCompartido } from '@/lib/proyecto.mjs';
import { entrada } from '@/lib/errores.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const q = (new URL(req.url).searchParams.get('q') ?? '').trim();
    if (!q) throw entrada('q is required');
    const resultados = await buscarProyectos({ q, cliente: clienteCompartido() });
    return NextResponse.json({ resultados, atribucion: ATRIBUCION_DATOS, atribucionUrl: ATRIBUCION_URL });
  } catch (e) {
    return respuestaError(e);
  }
}
