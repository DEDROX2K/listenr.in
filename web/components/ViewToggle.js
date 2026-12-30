'use client';
// Design review tool, computers only: shows the current page inside a phone-sized frame.
// The frame is a real 390px-wide window, so the page behaves as it would on a phone.
import { useEffect, useRef, useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CSS = `
.vt-stage { position: fixed; inset: 0; z-index: 1000; overflow: hidden; background: var(--muted); }
.vt-phone { position: absolute; left: 50%; top: 50%; width: 390px; height: 844px; border: 10px solid var(--primary); border-radius: 52px; overflow: hidden; background: var(--background); box-shadow: 0 30px 80px rgba(30,35,40,.3); box-sizing: content-box; }
.vt-phone iframe { width: 100%; height: 100%; border: 0; display: block; }
`;

export default function ViewToggle() {
  const [src, setSrc] = useState('');
  const [scale, setScale] = useState(1);
  const [inFrame, setInFrame] = useState(true); // hidden until we know this is the top window
  const frame = useRef(null);

  useEffect(() => setInFrame(window.self !== window.top), []);
  useEffect(() => {
    if (!src) return;
    const fit = () => setScale(Math.min(1, (innerHeight - 32) / 864));
    fit();
    addEventListener('resize', fit);
    document.documentElement.style.overflow = 'hidden';
    return () => { removeEventListener('resize', fit); document.documentElement.style.overflow = ''; };
  }, [src]);

  if (inFrame) return null;

  const toggle = () => {
    if (!src) return setSrc(location.pathname + location.search);
    // Back to the computer view, on whichever page the phone ended up
    let to = '';
    try { const l = frame.current.contentWindow.location; if (l.origin === location.origin) to = l.pathname + l.search; } catch {} // the frame may be on Wix
    if (to && to !== location.pathname + location.search) location.assign(to);
    else setSrc('');
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <Button variant="outline" size="sm" onClick={toggle} className="fixed top-3 left-3 z-[1001] hidden min-[900px]:pointer-fine:inline-flex">
        {src ? <Monitor /> : <Smartphone />}{src ? 'Computer view' : 'Phone view'}
      </Button>
      {src && (
        <div className="vt-stage">
          <div className="vt-phone" style={{ transform: `translate(-50%, -50%) scale(${scale})` }}>
            <iframe ref={frame} src={src} title="Phone view" />
          </div>
        </div>
      )}
    </>
  );
}
