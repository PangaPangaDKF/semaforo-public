import { redirect } from 'next/navigation';

export default async function Jueces({ searchParams }: { searchParams: Promise<{ lang?: string }> }) {
  const { lang } = await searchParams;
  redirect(lang === 'es' ? '/judges?lang=es' : '/judges');
}
