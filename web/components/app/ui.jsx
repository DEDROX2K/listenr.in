'use client';
// The pieces every app screen is built from, on top of shadcn
import { usePathname, useRouter } from 'next/navigation';
import { Bell, CalendarCheck, ChevronLeft, ChevronRight, CircleUser, Clock, House, Users } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Toaster } from '@/components/ui/sonner';
import { initials } from '@/lib/data';
import { signIn } from '@/lib/wix';
import { cn } from '@/lib/utils';

const TABS = [
  ['/app', 'Home', House, ['/app', '/notifications', '/welcome']],
  ['/sessions', 'Bookings', CalendarCheck, ['/sessions', '/booked', '/call', '/after']],
  ['/schedule', 'Pick a time', Clock, ['/schedule']],
  ['/listeners', 'Listeners', Users, ['/listeners', '/listener']],
];

const BARE = ['/welcome', '/signin', '/payment-failed']; // one job each, so no tab bar

export function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  // Plain links move between screens without reloading the whole page
  function go(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    if (url.origin !== location.origin || url.pathname === path) return;
    e.preventDefault();
    router.push(url.pathname + url.search + url.hash);
  }
  return (
    <div className="min-h-svh bg-muted md:pt-20" onClick={go}>
      <div className="relative mx-auto min-h-svh max-w-[480px] bg-background pb-24 md:max-w-4xl md:rounded-t-xl md:pb-16">{children}</div>
      {!BARE.includes(path) && <nav aria-label="App" className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t bg-card px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] md:inset-x-auto md:top-4 md:bottom-auto md:left-1/2 md:-translate-x-1/2 md:gap-1 md:rounded-full md:border md:p-1.5 md:shadow-lg">
        {TABS.map(([href, label, Icon, also]) => {
          const on = also.includes(path);
          return (
            <a key={href} href={href} aria-current={on ? 'page' : undefined}
              className={cn('flex h-12 w-20 flex-col whitespace-nowrap items-center justify-center gap-0.5 rounded-full text-xs text-muted-foreground md:h-10 md:w-auto md:flex-row md:gap-2 md:px-4 md:text-sm', on && 'bg-secondary text-secondary-foreground')}>
              <Icon className="size-5" strokeWidth={1.75} />{label}
            </a>
          );
        })}
      </nav>}
      <Toaster position="top-center" theme="light" />
    </div>
  );
}

const round = buttonVariants({ variant: 'outline', size: 'icon-lg' });

export function Header({ title, sub, back, bell, children }) {
  return (
    <header className="px-5 pt-5 pb-8 md:px-10">
      <div className="flex min-h-9 justify-between">
        {back ? <a href={back} aria-label="Back" className={round} onClick={e => { if (history.length > 1) { e.preventDefault(); history.back(); } }}><ChevronLeft className="size-5" /></a> : <span />}
        {bell && <a href="/notifications" aria-label="Notifications" className={round}><Bell className="size-5" strokeWidth={1.75} /></a>}
      </div>
      {title && <h1 className="mt-6 font-heading text-3xl font-semibold text-balance">{title}</h1>}
      {sub && <p className="mt-1 text-sm text-muted-foreground">{sub}</p>}
      {children}
    </header>
  );
}

export function Body({ className, children }) {
  return <main className={cn('mx-auto flex max-w-2xl flex-col gap-4 px-5', className)}>{children}</main>;
}

export function Label({ children }) {
  return <h2 className="font-sans mt-4 text-sm font-medium text-muted-foreground">{children}</h2>;
}

// live adds the green dot: this listener is free right now
export function Person({ name, className, live }) {
  const avatar = <Avatar className={cn('size-12', className)}><AvatarFallback className="bg-accent font-medium text-accent-foreground">{initials(name)}</AvatarFallback></Avatar>;
  if (!live) return avatar;
  return <span className="relative shrink-0">{avatar}<span role="img" aria-label="Free now" className="absolute right-0.5 bottom-0.5 size-3.5 rounded-full bg-success ring-2 ring-background" /></span>;
}

export function Loading() {
  return <div className="flex flex-col gap-3" aria-label="Loading">{[0, 1, 2].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>;
}

export function Empty({ icon: Icon, text, label, href, onClick }) {
  return (
    <Card><CardContent className="flex flex-col items-center gap-3 py-6 text-center">
      {Icon && <Icon className="size-9 text-ring" strokeWidth={1.5} />}
      <p className="text-muted-foreground">{text}</p>
      {label && (href ? <a href={href} className={buttonVariants({ variant: 'outline' })}>{label}</a> : <button onClick={onClick} className={buttonVariants({ variant: 'outline' })}>{label}</button>)}
    </CardContent></Card>
  );
}

// What to show while sessions load, or when they can't be shown
export function SessionGate({ sessions, children }) {
  if (sessions.status === 'loading') return <Loading />;
  if (sessions.status === 'signin') return <Empty icon={CircleUser} text="Sign in to see this" label="Sign in" onClick={() => signIn(location.pathname + location.search)} />;
  if (sessions.status === 'error') return <Empty text="We couldn’t reach the booking system. Reload to try again" />;
  return children;
}

// A card of tappable rows
export function Rows({ items }) {
  return (
    <Card className="py-1"><ul className="divide-y">
      {items.map(({ id, icon: Icon, title, sub, href, onClick, trail }, i) => {
        const inner = <>
          {Icon && <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.75} />}
          <span className="min-w-0 flex-1 text-left"><span className="block font-medium">{title}</span>{sub && <span className="block text-sm text-muted-foreground">{sub}</span>}</span>
          {trail ?? <ChevronRight className="size-4 shrink-0 text-muted-foreground" />}
        </>;
        const cls = 'flex min-h-14 w-full items-center gap-4 px-5 py-3 text-base';
        return <li key={id ?? i}>{href ? <a href={href} className={cls}>{inner}</a> : onClick ? <button onClick={onClick} className={cls}>{inner}</button> : <div className={cls}>{inner}</div>}</li>;
      })}
    </ul></Card>
  );
}
