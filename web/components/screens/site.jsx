'use client';
// The front page for visitors
import { useEffect, useState } from 'react';
import { CalendarCheck, Smile, Users, Wind } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { isSignedIn } from '@/lib/wix';

const STEPS = [
  ['Pick a time', 'Choose a slot from the calendar that feels right. Tonight, or next week.'],
  ['Choose your listener', 'See who is free, or take whoever is free soonest.'],
  ['Feel heard', 'Join a private call and let some of the weight off your shoulders.'],
];
const FEATURES = [
  [Users, 'See who is free', 'Listeners and their open times, in one list.'],
  [CalendarCheck, 'Book in a few taps', '45 minutes, online, at a time that suits you.'],
  [Wind, 'Settle before you talk', 'A short breathing pause while you wait.'],
  [Smile, 'Notice how you feel', 'A quick check-in after each call, kept on your phone.'],
];
const IS = ['A space where you do most of the talking', 'Someone listening without interrupting or judging', 'As many or as few sessions as you want'];
const ISNT = ['Therapy, diagnosis or treatment', 'Advice, or someone telling you what to do', 'An emergency service. In crisis, call 112 or Tele-MANAS 14416'];
const MANIFESTO = [
  'We live in a world where everyone has something to say, but finding someone who will simply listen is becoming harder than it should be.',
  'We’re constantly expected to keep up, make decisions, hold things together and get on with life. We learn to put difficult feelings aside, convince ourselves that things aren’t so bad, or wait until we have the right words to explain what’s going on.',
  'Sometimes, we don’t even know what’s wrong. We just know that something feels heavy.',
  'And sometimes, we don’t need advice. We don’t need someone to tell us what to do, compare our experiences with theirs, or remind us to look on the bright side.',
  'We just need someone to listen.',
  'That’s why we exist.',
  'We believe that being heard shouldn’t depend on who you know, how well you communicate, or whether your problems seem big enough to deserve attention.',
  'You don’t have to pretend you’re okay here. You don’t have to make sense. You don’t have to arrive with a plan or leave with an answer.',
  'You can talk about your career, your relationships, your worries, the things you haven’t told anyone, or absolutely nothing in particular.',
  'We’ll make the space for it.',
];
const FAQS = [
  ['What does a session feel like?', 'You do most of the talking. Your listener doesn’t interrupt with advice or their own stories; they help you untangle your thoughts, so you leave clearer and lighter.'],
  ['How many sessions do I need?', 'As many or as few as you like. Many people book one when something feels heavy.'],
  ['Are sessions confidential?', 'Yes. Calls are private and never recorded, and you can stay anonymous.'],
  ['What if I’m in crisis?', 'Listenr isn’t an emergency service. Please call 112, or Tele-MANAS on 14416, any time.'],
  ['How is it different from therapy?', 'Listening sessions don’t diagnose or treat. They give you room to be heard. If you need therapy, a listener can gently say so.'],
];

const H2 = ({ children }) => <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{children}</h2>;
const Tiles = ({ items, className }) => (
  <ul className={`grid gap-3 ${className}`}>
    {items.map(([Icon, title, text]) => <li key={title}><Card className="h-full"><CardHeader><Icon className="mb-2 size-5 text-muted-foreground" /><CardTitle>{title}</CardTitle><CardDescription>{text}</CardDescription></CardHeader></Card></li>)}
  </ul>
);

