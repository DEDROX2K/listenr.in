import fs from 'node:fs';
import path from 'node:path';
import ScreenScript from './ScreenScript';

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

// Renders one screen: its styles, its markup, then its behaviour.
// Screens link to each other with plain <a> tags, so each one loads with only its own styles.
export default function Screen({ name, extra, shared = true, script = true }) {
  const css = (shared ? read('styles/app.css') : '') + [].concat(extra || []).map(e => read(`styles/${e}.css`)).join('') + (fs.existsSync(path.join(process.cwd(), `styles/${name}.css`)) ? read(`styles/${name}.css`) : '') + (name === 'site' || name === 'design' ? '' : read('styles/wide.css'));
  const tab = { home: 'home', sessions: 'bookings', listeners: 'listeners', schedule: 'schedule', listener: 'listeners', me: 'profile', legal: 'profile', contact: 'profile', booked: 'bookings', call: 'bookings', after: 'bookings', notifications: 'home', welcome: 'home', profile: 'profile', receipts: 'profile', help: 'profile', delete: 'profile', join: 'profile', screens: 'home' }[name];
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: read(`screens/${name}.html`) }} />
      {script && <ScreenScript name={name} tab={tab} shared={shared} />}
    </>
  );
}
