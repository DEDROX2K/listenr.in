'use client';
// Who can hear you soonest, narrowed by topic and language
import { useEffect, useState } from 'react';
import { Clock, Heart, LifeBuoy, Users } from 'lucide-react';
import { toast } from 'sonner';
import { Chip, LanguageSelect } from '@/components/app/parts';
import { buttonVariants } from '@/components/ui/button';
import { ConfirmSheet, ListenerCard } from '@/components/app/listener-card';
import { Body, Empty, Header, Loading } from '@/components/app/ui';
import { NOW_MINUTES, inWords, minutesUntil, useListeners } from '@/lib/use';
import { cn } from '@/lib/utils';

export default function Listeners() {
  const { list, error } = useListeners();
  const [topics, setTopics] = useState([]);
  const [lang, setLang] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [favs, setFavs] = useState([]);
  const [pick, setPick] = useState(null);
  const [, tick] = useState(0);
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.get('open')) return location.replace(`/listener?id=${encodeURIComponent(q.get('open'))}`); // older links
    if (q.get('topic')) setTopics([q.get('topic')]);
    try { setFavs(JSON.parse(localStorage.getItem('listenr-favs') || '[]')); } catch {}
    const t = setInterval(() => tick(n => n + 1), 60000);
    return () => clearInterval(t);
  }, []);

  const save = l => {
    const on = !favs.includes(l.id);
    const next = on ? [...favs, l.id] : favs.filter(x => x !== l.id);
    setFavs(next);
    localStorage.setItem('listenr-favs', JSON.stringify(next));
    toast(on ? `${l.rawName.split(' ')[0]} saved` : `Removed ${l.rawName.split(' ')[0]}`);
  };
  const unique = key => [...new Set((list || []).flatMap(l => l[key] || []))];
  const soon = l => l.free && minutesUntil(l.free) <= NOW_MINUTES;
  const shown = (list || [])
    .filter(l => (!topics.length || l.topics?.some(t => topics.includes(t))) && (!lang || l.langs?.includes(lang)) && (!savedOnly || favs.includes(l.id)))
    .sort((a, b) => (a.free?.getTime() ?? Infinity) - (b.free?.getTime() ?? Infinity));
  const now = shown.filter(soon), later = shown.filter(l => !soon(l));
  const cards = items => (
    <ul className="grid gap-3 md:grid-cols-2">
      {items.map(l => <li key={l.id}><ListenerCard l={l} now={soon(l)} slot={l.slots[0]} saved={favs.includes(l.id)} onSave={() => save(l)} onBook={setPick}
        status={soon(l) ? 'Available' : l.free ? <>Next free in <b className="font-medium">{inWords(l.free)}</b></> : 'No times yet'} /></li>)}
    </ul>
  );

  return (
    <>
      <Header bell back="/app" title="Available listeners" sub={now.length ? 'These listeners can hear you right now' : 'Here is who can hear you soonest'} />
      <Body className="md:max-w-3xl">
        <div className="flex gap-2">
          {unique('langs').length > 1 && (
            <LanguageSelect languages={unique('langs').sort()} value={lang} onChange={setLang} />
          )}
          <a href="/schedule" className={cn(buttonVariants({ variant: 'outline' }), 'ml-auto')}><Clock className="size-4" />Pick a time</a>
        </div>
        <div role="group" aria-label="What is it about?" className="flex flex-wrap gap-2">
          <Chip on={savedOnly} onClick={() => setSavedOnly(!savedOnly)} icon={Heart}>Saved</Chip>
          {unique('topics').map(t => <Chip key={t} on={topics.includes(t)} onClick={() => setTopics(topics.includes(t) ? topics.filter(x => x !== t) : [...topics, t])}>{t}</Chip>)}
        </div>
        {error ? <Empty text="We couldn’t reach the booking system. Reload to try again" /> : !list ? <Loading /> : !shown.length ? <Empty icon={Users} text="No one matches that. Try fewer topics" /> : <>
          {now.length > 0 && cards(now)}
          {later.length > 0 && <><h2 className="mt-2 text-sm font-medium text-muted-foreground">{now.length ? 'Free later' : 'No one is free this minute'}</h2>{cards(later)}</>}
        </>}
        <p className="flex gap-3 text-sm text-muted-foreground"><LifeBuoy className="size-5 shrink-0 text-ring" /><span>Not an emergency service. In crisis, call <a className="underline" href="tel:112">112</a> or Tele-MANAS <a className="underline" href="tel:14416">14416</a></span></p>
      </Body>
      <ConfirmSheet pick={pick} onClose={() => setPick(null)} />
    </>
  );
}
