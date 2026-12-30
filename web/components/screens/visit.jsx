'use client';
// Around a session: booked, before the call, after it, notifications, receipts
import { Chip, FeelPicker, Ticket } from '@/components/app/parts';
import { useEffect, useState } from 'react';
import { Bell, CalendarCheck, CalendarDays, CalendarPlus, CalendarX, CircleCheck, Clock, Phone, Receipt, Smile } from 'lucide-react';
import { toast } from 'sonner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Body, Empty, Header, Label, Person, Rows, SessionGate } from '@/components/app/ui';
import { Breathe } from './home';
import { canJoin, joinCall, timeRange } from '@/lib/data';
import { day, useQuery, useSessions } from '@/lib/use';
import { cn } from '@/lib/utils';

const link = (path, s, sample) => `${path}?id=${encodeURIComponent(s.id)}${sample ? '&sample=1' : ''}`;
const newest = (a, b) => b.at - a.at;

export function Booked() {
  const sessions = useSessions();
  // The booking made in the last half hour. Without it, the page still confirms
  const s = sessions.list.filter(x => x.status === 'upcoming' && Date.now() - x.created < 30 * 60000).sort((a, b) => b.created - a.created)[0];
  const demo = s?.id.startsWith('demo-');
  function calendar() {
    const utc = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Listenr//EN', 'BEGIN:VEVENT', `UID:${s.id}@listenr.in`, `DTSTAMP:${utc(new Date())}`, `DTSTART:${utc(s.at)}`, `DTEND:${utc(s.end)}`, 'SUMMARY:Listenr session', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
    a.download = 'listenr-session.ics';
    a.click();
    URL.revokeObjectURL(a.href);
  }
  return (
    <>
      <Header><div className="flex flex-col items-center py-6 text-center"><CircleCheck className="size-14" /><h1 className="mt-3 font-heading text-3xl font-semibold">You’re booked</h1><p className="text-sm">Well done for making the time</p></div></Header>
      <Body>
        {s && <Ticket session={s} />}
        <Label>What happens next</Label>
        <ol className="list-decimal pl-5 text-sm leading-7">
          <li>{demo ? 'This was a demo: nothing was booked or charged, and no email is sent' : 'Check your email for the confirmation'}</li>
          <li>Find a quiet spot. Headphones help</li>
          <li>Join from Bookings. The button opens 10 minutes early</li>
        </ol>
        {s && <Button onClick={calendar}><CalendarPlus className="size-4" />Add to calendar</Button>}
        <a href="/sessions" className={buttonVariants({ variant: 'outline' })}>See my sessions</a>
      </Body>
    </>
  );
}

export function Call() {
  const sessions = useSessions();
  const q = useQuery();
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick(n => n + 1), 1000); return () => clearInterval(t); }, []);
  const up = sessions.list.filter(x => x.status === 'upcoming').sort((a, b) => a.at - b.at);
  const s = up.find(x => x.id === q?.get('id')) || up[0];
  let count = '';
  if (s) {
    const sec = Math.max(0, Math.round((s.at - Date.now()) / 1000));
    const d = Math.floor(sec / 86400), h = Math.floor(sec % 86400 / 3600), m = Math.floor(sec % 3600 / 60);
    count = !sec ? 'It’s time' : d ? `Starts in ${d}d ${h}h` : h ? `Starts in ${h}h ${m}m` : `Starts in ${m}:${String(sec % 60).padStart(2, '0')}`;
  }
  const open = s && canJoin(s);
  return (
    <>
      <Header back="/sessions" title="Before your call" sub="Take a moment for yourself" />
      <Body>
        <SessionGate sessions={sessions}>
          {!s ? <Empty icon={CalendarDays} text="No call coming up" label="Book a session" href="/schedule" /> : <>
            <Card><CardContent className="flex flex-col items-center gap-1 text-center">
              <Person name={s.who} className="size-16 text-lg" />
              <p className="mt-2 font-heading text-xl">{s.who}</p>
              <p className="text-sm text-muted-foreground">{day(s.at)} · {timeRange(s.at, s.end)}</p>
              <p className="mt-3 font-heading text-2xl text-secondary-foreground" role="timer">{count}</p>
            </CardContent></Card>
            <Breathe />
            <ul className="list-disc pl-5 text-sm text-muted-foreground"><li>Headphones help</li><li>Find somewhere you won’t be overheard</li><li>You don’t need to prepare anything</li></ul>
            <Button size="lg" className={cn(!open && 'opacity-60')} onClick={() => joinCall(s, m => toast(m))}><Phone className="size-4" />{open ? 'Join' : 'Join opens 10 minutes before'}</Button>
            <a href={link('/after', s, sessions.sample)} className={buttonVariants({ variant: 'outline' })}>I’ve finished the call</a>
          </>}
        </SessionGate>
      </Body>
    </>
  );
}

