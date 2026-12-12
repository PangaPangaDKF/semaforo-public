import { NextResponse } from 'next/server';
import { config } from '@/core/precios.mjs';
import { CONTRATO_VERSION } from '@/lib/contrato.mjs';
import { conLimite } from '../_lib/http';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const limit = conLimite(req);
  if (limit) return limit;
  return NextResponse.json({ ok: true, plan: config().plan, version: CONTRATO_VERSION });
}
