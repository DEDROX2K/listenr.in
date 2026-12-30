// Back goes where you came from; opened directly, the button's own link (home) is used
export default function back() {
  document.getElementById('back')?.addEventListener('click', e => {
    if (!document.referrer.startsWith(location.origin)) return;
    e.preventDefault();
    history.back();
  });
}