export default function Site() {
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { isSignedIn().then(setSignedIn).catch(console.error); }, []);
  const start = signedIn ? '/app' : '/signin?next=/app';

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-16 px-5 pb-12">
      <nav aria-label="Main" className="flex items-center gap-6 py-4 text-sm">
        <a href="/" className="text-base font-semibold">Listenr</a>
        <div className="ml-auto hidden gap-6 text-muted-foreground md:flex"><a href="#how">How it works</a><a href="#manifesto">Manifesto</a><a href="#faq">FAQ</a></div>
        <a href={start} className={buttonVariants({ variant: 'outline', className: 'ml-auto md:ml-0' })}>{signedIn ? 'Open app' : 'Sign in'}</a>
      </nav>

      <header className="flex flex-col items-center gap-4 py-10 text-center">
        <h1 className="text-4xl font-semibold tracking-tight text-balance md:text-6xl">Someone to listen, when you need it</h1>
        <p className="max-w-md text-muted-foreground">A safe, judgement-free space to speak your mind and feel a little lighter.</p>
        <div className="flex gap-2">
          <a href={start} className={buttonVariants({ size: 'lg' })}>{signedIn ? 'Open Listenr' : 'Get started'}</a>
          {!signedIn && <a href="/app" className={buttonVariants({ size: 'lg', variant: 'outline' })}>Look around first</a>}
        </div>
      </header>

      <section id="how">
        <ol className="mx-auto flex max-w-md flex-col gap-6">
          {STEPS.map(([title, text], i) => (
            <li key={title} className="flex gap-4">
              <span aria-hidden="true" className="w-5 shrink-0 font-heading text-2xl text-muted-foreground">{i + 1}</span>
              <div><p className="font-medium">{title}</p><p className="text-muted-foreground">{text}</p></div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex flex-col gap-4"><H2>Made for the phone in your hand</H2><Tiles items={FEATURES} className="sm:grid-cols-2" /></section>

      <section aria-label="What a session is, and isn’t" className="grid gap-3 md:grid-cols-2">
        {[['A listening session is', IS], ['It isn’t', ISNT]].map(([title, items]) => (
          <Card key={title}><CardHeader><CardTitle>{title}</CardTitle></CardHeader><CardContent><ul className="list-disc space-y-2 pl-4 text-muted-foreground">{items.map(x => <li key={x}>{x}</li>)}</ul></CardContent></Card>
        ))}
      </section>

      <section id="manifesto" className="mx-auto flex max-w-xl flex-col gap-4 leading-7">
        <p className="text-sm text-muted-foreground">Our manifesto</p>
        <H2>Everyone deserves to be heard</H2>
        {MANIFESTO.map(p => <p key={p}>{p}</p>)}
        <p className="mt-4 text-lg font-medium">Because life is complicated enough. And nobody should have to carry everything on their own.</p>
        <a href={start} className={buttonVariants({ size: 'lg', className: 'self-start' })}>Get started</a>
      </section>

      <section id="faq" className="mx-auto w-full max-w-xl">
        <H2>Questions, answered gently</H2>
        <Accordion className="mt-4">
          {FAQS.map(([q, a]) => <AccordionItem key={q} value={q}><AccordionTrigger>{q}</AccordionTrigger><AccordionContent className="text-muted-foreground">{a}</AccordionContent></AccordionItem>)}
        </Accordion>
      </section>

      <footer className="grid gap-8 border-t pt-8 text-sm md:grid-cols-4">
        <div><p className="text-base font-semibold">Listenr</p><p className="mt-2 text-muted-foreground">Someone to listen, when you need it. A safe, judgement-free space to feel a little lighter.</p></div>
        <ul className="space-y-2"><li className="font-medium">Listenr</li><li><a href="#how">How we work</a></li><li><a href="/listeners">Listeners</a></li><li><a href="#faq">FAQs</a></li><li><a href="/join">Join us as a listener</a></li></ul>
        <ul className="space-y-2"><li className="font-medium">Legal</li><li><a href="/legal?doc=terms">Terms of service</a></li><li><a href="/legal?doc=privacy">Privacy policy</a></li><li><a href="/legal?doc=refunds">Refunds</a></li><li><a href="/legal?doc=disclaimer">Disclaimer</a></li><li><a href="/contact">Contact us</a></li></ul>
        <ul className="space-y-2 text-muted-foreground"><li className="font-medium text-foreground">What we promise</li>{['judgement', 'unsolicited advice', 'pressure to explain yourself', 'expectation to have everything figured out', 'need to pretend you’re doing fine'].map(x => <li key={x}>No {x}</li>)}</ul>
      </footer>
      <p className="-mt-8 text-xs text-muted-foreground">© 2025–26 Listenr · UI prototype. Listeners shown in the app are test ones</p>
    </div>
  );
}
