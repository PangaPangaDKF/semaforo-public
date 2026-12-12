import { NextResponse } from 'next/server';
import { conLimite, langDe, leerJson, respuestaError } from '../../_lib/http';
import { cotizarVenta } from '@/lib/jupiter.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const body = await leerJson(req);
    const r = await cotizarVenta({
      mint: String(body.mint ?? ''),
      cantidad: String(body.cantidad ?? ''),
      direccion: String(body.direccion ?? ''),
      cluster: body.cluster === 'mainnet' ? 'mainnet' : 'devnet',
      lang: langDe(body.lang),
    });
    return NextResponse.json(r);
  } catch (e) {
    return respuestaError(e);
  }
}
