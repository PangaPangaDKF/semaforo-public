import { useLocalSearchParams } from 'expo-router'

import { SemaforoProjectWalletsScreen } from '@/features/semaforo/semaforo-project-wallets-screen'

export default function CarterasProyectoRoute() {
  const { mint } = useLocalSearchParams<{ mint?: string }>()
  return <SemaforoProjectWalletsScreen mint={typeof mint === 'string' ? mint : ''} />
}
