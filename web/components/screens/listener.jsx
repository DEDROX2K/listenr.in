'use client';
import { useEffect } from 'react';
import { Clock, Phone, UserX } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Body, Empty, Header, Label, Loading, Person } from '@/components/app/ui';
import { PRICE_LABEL, SESSION_MINUTES } from '@/lib/data';
import { NOW_MINUTES, day, minutesUntil, time, useListeners, useQuery } from '@/lib/use';

export default function Listener() {
  const { list, error } = useListeners();
  const q = useQuery();
  const l = list?.find(x => x.id === q?.get('id'));
  useEffect(() => { if (l) document.title = `Listenr · ${l.rawName}`; }, [l]);

  const days = new Map();
  l?.slots.forEach(s => {
    const k = s.start.toDateString();
    if (!days.has(k) && days.size < 4) days.set(k, []);
    days.get(k)?.push(s.start);
  });
  const href = at => `/schedule?listener=${l.id}${at ? `&at=${encodeURIComponent(at.toISOString())}` : ''}`;

  return (
    <>
      <Header back="/listeners">
        {l && <div className="flex flex-col items-center py-4 text-center">
          <Person name={l.rawName} live={l.free && minutesUntil(l.free) <= NOW_MINUTES} className="size-20 text-xl" />
          <h1 className="mt-3 font-heading text-3xl font-semibold">{l.rawName}</h1>
          <p className="text-sm">{l.free ? `Next free ${day(l.free)}, ${time(l.free)}` : 'No free times yet'}</p>
        </div>}
      </Header>
      <Body>
        {error ? <Empty text="We couldn’t reach the booking system. Reload to try again" /> : !list || !q ? <Loading /> : !l ? <Empty icon={UserX} text="We couldn’t find that listener" label="See all listeners" href="/listeners" /> : <>
          <Card><CardContent className="flex justify-around text-sm">
            <span className="flex items-center gap-2"><Clock className="size-4 text-muted-foreground" />{SESSION_MINUTES} min{PRICE_LABEL && ` · ${PRICE_LABEL}`}</span>
            <span className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" />Online call</span>
          </CardContent></Card>
          {l.bio && <><Label>About</Label><p>{l.bio}</p></>}
          <Label>Free times</Label>
          {!days.size && <p className="text-muted-foreground">Nothing free in the next two months</p>}
          {[...days.values()].map(times => (
            <section key={+times[0]}>
              <h3 className="text-sm font-medium">{day(times[0])}</h3>
              <div className="mt-2 flex flex-wrap gap-2">{times.slice(0, 6).map(t => <a key={+t} href={href(t)} className={buttonVariants({ variant: 'outline', size: 'sm' })}>{time(t)}</a>)}</div>
            </section>
          ))}
          <Label>What to expect</Label>
          <ul className="list-disc pl-5 text-sm text-muted-foreground"><li>You do most of the talking</li><li>No judging and no unasked advice</li><li>It isn’t therapy or emergency help</li></ul>
          <a href={href()} className={buttonVariants({ size: 'lg', className: 'sticky bottom-20 mt-2 md:static' })}>Book with {l.rawName.split(' ')[0]}</a>
        </>}
      </Body>
    </>
  );
}
