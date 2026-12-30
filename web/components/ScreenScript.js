'use client';
import { useEffect } from 'react';
import Lenis from 'lenis';
import { load } from '../lib/data';

const SCREENS = {
  home: () => import('../client/home'),
  desktop: () => import('../client/desktop'),
  listeners: () => import('../client/listeners'),
  book: () => import('../client/book'),
  sessions: () => import('../client/sessions'),
  me: () => import('../client/me'),
  signin: () => import('../client/signin'),
};

// Screens that need listeners and free times from Wix before they can draw
const NEEDS_DATA = new Set(['home', 'listeners', 'book', 'sessions', 'me']);

export default function ScreenScript({ name, tab, shared }) {
  useEffect(() => {
    if (window.__screen === name) return; // run once per page load
    window.__screen = name;
    if (tab) document.body.dataset.tab = tab;
    window.Lenis = Lenis;
    (async () => {
      // The tab bar and toast shell is used by every screen except booking and the desktop landing page
      if (shared) (await import('../client/app')).default();
      if (NEEDS_DATA.has(name)) await load();
      await (await SCREENS[name]()).default();
    })().catch(error => {
      console.error(error);
      const note = document.createElement('p');
      note.setAttribute('role', 'alert');
      note.textContent = 'We couldn’t reach the booking system. Check your connection and reload.';
      note.style.cssText = 'position:fixed;left:16px;right:16px;top:16px;z-index:999;padding:14px;border-radius:16px;background:#fff;color:#7a2030;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.18)';
      document.body.appendChild(note);
    });
  }, [name, tab, shared]);
  return null;
}
