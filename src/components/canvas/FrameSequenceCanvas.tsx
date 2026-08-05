'use client';

import { useEffect, useRef, useState } from 'react';

const START_FRAME = 3;
const END_FRAME = 192;
const TOTAL_FRAMES = END_FRAME - START_FRAME + 1;
const LERP_SPEED = 0.08;

export default function FrameSequenceCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedPercent, setLoadedPercent] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const bitmapsRef = useRef<(ImageBitmap | HTMLImageElement)[]>([]);
  const currentFrameRef = useRef(0);
  const targetFrameRef = useRef(0);

  useEffect(() => {
    let isSubscribed = true;
    let loadedCount = 0;
    const bitmaps: (ImageBitmap | HTMLImageElement)[] = new Array(TOTAL_FRAMES);

    const loadSingleFrame = (index: number) => {
      return new Promise<void>((resolve) => {
        const padded = String(index).padStart(3, '0');
        const img = new Image();
        img.src = `/frames/frame_${padded}.jpg`;

        img.onload = async () => {
          if (!isSubscribed) return resolve();
          try {
            const bitmap = await createImageBitmap(img);
            bitmaps[index - START_FRAME] = bitmap;
          } catch {
            bitmaps[index - START_FRAME] = img;
          }
          loadedCount++;
          if (isSubscribed) setLoadedPercent(Math.floor((loadedCount / TOTAL_FRAMES) * 100));
          resolve();
        };

        img.onerror = () => {
          if (!isSubscribed) return resolve();
          loadedCount++;
          if (isSubscribed) setLoadedPercent(Math.floor((loadedCount / TOTAL_FRAMES) * 100));
          resolve();
        };
      });
    };

    const loadAll = async () => {
      const promises = [];
      for (let i = START_FRAME; i <= END_FRAME; i++) {
        promises.push(loadSingleFrame(i));
      }
      await Promise.all(promises);
      if (isSubscribed) {
        bitmapsRef.current = bitmaps;
        setIsLoaded(true);
      }
    };

    loadAll();

    return () => {
      isSubscribed = false;
    };
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resizeCanvas = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = window.innerWidth;
      const height = window.innerHeight;

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.scale(dpr, dpr);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      renderFrame(currentFrameRef.current);
    };

    const renderFrame = (index: number) => {
      const clamped = Math.min(TOTAL_FRAMES - 1, Math.max(0, index));
      const idx1 = Math.floor(clamped);
      const idx2 = Math.min(TOTAL_FRAMES - 1, idx1 + 1);
      const blend = clamped - idx1;

      const drawable1 = bitmapsRef.current[idx1];
      const drawable2 = bitmapsRef.current[idx2];

      if (!drawable1) return;

      const width = window.innerWidth;
      const height = window.innerHeight;

      const srcWidth = drawable1.width;
      const srcHeight = drawable1.height;

      ctx.clearRect(0, 0, width, height);

      const imgAspect = srcWidth / srcHeight;
      const screenAspect = width / height;

      let drawWidth: number, drawHeight: number;

      if (screenAspect > imgAspect) {
        drawWidth = width;
        drawHeight = width / imgAspect;
      } else {
        drawHeight = height;
        drawWidth = height * imgAspect;
      }

      const offsetX = (width - drawWidth) / 2;
      // Headroom positioning: Shift vertical offset downwards so head is fully visible below header
      let offsetY = (height - drawHeight) / 2 + height * 0.05;
      if (drawHeight > height) {
        offsetY = Math.max((height - drawHeight) * 0.03, height * 0.05);
      }

      ctx.globalAlpha = 1.0;
      ctx.drawImage(drawable1, offsetX, offsetY, drawWidth, drawHeight);

      if (blend > 0.002 && idx1 !== idx2 && drawable2) {
        ctx.globalAlpha = blend;
        ctx.drawImage(drawable2, offsetX, offsetY, drawWidth, drawHeight);
        ctx.globalAlpha = 1.0;
      }
    };

    const updateTargetFrame = () => {
      const scrollY = window.pageYOffset || document.documentElement.scrollTop || 0;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      if (maxScroll <= 0) {
        targetFrameRef.current = 0;
        return;
      }

      const scrollFraction = Math.max(0, Math.min(1, scrollY / maxScroll));
      targetFrameRef.current = scrollFraction * (TOTAL_FRAMES - 1);
    };

    let animId: number;
    const animLoop = () => {
      updateTargetFrame();
      const diff = targetFrameRef.current - currentFrameRef.current;
      if (Math.abs(diff) > 0.0001) {
        currentFrameRef.current += diff * LERP_SPEED;
        renderFrame(currentFrameRef.current);
      } else if (currentFrameRef.current !== targetFrameRef.current) {
        currentFrameRef.current = targetFrameRef.current;
        renderFrame(currentFrameRef.current);
      }
      animId = requestAnimationFrame(animLoop);
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('scroll', updateTargetFrame, { passive: true });

    resizeCanvas();
    animLoop();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('scroll', updateTargetFrame);
      cancelAnimationFrame(animId);
    };
  }, [isLoaded]);

  return (
    <div className="fixed inset-0 z-[1] pointer-events-none bg-[#060606] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(6,6,6,0.75)_100%)] pointer-events-none" />
    </div>
  );
}
