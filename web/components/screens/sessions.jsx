'use client';
import { Segmented } from '@/components/app/parts';
import { useEffect, useState } from 'react';
import { CalendarDays, Clock, History, Phone, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Body, Empty, Header, Person, Rows, SessionGate } from '@/components/app/ui';
import { PRICE_LABEL, canJoin, timeRange } from '@/lib/data';
import { cancelDemo } from '@/lib/demo';
import { day, useSessions } from '@/lib/use';
import { cancelBooking } from '@/lib/wix';

export default function Sessions() {
  const sessions = useSessions();
  const [past, setPast] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [arm, setArm] = useState(false);
  useEffect(() => { setPast(new URLSearchParams(location.search).get('view') === 'past'); }, []);
  useEffect(() => { const id = new URLSearchParams(location.search).get('open'); if (id && id !== 'next') setOpenId(id); }, []);
  useEffect(() => setArm(false), [openId]);

  const upcoming = sessions.list.filter(s => s.status === 'upcoming').sort((a, b) => a.at - b.at);
  const older = sessions.list.filter(s => s.status !== 'upcoming').sort((a, b) => b.at - a.at);
  const items = past ? older : upcoming;
  const c = sessions.list.find(s => s.id === openId);

  async function cancel() {
    if (!arm) return setArm(true); // two taps to cancel
    try {
      if (c.id.startsWith('demo-')) cancelDemo(c.id);
      else if (!sessions.sample) await cancelBooking(c.id, c.revision);
      toast('Session cancelled');
    } catch (e) {
      console.error(e);
      toast('Couldn’t cancel. Please contact us');
    }
    setOpenId(null);
    sessions.reload();
  }

  return (
    <>
      <Header bell title="Bookings" sub={upcoming[0] ? `Next call ${day(upcoming[0].at)} with ${upcoming[0].who.split(' ')[0]}` : 'Your sessions'} />
      <Body>
        <SessionGate sessions={sessions}>
          <Segmented value={past} onChange={setPast} options={[[false, 'Upcoming', upcoming.length], [true, 'Past', older.length]]} />
          {!items.length ? (past ? <Empty icon={History} text="No past calls yet" /> : <Empty icon={CalendarDays} text="Nothing booked yet" label="Start a conversation" href="/schedule" />) : (
            <Rows items={items.map(s => ({
              id: s.id, title: s.who, sub: `${day(s.at)} · ${timeRange(s.at, s.end)}`, onClick: () => setOpenId(s.id),
              trail: s.status === 'cancelled' ? <Badge variant="secondary" className="bg-muted text-muted-foreground">Cancelled</Badge> : undefined,
            }))} />
          )}
        </SessionGate>
      </Body>
      <Sheet open={!!c} onOpenChange={o => { if (!o) setOpenId(null); }}>
        <SheetContent side="bottom" className="mx-auto max-w-[480px] rounded-t-xl">
          {c && <>
            <SheetHeader className="flex-row items-center gap-3">
              <Person name={c.who} />
              <div><SheetTitle className="text-lg">{c.who}</SheetTitle><SheetDescription>{c.status === 'upcoming' ? 'Coming up' : c.status === 'done' ? 'Completed' : 'Cancelled'}</SheetDescription></div>
            </SheetHeader>
            <ul className="flex flex-col gap-3 px-4 text-sm">
              <li className="flex gap-3"><CalendarDays className="size-4 text-ring" />{day(c.at)}</li>
              <li className="flex gap-3"><Clock className="size-4 text-ring" />{timeRange(c.at, c.end)}</li>
              <li className="flex gap-3"><Phone className="size-4 text-ring" />Online call</li>
              {PRICE_LABEL && <li className="flex gap-3"><Receipt className="size-4 text-ring" />{PRICE_LABEL}</li>}
            </ul>
            <div className="flex flex-col gap-2 p-4">
              {c.status === 'upcoming' ? <>
                <a href={`/call?id=${encodeURIComponent(c.id)}${sessions.sample ? '&sample=1' : ''}`} className={buttonVariants()}>{canJoin(c) ? 'Join' : 'Get ready'}</a>
                {c.canCancel && <Button variant="destructive" onClick={cancel}>{arm ? 'Tap again to cancel' : 'Cancel session'}</Button>}
              </> : <>
                <a href="/schedule" className={buttonVariants()}>Book again</a>
                {c.status === 'done' && <a href={`/after?id=${encodeURIComponent(c.id)}`} className={buttonVariants({ variant: 'outline' })}>How did it feel?</a>}
              </>}
            </div>
          </>}
        </SheetContent>
      </Sheet>
    </>
  );
}
