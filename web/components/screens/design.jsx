'use client';
// Every part the app is made of. The Listenr ones are the real thing, shown with sample data
import { useEffect, useState } from 'react';
import { Bell, CalendarDays, CircleUser, Heart, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ConfirmSheet, ListenerCard } from '@/components/app/listener-card';
import { Chip, DayStrip, FeelPicker, LanguageSelect, ListenerPicker, Segmented, Ticket, UpNext } from '@/components/app/parts';
import { TimeDial } from '@/components/app/time-dial';
import { Empty, Header, Loading, Person, Rows } from '@/components/app/ui';
import { Breathe } from './home';

const at = (days, h) => { const d = new Date(); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d; };
const slot = () => ({ start: at(1, 17), end: new Date(at(1, 17).getTime() + 45 * 60000) });
const person = (id, rawName, language) => ({ id, rawName, langs: ['English', language], hours: '250+', care: '4.5/5', price: '₹399' });

const Section = ({ title, file, children }) => (
  <section className="flex flex-col gap-3">
    <div className="mt-8 border-b pb-2"><h2 className="text-xl font-semibold">{title}</h2>{file && <p className="font-mono text-xs text-muted-foreground">{file}</p>}</div>
    {children}
  </section>
);
const Name = ({ children }) => <p className="mt-3 text-sm font-medium text-muted-foreground">{children}</p>;

export default function Design() {
  const [date, setDate] = useState(new Date());
  const [lang, setLang] = useState('');
  const [pick, setPick] = useState(null);
  const [who, setWho] = useState('sample-one');
  const [tab, setTab] = useState('up');
  const [day, setDay] = useState(0);
  const [time, setTime] = useState(17);
  const [feel, setFeel] = useState();
  const [on, setOn] = useState(true);
  const [saved, setSaved] = useState(false);
  // The samples are dated from today, so draw them in the browser, not at build time
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  if (!ready) return null;
  const days = Array.from({ length: 7 }, (_, i) => at(i, 0));
  const people = [person('sample-one', 'Annanya Nair', 'Hindi'), person('sample-two', 'Rohan Iyer', 'Tamil')];
  const session = { id: 's1', who: 'Annanya Nair', at: slot().start, end: slot().end };

  return (
    <>
      <Header title="Design components" sub="Listenr’s parts first, then the plain shadcn ones they are made of" />
      <main className="mx-auto flex max-w-2xl flex-col gap-4 px-5">
        <Section title="Listener" file="components/app/listener-card.jsx, parts.jsx, ui.jsx">
          <Name>Listener card, free now</Name>
          <ListenerCard l={people[0]} now slot={slot()} status="Available" saved={saved} onSave={() => setSaved(!saved)} onBook={setPick} />
          <Name>Listener card, free later</Name>
          <ListenerCard l={people[1]} slot={slot()} status="Next free in 3h 20m" onBook={setPick} />
          <Name>Listener card, no times</Name>
          <ListenerCard l={people[1]} status="No times yet" onBook={setPick} />
          <Name>Confirm panel</Name>
          <Button variant="outline" onClick={() => setPick({ l: people[0], slot: slot() })}>Open the confirm panel</Button>
          <Name>Choosing a listener</Name>
          <ListenerPicker listeners={people} value={who} onChange={setWho} />
          <Name>Initials</Name>
          <div className="flex items-center gap-3"><Person name="Annanya Nair" className="size-10" /><Person name="Annanya Nair" /><Person name="Annanya Nair" className="size-16 text-lg" /></div>
        </Section>

        <Section title="Choosing a time" file="components/app/parts.jsx, time-dial.jsx">
          <Name>Day strip</Name>
          <DayStrip days={days} value={days[day]} disabled={d => d.getDay() === 0} onChange={setDay} />
          <Name>Time dial</Name>
          <Card><CardContent><TimeDial starts={[10, 11, 12, 15, 17, 18]} value={time} length={0.75} onChange={setTime} label={`${time}:00`} /></CardContent></Card>
        </Section>

        <Section title="Sessions" file="components/app/parts.jsx">
          <Name>Up next</Name>
          <UpNext session={session} />
          <Name>Booking ticket</Name>
          <Ticket session={session} />
          <Name>Two views</Name>
          <Segmented value={tab} onChange={setTab} options={[['up', 'Upcoming', 2], ['past', 'Past', 5]]} />
          <Name>Language dropdown</Name>
          <LanguageSelect languages={['English', 'Hindi', 'Malayalam']} value={lang} onChange={setLang} />
          <Name>Filters</Name>
          <div className="flex gap-2"><Chip on={on} onClick={() => setOn(!on)} icon={Heart}>Saved</Chip><Chip on={!on} onClick={() => setOn(!on)}>Career</Chip></div>
          <Name>How it felt</Name>
          <FeelPicker value={feel} onChange={setFeel} />
          <Name>Breathing pause</Name>
          <Breathe />
        </Section>

        <Section title="Lists and states" file="components/app/ui.jsx">
          <Name>List rows</Name>
          <Rows items={[{ icon: Bell, title: 'Row title', sub: 'A line under it' }, { icon: Receipt, title: 'Another row' }]} />
          <Name>Nothing to show</Name>
          <Empty icon={CalendarDays} text="Nothing booked yet" label="Start a conversation" />
          <Name>Signed out</Name>
          <Empty icon={CircleUser} text="Sign in to see this" label="Sign in" />
          <Name>Loading</Name>
          <Loading />
        </Section>

        <Section title="shadcn buttons" file="components/ui/">
          <div className="flex flex-wrap gap-2"><Button>Default</Button><Button variant="secondary">Secondary</Button><Button variant="outline">Outline</Button><Button variant="ghost">Ghost</Button><Button variant="destructive">Destructive</Button><Button variant="link">Link</Button></div>
          <div className="flex items-center gap-2"><Button size="xs">Extra small</Button><Button size="sm">Small</Button><Button>Default</Button><Button size="lg">Large</Button></div>
          <div className="flex gap-2"><Badge>Default</Badge><Badge variant="secondary">Secondary</Badge><Badge variant="outline">Outline</Badge></div>
        </Section>

        <Section title="shadcn forms and panels" file="components/ui/">
          <Label className="flex flex-col items-stretch gap-2">Your name<Input defaultValue="Asha" /></Label>
          <Textarea placeholder="Write here" aria-label="Message" />
          <Label className="flex items-center gap-3"><Checkbox defaultChecked />Stay anonymous</Label>
          <Card><CardHeader><CardTitle>Card title</CardTitle><CardDescription>A line under it</CardDescription></CardHeader><CardContent>A card holds one thing</CardContent></Card>
          <Card><CardContent className="flex justify-center"><Calendar mode="single" selected={date} onSelect={setDate} /></CardContent></Card>
          <Accordion><AccordionItem value="a"><AccordionTrigger>A question</AccordionTrigger><AccordionContent>The answer, in a sentence or two</AccordionContent></AccordionItem></Accordion>
          <Button variant="outline" onClick={() => toast('Saved')}>Show a message</Button>
        </Section>
      </main>
      {/* The real panel; confirming here books nothing */}
      <ConfirmSheet sample pick={pick} onClose={() => setPick(null)} />
    </>
  );
}
