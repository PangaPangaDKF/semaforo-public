/**
 * ============================================================================================================
 *  REAL APP SCREENSHOTS: DROP THEM HERE.
 *  1. Copy the 4 phone screenshots (portrait PNG) into web/public/capturas/ , for example from
 *     /mnt/wsl/trabajo/hackathon-solana/capturas/<label>/ .
 *  2. Set `src` below to the public path ('/capturas/en-claro.png') and `ancho`/`alto` to the real pixel size.
 *  While every `src` is null, the «The real app» section is not rendered at all (no empty frames on the page).
 *  The section also accepts the list as a prop: <SeccionCapturas t={t} capturas={[...]} />.
 * ============================================================================================================
 */

export type VistaCaptura = 'en-claro' | 'en-oscuro' | 'es-claro' | 'es-oscuro';

export type CapturaApp = {
  /** Which language and theme the screenshot shows; its caption comes from idioma.ts (inicio.capturas.vistas). */
  vista: VistaCaptura;
  /** Public path of the PNG inside web/public, or null while it is not dropped in yet. */
  src: string | null;
  /** Real pixel size of the PNG, so the page reserves the right space before it loads. */
  ancho: number;
  alto: number;
};

// APK v31 emulator round (2026-12-14, 156 shots, 0 problems): BONK EN light, ANSEM EN dark, SOL ES light, home ES dark.
export const CAPTURAS_APP: CapturaApp[] = [
  { vista: 'en-claro', src: '/capturas/en-claro.png', ancho: 1080, alto: 2400 },
  { vista: 'en-oscuro', src: '/capturas/en-oscuro.png', ancho: 1080, alto: 2400 },
  { vista: 'es-claro', src: '/capturas/es-claro.png', ancho: 1080, alto: 2400 },
  { vista: 'es-oscuro', src: '/capturas/es-oscuro.png', ancho: 1080, alto: 2400 },
];
