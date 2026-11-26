import { TIMELINE_UNITS } from "@/lib/constants";

/**
 * Navigate to a point in the scroll-driven cinematic timeline.
 * Values use the same timeline units as Experience.tsx.
 */
export function navigateToExperiencePoint(point: number) {
  if (typeof window === "undefined") return;

  const track = document.querySelector<HTMLElement>(".scroll-track");
  if (!track) {
    window.scrollTo({ top: 0, behavior: "smooth" });
    return;
  }

  const trackTop = track.getBoundingClientRect().top + window.scrollY;
  const scrollDistance = Math.max(0, track.offsetHeight - window.innerHeight);
  const progress = Math.min(1, Math.max(0, point / TIMELINE_UNITS));

  const target = trackTop + scrollDistance * progress;
  const lenis = (window as unknown as {
    __lenis?: { scrollTo: (value: number, options?: { duration?: number }) => void };
  }).__lenis;

  if (lenis) {
    lenis.scrollTo(target, { duration: 1.2 });
  } else {
    window.scrollTo({ top: target, behavior: "smooth" });
  }
}

/** Official BookMyShow movie listing for Avengers: Doomsday in Bengaluru. */
export const BOOKMYSHOW_URL =
  "https://in.bookmyshow.com/movies/bengaluru/avengers-doomsday/et00526329";

/** Open official ticket booking in a new tab; payment stays on BookMyShow. */
export function openTickets() {
  if (typeof window === "undefined") return;
  window.open(BOOKMYSHOW_URL, "_blank", "noopener,noreferrer");
}
