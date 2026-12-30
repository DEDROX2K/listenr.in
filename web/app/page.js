import { headers } from 'next/headers';
import Screen from '../components/Screen';

export default async function Home() {
  const h = await headers();
  // Phones, and the phone preview's frame, get the app-style home; computers get the wide landing page
  const phone = /Mobi|Android|iPhone/i.test(h.get('user-agent') || '') || h.get('sec-fetch-dest') === 'iframe';
  return phone ? <Screen name="home" /> : <Screen name="desktop" shared={false} />;
}
