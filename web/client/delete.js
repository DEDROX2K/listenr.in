import back from './back';

export default function init() {
  back();
  // Not wired up yet, so say so and keep what was typed
  document.getElementById('form').addEventListener('submit', e => {
    e.preventDefault();
    window.Listenr.toast('Deleting isn’t set up yet. Nothing was removed.', 'info');
  });
}
