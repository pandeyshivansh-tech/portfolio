'use client';

import { useEffect, useRef } from 'react';

const START_FRAME = 3;
const END_FRAME = 192;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1;
const LERP_SPEED = 0.26;
const CONCURRENCY = 6;
const KEYFRAME_STRIDE = 6;

export default function FrameSequenceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let isSubscribed = true;
    const bitmaps: (ImageBitmap | HTMLImageElement | null)[] = new Array(TOTAL_FRAMES).fill(null);

    let currentFrame = 0;
    let targetFrame = 0;
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let viewWidth = window.innerWidth;
    let viewHeight = window.innerHeight;
    let animId: number | null = null;
    let lastDrawnKey = '';

    const findBestDrawable = (idx: number): ImageBitmap | HTMLImageElement | null => {
      if (bitmaps[idx]) return bitmaps[idx];
      for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
        if (idx - offset >= 0 && bitmaps[idx - offset]) return bitmaps[idx - offset];
        if (idx + offset < TOTAL_FRAMES && bitmaps[idx + offset]) return bitmaps[idx + offset];
      }
      return null;
    };

    const renderFrame = (index: number, force = false) => {
      const clamped = Math.min(TOTAL_FRAMES - 1, Math.max(0, index));
      const idx1 = Math.floor(clamped);
      const idx2 = Math.min(TOTAL_FRAMES - 1, idx1 + 1);
      const blend = clamped - idx1;

      const drawable1 = findBestDrawable(idx1);
      if (!drawable1) return;

      const drawable2 = bitmaps[idx2];
      const drawKey = `${idx1}:${blend.toFixed(3)}:${drawable1 === bitmaps[idx1]}:${Boolean(drawable2)}`;
      if (!force && drawKey === lastDrawnKey) return;
      lastDrawnKey = drawKey;

      const srcWidth = drawable1.width;
      const srcHeight = drawable1.height;
      if (!srcWidth || !srcHeight) return;

      const imgAspect = srcWidth / srcHeight;
      const screenAspect = viewWidth / viewHeight;

      let drawWidth: number;
      let drawHeight: number;

      if (screenAspect > imgAspect) {
        drawWidth = viewWidth;
        drawHeight = viewWidth / imgAspect;
      } else {
        drawHeight = viewHeight;
        drawWidth = viewHeight * imgAspect;
      }

      const offsetX = (viewWidth - drawWidth) / 2;
      let offsetY = (viewHeight - drawHeight) / 2 + viewHeight * 0.05;
      if (drawHeight > viewHeight) {
        offsetY = Math.max((viewHeight - drawHeight) * 0.03, viewHeight * 0.05);
      }

      ctx.fillStyle = '#060606';
      ctx.fillRect(0, 0, viewWidth, viewHeight);

      ctx.globalAlpha = 1.0;
      ctx.drawImage(drawable1, offsetX, offsetY, drawWidth, drawHeight);

      if (blend > 0.01 && idx1 !== idx2 && drawable2 && drawable2 !== drawable1) {
        ctx.globalAlpha = blend;
        ctx.drawImage(drawable2, offsetX, offsetY, drawWidth, drawHeight);
        ctx.globalAlpha = 1.0;
      }
    };

    const updateDimensions = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      viewWidth = window.innerWidth;
      viewHeight = window.innerHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - viewHeight);

      canvas.width = Math.floor(viewWidth * dpr);
      canvas.height = Math.floor(viewHeight * dpr);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'medium';

      renderFrame(currentFrame, true);
    };

    const scheduleLoop = () => {
      if (animId !== null || !isSubscribed) return;

      const tick = () => {
        if (!isSubscribed) return;
        const diff = targetFrame - currentFrame;

        if (Math.abs(diff) > 0.002) {
          currentFrame += diff * LERP_SPEED;
          renderFrame(currentFrame);
          animId = requestAnimationFrame(tick);
        } else {
          currentFrame = targetFrame;
          renderFrame(currentFrame);
          animId = null;
        }
      };

      animId = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
      const scrollFraction = Math.max(0, Math.min(1, scrollY / maxScroll));
      targetFrame = scrollFraction * (TOTAL_FRAMES - 1);
      scheduleLoop();
    };

    const loadSingleFrame = (arrayIdx: number): Promise<void> => {
      return new Promise((resolve) => {
        if (!isSubscribed || bitmaps[arrayIdx]) {
          resolve();
          return;
        }

        const frameNum = arrayIdx + START_FRAME;
        const padded = String(frameNum).padStart(3, '0');
        const img = new Image();
        img.decoding = 'async';
        img.src = `/frames/frame_${padded}.jpg`;

        img.onload = async () => {
          if (!isSubscribed) return resolve();
          try {
            if ('createImageBitmap' in window) {
              const bitmap = await createImageBitmap(img);
              if (!isSubscribed) {
                bitmap.close();
                return resolve();
              }
              bitmaps[arrayIdx] = bitmap;
            } else {
              bitmaps[arrayIdx] = img;
            }
          } catch {
            bitmaps[arrayIdx] = img;
          }

          // Paint immediately when the initial frame or nearby target frame lands
          if (arrayIdx === 0 || Math.abs(arrayIdx - Math.round(currentFrame)) <= 2) {
            renderFrame(currentFrame, true);
          }
          resolve();
        };

        img.onerror = () => resolve();
      });
    };

    // Prioritize frame 0 first, then evenly spaced keyframes, then remaining frames in a concurrency pool
    const priorityQueue: number[] = [0];
    for (let i = KEYFRAME_STRIDE; i < TOTAL_FRAMES; i += KEYFRAME_STRIDE) {
      priorityQueue.push(i);
    }
    for (let i = 1; i < TOTAL_FRAMES; i++) {
      if (i % KEYFRAME_STRIDE !== 0) {
        priorityQueue.push(i);
      }
    }

    const startProgressiveLoader = async () => {
      // Load frame 0 immediately so the first paint appears right away
      await loadSingleFrame(priorityQueue.shift()!);
      if (!isSubscribed) return;
      renderFrame(currentFrame, true);

      let cursor = 0;
      const runWorker = async () => {
        while (isSubscribed && cursor < priorityQueue.length) {
          const nextIdx = priorityQueue[cursor++];
          await loadSingleFrame(nextIdx);
        }
      };

      const workers = Array.from({ length: CONCURRENCY }, () => runWorker());
      await Promise.all(workers);
    };

    const resizeObserver = new ResizeObserver(() => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    });
    resizeObserver.observe(document.documentElement);

    window.addEventListener('resize', updateDimensions, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    updateDimensions();
    onScroll();
    startProgressiveLoader();

    return () => {
      isSubscribed = false;
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('scroll', onScroll);
      if (animId !== null) cancelAnimationFrame(animId);
      for (const bmp of bitmaps) {
        if (bmp && 'close' in bmp && typeof bmp.close === 'function') {
          bmp.close();
        }
      }
    };
  }, []);

  return (
    <div className="fixed inset-0 z-[1] pointer-events-none bg-[#060606] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(6,6,6,0.75)_100%)] pointer-events-none" />
    </div>
  );
}
