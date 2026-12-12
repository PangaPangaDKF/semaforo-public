import type { Idioma } from './idioma';

export const API_PUBLICA = 'https://semaforo-solana.vercel.app';
export const MINT_JUP = 'JUPyiwrYJFskUPiHa7hkeR8VUtAeFoSYbKedZNsDvCN';
export const MINT_BONK = 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263';
export const MINT_SAVIOUR = '5Htub56zFC6gyp4UKKjEb21JTSrWheHbNwbxmXedbonk';

export type Color = 'verde' | 'amarillo' | 'rojo' | 'gris';

export type AreaInforme = {
  id: string;
  titulo: string;
  color: Color;
  razones: string[];
  puntos: number | null;
  detalle: string | null;
};

export type Informe = {
  global: Color;
  areas: AreaInforme[];
  accion: string;
  resumen: string;
  perfil: string;
  aviso: string;
  salud: number | null;
};

export type CarteraResumen = {
  direccion: string | null;
  pct: number | null;
  ventas: number | null;
};

export type MayorDueno = {
  direccion: string | null;
  pct: number | null;
  valorUsd: number | null;
  etiqueta: string | null;
};

export type ProyectoPublico = {
  mint: string;
  nombre: string | null;
  simbolo: string | null;
  imagen: string | null;
  precioUsd: number | null;
  cambio24h: number | null;
  creador: CarteraResumen;
  carteras?: {
    creador: CarteraResumen | null;
    mayores: MayorDueno[];
    nota: string;
  };
  informe: Informe;
  historia: string | null;
  actualizado: string;
  atribucion: string;
  atribucionUrl: string;
};

export async function leerProyecto(idioma: Idioma, mint: string = MINT_JUP): Promise<ProyectoPublico | null> {
  try {
    const respuesta = await fetch(`${API_PUBLICA}/api/proyecto`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ mint, perfil: 'normal', lang: idioma }),
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 900 },
    });
    if (!respuesta.ok) return null;
    return (await respuesta.json()) as ProyectoPublico;
  } catch {
    return null;
  }
}
