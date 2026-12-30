import back from './back';

export default function init() {
  back();
  // Not wired up yet, so say so and keep what was typed
  document.getElementById('form').addEventListener('submit', e => {
    e.preventDefault();
    window.Listenr.toast('Applications aren’t set up yet', 'info');
  });
}
