"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./soundtrack.module.css";

/**
 * One persistent soundtrack for the complete scroll experience.
 * Browsers block audible autoplay, so playback begins on the visitor's first
 * page interaction. The fixed control always lets the visitor pause/resume it.
 */
export default function SoundtrackPlayer() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const hasInteractedRef = useRef(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackError, setPlaybackError] = useState(false);

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      audio.volume = 0.32;
      await audio.play();
      setPlaybackError(false);
      setIsPlaying(true);
    } catch {
      // The visible play button remains available if the browser blocks playback.
      setIsPlaying(false);
      setPlaybackError(true);
    }
  }, []);

  const pausePlayback = useCallback(() => {
    audioRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const togglePlayback = useCallback(() => {
    // After a visitor uses the control, respect their explicit play/pause choice.
    hasInteractedRef.current = true;
    if (audioRef.current && !audioRef.current.paused) {
      pausePlayback();
    } else {
      void startPlayback();
    }
  }, [pausePlayback, startPlayback]);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) audio.volume = 0.32;

    const startAfterFirstGesture = (event: Event) => {
      if (hasInteractedRef.current) return;
      const target = event.target;
      // Let keyboard/mouse activation of the dedicated control use its own handler.
      if (target instanceof Element && target.closest("[data-soundtrack-control]")) return;
      hasInteractedRef.current = true;
      void startPlayback();
      window.removeEventListener("pointerdown", startAfterFirstGesture, true);
      window.removeEventListener("touchstart", startAfterFirstGesture, true);
      window.removeEventListener("keydown", startAfterFirstGesture, true);
    };

    window.addEventListener("pointerdown", startAfterFirstGesture, true);
    window.addEventListener("touchstart", startAfterFirstGesture, { capture: true, passive: true });
    window.addEventListener("keydown", startAfterFirstGesture, true);

    return () => {
      window.removeEventListener("pointerdown", startAfterFirstGesture, true);
      window.removeEventListener("touchstart", startAfterFirstGesture, true);
      window.removeEventListener("keydown", startAfterFirstGesture, true);
    };
  }, [startPlayback]);

  return (
    <div className={styles.player} data-soundtrack-control>
      <audio
        ref={audioRef}
        src="/audio/doomsday-screenplay-soundtrack.mp3"
        preload="auto"
        loop
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setPlaybackError(true);
          setIsPlaying(false);
        }}
      />

      <button
        className={styles.toggle}
        type="button"
        onClick={togglePlayback}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? "Pause soundtrack" : "Play soundtrack"}
        title={isPlaying ? "Pause soundtrack" : "Play soundtrack"}
      >
        <span className={`${styles.equalizer} ${isPlaying ? styles.active : styles.paused}`} aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className={styles.text}>Soundtrack</span>
        <span className={styles.status}>{isPlaying ? "ON" : "OFF"}</span>
      </button>
      {playbackError && <span className={styles.message}>Tap to play audio</span>}
    </div>
  );
}
