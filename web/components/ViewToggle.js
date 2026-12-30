'use client';
// Design review tool, computers only: shows the current page inside a phone-sized frame.
// The frame is a real 390px-wide window, so the page behaves as it would on a phone.
import { useEffect, useRef, useState } from 'react';

const CSS = `
.vt-btn { position: fixed; z-index: 1001; top: 12px; left: 12px; display: none; align-items: center; gap: 8px; height: 40px; padding: 0 16px; border: 1px solid #e7e2da; border-radius: 999px; background: #fff; color: #253038; font: 700 13px/1 "Atkinson Hyperlegible Next", system-ui, sans-serif; box-shadow: 0 4px 16px rgba(40,45,40,.16); cursor: pointer; }
.vt-btn i { font-size: 18px; color: #3b6b4a; }
@media (min-width: 900px) and (hover: hover) and (pointer: fine) { .vt-btn { display: inline-flex; } }
.vt-stage { position: fixed; inset: 0; z-index: 1000; overflow: hidden; background: #e9e4dc; }
.vt-phone { position: absolute; left: 50%; top: 50%; width: 390px; height: 844px; border: 10px solid #1f2528; border-radius: 52px; overflow: hidden; background: #fbf6f0; box-shadow: 0 30px 80px rgba(30,35,40,.3); box-sizing: content-box; }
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
      <button className="vt-btn" onClick={toggle}>
        <i className={`ph ph-${src ? 'desktop' : 'device-mobile'}`} aria-hidden="true" />
        {src ? 'Computer view' : 'Phone view'}
      </button>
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
