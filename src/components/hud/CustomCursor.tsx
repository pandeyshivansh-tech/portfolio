'use client';

import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia('(pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateEnabled = () => setEnabled(finePointer.matches && !reducedMotion.matches);
    updateEnabled();
    finePointer.addEventListener('change', updateEnabled);
    reducedMotion.addEventListener('change', updateEnabled);

    if (!finePointer.matches || reducedMotion.matches) {
      return () => {
        finePointer.removeEventListener('change', updateEnabled);
        reducedMotion.removeEventListener('change', updateEnabled);
      };
    }

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let hovered = false;
    let rafId: number | null = null;

    const tick = () => {
      ringX += (targetX - ringX) * 0.22;
      ringY += (targetY - ringY) * 0.22;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) scale(${hovered ? 1.45 : 1})`;
      }

      if (Math.abs(targetX - ringX) > 0.1 || Math.abs(targetY - ringY) > 0.1) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const schedule = () => {
      if (rafId === null) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target && (target.tagName === 'A' || target.tagName === 'BUTTON' || target.closest('a, button, [role="button"]'))
      );

      if (isInteractive !== hovered) {
        hovered = isInteractive;
        if (ringRef.current) {
          ringRef.current.style.backgroundColor = hovered ? 'rgba(245, 158, 11, 0.12)' : 'transparent';
          ringRef.current.style.borderColor = hovered ? '#f59e0b' : 'rgba(245, 158, 11, 0.4)';
        }
      }

      schedule();
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    return () => {
      finePointer.removeEventListener('change', updateEnabled);
      reducedMotion.removeEventListener('change', updateEnabled);
      window.removeEventListener('mousemove', handleMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-2 h-2 bg-accent rounded-full pointer-events-none z-[99999] will-change-transform"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="fixed top-0 left-0 w-8 h-8 rounded-full border border-accent/40 pointer-events-none z-[99998] will-change-transform transition-[background-color,border-color] duration-200"
        style={{ transform: 'translate3d(-100px, -100px, 0)' }}
      />
    </>
  );
}
