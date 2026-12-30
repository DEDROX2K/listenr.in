import back from './back';

export default function init() {
  back();
  // Nowhere to send messages yet, so say so and keep what was typed
  document.getElementById('form').addEventListener('submit', e => {
    e.preventDefault();
    window.Listenr.toast('Sending isn’t set up yet', 'info');
  });
}
