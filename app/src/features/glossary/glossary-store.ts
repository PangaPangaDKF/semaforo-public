import { atom } from 'nanostores'

/** The glossary lesson open in the Gecko lesson sheet (glossary-data.mjs id), or null when closed. */
export const $activeLesson = atom<string | null>(null)

export function openLesson(id: string) {
  $activeLesson.set(id)
}

export function closeLesson() {
  $activeLesson.set(null)
}
