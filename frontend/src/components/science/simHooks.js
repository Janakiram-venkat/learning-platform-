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

/** Sine tone through Web Audio. Starts only after a tap (browser rule). */
export function useTone(freq, amp) {
  const nodes = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return undefined;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return undefined;
    const ctx = new AC();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    gain.gain.value = 0;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    nodes.current = { ctx, osc, gain };
    return () => {
      osc.stop();
      ctx.close();
      nodes.current = null;
    };
  }, [on]);
  useEffect(() => {
    const n = nodes.current;
    if (!n) return;
    n.osc.frequency.setValueAtTime(freq, n.ctx.currentTime);
    n.gain.gain.setTargetAtTime(freq > 10000 ? 0 : 0.2 * amp, n.ctx.currentTime, 0.02);
  }, [freq, amp, on]);
  return [on, setOn];
}
