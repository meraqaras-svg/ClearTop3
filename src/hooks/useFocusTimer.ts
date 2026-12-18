import { useCallback, useEffect, useRef, useState } from 'react';

export const DEFAULT_FOCUS_SECONDS = 25 * 60;

export interface FocusTimerState {
  activeTaskId: string | null;
  remainingSeconds: number;
  isRunning: boolean;
  isFinished: boolean;
  startForTask: (taskId: string) => void;
  togglePause: () => void;
  reset: () => void;
  stop: () => void;
}

function playGentleChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.95);
  } catch {
    // Audio playback may be blocked without user gesture; fail silently
  }
}

export function formatSeconds(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function useFocusTimer(initialSeconds = DEFAULT_FOCUS_SECONDS): FocusTimerState {
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(initialSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);

  const endTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isRunning || endTimeRef.current === null) return;

    const tick = () => {
      if (endTimeRef.current === null) return;
      const diffSec = Math.ceil((endTimeRef.current - Date.now()) / 1000);
      if (diffSec <= 0) {
        setRemainingSeconds(0);
        setIsRunning(false);
        setIsFinished(true);
        endTimeRef.current = null;
        playGentleChime();
      } else {
        setRemainingSeconds(diffSec);
      }
    };

    const intervalId = window.setInterval(tick, 250);
    return () => window.clearInterval(intervalId);
  }, [isRunning]);

  const startForTask = useCallback(
    (taskId: string) => {
      if (activeTaskId === taskId && isRunning) {
        // Pause if clicking the already-running task
        setIsRunning(false);
        endTimeRef.current = null;
        return;
      }
      if (activeTaskId === taskId && !isRunning && remainingSeconds > 0 && !isFinished) {
        endTimeRef.current = Date.now() + remainingSeconds * 1000;
        setIsRunning(true);
        return;
      }
      setActiveTaskId(taskId);
      setRemainingSeconds(initialSeconds);
      setIsFinished(false);
      endTimeRef.current = Date.now() + initialSeconds * 1000;
      setIsRunning(true);
    },
    [activeTaskId, initialSeconds, isFinished, isRunning, remainingSeconds]
  );

  const togglePause = useCallback(() => {
    if (!activeTaskId) return;
    if (isRunning) {
      setIsRunning(false);
      endTimeRef.current = null;
    } else if (remainingSeconds > 0) {
      endTimeRef.current = Date.now() + remainingSeconds * 1000;
      setIsFinished(false);
      setIsRunning(true);
    }
  }, [activeTaskId, isRunning, remainingSeconds]);

  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setRemainingSeconds(initialSeconds);
    endTimeRef.current = null;
  }, [initialSeconds]);

  const stop = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setActiveTaskId(null);
    setRemainingSeconds(initialSeconds);
    endTimeRef.current = null;
  }, [initialSeconds]);

  return {
    activeTaskId,
    remainingSeconds,
    isRunning,
    isFinished,
    startForTask,
    togglePause,
    reset,
    stop,
  };
}
