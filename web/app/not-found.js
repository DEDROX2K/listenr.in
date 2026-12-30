import Oops from '../components/Oops';

export const metadata = { title: 'Listenr · Page not found' };

export default function NotFound() {
  return (
    <Oops icon="compass" title="This page wandered off" text="The link may be old, or typed a little differently.">
      <a href="/">Back to home</a>
      <a className="quiet" href="/book">Talk to a listener</a>
    </Oops>
  );
}
