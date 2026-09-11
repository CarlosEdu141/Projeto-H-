import { useSyncExternalStore } from "react";

// true quando a viewport está em modo mobile (mesmo breakpoint dos CSS: ≤767px)
export default function useIsMobile(query = "(max-width: 767px)") {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}
