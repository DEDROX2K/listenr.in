import back from './back';

const DOCS = ['terms', 'privacy', 'refunds', 'disclaimer'];

export default function init() {
  back();
  const doc = new URLSearchParams(location.search).get('doc');
  const art = document.getElementById(DOCS.includes(doc) ? doc : 'terms');
  art.hidden = false;
  document.getElementById('title').textContent = art.dataset.title;
  document.querySelector(`[data-doc="${art.id}"]`).setAttribute('aria-current', 'page');
}
