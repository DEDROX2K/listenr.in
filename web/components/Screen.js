import fs from 'node:fs';
import path from 'node:path';
import ScreenScript from './ScreenScript';

const read = file => fs.readFileSync(path.join(process.cwd(), file), 'utf8');

// Renders one screen: its styles, its markup, then its behaviour.
// Screens link to each other with plain <a> tags, so each one loads with only its own styles.
export default function Screen({ name, shared = true, script = true }) {
  const css = (shared ? read('styles/app.css') : '') + (fs.existsSync(path.join(process.cwd(), `styles/${name}.css`)) ? read(`styles/${name}.css`) : '');
  const tab = { home: 'home', sessions: 'bookings', listeners: 'listeners', me: 'profile' }[name];
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <div style={{ display: 'contents' }} dangerouslySetInnerHTML={{ __html: read(`screens/${name}.html`) }} />
      {script && <ScreenScript name={name} tab={tab} shared={shared} />}
    </>
  );
}
