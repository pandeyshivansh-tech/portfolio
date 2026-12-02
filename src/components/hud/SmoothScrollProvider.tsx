'use client';

import { useEffect } from 'react';
import Lenis from 'lenis';

export default function SmoothScrollProvider() {
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 0.75,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1.05,
      touchMultiplier: 1.4,
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const handleScrollLock = (e: Event) => {
      const detail = (e as CustomEvent<{ locked?: boolean }>).detail;
      if (detail?.locked) {
        lenis.stop();
      } else {
        lenis.start();
      }
    };

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;

      const hash = anchor.getAttribute('href');
      if (!hash) return;

      if (hash === '#') {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('agentic:jump', { detail: { jumping: true } }));
        lenis.scrollTo(0, {
          duration: 0.8,
          onComplete: () => window.dispatchEvent(new CustomEvent('agentic:jump', { detail: { jumping: false } })),
        });
        return;
      }

      const dest = document.querySelector(hash);
      if (dest instanceof HTMLElement) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent('agentic:jump', { detail: { jumping: true } }));
        lenis.scrollTo(dest, {
          duration: 0.8,
          onComplete: () => window.dispatchEvent(new CustomEvent('agentic:jump', { detail: { jumping: false } })),
        });
        history.replaceState(null, '', hash);
      }
    };

    window.addEventListener('lenis:lock', handleScrollLock);
    document.addEventListener('click', handleAnchorClick);

    return () => {
      window.removeEventListener('lenis:lock', handleScrollLock);
      document.removeEventListener('click', handleAnchorClick);
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return null;
}
