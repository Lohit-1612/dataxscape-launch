import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import confetti from 'canvas-confetti';

export type LaunchPhase = 'idle' | 'shattering' | 'launching' | 'logo2k27';

export interface ShatterOriginRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export const LAUNCH_LOGO_SRC = '/assets/images/branding/dataxscape-launch-logo.png?v=2';
export const LOGO_2K27_SRC = '/assets/images/branding/dataxscape-2k27-logo.png';

export const DATA_LAYERS = [
  { label: 'DATA INGESTION', metric: '1.2M RECORDS/S' },
  { label: 'FEATURE PIPELINE', metric: '256-D EMBEDDINGS' },
  { label: 'NEURAL INFERENCE', metric: 'ATTENTION HEADS x16' },
  { label: 'SYSTEM CONVERGED', metric: '100% SYNCHRONIZED' },
] as const;

interface TriggerOptions {
  originRect?: ShatterOriginRect | null;
  onComplete?: () => void | Promise<void>;
}

/**
 * Coordinates the multi-stage DataXscape launch sequence:
 * logo shatter -> 4 Data Science layers -> 2K27 logo particle dissolve -> confetti.
 */
export function useLaunchSequence() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [launchPhase, setLaunchPhase] = useState<LaunchPhase>('idle');
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);
  const [progressPct, setProgressPct] = useState(0);
  const [shatterRect, setShatterRect] = useState<ShatterOriginRect | null>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    const preload2k26 = new Image();
    preload2k26.src = LAUNCH_LOGO_SRC;
    const preload2k27 = new Image();
    preload2k27.src = LOGO_2K27_SRC;

    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  const reveal2k27Duration = prefersReducedMotion ? 650 : 2850;

  const triggerLaunchSequence = useCallback(
    ({ originRect = null, onComplete }: TriggerOptions = {}) => {
      if (launchPhase !== 'idle') return;
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];

      setShatterRect(originRect);
      setLaunchPhase('shattering');
      setActiveLayerIdx(0);
      setProgressPct(18);

      const shatterDuration = prefersReducedMotion ? 250 : 900;
      const stepDelay = prefersReducedMotion ? 200 : 1050;
      const dataCompleteAt = shatterDuration + stepDelay * 4;

      timersRef.current.push(
        setTimeout(() => {
          setLaunchPhase('launching');
        }, shatterDuration),
        setTimeout(() => {
          setActiveLayerIdx(1);
          setProgressPct(46);
        }, shatterDuration + stepDelay),
        setTimeout(() => {
          setActiveLayerIdx(2);
          setProgressPct(78);
        }, shatterDuration + stepDelay * 2),
        setTimeout(() => {
          setActiveLayerIdx(3);
          setProgressPct(100);
        }, shatterDuration + stepDelay * 3),
        setTimeout(() => {
          setLaunchPhase('logo2k27');
        }, dataCompleteAt),
        setTimeout(async () => {
          try {
            confetti({
              particleCount: 110,
              spread: 90,
              origin: { y: 0.55 },
              colors: ['#00D2FF', '#38BDF8', '#3B82F6', '#FFFFFF'],
              disableForReducedMotion: true,
            });
          } catch {}

          if (onComplete) {
            await onComplete();
          }
          setLaunchPhase('idle');
        }, dataCompleteAt + reveal2k27Duration)
      );
    },
    [launchPhase, prefersReducedMotion, reveal2k27Duration]
  );

  return {
    launchPhase,
    activeLayerIdx,
    progressPct,
    shatterRect,
    reveal2k27Duration,
    isAnimating: launchPhase !== 'idle',
    triggerLaunchSequence,
  };
}
