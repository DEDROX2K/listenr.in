// Behaviour for the desktop screen, ported from docs/LISTENR-desktop.html

export default function init() {
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  addEventListener('keydown', e => { if (e.key === 'Tab') document.documentElement.classList.add('kbd'); });
  addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'));

  // Damped scrolling, and in-page links that glide
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9, smoothWheel: true });
    requestAnimationFrame(function raf(t) { lenis.raf(t); requestAnimationFrame(raf); });
  }
  // In-page links glide; bare "#" links are prototype placeholders and stay put
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = a.getAttribute('href'); const t = id.length > 1 && document.querySelector(id);
    if (t) lenis ? lenis.scrollTo(t, { offset: -90, duration: 1.8, easing: x => 1 - Math.pow(1 - x, 4) }) : t.scrollIntoView();
  });

  // Nav turns solid once past the hero
  const nav = document.getElementById('nav');
  new IntersectionObserver(([e]) => nav.classList.toggle('solid', !e.isIntersecting), { rootMargin: '-90px 0px 0px 0px' })
    .observe(document.querySelector('.hero'));

  // Reveals, staggered in groups
  document.querySelectorAll('[data-stagger]').forEach(g => [...g.children].forEach((el, i) => el.style.setProperty('--i', i)));
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  const watch = () => document.querySelectorAll('.reveal:not(.in)').forEach(el => io.observe(el));

  // Faint stars and the odd shooting star in the dusk skies
  document.querySelectorAll('[data-sky]').forEach(host => {
    const sky = document.createElement('div'); sky.className = 'sky'; sky.setAttribute('aria-hidden', 'true');
    const rnd = (a, b) => a + Math.random() * (b - a);
    for (let i = 0; i < 22; i++) {
      const s = document.createElement('span'); s.className = 'star';
      s.style.cssText = `left:${rnd(2, 98)}%;top:${rnd(4, 60)}%;--s:${rnd(1.2, 2.6).toFixed(1)}px;--o:${rnd(.45, .85).toFixed(2)};--t:${rnd(7, 15).toFixed(1)}s;--delay:${(-rnd(0, 15)).toFixed(1)}s`;
      sky.appendChild(s);
    }
    host.prepend(sky);
    if (reduceMotion) return;
    (function shoot() {
      setTimeout(() => {
        const r = host.getBoundingClientRect();
        if (!document.hidden && r.bottom > 0 && r.top < innerHeight) {
          const st = document.createElement('span'); st.className = 'shoot';
          const ang = rnd(18, 30), dist = rnd(160, 260);
          st.style.left = rnd(30, 92) + '%'; st.style.top = rnd(4, 30) + '%';
          sky.appendChild(st);
          st.animate([
            { opacity: 0, transform: `rotate(${ang + 180}deg) translateX(0) scaleX(.3)` },
            { opacity: .9, offset: .25 },
            { opacity: 0, transform: `rotate(${ang + 180}deg) translateX(${dist}px) scaleX(1)` },
          ], { duration: rnd(700, 950), easing: 'cubic-bezier(.3, 0, .6, 1)' });
          setTimeout(() => st.remove(), 1000);
        }
        shoot();
      }, rnd(6000, 13000));
    })();
  });

  // Stories: one card glides along every few seconds, looping through trailing clones.
  // The centre card is lit; it pauses while you hover, and you can swipe or pick a dot.
  const track = document.getElementById('track');
  const carousel = document.getElementById('carousel');
  const cdots = document.getElementById('cdots');
  const originals = [...track.children];
  const N = originals.length;
  originals.slice(0, 3).forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); track.appendChild(k); });
  const cardsAll = [...track.children];
  const perView = () => innerWidth > 980 ? 3 : innerWidth > 640 ? 2 : 1;
  cdots.innerHTML = originals.map((_, i) => `<button role="tab" aria-label="Story ${i + 1}"></button>`).join('');
  let idx = 0, autoT = null;
  function place(instant) {
    if (instant) track.classList.add('instant');
    track.style.transform = `translateX(${-cardsAll[idx].offsetLeft}px)`;
    const per = perView();
    cardsAll.forEach((c, i) => c.classList.toggle('lit', per === 3 ? i === idx + 1 : i >= idx && i < idx + per));
    [...cdots.children].forEach((d, i) => d.setAttribute('aria-current', i === idx % N));
    if (instant) { track.offsetWidth; track.classList.remove('instant'); }
  }
  function go(step) {
    if (step < 0 && idx === 0) { idx = N; place(true); }
    idx += step;
    place();
    if (idx >= N) setTimeout(() => { if (idx >= N) { idx -= N; place(true); } }, 1450); // slip back to the originals unseen
  }
  const stopAuto = () => { clearInterval(autoT); autoT = null; };
  const startAuto = () => { if (reduceMotion) return; stopAuto(); autoT = setInterval(() => go(1), 4200); };
  carousel.addEventListener('mouseenter', stopAuto);
  carousel.addEventListener('mouseleave', startAuto);
  cdots.addEventListener('click', e => {
    const i = [...cdots.children].indexOf(e.target.closest('button'));
    if (i < 0) return;
    idx = i; place(); startAuto();
  });
  let dragX = null;
  carousel.addEventListener('pointerdown', e => { dragX = e.clientX; carousel.classList.add('dragging'); stopAuto(); });
  addEventListener('pointerup', e => {
    if (dragX == null) return;
    const dx = e.clientX - dragX; dragX = null;
    carousel.classList.remove('dragging');
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
    if (!carousel.matches(':hover')) startAuto();
  });
  addEventListener('resize', () => place(true));
  document.fonts?.ready.then(() => place(true));
  place(true);
  startAuto();

  // Manifesto: each paragraph is brightest as it crosses the middle of the screen,
  // and settles back softly as you read on
  const mParas = [...document.querySelectorAll('.manifesto .m-p')];
  function lightManifesto() {
    const mid = innerHeight * 0.52, reach = innerHeight * 0.42;
    mParas.forEach(p => {
      const r = p.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - mid);
      const t = Math.max(0, 1 - d / reach);
      p.style.setProperty('--lit', (0.22 + 0.78 * t * t * (3 - 2 * t)).toFixed(3));
    });
  }
  if (!reduceMotion) {
    if (lenis) lenis.on('scroll', lightManifesto); else addEventListener('scroll', lightManifesto, { passive: true });
    addEventListener('resize', lightManifesto);
    lightManifesto();
  }

  // Manifesto backdrop: show bg16 whole, sized so its orange bowl (about 66% of the way
  // down the image) sits behind the closing lines. The section grows to fit the image,
  // so nothing is cropped and its cream bottom runs on into the next section.
  const manifesto = document.getElementById('manifesto');
  const mBloom = manifesto.querySelector('.m-bloom');
  const mFinal = manifesto.querySelector('.m-final');
  const BOWL = 0.66;
  function fitManifesto() {
    const centre = mBloom.offsetTop + mFinal.offsetTop + mFinal.offsetHeight / 2; // layout position, ignores reveal motion
    const h = Math.round(centre / BOWL);
    manifesto.style.setProperty('--bgh', h + 'px');
    manifesto.style.minHeight = h + 'px';
  }
  fitManifesto();
  addEventListener('resize', fitManifesto);
  document.fonts?.ready.then(fitManifesto);

  // FAQ opens with an eased height
  document.querySelectorAll('.faq details').forEach(d => {
    const s = d.querySelector('summary'); let anim = null;
    if (d.open) d.classList.add('is-open');
    s.addEventListener('click', e => {
      e.preventDefault();
      if (reduceMotion) { d.open = !d.open; d.classList.toggle('is-open', d.open); return; }
      const start = d.offsetHeight, closing = d.classList.contains('is-open');
      anim?.cancel();
      if (!closing) d.open = true;
      d.classList.toggle('is-open', !closing);
      const end = closing ? s.offsetHeight + 1 : d.scrollHeight;
      anim = d.animate({ height: [start + 'px', end + 'px'] }, { duration: closing ? 700 : 900, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      const done = () => { if (closing) d.open = false; anim = null; };
      anim.onfinish = done; setTimeout(() => anim && done(), 960);
    });
  });

  /* ---------- Soft motion ---------- */
  // Headings rise in word by word; the hero's plays on load, the rest as they're revealed
  document.querySelectorAll('[data-words]').forEach(el => {
    el.setAttribute('aria-label', el.textContent.trim());
    let i = 0; // lines split on <br>; words numbered across lines so they rise in reading order
    el.innerHTML = el.innerHTML.split(/<br\s*\/?>/i).map(line =>
      line.replace(/<[^>]+>/g, '').trim().split(/\s+/).filter(Boolean)
        .map(w => `<span class="w" style="--wi:${i++}" aria-hidden="true">${w}</span>`).join(' ')
    ).join('<br>');
  });
  requestAnimationFrame(() => document.querySelector('.hero h1').classList.add('words-in'));

  // Listener orbit: a slow spin you can grab and fling. The face nearest the top is in
  // focus; the others blur, fade and shrink with distance. Orange placeholders for now:
  // give a face --photo: url("…") to swap in a picture.
  (() => {
    const stage = document.getElementById('stage');
    if (!stage) return; // orbit not on the page (e.g. commented out): skip it, let the rest run
    const holder = document.getElementById('faces');
    const hint = document.getElementById('orbitHint');
    const SHADES = [['#d6e7d3', '#6f9c78'], ['#dfe9f6', '#7fa3d0'], ['#e6def5', '#9b88c9'], ['#cfe2cc', '#4f8560'], ['#d7e4f4', '#6c93c4'], ['#ddd3f0', '#8b77bd'], ['#e2eedf', '#86ad8d'], ['#e4ecf7', '#97b6dc'], ['#e9e2f6', '#a998d4'], ['#d3e5d0', '#5d9068']];
    const faces = SHADES.map(([a, b]) => {
      const el = document.createElement('span');
      el.className = 'face';
      el.style.setProperty('--photo', `linear-gradient(150deg, ${a}, ${b})`);
      holder.appendChild(el);
      return el;
    });
    const SPIN = 40;           // seconds per turn
    const BLUR = 7;            // px, furthest face
    const ACTIVE = 1.28;       // scale of the face in focus
    const smooth = t => t * t * (3 - 2 * t);
    const wrap = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
    let turn = 0, last = 0, inertia = 0, dragging = false, prevAngle = 0, velocity = 0, visible = true, raf = null;

    const angleAt = e => {
      const r = stage.getBoundingClientRect();
      return Math.atan2(e.clientX - r.left - r.width / 2, -(e.clientY - r.top - r.height / 2));
    };

    function paint() {
      const w = stage.clientWidth;
      const fs = Math.round(w * 0.2);
      const radius = w * 0.34;
      stage.style.setProperty('--fs', fs + 'px');
      faces.forEach((el, i) => {
        const a = turn * 2 * Math.PI + i * 2 * Math.PI / faces.length;
        const focus = smooth(Math.pow((Math.cos(a) + 1) / 2, 4)); // 1 at the top, 0 at the bottom
        const x = w / 2 + Math.sin(a) * radius;
        const y = w / 2 - Math.cos(a) * radius;
        const scale = 0.6 + focus * (ACTIVE - 0.6);
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = (0.28 + 0.72 * focus).toFixed(3);
        el.style.filter = `blur(${(BLUR * (1 - focus)).toFixed(2)}px)`;
        el.style.zIndex = String(Math.round(focus * 20));
      });
    }

    function frame(t) {
      raf = null;
      const dt = last ? Math.min((t - last) / 1000, 0.05) : 0;
      last = t;
      if (!dragging) {
        if (Math.abs(inertia) > 0.00004) {
          turn = (turn + inertia / (2 * Math.PI) + 1) % 1;
          inertia *= Math.pow(0.03, dt);            // momentum melts away
        } else if (!reduceMotion) {
          inertia = 0;
          turn = (turn + dt / SPIN) % 1;
        }
      }
      paint();
      if (visible && (!reduceMotion || dragging || inertia)) raf = requestAnimationFrame(frame);
    }
    const run = () => { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } };

    stage.addEventListener('pointerdown', e => {
      dragging = true; inertia = 0; velocity = 0;
      prevAngle = angleAt(e);
      stage.classList.add('dragging');
      hint.style.opacity = 0;
      try { stage.setPointerCapture(e.pointerId); } catch {}
      run();
    });
    stage.addEventListener('pointermove', e => {
      if (!dragging) return;
      const a = angleAt(e), d = wrap(a - prevAngle);
      turn = (turn + d / (2 * Math.PI) + 1) % 1;
      velocity = d;
      prevAngle = a;
      paint();
    });
    const release = () => {
      if (!dragging) return;
      dragging = false;
      stage.classList.remove('dragging');
      inertia = velocity * 2.2;
      run();
    };
    stage.addEventListener('pointerup', release);
    stage.addEventListener('pointercancel', release);

    // Only spin while the hero is on screen
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) run(); }).observe(stage);
    addEventListener('resize', paint);
    paint();
    run();
  })();

  // Footer columns float in too
  document.querySelectorAll('.foot > *').forEach(el => el.classList.add('reveal'));

  // Hero text lifts away and the image drifts as you scroll; a thin line tracks progress
  const hero = document.querySelector('.hero');
  const heroGrid = document.querySelector('.hero-grid');
  const progress = document.getElementById('progress');
  function onScroll() {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty('--prog', max > 0 ? (y / max).toFixed(4) : 0);
    if (reduceMotion) return;
    const p = Math.min(1, y / (hero.offsetHeight * 0.8));
    const e = p * p * (3 - 2 * p);
    heroGrid.style.transform = `translate3d(0, ${(-e * 70).toFixed(1)}px, 0)`;
    heroGrid.style.opacity = (1 - e).toFixed(3);
    hero.style.backgroundPosition = `center, center calc(50% + ${(Math.min(y, hero.offsetHeight) * 0.25).toFixed(1)}px)`;
  }
  if (lenis) lenis.on('scroll', onScroll); else addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  // Custom scrollbar ball: follows the page, wakes while scrolling, drag it or click the track
  const sbar = document.getElementById('sbar');
  const sball = document.getElementById('sball');
  let sleepT, grab = null;
  const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
  const travel = () => sbar.clientHeight - sball.offsetHeight;
  function placeBall() {
    const m = maxScroll();
    sball.style.setProperty('--y', ((m > 0 ? scrollY / m : 0) * travel()).toFixed(1) + 'px');
    sbar.classList.add('awake');
    clearTimeout(sleepT);
    sleepT = setTimeout(() => { if (!grab) sbar.classList.remove('awake'); }, 1200);
  }
  const scrollToRatio = (r, instant) => {
    const y = Math.max(0, Math.min(1, r)) * maxScroll();
    lenis ? lenis.scrollTo(y, instant ? { immediate: true } : { duration: 1.4 }) : scrollTo(0, y);
  };
  sball.addEventListener('pointerdown', e => {
    e.stopPropagation();
    grab = e.clientY - sball.getBoundingClientRect().top;
    sbar.classList.add('dragging', 'awake');
    try { sball.setPointerCapture(e.pointerId); } catch {}
  });
  sball.addEventListener('pointermove', e => {
    if (grab == null) return;
    const top = sbar.getBoundingClientRect().top;
    scrollToRatio((e.clientY - top - grab) / travel(), true);
  });
  const letGo = () => { grab = null; sbar.classList.remove('dragging'); placeBall(); };
  sball.addEventListener('pointerup', letGo);
  sball.addEventListener('pointercancel', letGo);
  sbar.addEventListener('pointerdown', e => {
    if (e.target !== sbar) return;
    const r = sbar.getBoundingClientRect();
    scrollToRatio((e.clientY - r.top - sball.offsetHeight / 2) / travel());
  });
  if (lenis) lenis.on('scroll', placeBall); else addEventListener('scroll', placeBall, { passive: true });
  addEventListener('resize', placeBall);
  placeBall();

  // Mouse-only touches: buttons lean toward the cursor, cards tilt
  if (!reduceMotion && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    document.querySelectorAll('.btn, .m-cta').forEach(b => {
      b.classList.add('magnet');
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18, dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
        b.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    document.querySelectorAll('.col').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = `perspective(900px) rotateX(${(-py * 4).toFixed(2)}deg) rotateY(${(px * 5).toFixed(2)}deg) translateY(-2px)`;
        c.classList.add('tilting');
      });
      c.addEventListener('pointerleave', () => { c.style.transform = ''; c.classList.remove('tilting'); });
    });
  }

  watch();

}
