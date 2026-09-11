import { useState } from "react";

// Tilt 3D do cartão de destaque no mobile (pointer move).
// Espalhe o retorno no elemento: <div {...useTilt()}> — inclui className "mob-card".
export default function useTilt(max = 14) {
  const [t, setT] = useState({ rx: 0, ry: 0, on: false });
  const onMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    setT({ rx: -py * max, ry: px * (max + 2), on: true });
  };
  const onLeave = () => setT({ rx: 0, ry: 0, on: false });
  return {
    onPointerMove: onMove,
    onPointerLeave: onLeave,
    className: t.on ? "mob-card mob-card--tilting" : "mob-card",
    style: { transform: `perspective(900px) rotateX(${t.rx}deg) rotateY(${t.ry}deg)` },
  };
}
