'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { FiCpu, FiPause, FiPlay, FiRotateCcw, FiSkipForward } from 'react-icons/fi';

type AgentId = 'architect' | 'type' | 'motion' | 'telemetry';

interface AgentConfig {
  id: AgentId;
  label: string;
  color: string;
  bg: string;
  border: string;
  text: string;
  restX: number; // viewport %
  restY: number; // viewport %
}

const AGENTS: Record<AgentId, AgentConfig> = {
  architect: {
    id: 'architect',
    label: 'architect',
    color: '#f59e0b',
    bg: 'rgba(245, 158, 11, 0.18)',
    border: 'rgba(251, 191, 36, 0.65)',
    text: '#fcd34d',
    restX: -5,
    restY: 22,
  },
  type: {
    id: 'type',
    label: 'type-synth',
    color: '#34d399',
    bg: 'rgba(52, 211, 153, 0.16)',
    border: 'rgba(52, 211, 153, 0.65)',
    text: '#6ee7b7',
    restX: 105,
    restY: 26,
  },
  motion: {
    id: 'motion',
    label: 'motion-eng',
    color: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.65)',
    text: '#7dd3fc',
    restX: -5,
    restY: 74,
  },
  telemetry: {
    id: 'telemetry',
    label: 'sync-bot',
    color: '#a78bfa',
    bg: 'rgba(167, 139, 250, 0.16)',
    border: 'rgba(167, 139, 250, 0.65)',
    text: '#c4b5fd',
    restX: 105,
    restY: 70,
  },
};

const AGENT_ORDER: AgentId[] = ['architect', 'type', 'motion', 'telemetry'];
const BOX_POOL_SIZE = 10;

// Spatial window: elements start building at 72% down the viewport and are guaranteed complete by 50% (middle)
const TRIGGER_RATIO = 0.72;
const DEADLINE_RATIO = 0.50;

interface BuildTask {
  el: HTMLElement;
  agent: AgentId;
  actionText: string;
  startTime: number; // in simTime ms
  durationMs: number;
  spatialLocked: boolean; // true for scroll-triggered elements; false for initial Hero load
  status: 'pending' | 'building' | 'done';
  flashUntil: number; // in simTime ms
  departX: number;
  departY: number;
  departCaptured: boolean;
}

const DEFAULT_ACTIONS: Record<AgentId, string[]> = {
  architect: ['grid', 'bounds', 'layout'],
  type: ['Syne', 'copy', 'glyphs'],
  motion: ['spring', 'scroll', 'CTA'],
  telemetry: ['stream', 'API', 'state'],
};

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function getElementAnchorY(rect: DOMRect): number {
  return rect.top + Math.min(rect.height * 0.35, 110);
}

function getTriggerAndDeadlineY(vh: number): { triggerY: number; deadlineY: number } {
  const scrollBottom = window.scrollY + vh;
  const docHeight = document.documentElement.scrollHeight;
  const remainingScroll = Math.max(0, docHeight - scrollBottom);

  // Near the very bottom of the page, gently relax the trigger/deadline lines so bottom cards can finish
  const bottomBlend = remainingScroll < 180 ? 1 - remainingScroll / 180 : 0;
  const triggerRatio = TRIGGER_RATIO + bottomBlend * (0.94 - TRIGGER_RATIO);
  const deadlineRatio = DEADLINE_RATIO + bottomBlend * (0.76 - DEADLINE_RATIO);

  return {
    triggerY: vh * triggerRatio,
    deadlineY: vh * deadlineRatio,
  };
}

function revealAllElements() {
  document.querySelectorAll<HTMLElement>('[data-agent-block]').forEach((el) => {
    el.setAttribute('data-agent-state', 'built');
  });
}

function setAgentSpeedVar(factor: number) {
  document.documentElement.style.setProperty('--agent-speed', factor.toFixed(2));
}

