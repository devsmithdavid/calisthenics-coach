import { getState } from './store';

let ctx: AudioContext | null = null;

export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch {
    /* 무시 */
  }
}

export function beep(times = 1, freq = 880) {
  if (getState().settings.sound) {
    try {
      ctx ??= new AudioContext();
      const c = ctx;
      for (let i = 0; i < times; i++) {
        const t = c.currentTime + i * 0.25;
        const o = c.createOscillator();
        const g = c.createGain();
        o.frequency.value = freq;
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        o.connect(g).connect(c.destination);
        o.start(t);
        o.stop(t + 0.2);
      }
    } catch {
      /* 무시 */
    }
  }
  if ('vibrate' in navigator) navigator.vibrate(times > 1 ? [200, 100, 200] : 150);
}

let lock: WakeLockSentinel | null = null;
export async function keepAwake(on: boolean) {
  try {
    if (on && 'wakeLock' in navigator && !lock) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => (lock = null));
    } else if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    /* 지원하지 않는 브라우저 */
  }
}
