'use client';
import { useEffect, useState } from 'react';
import { CircleHelp, FileText, Heart, LifeBuoy, Mail, Pencil, Phone, Receipt, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Body, Header, Label, Person, Rows } from '@/components/app/ui';
import { useSessions } from '@/lib/use';
import { currentMember, signIn, signOut } from '@/lib/wix';

export default function Me() {
  const sessions = useSessions();
  const [member, setMember] = useState(undefined);
  const [saved, setSaved] = useState(0);
  const [arm, setArm] = useState(false);
  useEffect(() => {
    try { setSaved(JSON.parse(localStorage.getItem('listenr-favs') || '[]').length); } catch {}
    currentMember().then(setMember).catch(e => { console.error(e); setMember(null); });
  }, []);
  const name = member?.contact?.firstName || member?.profile?.nickname || (member ? 'You' : 'Guest');
  const done = sessions.list.filter(s => s.status === 'done').length;

  return (
    <>
      <Header bell>
        <div className="mt-6 flex items-center gap-4">
          <Person name={name} className="size-16 text-lg" />
          <div className="flex-1"><h1 className="font-heading text-3xl font-semibold">{name}</h1><p className="text-sm">Your account</p></div>
          {member && <a href="/profile" className={buttonVariants({ variant: 'outline', size: 'sm' })}><Pencil className="size-4" />Edit</a>}
        </div>
      </Header>
      <Body>
        <div className="flex gap-2"><Badge variant="outline" className="h-8 bg-card px-3">{done} calls done</Badge><Badge variant="outline" className="h-8 bg-card px-3">{saved} saved</Badge></div>
        <Label>Yours</Label>
        <Rows items={[
          { icon: Heart, title: 'Saved listeners', sub: saved ? `${saved} saved` : 'None yet', href: '/listeners' },
          { icon: Receipt, title: 'Receipts', href: '/receipts' },
          { icon: Trash2, title: 'Clear how-you-felt notes', sub: 'Kept only on this phone', onClick: () => { localStorage.removeItem('listenr-feels'); toast('Cleared from this phone'); } },
        ]} />
        <Label>Help</Label>
        <Rows items={[
          { icon: LifeBuoy, title: 'Tele-MANAS 14416', sub: 'Mental health support, free, any time', href: 'tel:14416', trail: <Phone className="size-4 text-muted-foreground" /> },
          { icon: Phone, title: 'Emergency 112', href: 'tel:112' },
          { icon: CircleHelp, title: 'Help and FAQs', href: '/help' },
          { icon: Mail, title: 'Contact us', href: '/contact' },
          { icon: FileText, title: 'Terms, privacy and disclaimer', href: '/legal' },
        ]} />
        {member !== undefined && (member
          ? <Button size="lg" variant="outline" className="mt-4" onClick={() => (arm ? signOut() : setArm(true))}>{arm ? 'Tap again to log out' : 'Log out'}</Button>
          : <Button size="lg" variant="outline" className="mt-4" onClick={() => signIn('/me')}>Sign in</Button>)}
        <a href="/delete" className="text-center text-sm text-muted-foreground underline">Delete account</a>
      </Body>
    </>
  );
}
