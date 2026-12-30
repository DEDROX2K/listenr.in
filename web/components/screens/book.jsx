'use client';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent } from '@/components/ui/card';
import { Body, Empty, Header, Label, Loading } from '@/components/app/ui';
import { PRICE_LABEL, SESSION_MINUTES } from '@/lib/data';
import { SKIP_PAYMENT, addDemo } from '@/lib/demo';
import { day, time, useListeners } from '@/lib/use';
import { checkout, isSignedIn, signIn } from '@/lib/wix';
import { cn } from '@/lib/utils';
import { ListenerPicker } from '@/components/app/parts';

export default function Book() {
  const { list, error } = useListeners();
  const [who, setWho] = useState(null);
  const [date, setDate] = useState(null);
  const [slot, setSlot] = useState(null);
  const [busy, setBusy] = useState(false);

  // Start with the listener and time from the address, else the first listener's next free day
  useEffect(() => {
    if (!list?.length) return;
    const q = new URLSearchParams(location.search);
    const l = list.find(x => x.id === q.get('listener')) || list[0];
    const at = q.get('at') && l.slots.find(s => s.start.toISOString() === q.get('at'));
    setWho(l.id);
    setDate((at || l.slots[0])?.start || null);
    setSlot(at || null);
  }, [list]);

  const l = list?.find(x => x.id === who);
  const free = new Set(l?.slots.map(s => s.start.toDateString()));
  const slots = l?.slots.filter(s => s.start.toDateString() === date?.toDateString()) || [];
  const pick = id => {
    const next = list.find(x => x.id === id);
    setWho(id); setSlot(null);
    if (!next.slots.some(s => s.start.toDateString() === date?.toDateString())) setDate(next.slots[0]?.start || null);
  };

  async function confirm() {
    setBusy(true);
    if (SKIP_PAYMENT) {
      addDemo({ who: l.rawName, start: slot.start, end: slot.end });
      return location.assign('/booked');
    }
    try {
      // Sign in first, so the booking shows up under My Sessions; the choice is kept
      if (!(await isSignedIn())) return await signIn(`/book?listener=${l.id}&at=${encodeURIComponent(slot.start.toISOString())}`);
      await checkout({ serviceId: l.serviceId, scheduleId: slot.scheduleId, start: slot.start, end: slot.end, resource: { _id: l.id, name: l.rawName } });
    } catch (e) {
      console.error(e);
      location.assign('/payment-failed');
    }
  }

  return (
    <>
      <Header back="/app" title="Pick a time" sub={`${SESSION_MINUTES} minutes, online${PRICE_LABEL ? ` · ${PRICE_LABEL}` : ''}`} />
      <Body className="md:max-w-3xl">
        {error ? <Empty text="We couldn’t reach the booking system. Reload to try again" /> : !list ? <Loading /> : <>
          <Label>Who you’ll talk to</Label>
          <ListenerPicker listeners={list} value={who} onChange={pick} />
          <div className="grid items-start gap-4 md:grid-cols-2">
            <Card><CardContent className="flex justify-center">
              <Calendar mode="single" selected={date || undefined} month={date || undefined} onMonthChange={m => setDate(l?.slots.find(s => s.start.getMonth() === m.getMonth())?.start || m)}
                onSelect={d => { if (d) { setDate(d); setSlot(null); } }} disabled={d => !free.has(d.toDateString())} className="bg-transparent [--cell-size:--spacing(10)]" />
            </CardContent></Card>
            <div>
              <h2 className="text-sm font-medium text-muted-foreground">{date ? day(date) : 'No date chosen'}</h2>
              {slots.length ? (
                <div className="mt-2 grid max-h-72 grid-cols-3 gap-2 overflow-y-auto">
                  {slots.map(s => <Button key={+s.start} size="sm" variant={slot === s ? 'default' : 'outline'} aria-pressed={slot === s} onClick={() => setSlot(s)}>{time(s.start)}</Button>)}
                </div>
              ) : <p className="mt-2 text-muted-foreground">Pick a highlighted day to see times</p>}
            </div>
          </div>
          <Button size="lg" disabled={!slot || busy} onClick={confirm} className={cn('mt-2', slot && 'sticky bottom-24 md:static')}>
            {busy ? 'One moment…' : slot ? `Confirm ${day(slot.start)}, ${time(slot.start)}` : 'Choose a time'}
          </Button>
        </>}
      </Body>
    </>
  );
}
