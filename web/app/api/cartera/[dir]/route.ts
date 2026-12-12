import { NextResponse } from 'next/server';
import { conLimite, langDe, respuestaError } from '../../_lib/http';
import { carteraDe, clienteCompartido } from '@/lib/proyecto.mjs';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request, ctx: { params: Promise<{ dir: string }> }) {
  const limit = conLimite(req);
  if (limit) return limit;
  try {
    const { dir } = await ctx.params;
    const lang = langDe(new URL(req.url).searchParams.get('lang'));
    return NextResponse.json(await carteraDe({ cliente: clienteCompartido(), dir, lang }));
  } catch (e) {
    return respuestaError(e);
  }
}
