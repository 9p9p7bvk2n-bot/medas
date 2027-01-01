"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/** Колокольчик из двух нот. Звук рисует сам браузер, поэтому файл загружать не нужно. */
function chime(audio: AudioContext) {
  for (const [delay, pitch] of [[0, 880], [0.22, 1318.5]] as const) {
    const at = audio.currentTime + delay;
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.5, at + 0.015);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 1.1);
    volume.connect(audio.destination);
    for (const [times, level] of [[1, 1], [2, 0.25]] as const) {
      const tone = audio.createOscillator();
      const part = audio.createGain();
      tone.frequency.value = pitch * times;
      part.gain.value = level;
      tone.connect(part).connect(volume);
      tone.start(at);
      tone.stop(at + 1.15);
    }
  }
}

/**
 * Браузер не даёт странице звучать, пока человек на ней ничего не нажал.
 * ready — звук разрешён. Любое нажатие на странице включает его само.
 */
export function useAlarm() {
  const audio = useRef<AudioContext | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const context = new AudioContext();
    audio.current = context;
    const update = () => setReady(context.state === "running");
    const wake = () => void context.resume().catch(() => {});
    context.addEventListener("statechange", update);
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    wake();
    return () => {
      context.removeEventListener("statechange", update);
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
      audio.current = null;
      void context.close();
    };
  }, []);

  const ring = useCallback(async () => {
    const context = audio.current;
    if (!context) return;
    if (context.state !== "running") await context.resume().catch(() => {});
    if (context.state === "running") chime(context);
  }, []);

  return { ready, ring };
}
