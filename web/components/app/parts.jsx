'use client';
// Listenr's own parts, built from shadcn. Change one here and every screen that uses it changes
import { CalendarDays, Clock, Pencil, Phone } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Toggle } from '@/components/ui/toggle';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Person } from '@/components/app/ui';
import { timeRange } from '@/lib/data';
import { day, inWords, minutesUntil } from '@/lib/use';

// A filter that is on or off
export function Chip({ on, onClick, icon: Icon, children }) {
  return <Toggle variant="outline" pressed={on} onPressedChange={() => onClick()} className="shrink-0 aria-pressed:border-primary">{Icon && <Icon />}{children}</Toggle>;
}

// One choice from a list. value '' means any
export function LanguageSelect({ languages, value, onChange }) {
  const items = [{ value: '', label: 'Any language' }, ...languages.map(x => ({ value: x, label: x }))];
  return (
    <Select items={items} value={value} onValueChange={onChange}>
      <SelectTrigger aria-label="Language"><SelectValue /></SelectTrigger>
      <SelectContent alignItemWithTrigger={false} align="start">{items.map(x => <SelectItem key={x.value} value={x.value}>{x.label}</SelectItem>)}</SelectContent>
    </Select>
  );
}

// Two or more views side by side
export function Segmented({ options, value, onChange }) {
  return (
    <Tabs value={value} onValueChange={onChange}>
      <TabsList className="w-full group-data-horizontal/tabs:h-10">
        {options.map(([v, label, count]) => <TabsTrigger key={String(v)} value={v}>{label}{count !== undefined && <span className="text-muted-foreground">{count}</span>}</TabsTrigger>)}
      </TabsList>
    </Tabs>
  );
}

// onChange gets the day's place in the list. Tapping the chosen one again keeps it
export function DayStrip({ days, value, disabled, onChange }) {
  return (
    <ToggleGroup aria-label="Day" variant="outline" value={[days.findIndex(d => d.getTime() === value.getTime())]} onValueChange={v => v.length && onChange(v[0])} className="w-full overflow-x-auto py-1">
      {days.map((d, i) => (
        <ToggleGroupItem key={+d} value={i} aria-label={d.toDateString()} disabled={disabled(d)} className="h-auto w-14 flex-col gap-0 py-2 text-xs aria-pressed:bg-primary aria-pressed:text-primary-foreground">
          {d.toLocaleDateString('en-IN', { weekday: 'short' })}<b className="text-lg font-medium">{d.getDate()}</b>
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

export function ListenerPicker({ listeners, value, onChange }) {
  return (
    <ToggleGroup aria-label="Listener" variant="outline" value={[value]} onValueChange={v => v.length && onChange(v[0])} className="w-full overflow-x-auto">
      {listeners.map(x => (
        <ToggleGroupItem key={x.id} value={x.id} className="h-auto w-20 flex-col py-3 aria-pressed:border-primary">
          <Person name={x.rawName} className="size-10" />{x.rawName.split(' ')[0]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

// The next session, on the home screen
export function UpNext({ session: s }) {
  return (
    <Card><CardContent className="flex flex-col gap-4">
      <Badge variant="secondary" className="-mb-2 self-end">{minutesUntil(s.at) ? `In ${inWords(s.at)}` : 'Now'}</Badge>
      <div className="flex items-center gap-3">
        <Person name={s.who} className="size-16 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-medium">{s.who}</p>
          <p className="text-sm text-muted-foreground">{day(s.at)} · {timeRange(s.at, s.end)}</p>
        </div>
      </div>
      <div className="flex gap-3">
        <a href={`/call?id=${encodeURIComponent(s.id)}`} className={buttonVariants({ size: 'lg', className: 'flex-1' })}>Join session</a>
        <a href="/sessions" aria-label="Change this booking" className={buttonVariants({ variant: 'secondary', size: 'icon-lg' })}><Pencil /></a>
      </div>
    </CardContent></Card>
  );
}

// What was just booked
export function Ticket({ session: s }) {
  return (
    <Card><CardContent className="flex flex-col gap-3">
      <div className="flex items-center gap-3"><Person name={s.who} /><div><p className="font-medium">{s.who}</p><p className="text-sm text-muted-foreground">Your listener</p></div></div>
      <p className="flex gap-3"><CalendarDays className="size-5 text-muted-foreground" />{day(s.at)}</p>
      <p className="flex gap-3"><Clock className="size-5 text-muted-foreground" />{timeRange(s.at, s.end)}</p>
      <p className="flex gap-3"><Phone className="size-5 text-muted-foreground" />Online call</p>
    </CardContent></Card>
  );
}

export const FEELS = [['Heavier', 'That’s all right. Some talks stir things up. If it feels like too much, call Tele-MANAS on 14416, or 112 in an emergency'], ['The same', 'That’s all right too. Sometimes it takes a while to settle'], ['Lighter', 'We’re glad. Keep a little of that with you today'], ['Much lighter', 'That’s lovely to hear. Be gentle with yourself today']];

export function FeelPicker({ value, onChange }) {
  return (
    <Card><CardContent>
      <p className="font-medium">How do you feel now?</p><p className="text-sm text-muted-foreground">Stays on this phone</p>
      <ToggleGroup aria-label="How do you feel now?" variant="outline" size="lg" value={value === undefined ? [] : [value]} onValueChange={v => v.length && onChange(v[0])} className="mt-3 grid w-full grid-cols-2">
        {FEELS.map(([label], i) => <ToggleGroupItem key={label} value={i} className="aria-pressed:border-primary">{label}</ToggleGroupItem>)}
      </ToggleGroup>
      {value !== undefined && <p className="mt-4 rounded-lg bg-muted p-3 text-sm" aria-live="polite">{FEELS[value][1]}</p>}
    </CardContent></Card>
  );
}
