let sharedAudioCtx: AudioContext | null = null;

/**
 * Plays a gentle synthesized brass reception bell chime using Web Audio API.
 * Safe no-op if Web Audio is unavailable or blocked by browser autoplay policy.
 */
export function playReceptionBellSound(): void {
  if (typeof window === "undefined") return;
  try {
    const AudioContextCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioContextCtor) return;

    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioContextCtor();
    }
    if (sharedAudioCtx.state === "suspended") {
      void sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const fundamental = sharedAudioCtx.createOscillator();
    const harmonic = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    fundamental.type = "sine";
    fundamental.frequency.setValueAtTime(1318.5, now); // E6 warm brass bell

    harmonic.type = "triangle";
    harmonic.frequency.setValueAtTime(2637, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.15);

    fundamental.connect(gain);
    harmonic.connect(gain);
    gain.connect(sharedAudioCtx.destination);

    fundamental.start(now);
    harmonic.start(now);
    fundamental.stop(now + 1.2);
    harmonic.stop(now + 1.2);
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
