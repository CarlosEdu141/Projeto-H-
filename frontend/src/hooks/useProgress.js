import { useEffect, useRef, useState } from "react";

// Contador animado — usado nos KPIs, no cartão e nas roscas do mobile.
// Retorna um progresso 0→1 com easing cubic-out; reinicia quando `deps` mudam.
// Respeita prefers-reduced-motion (vai direto para 1).
export default function useProgress(deps = [], dur = 1300) {
  const [p, setP] = useState(0);
  const raf = useRef(null);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setP(1); return; }
    const t0 = performance.now();
    const step = (t) => {
      let x = Math.min(1, (t - t0) / dur);
      x = 1 - Math.pow(1 - x, 3);
      setP(x);
      if (x < 1) raf.current = requestAnimationFrame(step);
    };
    setP(0);
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return p;
}
