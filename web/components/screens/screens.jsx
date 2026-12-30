'use client';
// Every screen in one list, for design review
import { Body, Header, Label, Rows } from '@/components/app/ui';

const GROUPS = {
  Main: [['Front page', '/'], ['Home', '/app'], ['Design components', '/design'], ['Listeners', '/listeners'], ['Listeners, sample times', '/listeners?sample=1'], ['Pick a time', '/schedule'], ['Book a session', '/book'], ['My sessions', '/sessions'], ['Me', '/me'], ['Sign in', '/signin']],
  'Around the call': [['First visit', '/welcome'], ['Booking confirmed', '/booked?sample=1'], ['Before your call', '/call?sample=1'], ['After your call', '/after?sample=1'], ['Notifications', '/notifications?sample=1'], ['Payment problem', '/payment-failed']],
  Account: [['Edit profile', '/profile?sample=1'], ['Receipts', '/receipts?sample=1'], ['Help and FAQs', '/help'], ['Delete account', '/delete'], ['Join as a listener', '/join']],
  Information: [['Terms', '/legal?doc=terms'], ['Privacy', '/legal?doc=privacy'], ['Refunds', '/legal?doc=refunds'], ['Disclaimer', '/legal?doc=disclaimer'], ['Contact us', '/contact']],
  'When things go wrong': [['Page not found', '/this-page-does-not-exist'], ['Offline', '/offline.html']],
};

export default function Screens() {
  return (
    <>
      <Header title="All screens" sub="For design review. Sample data where marked" />
      <Body>
        {Object.entries(GROUPS).map(([group, items]) => <section key={group} className="flex flex-col gap-2"><Label>{group}</Label><Rows items={items.map(([title, href]) => ({ id: href, title, sub: href, href }))} /></section>)}
      </Body>
    </>
  );
}
