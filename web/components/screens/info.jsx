'use client';
// Legal, contact and help
import { FileText, Info, Lock, Mail, MessageCircle, Receipt } from 'lucide-react';
import { toast } from 'sonner';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Body, Header, Label, Rows } from '@/components/app/ui';
import { useQuery } from '@/lib/use';

const DOCS = {
  terms: { title: 'Terms of service', body: <>
    <div className="rounded-xl bg-accent p-4"><b className="block">In short</b>Listenr gives you a private session with someone trained to listen. It is not therapy. Be kind, book honestly and we will do the same.</div>
    <h2>Who we are</h2>
    <p>Listenr is run by <mark>registered business name and address</mark>.</p>
    <h2>Who can use Listenr</h2>
    <p>You must be at least <mark>18, to confirm</mark> years old to book a session.</p>
    <h2>What a session is</h2>
    <p>A scheduled call where a listener gives you space to talk. Listeners do not diagnose, treat or give professional advice.</p>
    <h2>Booking and payment</h2>
    <p>You pick a free time and pay when you book. The price is shown before you pay.</p>
    <h2>How to behave</h2>
    <ul>
    <li>No abuse, threats or sexual content towards a listener.</li>
    <li>Do not record a call.</li>
    <li>A listener may end a call that breaks these rules.</li>
    </ul>
    <h2>Ending your account</h2>
    <p>You can ask us to delete your account at any time.</p>
    </> },
  privacy: { title: 'Privacy policy', body: <>
    <div className="rounded-xl bg-accent p-4"><b className="block">In short</b>We keep only what we need to run your booking. We do not sell it.</div>
    <h2>What we collect</h2>
    <ul>
    <li>Your name, email and phone number, as you enter them when booking.</li>
    <li>Which sessions you booked, and when.</li>
    <li>Payment confirmation. Card and UPI details stay with the payment company.</li>
    </ul>
    <h2>Who helps us run Listenr</h2>
    <p>Wix handles bookings, accounts, payments and emails. <mark>Google Meet or Zoom</mark> carries the call.</p>
    <h2>Your calls</h2>
    <p>We do not record calls. <mark>confirm with call provider settings</mark></p>
    <h2>When we may share</h2>
    <p>Only if the law requires it, or if someone's life may be at risk. <mark>lawyer to confirm wording</mark></p>
    <h2>Your choices</h2>
    <p>Ask to see, correct or delete your information by writing to <mark>privacy email</mark>.</p>
    </> },
  refunds: { title: 'Refunds and cancellations', body: <>
    <div className="rounded-xl bg-accent p-4"><b className="block">In short</b>Cancel early enough and you get your money back.</div>
    <h2>If you cancel</h2>
    <p>Cancel at least <mark>number of hours</mark> before your session for a full refund. Later than that: <mark>what happens</mark>.</p>
    <h2>If we cancel or miss it</h2>
    <p>You get a full refund or a new time, whichever you prefer.</p>
    <h2>If the call did not work</h2>
    <p>Write to us within <mark>number of days</mark> and we will look at it.</p>
    <h2>How refunds arrive</h2>
    <p>Money returns the way you paid, usually within <mark>number of days</mark>.</p>
    </> },
  disclaimer: { title: 'Disclaimer', body: <>
    <div className="rounded-xl bg-accent p-4"><b className="block">In short</b>Listenr is not therapy and not an emergency service.</div>
    <h2>Not medical care</h2>
    <p>Listeners are not acting as doctors, psychologists or counsellors. A session does not replace professional help.</p>
    <h2>In a crisis</h2>
    <p>If you or someone else is in danger, call <a className="underline" href="tel:112">112</a>. For mental health support at any hour, call Tele-MANAS on <a className="underline" href="tel:14416">14416</a>.</p>
    </> },
};
const ICONS = { terms: FileText, privacy: Lock, refunds: Receipt, disclaimer: Info };

export function Legal() {
  const q = useQuery();
  const id = DOCS[q?.get('doc')] ? q.get('doc') : 'terms';
  return (
    <>
      <Header back="/me" title={DOCS[id].title} sub="Draft, not yet dated" />
      <Body>
        <nav aria-label="Documents" className="flex flex-wrap gap-2">
          {Object.keys(DOCS).map(k => { const Icon = ICONS[k]; return <a key={k} href={`/legal?doc=${k}`} aria-current={k === id ? 'page' : undefined} className={buttonVariants({ size: 'sm', variant: k === id ? 'default' : 'outline' })}><Icon className="size-4" />{k[0].toUpperCase() + k.slice(1)}</a>; })}
        </nav>
        <article className="flex flex-col gap-3 [&_h2]:mt-3 [&_h2]:font-heading [&_h2]:text-xl [&_ul]:list-disc [&_ul]:pl-5">{DOCS[id].body}</article>
        <p className="text-sm text-muted-foreground">Draft wording for design. Highlighted parts are still to be decided, and a lawyer should check all of it before launch.</p>
        <a href="/contact" className={buttonVariants({ variant: 'outline' })}>Ask us about this</a>
      </Body>
    </>
  );
}

export function Contact() {
  return (
    <>
      <Header back="/me" title="Contact us" sub="A real person reads every message" />
      <Body>
        <Rows items={[
          { icon: Mail, title: 'Email', sub: 'Support email to add' },
          { icon: MessageCircle, title: 'WhatsApp', sub: 'Number and hours to add' },
          { icon: Receipt, title: 'Refunds', sub: 'How cancelling works', href: '/legal?doc=refunds' },
        ]} />
        <Card className="bg-accent"><CardContent><p className="font-medium">Need help right now?</p><p className="text-sm">We can’t answer urgent messages. Call <a className="underline" href="tel:112">112</a>, or Tele-MANAS on <a className="underline" href="tel:14416">14416</a>, any time.</p></CardContent></Card>
        <Label>Write to us</Label>
        {/* Nowhere to send messages yet, so say so and keep what was typed */}
        <form className="flex flex-col gap-3" onSubmit={e => { e.preventDefault(); toast('Sending isn’t set up yet'); }}>
          <Input type="email" name="email" autoComplete="email" required aria-label="Your email" placeholder="Your email" className="bg-card" />
          <Textarea name="message" required aria-label="Message" placeholder="Tell us what happened" className="bg-card" />
          <Button size="lg" type="submit" size="lg">Send</Button>
        </form>
      </Body>
    </>
  );
}

const FAQS = [
  ['What does a session feel like?', 'You do most of the talking. Your listener doesn’t interrupt with advice or their own stories; they help you untangle your thoughts.'],
  ['How many sessions do I need?', 'As many or as few as you like.'],
  ['How is it different from therapy?', 'Listening sessions don’t diagnose or treat. They give you room to be heard.'],
  ['How do I join my call?', 'Open Bookings and choose your session. The Join button works from 10 minutes before the start.'],
  ['Can I cancel?', 'Open the session in Bookings. The refund rules explain what you get back.'],
  ['What if I’m in crisis?', 'Listenr isn’t an emergency service. Call 112, or Tele-MANAS on 14416, any time.'],
];

export function Help() {
  return (
    <>
      <Header back="/me" title="Help and FAQs" sub="Questions, answered gently" />
      <Body>
        <Accordion className="rounded-xl border bg-card px-5">
          {FAQS.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger className="text-base">{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}
        </Accordion>
        <a href="/contact" className={buttonVariants({ variant: 'outline' })}>Still stuck? Contact us</a>
      </Body>
    </>
  );
}
