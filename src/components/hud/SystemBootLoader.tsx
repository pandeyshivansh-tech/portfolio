'use client';

import { useEffect, useState } from 'react';

export default function SystemBootLoader() {
  const [bootStep, setBootStep] = useState(0);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setBootStep(1), 400);
    const timer2 = setTimeout(() => setBootStep(2), 900);
    const timer3 = setTimeout(() => setBootStep(3), 1400);
    const timer4 = setTimeout(() => setIsDismissed(true), 2000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, []);

  if (isDismissed) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] bg-[#060606] flex flex-col items-center justify-center font-mono text-xs transition-opacity duration-700 ease-out ${
        bootStep === 3 ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-sm p-6 border border-accent/20 rounded-lg bg-surface/80 backdrop-blur-xl shadow-2xl flex flex-col gap-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <span className="text-accent font-semibold tracking-wider">[SYSTEM_BOOT]</span>
        </div>

        <div className="flex flex-col gap-2 min-h-[90px] text-hud-muted">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-ping" />
            <span className="text-white tracking-widest uppercase">INITIALIZING...</span>
          </div>

          {bootStep >= 1 && (
            <div className="text-emerald-400 font-mono">
              &gt; Identity confirmed: <span className="text-white font-bold">SHIVANSH PANDEY</span>
            </div>
          )}

          {bootStep >= 2 && (
            <div className="text-amber-400/90 font-mono">
              &gt; Loading interface & telemetry modules...
            </div>
          )}
        </div>

        <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
          <div
            className="h-full bg-accent transition-all duration-500 ease-out"
            style={{ width: bootStep === 0 ? '20%' : bootStep === 1 ? '60%' : '100%' }}
          />
        </div>
      </div>
    </div>
  );
}
