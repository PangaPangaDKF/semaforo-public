import { createMMKV } from 'react-native-mmkv'

const storage = createMMKV({ id: 'semaforo-errores' })
const KEY_LAST_ERROR = 'semaforo:last-error'

/** Last crash report (message + stack only), kept on the phone so it survives the crash. */
export function saveLastError(fullText: string): void {
  storage.set(KEY_LAST_ERROR, fullText)
}

export function getLastError(): string | null {
  return storage.getString(KEY_LAST_ERROR) ?? null
}

export function clearLastError(): void {
  storage.remove(KEY_LAST_ERROR)
}
