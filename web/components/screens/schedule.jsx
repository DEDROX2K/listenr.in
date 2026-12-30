'use client';
// Choose the time first, then see who is free then
import { useEffect, useState } from 'react';
import { CalendarDays, Gauge, List, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Card, CardContent } from '@/components/ui/card';
import { ConfirmSheet, ListenerCard } from '@/components/app/listener-card';
import { TimeDial } from '@/components/app/time-dial';
import { Body, Empty, Header, Loading } from '@/components/app/ui';
import { SESSION_MINUTES } from '@/lib/data';
import { inWords, useListeners } from '@/lib/use';
import { DayStrip } from '@/components/app/parts';
import { cn } from '@/lib/utils';

const hourOf = d => d.getHours() + d.getMinutes() / 60;
const clock = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m % 1440 < 720 ? 'am' : 'pm'}`; };

export default function Schedule() {
  const { list, error } = useListeners();
  const [dayIndex, setDayIndex] = useState(null);
  const [time, setTime] = useState(null);
  const [asList, setAsList] = useState(false);
  const [pick, setPick] = useState(null);
  const [all, setAll] = useState(false);
  const [calendar, setCalendar] = useState(false);
  const [only, setOnly] = useState(null); // one listener, when arriving from their page

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const offset = d => Math.round((new Date(d).setHours(0, 0, 0, 0) - today) / 864e5);
  useEffect(() => {
    const q = new URLSearchParams(location.search), at = new Date(q.get('at') || '');
    setOnly(q.get('listener'));
    if (at > Date.now()) { setDayIndex(offset(at)); setTime(hourOf(at)); }
  }, []);

  const one = list?.find(l => l.id === only);
  const pool = one ? [one] : list || [];
  // The next two weeks, or further if someone has times later than that
  const count = Math.max(14, ...pool.flatMap(l => l.slots.map(s => offset(s.start) + 1)));
  const days = Array.from({ length: count }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + i));
  const slotsOn = (l, d) => l.slots.filter(s => s.start.toDateString() === d.toDateString() && s.start > Date.now());
  const startsOn = d => [...new Set(pool.flatMap(l => slotsOn(l, d).map(s => hourOf(s.start))))].sort((a, b) => a - b);

  // Until something is chosen: the first day with a free time, and its first time
  const day = days[dayIndex ?? Math.max(0, days.findIndex(d => startsOn(d).length))] || days[0];
  const starts = startsOn(day);
  const chosen = starts.length && !starts.includes(time)
    ? starts.reduce((a, b) => (Math.abs(b - (time ?? 0)) < Math.abs(a - (time ?? 0)) ? b : a))
    : time ?? 10;
  const free = pool.map(l => [l, slotsOn(l, day).find(s => hourOf(s.start) === chosen)]).filter(([, s]) => s);
  const label = starts.length ? `${clock(chosen)} – ${clock(chosen + SESSION_MINUTES / 60)}` : 'No free times';

  return (
    <>
      <Header back="/app" title="Pick a time" sub={`${SESSION_MINUTES} minutes, online`} />
      <Body className="md:max-w-3xl">
        {error ? <Empty text="We couldn’t reach the booking system. Reload to try again" /> : !list ? <Loading /> : <>
          {one && <Button variant="secondary" className="self-start" onClick={() => setOnly(null)}>Only {one.rawName.split(' ')[0]}<X aria-label="Show everyone" className="size-4" /></Button>}
          <div className="flex gap-2">
            <DayStrip days={days} value={day} disabled={d => !startsOn(d).length} onChange={setDayIndex} />
            <Button variant="outline" aria-label="Choose a date" className="my-1 h-auto w-11" onClick={() => setCalendar(true)}><CalendarDays className="size-5" /></Button>
          </div>
          <Card><CardContent className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <output className="rounded-full bg-secondary px-4 py-2 font-medium text-secondary-foreground">{label}</output>
              <div role="group" aria-label="View" className="flex gap-1">
                <Button size="icon-sm" variant={asList ? 'ghost' : 'secondary'} aria-pressed={!asList} aria-label="Dial view" onClick={() => setAsList(false)}><Gauge className="size-4" /></Button>
                <Button size="icon-sm" variant={asList ? 'secondary' : 'ghost'} aria-pressed={asList} aria-label="List view" onClick={() => setAsList(true)}><List className="size-4" /></Button>
              </div>
            </div>
            {asList
              ? <div className="grid max-h-44 grid-cols-3 gap-2 overflow-y-auto">{starts.map(s => <Button key={s} size="sm" variant={s === chosen ? 'default' : 'outline'} aria-pressed={s === chosen} onClick={() => setTime(s)}>{clock(s)}</Button>)}</div>
              : <TimeDial starts={starts} value={chosen} length={SESSION_MINUTES / 60} onChange={setTime} label={label} />}
          </CardContent></Card>
          <div className="mt-2 flex items-center justify-between">
            <h2 className="font-sans text-sm font-medium text-muted-foreground">Available listeners ({free.length})</h2>
            {free.length > 1 && <Button size="sm" variant="link" aria-pressed={all} onClick={() => setAll(!all)}>{all ? 'Show less' : 'See all'}</Button>}
          </div>
          {!free.length ? <Empty text="No one has free times in the next two weeks. Please check back soon" /> : (
            <ul className={cn('gap-3', all || free.length < 2 ? 'grid md:grid-cols-2' : 'no-scrollbar -mx-5 flex snap-x scroll-px-5 overflow-x-auto px-5 py-1')} aria-live="polite">
              {free.map(([l, s]) => <li key={l.id} className={cn(!all && free.length > 1 && 'w-[88%] shrink-0 snap-start md:w-96')}><ListenerCard l={l} slot={s} onBook={setPick} status={<>Starts in <b className="font-medium">{inWords(s.start)}</b></>} /></li>)}
            </ul>
          )}
        </>}
      </Body>
      <Sheet open={calendar} onOpenChange={setCalendar}>
        <SheetContent side="bottom" className="mx-auto max-w-[480px] rounded-t-xl">
          <SheetHeader><SheetTitle>Choose a date</SheetTitle></SheetHeader>
          <div className="flex justify-center pb-6">
            <Calendar mode="single" selected={day} defaultMonth={day} disabled={d => !startsOn(d).length} className="[--cell-size:--spacing(10)]"
              onSelect={d => { if (d) { setDayIndex(offset(d)); setCalendar(false); } }} />
          </div>
        </SheetContent>
      </Sheet>
      <ConfirmSheet pick={pick} onClose={() => setPick(null)} />
    </>
  );
}
