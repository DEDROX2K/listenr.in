import { currentMember, isSignedIn, updateProfile } from '../lib/wix';
import { askSignIn, isSample, show } from './common';
import back from './back';

export default async function init() {
  back();
  const sample = isSample();
  if (!sample && !(await isSignedIn())) return askSignIn();
  const m = sample ? { loginEmail: 'riya@example.com', contact: { firstName: 'Riya', lastName: 'Shah' }, profile: { nickname: 'Riya' } } : await currentMember();
  const form = document.getElementById('ready');
  const f = form.elements;
  f.firstName.value = m.contact?.firstName || '';
  f.lastName.value = m.contact?.lastName || '';
  f.nickname.value = m.profile?.nickname || '';
  f.email.value = m.loginEmail || '';
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (sample) return window.Listenr.toast('Sample: nothing was saved', 'info');
    try {
      await updateProfile(m._id, { firstName: f.firstName.value.trim(), lastName: f.lastName.value.trim(), nickname: f.nickname.value.trim() });
      window.Listenr.toast('Saved', 'check-circle');
    } catch (error) {
      console.error(error);
      window.Listenr.toast('Couldn’t save. Try again.', 'warning-circle');
    }
  });
  show();
}