export default function AgenticBuildStage() {
  const [phase, setPhase] = useState<'building' | 'idle' | 'paused'>('idle');
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hudProgress, setHudProgress] = useState<{ done: number; total: number }>({ done: 0, total: 0 });

  const phaseRef = useRef<'building' | 'idle' | 'paused'>('idle');
  const tasksRef = useRef<BuildTask[]>([]);
  const queuedElementsRef = useRef<Set<HTMLElement>>(new Set());
  const builtElementsRef = useRef<Set<HTMLElement>>(new Set());
  const rafRef = useRef<number | null>(null);
  const jumpingRef = useRef<boolean>(false);

  // Virtual build clock & scroll-velocity acceleration state
  const simTimeRef = useRef<number>(0);
  const lastFrameNowRef = useRef<number>(0);
  const scrollSpeedRef = useRef<number>(0);
  const lastAppliedCssSpeedRef = useRef<number>(1);
  const agentFreeAtRef = useRef<Record<AgentId, number>>({
    architect: 0,
    type: 0,
    motion: 0,
    telemetry: 0,
  });

  // Direct DOM refs for zero-React-rerender 60/120fps animations
  const cursorRefs = useRef<Record<AgentId, HTMLDivElement | null>>({
    architect: null,
    type: null,
    motion: null,
    telemetry: null,
  });
  const cursorActionRefs = useRef<Record<AgentId, HTMLSpanElement | null>>({
    architect: null,
    type: null,
    motion: null,
    telemetry: null,
  });
  const cursorPosRef = useRef<Record<AgentId, { x: number; y: number; vx: number; active: boolean }>>({
    architect: { x: -120, y: 160, vx: 0, active: false },
    type: { x: 1600, y: 200, vx: 0, active: false },
    motion: { x: -120, y: 540, vx: 0, active: false },
    telemetry: { x: 1600, y: 500, vx: 0, active: false },
  });

  const boxRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boxLabelRefs = useRef<(HTMLDivElement | null)[]>([]);
  const boxCornerRefs = useRef<(HTMLSpanElement | null)[][]>(
    Array.from({ length: BOX_POOL_SIZE }, () => [])
  );

  const hudCounterRef = useRef<{ done: number; total: number }>({ done: 0, total: 0 });

  const syncPhase = useCallback((next: 'building' | 'idle' | 'paused') => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const hideAllOverlays = useCallback(() => {
    for (const id of AGENT_ORDER) {
      const cEl = cursorRefs.current[id];
      if (cEl) cEl.style.opacity = '0';
      cursorPosRef.current[id].active = false;
    }
    for (let i = 0; i < BOX_POOL_SIZE; i++) {
      const bEl = boxRefs.current[i];
      if (bEl) bEl.style.opacity = '0';
    }
  }, []);

  const stopAnimationLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const finishAllImmediately = useCallback(
    (nextPhase: 'idle' | 'paused' = 'idle') => {
      stopAnimationLoop();
      tasksRef.current = [];
      queuedElementsRef.current.clear();
      document.querySelectorAll<HTMLElement>('[data-agent-block]').forEach((el) => {
        builtElementsRef.current.add(el);
      });
      revealAllElements();
      hideAllOverlays();
      lastAppliedCssSpeedRef.current = 1;
      setAgentSpeedVar(1);
      hudCounterRef.current = { done: 0, total: 0 };
      setHudProgress({ done: 0, total: 0 });
      syncPhase(nextPhase);
    },
    [hideAllOverlays, stopAnimationLoop, syncPhase]
  );

  const computeAccelFactor = (pendingInView = 0) => {
    const pxPerSec = scrollSpeedRef.current;
    let velocityBoost = 1;
    if (pxPerSec > 240) {
      const norm = Math.min(1, (pxPerSec - 240) / 1900);
      velocityBoost = 1 + Math.pow(norm, 1.35) * 6.5;
    }
    const backlogBoost = pendingInView > 4 ? 1 + Math.min(2.2, (pendingInView - 4) * 0.28) : 1;
    return Math.min(9, velocityBoost * backlogBoost);
  };

  const ensureLoopRunning = useCallback(() => {
    if (rafRef.current !== null) return;

    lastFrameNowRef.current = performance.now();

    const tick = (now: number) => {
      if (phaseRef.current !== 'building') {
        rafRef.current = null;
        return;
      }

      const realDt = Math.min(48, Math.max(4, now - lastFrameNowRef.current));
      lastFrameNowRef.current = now;

      scrollSpeedRef.current *= Math.pow(0.935, realDt / 16.67);
      if (scrollSpeedRef.current < 10) scrollSpeedRef.current = 0;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const { triggerY, deadlineY } = getTriggerAndDeadlineY(vh);
      const spatialSpan = Math.max(80, triggerY - deadlineY);
      const tasks = tasksRef.current;

      let activeQueueCount = 0;
      for (let i = 0; i < tasks.length; i++) {
        if (tasks[i].status !== 'done') activeQueueCount++;
      }

      const accelFactor = computeAccelFactor(activeQueueCount);
      simTimeRef.current += realDt * accelFactor;
      const simNow = simTimeRef.current;

      if (
        Math.abs(accelFactor - lastAppliedCssSpeedRef.current) >= 0.1 ||
        (accelFactor === 1 && lastAppliedCssSpeedRef.current !== 1)
      ) {
        lastAppliedCssSpeedRef.current = accelFactor;
        setAgentSpeedVar(accelFactor);
      }

      if (tasks.length === 0) {
        hideAllOverlays();
        setAgentSpeedVar(1);
        syncPhase('idle');
        rafRef.current = null;
        return;
      }

      const agentActiveTask = new Map<AgentId, { task: BuildTask; progress: number }>();
      const agentNextTask = new Map<AgentId, BuildTask>();
      let doneCount = 0;
      let anyFlashOrPending = false;
      let boxIndex = 0;

      for (let i = 0; i < tasks.length; i++) {
        const task = tasks[i];

        if (task.status === 'done') {
          doneCount++;
          if (simNow < task.flashUntil && boxIndex < BOX_POOL_SIZE) {
            anyFlashOrPending = true;
            const rect = task.el.getBoundingClientRect();
            if (rect.width > 0 && rect.height > 0 && rect.bottom > 40 && rect.top < vh) {
              const bEl = boxRefs.current[boxIndex];
              const lEl = boxLabelRefs.current[boxIndex];
              const color = AGENTS[task.agent].color;
              if (bEl) {
                bEl.style.opacity = '1';
                bEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
                bEl.style.width = `${rect.width}px`;
                bEl.style.height = `${rect.height}px`;
                bEl.style.border = `1.5px solid ${color}`;
                bEl.style.backgroundColor = `${color}12`;
              }
              if (lEl) {
                lEl.style.opacity = '1';
                lEl.style.color = color;
                lEl.style.borderColor = `${color}66`;
                lEl.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)} • ✓`;
              }
              for (const corner of boxCornerRefs.current[boxIndex]) {
                if (corner) {
                  corner.style.opacity = '1';
                  corner.style.backgroundColor = color;
                }
              }
              boxIndex++;
            }
          }
          continue;
        }

        anyFlashOrPending = true;

        const rect = task.el.getBoundingClientRect();
        if (rect.bottom < 48 && window.scrollY > 40) {
          task.status = 'done';
          task.flashUntil = 0;
          task.el.setAttribute('data-agent-state', 'built');
          queuedElementsRef.current.delete(task.el);
          builtElementsRef.current.add(task.el);
          doneCount++;
          continue;
        }

        // Spatial deadline: ensure any scroll-triggered element reaches 100% built by the 50% middle line
        const timeProgress = (simNow - task.startTime) / task.durationMs;
        let spatialProgress = 0;
        if (task.spatialLocked) {
          const anchorY = getElementAnchorY(rect);
          spatialProgress = Math.max(0, Math.min(1, (triggerY - anchorY) / spatialSpan));
        }
        const effectiveProgress = Math.max(timeProgress, spatialProgress);

        if (effectiveProgress >= 1) {
          task.status = 'done';
          task.flashUntil = simNow + 220;
          task.el.setAttribute('data-agent-state', 'built');
          queuedElementsRef.current.delete(task.el);
          builtElementsRef.current.add(task.el);
          doneCount++;
          continue;
        }

        if (effectiveProgress > 0 || simNow >= task.startTime) {
          if (task.status !== 'building') {
            task.status = 'building';
            task.el.setAttribute('data-agent-state', 'building');
            if (!task.departCaptured) {
              const curPos = cursorPosRef.current[task.agent];
              const cfg = AGENTS[task.agent];
              task.departX = curPos.active ? curPos.x : (cfg.restX / 100) * vw;
              task.departY = curPos.active ? curPos.y : (cfg.restY / 100) * vh;
              task.departCaptured = true;
            }
          }
          const clampedProgress = Math.max(0.02, Math.min(1, effectiveProgress));
          agentActiveTask.set(task.agent, { task, progress: clampedProgress });

          if (boxIndex < BOX_POOL_SIZE && rect.width > 0 && rect.height > 0 && rect.bottom > 40 && rect.top < vh) {
            const bEl = boxRefs.current[boxIndex];
            const lEl = boxLabelRefs.current[boxIndex];
            const color = AGENTS[task.agent].color;
            if (bEl) {
              bEl.style.opacity = '1';
              bEl.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0)`;
              bEl.style.width = `${rect.width}px`;
              bEl.style.height = `${rect.height}px`;
              bEl.style.border = `1px solid ${color}b0`;
              bEl.style.backgroundColor = `${color}0a`;
            }
            if (lEl) {
              lEl.style.opacity = '1';
              lEl.style.color = color;
              lEl.style.borderColor = `${color}55`;
              lEl.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)} • ${task.actionText}`;
            }
            for (const corner of boxCornerRefs.current[boxIndex]) {
              if (corner) {
                corner.style.opacity = '1';
                corner.style.backgroundColor = color;
              }
            }
            boxIndex++;
          }
        } else if (!agentNextTask.has(task.agent)) {
          agentNextTask.set(task.agent, task);
        }
      }

      for (let i = boxIndex; i < BOX_POOL_SIZE; i++) {
        const bEl = boxRefs.current[i];
        if (bEl) bEl.style.opacity = '0';
      }

      for (const agentId of AGENT_ORDER) {
        const cfg = AGENTS[agentId];
        const cEl = cursorRefs.current[agentId];
        const aEl = cursorActionRefs.current[agentId];
        const pos = cursorPosRef.current[agentId];

        const activeEntry = agentActiveTask.get(agentId);
        const upcoming = agentNextTask.get(agentId);

        let nextX = pos.x;
        let nextY = pos.y;
        let visible = false;
        let action = 'standby';
        let clicking = false;

        if (activeEntry) {
          const { task, progress } = activeEntry;
          const rect = task.el.getBoundingClientRect();
          const localU = 0.14 + progress * 0.72;
          const localV = 0.3 + Math.sin(progress * Math.PI) * 0.28;
          const lockX = Math.max(12, Math.min(vw - 140, rect.left + rect.width * localU));
          const lockY = Math.max(66, Math.min(vh - 48, rect.top + rect.height * localV));

          const flight = easeOutCubic(Math.min(1, progress / 0.24));
          nextX = task.departX + (lockX - task.departX) * flight;
          nextY = task.departY + (lockY - task.departY) * flight;
          visible = rect.bottom > 40 && rect.top < vh;
          action = accelFactor >= 1.8 ? `${task.actionText} ${accelFactor.toFixed(1)}x` : task.actionText;
          clicking = progress > 0.84;
        } else if (upcoming) {
          const rect = upcoming.el.getBoundingClientRect();
          const targetX = Math.max(12, Math.min(vw - 140, rect.left + 20));
          const targetY = Math.max(66, Math.min(vh - 48, rect.top + 18));
          if (!pos.active) {
            pos.x = (cfg.restX / 100) * vw;
            pos.y = (cfg.restY / 100) * vh;
          }
          nextX = pos.x + (targetX - pos.x) * 0.26;
          nextY = pos.y + (targetY - pos.y) * 0.26;
          visible = rect.bottom > 40 && rect.top < vh;
          action = 'next';
        } else if (pos.active) {
          const restX = (cfg.restX / 100) * vw;
          const restY = (cfg.restY / 100) * vh;
          nextX = pos.x + (restX - pos.x) * 0.2;
          nextY = pos.y + (restY - pos.y) * 0.2;
          const dist = Math.hypot(restX - nextX, restY - nextY);
          visible = dist > 30 && nextX > -40 && nextX < vw + 40;
          action = '✓';
        }

        const dx = nextX - pos.x;
        pos.x = nextX;
        pos.y = nextY;
        pos.vx = pos.vx * 0.65 + dx * 0.35;
        pos.active = visible;

        if (cEl) {
          cEl.style.opacity = visible ? '1' : '0';
          if (visible) {
            const tilt = Math.max(-14, Math.min(14, pos.vx * 0.45));
            const scale = clicking ? 0.84 : 1;
            cEl.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scale(${scale}) rotate(${tilt.toFixed(1)}deg)`;
          }
        }
        if (aEl && visible) {
          const nextText = `· ${action}`;
          if (aEl.textContent !== nextText) aEl.textContent = nextText;
        }
      }

      if (hudCounterRef.current.done !== doneCount || hudCounterRef.current.total !== tasks.length) {
        hudCounterRef.current = { done: doneCount, total: tasks.length };
        setHudProgress({ done: doneCount, total: tasks.length });
      }

      if (!anyFlashOrPending && doneCount >= tasks.length) {
        tasksRef.current = [];
        hideAllOverlays();
        lastAppliedCssSpeedRef.current = 1;
        setAgentSpeedVar(1);
        hudCounterRef.current = { done: 0, total: 0 };
        setHudProgress({ done: 0, total: 0 });
        syncPhase('idle');
        rafRef.current = null;
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [hideAllOverlays, syncPhase]);

  const enqueueElements = useCallback(
    (
      elements: HTMLElement[],
      {
        initialDelayMs = 0,
        staggerMs = 95,
        durationMs = 520,
        spatialLocked = true,
      }: { initialDelayMs?: number; staggerMs?: number; durationMs?: number; spatialLocked?: boolean } = {}
    ) => {
      if (elements.length === 0) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const modalOpen = Boolean(document.querySelector('main[inert]'));
      if (prefersReduced || phaseRef.current === 'paused' || modalOpen) {
        elements.forEach((el) => {
          el.setAttribute('data-agent-state', 'built');
          builtElementsRef.current.add(el);
        });
        return;
      }

      const simNow = simTimeRef.current;
      let added = 0;

      for (const el of elements) {
        if (builtElementsRef.current.has(el) || queuedElementsRef.current.has(el)) continue;

        el.setAttribute('data-agent-state', 'wireframe');
        queuedElementsRef.current.add(el);

        const roleAttr = el.getAttribute('data-agent-role') as AgentId | null;
        let agent: AgentId;
        if (roleAttr && AGENTS[roleAttr]) {
          agent = roleAttr;
        } else {
          agent = AGENT_ORDER.reduce((best, curr) =>
            agentFreeAtRef.current[curr] < agentFreeAtRef.current[best] ? curr : best
          );
        }

        const customAction = el.getAttribute('data-agent-action');
        const bank = DEFAULT_ACTIONS[agent];
        const actionText = customAction || bank[added % bank.length];

        const isFastScrolling = scrollSpeedRef.current > 550;
        const effectiveDelay = isFastScrolling ? 0 : initialDelayMs;
        const effectiveStagger = isFastScrolling ? 0 : staggerMs * 0.45;
        const agentGap = isFastScrolling ? 0 : 40;

        // Cap queuing lag so elements entering the 72% zone never wait behind old tasks
        const rawFloor =
          agentFreeAtRef.current[agent] > simNow
            ? agentFreeAtRef.current[agent] + agentGap
            : simNow + effectiveDelay;
        const maxWaitFloor = simNow + (spatialLocked ? 140 : 900);
        const agentFloor = Math.min(rawFloor, maxWaitFloor);
        const startTime = Math.max(agentFloor, simNow + effectiveDelay + Math.min(added * effectiveStagger, 180));
        agentFreeAtRef.current[agent] = startTime + durationMs;

        tasksRef.current.push({
          el,
          agent,
          actionText,
          startTime,
          durationMs,
          spatialLocked,
          status: 'pending',
          flashUntil: 0,
          departX: 0,
          departY: 0,
          departCaptured: false,
        });
        added++;
      }

      if (added > 0 && tasksRef.current.length > 0) {
        syncPhase('building');
        ensureLoopRunning();
      }
    },
    [ensureLoopRunning, syncPhase]
  );

  // Setup spatial 72%-to-50% scroll engine + Hero load build
  useEffect(() => {
    stopAnimationLoop();
    tasksRef.current = [];
    queuedElementsRef.current.clear();
    builtElementsRef.current.clear();
    simTimeRef.current = 0;
    scrollSpeedRef.current = 0;
    jumpingRef.current = false;
    lastAppliedCssSpeedRef.current = 1;
    setAgentSpeedVar(1);
    AGENT_ORDER.forEach((id) => {
      agentFreeAtRef.current[id] = 0;
    });
    hudCounterRef.current = { done: 0, total: 0 };

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    if (mq.matches) {
      revealAllElements();
      return;
    }

    const allBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-agent-block]'));
    const vh = window.innerHeight;
    const { triggerY } = getTriggerAndDeadlineY(vh);

    const initialVisible: HTMLElement[] = [];
    for (const el of allBlocks) {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0) {
        el.setAttribute('data-agent-state', 'built');
        builtElementsRef.current.add(el);
      } else {
        el.setAttribute('data-agent-state', 'wireframe');
        const inHero = Boolean(el.closest('#hero'));
        const anchorY = getElementAnchorY(rect);
        if ((inHero && window.scrollY < 40) || (anchorY <= triggerY && rect.bottom > 50)) {
          initialVisible.push(el);
        }
      }
    }

    enqueueElements(initialVisible, {
      initialDelayMs: 160,
      staggerMs: 200,
      durationMs: 620,
      spatialLocked: false,
    });

    const scanBlocksForTriggerZone = () => {
      if (phaseRef.current === 'paused' || jumpingRef.current) return;

      const curVh = window.innerHeight;
      const { triggerY: curTriggerY } = getTriggerAndDeadlineY(curVh);
      const toBuild: HTMLElement[] = [];

      for (const el of allBlocks) {
        if (builtElementsRef.current.has(el) || queuedElementsRef.current.has(el)) continue;

        const rect = el.getBoundingClientRect();
        if (rect.bottom < 40 && window.scrollY > 40) {
          el.setAttribute('data-agent-state', 'built');
          builtElementsRef.current.add(el);
          continue;
        }

        const anchorY = getElementAnchorY(rect);
        if (anchorY <= curTriggerY && rect.bottom > 48) {
          toBuild.push(el);
        }
      }

      if (toBuild.length > 0) {
        // Build headlines first if entering simultaneously with a card
        toBuild.sort((a, b) => {
          const aWipe = a.hasAttribute('data-agent-reveal') ? 0 : 1;
          const bWipe = b.hasAttribute('data-agent-reveal') ? 0 : 1;
          return aWipe - bWipe;
        });

        enqueueElements(toBuild, {
          initialDelayMs: 0,
          staggerMs: 100,
          durationMs: 520,
          spatialLocked: true,
        });
      }
    };

    let lastScrollY = window.scrollY;
    let lastScrollAt = performance.now();

    const handleScroll = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dy = Math.abs(currentY - lastScrollY);
      const dt = Math.max(8, now - lastScrollAt);

      if (dy > 0) {
        const instantPxPerSec = (dy / dt) * 1000;
        scrollSpeedRef.current = Math.max(
          scrollSpeedRef.current * 0.65,
          Math.min(5000, instantPxPerSec)
        );
      }

      lastScrollY = currentY;
      lastScrollAt = now;

      scanBlocksForTriggerZone();
    };

    let jumpSafetyTimer: number | null = null;
    const endJump = () => {
      if (!jumpingRef.current) return;
      jumpingRef.current = false;
      if (jumpSafetyTimer !== null) {
        window.clearTimeout(jumpSafetyTimer);
        jumpSafetyTimer = null;
      }
      scanBlocksForTriggerZone();
    };

    const handleJump = (e: Event) => {
      const jumping = Boolean((e as CustomEvent<{ jumping?: boolean }>).detail?.jumping);
      if (jumping) {
        jumpingRef.current = true;
        if (jumpSafetyTimer !== null) window.clearTimeout(jumpSafetyTimer);
        jumpSafetyTimer = window.setTimeout(endJump, 950);
      } else {
        endJump();
      }
    };

    const handleReplay = () => {
      stopAnimationLoop();
      hideAllOverlays();
      tasksRef.current = [];
      queuedElementsRef.current.clear();
      scrollSpeedRef.current = 0;
      lastAppliedCssSpeedRef.current = 1;
      setAgentSpeedVar(1);

      const currentVh = window.innerHeight;
      const { triggerY: curTriggerY } = getTriggerAndDeadlineY(currentVh);
      const simNow = simTimeRef.current;
      AGENT_ORDER.forEach((id) => {
        agentFreeAtRef.current[id] = simNow;
      });

      const visibleTargets: HTMLElement[] = [];

      for (const el of allBlocks) {
        const rect = el.getBoundingClientRect();
        if (rect.bottom < 40) {
          builtElementsRef.current.add(el);
          el.setAttribute('data-agent-state', 'built');
        } else {
          builtElementsRef.current.delete(el);
          el.setAttribute('data-agent-state', 'wireframe');
          const anchorY = getElementAnchorY(rect);
          if ((window.scrollY < 40 && el.closest('#hero')) || anchorY <= curTriggerY) {
            visibleTargets.push(el);
          }
        }
      }

      if (visibleTargets.length > 0) {
        enqueueElements(visibleTargets, {
          initialDelayMs: 100,
          staggerMs: 160,
          durationMs: 580,
          spatialLocked: false,
        });
      } else {
        hudCounterRef.current = { done: 0, total: 0 };
        setHudProgress({ done: 0, total: 0 });
        syncPhase('idle');
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phaseRef.current === 'building') {
        finishAllImmediately('idle');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', scanBlocksForTriggerZone, { passive: true });
    window.addEventListener('wheel', endJump, { passive: true });
    window.addEventListener('touchstart', endJump, { passive: true });
    window.addEventListener('agentic:jump', handleJump);
    window.addEventListener('agentic:replay', handleReplay);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      if (jumpSafetyTimer !== null) window.clearTimeout(jumpSafetyTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', scanBlocksForTriggerZone);
      window.removeEventListener('wheel', endJump);
      window.removeEventListener('touchstart', endJump);
      window.removeEventListener('agentic:jump', handleJump);
      window.removeEventListener('agentic:replay', handleReplay);
      window.removeEventListener('keydown', handleKeyDown);
      stopAnimationLoop();
      tasksRef.current = [];
      queuedElementsRef.current.clear();
      builtElementsRef.current.clear();
      hideAllOverlays();
      setAgentSpeedVar(1);
      phaseRef.current = 'idle';
    };
  }, [enqueueElements, finishAllImmediately, hideAllOverlays, stopAnimationLoop, syncPhase]);

  const handleReplayClick = () => {
    window.dispatchEvent(new CustomEvent('agentic:replay'));
  };

  const handleTogglePause = () => {
    if (phase === 'paused') {
      syncPhase('idle');
      handleReplayClick();
    } else {
      finishAllImmediately('paused');
    }
  };

  if (reducedMotion) {
    return null;
  }

  return (
    <>
      {/* Pooled CAD Bounding Boxes (active/flash only — zero clutter) */}
      <div className="fixed inset-0 z-[94] pointer-events-none overflow-hidden" aria-hidden="true">
        {Array.from({ length: BOX_POOL_SIZE }).map((_, idx) => (
          <div
            key={idx}
            ref={(el) => {
              boxRefs.current[idx] = el;
            }}
            className="fixed top-0 left-0 rounded-[10px] will-change-transform transition-opacity duration-150"
            style={{ opacity: 0 }}
          >
            {[
              '-top-1 -left-1',
              '-top-1 -right-1',
              '-bottom-1 -left-1',
              '-bottom-1 -right-1',
            ].map((posClass, cIdx) => (
              <span
                key={cIdx}
                ref={(el) => {
                  boxCornerRefs.current[idx][cIdx] = el;
                }}
                className={`absolute ${posClass} w-2 h-2 rounded-[1px]`}
                style={{ opacity: 0 }}
              />
            ))}
            <div
              ref={(el) => {
                boxLabelRefs.current[idx] = el;
              }}
              className="absolute -top-5 left-2 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold tracking-wide uppercase whitespace-nowrap shadow-md bg-[#0b0b0e] border"
              style={{ opacity: 0 }}
            />
          </div>
        ))}
      </div>

      {/* 4 Autonomous Multi-Cursor Swarm Nodes (Local-Coordinate Locked) */}
      <div className="fixed inset-0 z-[96] pointer-events-none overflow-hidden" aria-hidden="true">
        {AGENT_ORDER.map((agentId) => {
          const cfg = AGENTS[agentId];
          return (
            <div
              key={agentId}
              ref={(el) => {
                cursorRefs.current[agentId] = el;
              }}
              className="fixed top-0 left-0 will-change-transform transition-opacity duration-150"
              style={{ opacity: 0, transform: 'translate3d(-120px, -120px, 0)' }}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                className="drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]"
              >
                <path
                  d="M4 3L19.5 11.2L12.2 13.4L9.2 20.5L4 3Z"
                  fill={cfg.color}
                  stroke="#060606"
                  strokeWidth="1.75"
                  strokeLinejoin="round"
                />
              </svg>

              <div
                className="ml-3.5 -mt-1 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full backdrop-blur-md border shadow-xl font-mono text-[10px] font-semibold whitespace-nowrap"
                style={{
                  backgroundColor: cfg.bg,
                  borderColor: cfg.border,
                  color: cfg.text,
                }}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full animate-pulse"
                  style={{ backgroundColor: cfg.color }}
                />
                <span>{cfg.label}</span>
                <span
                  ref={(el) => {
                    cursorActionRefs.current[agentId] = el;
                  }}
                  className="text-white/75 font-normal"
                >
                  · standby
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Compact Floating Agentic Build HUD Control (WCAG 2.2.2 Compliant) */}
      <div className="fixed bottom-4 right-4 z-[95] flex items-center gap-2 px-3 py-2 rounded-full bg-[#0b0b0f]/90 backdrop-blur-xl border border-white/15 shadow-[0_8px_32px_rgba(0,0,0,0.65)] font-mono text-[11px]">
        <div className="flex items-center gap-2 pl-1 pr-2">
          <FiCpu
            className={`w-3.5 h-3.5 ${
              phase === 'building'
                ? 'text-accent animate-spin'
                : phase === 'paused'
                  ? 'text-hud-muted'
                  : 'text-emerald-400'
            }`}
          />
          <span className="text-white/90 font-semibold tracking-wider hidden sm:inline">
            {phase === 'building' && hudProgress.total > 0
              ? `AGENTS BUILDING ${hudProgress.done}/${hudProgress.total}`
              : phase === 'paused'
                ? 'SWARM PAUSED'
                : 'AGENTIC BUILD'}
          </span>
        </div>

        {phase === 'building' && (
          <button
            type="button"
            onClick={() => finishAllImmediately('idle')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-black font-bold hover:bg-accent-light transition-colors cursor-pointer"
          >
            <FiSkipForward className="w-3 h-3" />
            <span>Skip</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleReplayClick}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          aria-label="Replay agentic multi-cursor build from current scroll position"
        >
          <FiRotateCcw className="w-3 h-3 text-accent" />
          <span className="hidden xs:inline">Replay</span>
        </button>

        <button
          type="button"
          onClick={handleTogglePause}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-hud-muted hover:text-white transition-colors cursor-pointer"
          aria-label={phase === 'paused' ? 'Resume agentic build animations' : 'Pause agentic build animations'}
        >
          {phase === 'paused' ? <FiPlay className="w-3 h-3 text-emerald-400" /> : <FiPause className="w-3 h-3" />}
          <span className="hidden sm:inline">{phase === 'paused' ? 'Resume' : 'Pause'}</span>
        </button>
      </div>
    </>
  );
}
