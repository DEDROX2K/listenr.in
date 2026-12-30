'use client';
// A curved strip of hours you drag to choose a start time. Green marks the free ones
import { useEffect, useRef, useState } from 'react';

const PX = 62;        // pixels per hour along the dial
const CURVE = 0.0005; // how much the dial bends
const BASE = 122;

// starts and value are hours of the day, such as 17.5 for half past five
export function TimeDial({ starts, value, length, onChange, label }) {
  const box = useRef(null);
  const drag = useRef(null);
  const [w, setW] = useState(0);
  const [dragged, setDragged] = useState(null); // where the dial is while dragging
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => setW(e.contentRect.width));
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);

  const pos = dragged ?? value, cx = w / 2;
  const x = h => cx + (h - pos) * PX;
  const y = at => BASE + CURVE * (at - cx) ** 2;
  const path = (a, b) => {
    a = Math.max(a, -20); b = Math.min(b, w + 20);
    if (b <= a) return '';
    let d = `M${a} ${y(a)}`;
    for (let at = a + 6; at < b; at += 6) d += `L${at} ${y(at)}`;
    return d + `L${b} ${y(b)}`;
  };
  const nearest = h => (starts.length ? starts.reduce((a, b) => (Math.abs(b - h) < Math.abs(a - h) ? b : a)) : h);
  const at = e => Math.min(24, Math.max(0, drag.current.pos - (e.clientX - drag.current.x) / PX));
  const release = e => {
    if (!drag.current) return;
    // A tap jumps to the hour under the finger
    const rect = box.current.getBoundingClientRect();
    const to = drag.current.moved ? at(e) : pos + (e.clientX - rect.left - rect.width / 2) / PX;
    drag.current = null;
    setDragged(null);
    onChange(nearest(to));
  };
  const key = e => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || !starts.length) return;
    e.preventDefault();
    onChange(starts[Math.min(starts.length - 1, Math.max(0, starts.indexOf(value) + step))]);
  };

  return (
    <div ref={box} role="slider" tabIndex={0} aria-label="Start time" aria-valuemin={0} aria-valuemax={24} aria-valuenow={value} aria-valuetext={label}
      className="relative h-44 cursor-grab touch-pan-y select-none overflow-hidden rounded-xl active:cursor-grabbing" onKeyDown={key}
      onPointerDown={e => { drag.current = { x: e.clientX, pos, moved: false }; e.currentTarget.setPointerCapture(e.pointerId); }}
      onPointerMove={e => { if (!drag.current) return; if (Math.abs(e.clientX - drag.current.x) > 4) drag.current.moved = true; setDragged(at(e)); }}
      onPointerUp={release} onPointerCancel={release}>
      {w > 0 && <>
        <svg aria-hidden="true" className="absolute inset-0 size-full fill-none" strokeLinecap="round">
          <path d={path(-20, w + 20)} className="stroke-border" strokeWidth="6" />
          {starts.map(s => <path key={s} d={path(x(s), x(s + 0.5))} className="stroke-success/60" strokeWidth="6" />)}
          {starts.includes(value) && <path d={path(cx, x(pos + length))} className="stroke-primary" strokeWidth="8" />}
          <circle cx={cx} cy={BASE} r="13" className="fill-card stroke-primary" strokeWidth="5" />
        </svg>
        {Array.from({ length: 25 }, (_, h) => (
          <span key={h} aria-hidden="true" className={`absolute top-0 left-0 w-10 -ml-5 text-center text-lg ${Math.abs(h - pos) < 0.5 ? 'font-medium' : 'text-muted-foreground'}`}
            style={{ transform: `translate(${x(h)}px, ${y(x(h)) - 66}px)`, opacity: Math.max(0, 1 - Math.abs(x(h) - cx) / (w * 0.7)) }}>
            {h % 12 || 12}<small className="block text-xs">{h % 24 < 12 ? 'am' : 'pm'}</small>
          </span>
        ))}
      </>}
      <p className="absolute inset-x-0 bottom-0 text-center text-xs text-muted-foreground">Drag to choose your time. Green is free</p>
    </div>
  );
}
