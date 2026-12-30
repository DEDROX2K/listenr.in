'use client';
import { useEffect } from 'react';
import { Button, buttonVariants } from '@/components/ui/button';
import Oops from '../components/Oops';

export default function Error({ error, retry }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <Oops icon="cloud" title="Something went wrong" text="That’s on us, not you. Take a breath and try once more.">
      <Button size="lg" onClick={() => retry()}>Try again</Button>
      <a className={buttonVariants({ variant: 'ghost' })} href="/contact">Contact us</a>
    </Oops>
  );
}
