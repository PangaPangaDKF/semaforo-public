export function nombreAlSeguir(p: {
  tipo: string | null
  etiqueta?: string | null
  dirCorta: string
  lpNombre: string
  simbolo?: string | null
}): string
export function avisoAlSeguir(
  res: { ok: boolean; reason?: string } | null | undefined,
  tipo: string | null,
): { tono: 'ok' | 'error'; clave: 'followSaved' | 'limitMaxWallets' | 'invalidAddress'; lp: boolean }
