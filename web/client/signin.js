import { signIn } from '../lib/wix';

export default function init() {
  const next = new URLSearchParams(location.search).get('next');
  // Only ever return to a page on this site
  document.getElementById('signIn').addEventListener('click', () => signIn(next?.startsWith('/') && !next.startsWith('//') ? next : '/sessions'));
}
