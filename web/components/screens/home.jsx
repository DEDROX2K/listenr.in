'use client';
import { useEffect, useState } from 'react';
import { Bell, CircleUser, LifeBuoy, Wind } from 'lucide-react';
import { UpNext } from '@/components/app/parts';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Loading } from '@/components/app/ui';
import { useSessions } from '@/lib/use';
import { currentMember } from '@/lib/wix';

const round = buttonVariants({ variant: 'outline', size: 'icon-lg' });

export default function Home() {
  const sessions = useSessions();
  const [greet, setGreet] = useState('Hello');
  const [name, setName] = useState('');
  const [, tick] = useState(0);
  useEffect(() => {
    if (!localStorage.getItem('listenr-welcomed')) return location.replace('/welcome');
    const h = new Date().getHours();
    setGreet(h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening');
    if (new URLSearchParams(location.search).has('sample')) setName('Emma');
    else currentMember().then(m => setName(m?.contact?.firstName || m?.profile?.nickname || '')).catch(console.error);
    const t = setInterval(() => tick(n => n + 1), 30000);
    return () => clearInterval(t);
  }, []);
  const next = sessions.list.filter(s => s.status === 'upcoming').sort((a, b) => a.at - b.at)[0];

  return (
    <div className="flex min-h-[calc(100svh-6rem)] flex-col px-4 pt-5 pb-6 md:rounded-t-xl">
      <div className="flex justify-end gap-2">
        <a href="/notifications" aria-label="Notifications" className={round}><Bell className="size-5" strokeWidth={1.75} /></a>
        <a href="/me" aria-label="Me" className={round}><CircleUser className="size-5" strokeWidth={1.75} /></a>
      </div>

      <header className="relative isolate flex flex-1 flex-col items-center justify-center py-12 text-center">
        <span aria-hidden="true" className="breathe-circle absolute top-1/2 left-1/2 -z-10 size-80 -translate-1/2 rounded-full bg-primary/[0.07]" />
        <p className="text-lg">{greet}{name && <>, <b>{name}</b></>}</p>
        <h1 className="mt-3 max-w-[11ch] font-heading text-4xl leading-tight font-semibold text-balance">Got a lot on your mind?</h1>
        <a href="/listeners" className={buttonVariants({ size: 'lg', className: 'mt-6' })}>Talk now</a>
        <a href="/schedule" className="mt-3 flex min-h-11 items-center text-sm underline underline-offset-4">or pick a time that suits you</a>
      </header>

      <section aria-labelledby="upcoming" className="mx-auto w-full max-w-md">
        <h2 id="upcoming" className="font-sans mb-3 text-center text-base text-muted-foreground">Your upcoming sessions</h2>
        {sessions.status === 'loading' ? <Loading /> : !next ? (
          <Card><CardContent className="text-center text-muted-foreground">Nothing booked yet</CardContent></Card>
        ) : (
          <UpNext session={next} />
        )}
      </section>

      <p className="mt-6 flex gap-3 text-sm text-muted-foreground"><LifeBuoy className="size-5 shrink-0 text-ring" />
        <span>Not an emergency service. In crisis, call <a className="font-medium text-foreground underline" href="tel:112">112</a> or Tele-MANAS <a className="font-medium text-foreground underline" href="tel:14416">14416</a></span></p>
      <p className="mt-3 text-center text-xs text-muted-foreground"><a href="/">About Listenr</a> · <a href="/help">Help</a> · <a href="/legal">Terms and privacy</a> · <a href="/contact">Contact us</a></p>
    </div>
  );
}

// Four seconds in, four seconds out
export function Breathe() {
  const [on, setOn] = useState(false);
  const [inhale, setInhale] = useState(false);
  useEffect(() => {
    if (!on) return setInhale(false);
    setInhale(true);
    const t = setInterval(() => setInhale(v => !v), 4000);
    return () => clearInterval(t);
  }, [on]);
  return (
    <Card><CardContent className="flex flex-col items-center gap-5 py-4">
      <div className="orb grid size-32 place-items-center rounded-full bg-accent text-accent-foreground" style={{ transform: `scale(${inhale ? 1.08 : 0.85})` }} aria-live="polite">
        {on ? (inhale ? 'Breathe in' : 'Breathe out') : 'Ready'}
      </div>
      <Button variant="secondary" onClick={() => setOn(!on)}><Wind className="size-4" />{on ? 'Stop' : 'Breathe with me'}</Button>
    </CardContent></Card>
  );
}
