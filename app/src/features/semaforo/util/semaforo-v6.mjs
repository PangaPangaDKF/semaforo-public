// Pure helpers for the optional v6 fields of docs/CONTRATO_API.md.
// v6 explains, it does not judge: every block is additive and the screens hide it
// when the live server (still v4/v5) does not send the field.

export const TIPOS_CARTERA = ['lp', 'creador', 'etiquetada', 'desconocida']
export const CAUSAS_POR_QUE_FALTA = ['sin-dato', 'no-se-pudo-preguntar']
export const COLORES_PELIGRO = ['verde', 'amarillo', 'rojo', 'gris']

function texto(value) {
  return typeof value === 'string' && value.trim().length > 0 ? value.trim() : null
}

function objeto(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function prepararPorQueFalta(valor) {
  if (!objeto(valor)) return null
  if (!CAUSAS_POR_QUE_FALTA.includes(valor.causa)) return null
  const body = texto(valor.texto)
  if (!body) return null
  return { causa: valor.causa, significa: texto(valor.significa) ?? '', texto: body }
}

export function prepararTipoCartera(valor) {
  const tipo = texto(valor)
  if (!tipo) return null
  const normal = tipo.toLowerCase()
  return TIPOS_CARTERA.includes(normal) ? normal : 'desconocida'
}

export function prepararMemecoin(valor) {
  if (!objeto(valor)) return null
  const es = valor.es === true ? true : valor.es === false ? false : null
  const peligros = Array.isArray(valor.peligros)
    ? valor.peligros.reduce((out, item) => {
        if (!objeto(item)) return out
        const body = texto(item.texto)
        if (!body) return out
        out.push({
          color: COLORES_PELIGRO.includes(item.color) ? item.color : 'gris',
          id: texto(item.id) ?? `peligro-${out.length + 1}`,
          texto: body,
        })
        return out
      }, [])
    : []
  return {
    es,
    noVe: texto(valor.noVe) ?? '',
    peligros,
    senales: Array.isArray(valor.senales) ? valor.senales.map(texto).filter(Boolean) : [],
    texto: texto(valor.texto),
  }
}

export function prepararQueEsCartera(valor) {
  if (!objeto(valor)) return null
  const body = texto(valor.texto)
  if (!body) return null
  const tipo = valor.tipo === 'sin-operaciones' || valor.tipo === 'con-operaciones' ? valor.tipo : null
  return { tipo, texto: body }
}
