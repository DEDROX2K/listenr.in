'use client';
// The listener card and its confirm sheet, shared by Listeners and Pick a time
import { useState } from 'react';
import { CalendarDays, Clock, Heart, Play, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Person } from '@/components/app/ui';
import { bookSlot } from '@/client/book-slot';
import { PRICE_LABEL, SESSION_MINUTES, timeRange } from '@/lib/data';
import { SKIP_PAYMENT } from '@/lib/demo';
import { cn } from '@/lib/utils';

const priceOf = l => PRICE_LABEL || l.price || '';
// The same bar heights every time for one listener
const wave = id => Array.from({ length: 34 }, (_, i) => 0.25 + (((id.charCodeAt(i % id.length) || 7) * (i + 3)) % 70) / 100);

// status is the line beside the button; slot is what "Book now" books (none turns the button off)
export function ListenerCard({ l, status, slot, now, saved, onSave, onBook }) {
  const stats = [[l.hours, 'Listening hours'], [l.care, 'Care score'], [priceOf(l), 'Per session']].filter(([v]) => v);
  return (
    <Card className="h-full"><CardContent className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-3">
        <Person name={l.rawName} className="size-16 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{l.rawName}</p>
          <p className="text-xs text-muted-foreground">{l.langs?.join(' · ') || 'Listener'}</p>
          <a href={`/listener?id=${l.id}`} className="text-sm text-primary underline">View profile</a>
        </div>
        {onSave && <Button size="icon" variant="ghost" aria-pressed={saved} aria-label={`Save ${l.rawName}`} onClick={onSave}><Heart className={cn('size-5', saved ? 'fill-primary text-primary' : 'text-muted-foreground')} /></Button>}
      </div>
      <div className="flex items-center gap-3">
        <Button size="icon" variant="secondary" aria-label={`Play ${l.rawName}’s voice intro`} onClick={() => toast('Voice intros aren’t recorded yet')}><Play className="size-4" /></Button>
        <span aria-hidden="true" className="flex h-7 min-w-0 flex-1 items-center justify-between overflow-hidden">
          {wave(l.id).map((h, i) => <i key={i} className="w-[3px] rounded-full bg-border" style={{ height: `${h * 100}%` }} />)}
        </span>
      </div>
      {stats.length > 0 && <ul className="flex justify-between gap-2 border-b pb-3">{stats.map(([v, label]) => <li key={label}><b className="block text-sm font-medium">{v}</b><span className="text-xs text-muted-foreground">{label}</span></li>)}</ul>}
      <div className="mt-auto flex items-center justify-between gap-3">
        <span className={cn('text-sm text-muted-foreground', now && 'text-base font-medium text-secondary-foreground')}>{status}</span>
        <Button disabled={!slot} onClick={() => onBook({ l, slot })}>Book now</Button>
      </div>
    </CardContent></Card>
  );
}

export function ConfirmSheet({ pick, onClose, sample }) {
  const [busy, setBusy] = useState(false);
  return (
    <Sheet open={!!pick} onOpenChange={o => { if (!o) { setBusy(false); onClose(); } }}>
      <SheetContent side="bottom" className="mx-auto max-w-[480px] rounded-t-xl">
        {pick && <>
          <SheetHeader className="items-center text-center">
            <Person name={pick.l.rawName} className="size-16 text-lg" />
            <SheetTitle className="text-xl">Talk with {pick.l.rawName}</SheetTitle>
            <SheetDescription>Check the time, then confirm</SheetDescription>
          </SheetHeader>
          <ul className="flex flex-col gap-3 px-4 text-sm">
            <li className="flex gap-3"><CalendarDays className="size-4 text-ring" />{pick.slot.start.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</li>
            <li className="flex gap-3"><Clock className="size-4 text-ring" />{timeRange(pick.slot.start, pick.slot.end)} · {SESSION_MINUTES} min · online</li>
            <li className="flex gap-3"><Receipt className="size-4 text-ring" />{SKIP_PAYMENT ? 'Demo booking: nothing is charged' : priceOf(pick.l)}</li>
          </ul>
          <div className="p-4">
            <Button size="lg" className="w-full" disabled={busy} onClick={() => { if (sample) { toast('This is only a sample'); return onClose(); } setBusy(true); bookSlot(pick.l, pick.slot); }}>{busy ? 'One moment…' : 'Confirm booking'}</Button>
          </div>
        </>}
      </SheetContent>
    </Sheet>
  );
}
