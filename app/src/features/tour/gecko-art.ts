import type { ImageSourcePropType } from 'react-native'

/**
 * The brand art (owner's brand guide, image 123, 2026-12-14), cut into transparent PNGs. `ratio` = width / height,
 * so every picture keeps its shape: the size given to a component is its HEIGHT.
 */
export interface GeckoArt {
  src: ImageSourcePropType
  ratio: number
}

/** The 4 chameleon states: green OK, yellow Watch, red Exit, grey No data (never painted green). */
export const GECKO_STATE = {
  gris: { ratio: 512 / 486, src: require('../../../assets/images/brand/gecko-nodata.png') },
  ojo: { ratio: 512 / 499, src: require('../../../assets/images/brand/gecko-watch.png') },
  ok: { ratio: 505 / 512, src: require('../../../assets/images/brand/gecko-ok.png') },
  salir: { ratio: 512 / 506, src: require('../../../assets/images/brand/gecko-exit.png') },
} satisfies Record<string, GeckoArt>

/** The 5 teacher poses, one per feature. */
export const GECKO_POSE = {
  assistant: { ratio: 512 / 333, src: require('../../../assets/images/brand/pose-assistant.png') },
  professor: { ratio: 478 / 512, src: require('../../../assets/images/brand/pose-professor.png') },
  researcher: { ratio: 512 / 333, src: require('../../../assets/images/brand/pose-researcher.png') },
  signer: { ratio: 512 / 328, src: require('../../../assets/images/brand/pose-signer.png') },
  watcher: { ratio: 512 / 398, src: require('../../../assets/images/brand/pose-watcher.png') },
} satisfies Record<string, GeckoArt>

/** Round faces in the state colours (small places: the assistant button) and the logo face. */
export const GECKO_FACE = {
  gris: { ratio: 512 / 508, src: require('../../../assets/images/brand/face-grey.png') },
  logo: { ratio: 512 / 398, src: require('../../../assets/images/brand/logo-face.png') },
  ojo: { ratio: 1, src: require('../../../assets/images/brand/face-yellow.png') },
  ok: { ratio: 1, src: require('../../../assets/images/brand/face-green.png') },
  salir: { ratio: 500 / 512, src: require('../../../assets/images/brand/face-red.png') },
} satisfies Record<string, GeckoArt>
