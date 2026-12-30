'use client';
import { useEffect } from 'react';
import Oops from '../components/Oops';

export default function Error({ error, retry }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <Oops icon="cloud" title="Something went wrong" text="That’s on us, not you. Take a breath and try once more.">
      <button onClick={() => retry()}>Try again</button>
      <a className="quiet" href="/contact">Contact us</a>
    </Oops>
  );
}
