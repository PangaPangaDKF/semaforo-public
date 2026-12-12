import { useStore } from '@nanostores/react'
import { useFocusEffect } from 'expo-router'
import { atom } from 'nanostores'
import { useCallback } from 'react'

import type { AuroraVariante } from '@/features/shell/ui/shell-ui-aurora'

/**
 * La Aurora es una sola capa detrás de toda la app; cada pantalla solo mueve
 * un poco sus brillos (docs/MARCA.md §10.1) mientras está enfocada. Se guarda
 * la última variante enfocada para no parpadear al cambiar de pestaña.
 */
const $auroraVariante = atom<AuroraVariante>(1)
const enfocadas: AuroraVariante[] = []

export function useAuroraVariante(variante: AuroraVariante) {
  useFocusEffect(
    useCallback(() => {
      const index = enfocadas.indexOf(variante)
      if (index >= 0) enfocadas.splice(index, 1)
      enfocadas.push(variante)
      $auroraVariante.set(variante)
    }, [variante]),
  )
}

export function useAuroraVarianteActual(): AuroraVariante {
  return useStore($auroraVariante)
}