const TAGS = ['Felt heard', 'Patient', 'Kind', 'Calming voice'];

export function After() {
  const sessions = useSessions();
  const q = useQuery();
  const [feels, setFeels] = useState({});
  const [tags, setTags] = useState([]);
  useEffect(() => { try { setFeels(JSON.parse(localStorage.getItem('listenr-feels')) || {}); } catch {} }, []);
  const s = sessions.list.find(x => x.id === q?.get('id')) || sessions.list.filter(x => x.status === 'done').sort(newest)[0];
  const feel = s ? feels[s.id] : undefined;
  const choose = i => { const next = { ...feels, [s.id]: i }; setFeels(next); localStorage.setItem('listenr-feels', JSON.stringify(next)); };
  return (
    <>
      <Header back="/app" title="Thank you for sharing" sub="It took courage to talk. Be gentle with yourself" />
      <Body>
        <SessionGate sessions={sessions}>
          {!s ? <Empty icon={Smile} text="Nothing to look back on yet" label="Book a session" href="/schedule" /> : <>
            <FeelPicker value={feel} onChange={choose} />
            <a href="/schedule" className={buttonVariants({ size: 'lg' })}>Book another session</a>
            <Accordion className="rounded-xl border bg-card px-5">
              <AccordionItem value="words">
                <AccordionTrigger>Leave a few words for {s.who.split(' ')[0]}</AccordionTrigger>
                <AccordionContent>
                  {/* Nowhere to keep reviews yet, so say so and keep what was typed */}
                  <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); toast('Reviews aren’t set up yet'); }}>
                    <div className="flex flex-wrap gap-2">{TAGS.map(t => <Chip key={t} on={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter(x => x !== t) : [...tags, t])}>{t}</Chip>)}</div>
                    <Textarea aria-label="Anything else" placeholder="Anything else" />
                    <Button type="submit">Send review</Button>
                  </form>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </>}
        </SessionGate>
      </Body>
    </>
  );
}

export function Notifications() {
  const sessions = useSessions();
  const sample = sessions.sample;
  const KINDS = {
    upcoming: [CalendarCheck, s => `Session with ${s.who}`, s => link('/call', s, sample)],
    done: [Smile, s => `How did your call with ${s.who} feel?`, s => link('/after', s, sample)],
    cancelled: [CalendarX, s => `Session with ${s.who} was cancelled`, () => '/sessions?view=past'],
  };
  return (
    <>
      <Header back="/app" title="Notifications" sub="What’s happening with your sessions" />
      <Body>
        <SessionGate sessions={sessions}>
          {!sessions.list.length ? <Empty icon={Bell} text="Nothing yet" label="Book a session" href="/schedule" /> : (
            <Rows items={[...sessions.list].sort(newest).slice(0, 20).map(s => { const [icon, title, href] = KINDS[s.status]; return { id: s.id, icon, title: title(s), sub: `${day(s.at)} · ${timeRange(s.at, s.end)}`, href: href(s) }; })} />
          )}
        </SessionGate>
      </Body>
    </>
  );
}

export function Receipts() {
  const sessions = useSessions();
  const paid = sessions.list.filter(s => s.status !== 'cancelled').sort(newest);
  return (
    <>
      <Header back="/me" title="Receipts" sub="Your booked sessions" />
      <Body>
        <SessionGate sessions={sessions}>
          {!paid.length ? <Empty icon={Receipt} text="No sessions yet" label="Book a session" href="/schedule" /> : <>
            <Rows items={paid.map(s => ({ id: s.id, icon: Receipt, title: s.who, sub: `${day(s.at)} · ${timeRange(s.at, s.end)}`, href: `/sessions?open=${encodeURIComponent(s.id)}` }))} />
            <p className="text-center text-sm text-muted-foreground">Payment receipts are sent to your email. Missing one? <a className="underline" href="/contact">Ask us</a></p>
          </>}
        </SessionGate>
      </Body>
    </>
  );
}
