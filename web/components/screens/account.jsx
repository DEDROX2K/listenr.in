'use client';
// Getting in and managing the account
import { useEffect, useState } from 'react';
import { CircleAlert, CircleUser, Ear, HandHeart, Info } from 'lucide-react';
import { toast } from 'sonner';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label as FieldLabel } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Body, Empty, Header, Label, Loading } from '@/components/app/ui';
import { currentMember, isSignedIn, signIn, updateProfile } from '@/lib/wix';

const notYet = message => e => { e.preventDefault(); toast(message); };
const Field = ({ label, children }) => <FieldLabel className="flex flex-col items-stretch gap-2">{label}{children}</FieldLabel>;

export function Notice({ icon: Icon, title, text, children }) {
  return (
    <main className="mx-auto flex min-h-svh max-w-sm flex-col items-center justify-center gap-3 px-6 text-center">
      <Icon className="size-12 text-primary" strokeWidth={1.5} />
      <h1 className="font-heading text-2xl font-semibold">{title}</h1>
      <p className="text-muted-foreground">{text}</p>
      {children}
    </main>
  );
}

export function SignIn() {
  const go = () => {
    const next = new URLSearchParams(location.search).get('next');
    signIn(next?.startsWith('/') && !next.startsWith('//') ? next : '/app'); // only ever back to this site
  };
  return (
    <Notice icon={CircleUser} title="Sign in to Listenr" text="Your sessions are saved to your account">
      <Button size="lg" className="mt-2 w-full" onClick={go}>Continue</Button>
      <a href="/app" className={buttonVariants({ variant: 'outline', className: 'w-full' })}>Continue without signing in</a>
      <p className="text-xs text-muted-foreground">By continuing you agree to our <a className="underline" href="/legal?doc=terms">terms</a> and <a className="underline" href="/legal?doc=privacy">privacy policy</a></p>
      <a href="/" className="text-sm text-muted-foreground underline">About Listenr</a>
    </Notice>
  );
}

export function PaymentFailed() {
  return (
    <Notice icon={CircleAlert} title="That payment didn’t go through" text="Your time isn’t booked yet. You can try again">
      <a href="/schedule" className={buttonVariants({ size: 'lg', className: 'w-full' })}>Try again</a>
      <a href="/contact" className="text-sm underline">Contact us</a>
    </Notice>
  );
}

const SLIDES = [
  [Ear, 'A space to be heard', 'You talk. A listener listens, without judging or rushing you'],
  [Info, 'It isn’t therapy', 'No diagnosis or treatment, and not for emergencies. In a crisis call 112 or Tele-MANAS 14416'],
  [HandHeart, 'Go at your pace', 'Share only what you want to. There’s nothing to prepare'],
];

export function Welcome() {
  const [i, setI] = useState(0);
  useEffect(() => localStorage.setItem('listenr-welcomed', '1'), []); // seen once is enough
  const [Icon, title, text] = SLIDES[i];
  return (
    <>
      <Header title="Welcome to Listenr" sub="Three things before you start" />
      <Body>
        <Card><CardContent className="flex min-h-56 flex-col items-center justify-center gap-3 text-center">
          <Icon className="size-14 text-primary" strokeWidth={1.25} /><h2 className="font-heading text-xl font-semibold">{title}</h2><p>{text}</p>
        </CardContent></Card>
        <div className="flex justify-center gap-1.5" aria-hidden="true">{SLIDES.map((_, n) => <span key={n} className={`size-2 rounded-full ${n === i ? 'bg-primary' : 'bg-border'}`} />)}</div>
        <Button size="lg" onClick={() => (i === SLIDES.length - 1 ? location.assign('/app') : setI(i + 1))}>{i === SLIDES.length - 1 ? 'Get started' : 'Next'}</Button>
        <a href="/app" className={buttonVariants({ variant: 'ghost' })}>Skip</a>
      </Body>
    </>
  );
}

