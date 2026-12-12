import { NextResponse } from 'next/server';
import { crearLimite } from '@/lib/limite.mjs';
import { entrada } from '@/lib/errores.mjs';

type ConCodigo = { codigo?: unknown; status?: unknown; message?: unknown };

export function respuestaError(e: unknown): NextResponse {
  const err = e as ConCodigo | null;
  if (err && typeof err.codigo === 'string' && typeof err.status === 'number') {
    return NextResponse.json({ error: err.codigo, mensaje: typeof err.message === 'string' ? err.message : '' }, { status: err.status });
  }
  return NextResponse.json({ error: 'proveedor', mensaje: 'Unexpected server error.' }, { status: 502 });
}

export function langDe(v: unknown): 'en' | 'es' {
  return v === 'es' ? 'es' : 'en';
}

const primeraIp = (valor: string): string | null => valor.split(',')[0]?.trim() || null;

export function ipDe(req: Request): string {
  // Trusted proxy headers in order. X-Forwarded-For is appended by each proxy, so its RIGHT-most entry is the one
  // written by our own edge; the left entries come from the client and must never reset the rate-limit bucket.
  const vercel = req.headers.get('x-vercel-forwarded-for');
  const vercelIp = vercel ? primeraIp(vercel) : null;
  if (vercelIp) return vercelIp;
  const real = req.headers.get('x-real-ip')?.trim();
  if (real) return real;
  const fwd = req.headers.get('x-forwarded-for');
  if (fwd) {
    const partes = fwd.split(',').map((p) => p.trim()).filter(Boolean);
    const ultima = partes.at(-1);
    if (ultima) return ultima;
  }
  return 'local';
}

export async function leerJson(req: Request): Promise<Record<string, unknown>> {
  try {
    const d = await req.json();
    if (!d || typeof d !== 'object' || Array.isArray(d)) return {};
    return d as Record<string, unknown>;
  } catch {
    throw entrada('invalid JSON body');
  }
}

const permitido = crearLimite();

export function conLimite(req: Request): NextResponse | null {
  if (!permitido(ipDe(req))) return NextResponse.json({ error: 'limite', mensaje: 'Too many requests.' }, { status: 429 });
  return null;
}
