export default function init() {
  const slides = [...document.querySelectorAll('#slides li')];
  const pips = [...document.querySelectorAll('#pips i')];
  const next = document.getElementById('next');
  const done = () => localStorage.setItem('listenr-welcomed', '1');
  let i = 0;
  done(); // seen once is enough
  next.addEventListener('click', () => {
    if (i === slides.length - 1) return location.assign('/app');
    i++;
    slides.forEach((s, n) => { s.hidden = n !== i; });
    pips.forEach((p, n) => p.classList.toggle('on', n === i));
    if (i === slides.length - 1) next.textContent = 'Get started';
  });
}