export function Profile() {
  const [state, setState] = useState(null); // null while loading, then { member } or { member: null }
  useEffect(() => {
    (async () => {
      if (new URLSearchParams(location.search).has('sample')) return setState({ sample: true, member: { loginEmail: 'riya@example.com', contact: { firstName: 'Riya', lastName: 'Shah' }, profile: { nickname: 'Riya' } } });
      setState({ member: (await isSignedIn()) ? await currentMember() : null });
    })().catch(e => { console.error(e); setState({ member: null }); });
  }, []);
  const m = state?.member;
  async function save(e) {
    e.preventDefault();
    if (state.sample) return toast('Sample: nothing was saved');
    const f = Object.fromEntries(new FormData(e.currentTarget));
    try {
      await updateProfile(m._id, { firstName: f.firstName.trim(), lastName: f.lastName.trim(), nickname: f.nickname.trim() });
      toast('Saved');
    } catch (error) {
      console.error(error);
      toast('Couldn’t save. Try again');
    }
  }
  return (
    <>
      <Header back="/me" title="Edit profile" sub="How we address you" />
      <Body>
        {!state ? <Loading /> : !m ? <Empty icon={CircleUser} text="Sign in to see this" label="Sign in" onClick={() => signIn('/profile')} /> : (
          <form className="flex flex-col gap-4" onSubmit={save}>
            <Card><CardContent className="flex flex-col gap-4">
              <Field label="First name"><Input name="firstName" autoComplete="given-name" required defaultValue={m.contact?.firstName || ''} /></Field>
              <Field label="Last name"><Input name="lastName" autoComplete="family-name" defaultValue={m.contact?.lastName || ''} /></Field>
              <Field label="Nickname"><Input name="nickname" autoComplete="nickname" defaultValue={m.profile?.nickname || ''} /></Field>
              <Field label="Email"><Input type="email" disabled defaultValue={m.loginEmail || ''} /></Field>
            </CardContent></Card>
            <Button size="lg" type="submit" size="lg">Save</Button>
            <p className="text-center text-sm text-muted-foreground">To change your email, <a className="underline" href="/contact">contact us</a></p>
          </form>
        )}
      </Body>
    </>
  );
}

export function Delete() {
  const [sure, setSure] = useState(false);
  return (
    <>
      <Header back="/me" title="Delete account" sub="We’re sorry to see you go" />
      <Body>
        <Card><CardContent className="flex flex-col gap-1">
          <p className="font-medium">What gets removed</p><p>Your profile, sign in and saved details</p>
          <p className="mt-3 font-medium">What may be kept</p><p>Payment records, for as long as the law requires</p>
        </CardContent></Card>
        <FieldLabel className="flex items-center gap-3"><Checkbox checked={sure} onCheckedChange={setSure} />I understand this can’t be undone</FieldLabel>
        <Button variant="destructive" disabled={!sure} onClick={notYet('Deleting isn’t set up yet. Nothing was removed')}>Delete my account</Button>
        <a href="/me" className={buttonVariants({ variant: 'outline' })}>Keep my account</a>
      </Body>
    </>
  );
}

export function Join() {
  return (
    <>
      <Header back="/" title="Join as a listener" sub="Be the person who listens" />
      <Body>
        <Card><CardContent>We look for patient, kind people who can hold back advice and let someone talk. <mark>Training, pay and hours to add</mark></CardContent></Card>
        <Label>Apply</Label>
        <form className="flex flex-col gap-4" onSubmit={notYet('Applications aren’t set up yet')}>
          <Field label="Your name"><Input name="name" autoComplete="name" required className="bg-card" /></Field>
          <Field label="Email"><Input name="email" type="email" autoComplete="email" required className="bg-card" /></Field>
          <Field label="Phone"><Input name="phone" type="tel" autoComplete="tel" className="bg-card" /></Field>
          <Field label="Languages you’re comfortable in"><Input name="languages" required className="bg-card" /></Field>
          <Field label="Why do you want to listen?"><Textarea name="why" required className="bg-card" /></Field>
          <Button size="lg" type="submit" size="lg">Send application</Button>
        </form>
      </Body>
    </>
  );
}
