import { useEffect, useRef, useState } from 'react';
import useInView from '../robotics/shared/useInView';
import useReducedMotion from '../robotics/shared/useReducedMotion';

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

/** Calls `callback(dt seconds)` every animation frame while `running`. */
export function useFrame(callback, running = true) {
  const saved = useRef(callback);
  useEffect(() => {
    saved.current = callback;
  });
  useEffect(() => {
    if (!running) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      saved.current(dt);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [running]);
}

/**
 * Play / pause / replay / 0.25x clock for the science widgets.
 * Pauses itself off-screen and starts paused under prefers-reduced-motion.
 * `t` is seconds of sim time. `drive: false` = the widget runs its own loop.
 */
export function useSimClock({ autoplay = true, duration = 0, loop = false, drive = true } = {}) {
  const [ref, inView] = useInView();
  const reduced = useReducedMotion();
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(autoplay && !reduced);
  const [slow, setSlow] = useState(false);
  const active = playing && inView;

  useFrame(
    (dt) =>
      setT((v) => {
        const n = v + dt * (slow ? 0.25 : 1);
        if (!duration) return n;
        return loop ? n % duration : Math.min(n, duration);
      }),
    drive && active,
  );

  const replay = () => {
    setT(0);
    setPlaying(true);
  };
  return { ref, t, setT, playing, setPlaying, slow, setSlow, active, replay };
}
