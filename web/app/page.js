import { headers } from 'next/headers';
import Screen from '../components/Screen';

export default async function Home() {
  const ua = (await headers()).get('user-agent') || '';
  // Phones get the app-style home; computers get the wide landing page
  return /Mobi|Android|iPhone/i.test(ua) ? <Screen name="home" /> : <Screen name="desktop" shared={false} />;
}
