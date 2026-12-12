import { useLocalSearchParams } from 'expo-router'

import { SemaforoProjectScreen } from '@/features/semaforo/semaforo-project-screen'

export default function ProyectoRoute() {
  const { fromAlert, mint } = useLocalSearchParams<{ fromAlert?: string; mint?: string }>()
  return <SemaforoProjectScreen fromAlert={fromAlert === '1'} mint={typeof mint === 'string' ? mint : ''} />
}
