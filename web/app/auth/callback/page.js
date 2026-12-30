'use client';
import { useEffect, useState } from 'react';
import { completeSignIn } from '../../../lib/wix';

export default function Callback() {
  const [error, setError] = useState('');
  useEffect(() => {
    if (window.__signingIn) return; // the sign-in code can only be used once
    window.__signingIn = true;
    completeSignIn().catch(e => setError(e.message));
  }, []);
  return (
    <main style={{ padding: 32, textAlign: 'center', fontFamily: 'sans-serif' }}>
      {error ? <><p>Sign in didn’t finish: {error}</p><a href="/signin">Try again</a></> : <p>Signing you in…</p>}
    </main>
  );
}
