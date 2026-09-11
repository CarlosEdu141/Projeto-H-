import { useRef, useState } from "react";
import "./swipe-row.css";

const ABERTO = -140;   // deslocamento quando as ações estão visíveis
const LIMIAR = -60;    // arrasto mínimo para abrir

// Linha com swipe para a esquerda revelando Editar/Excluir (mobile).
export default function SwipeRow({ open, onOpen, onClose, onEditar, onExcluir, children }) {
  const drag = useRef(null);
  const [x, setX] = useState(0);
  const [dragging, setDragging] = useState(false);
  const tx = dragging ? x : open ? ABERTO : 0;

  return (
    <div className="swipe">
      <div className="swipe__actions">
        <button className="swipe__edit" onClick={() => { onClose(); onEditar(); }}>Editar</button>
        <button className="swipe__del" onClick={() => { onClose(); onExcluir(); }}>Excluir</button>
      </div>
      <div
        className={`swipe__front${dragging ? " swipe__front--drag" : ""}`}
        style={{ transform: `translateX(${tx}px)` }}
        onPointerDown={(e) => {
          drag.current = { x0: e.clientX, start: open ? ABERTO : 0 };
          try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* noop */ }
          setDragging(true); setX(drag.current.start);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          const d = drag.current.start + e.clientX - drag.current.x0;
          setX(Math.max(-150, Math.min(0, d)));
        }}
        onPointerUp={() => {
          if (!drag.current) return;
          if (x < LIMIAR) onOpen(); else onClose();
          drag.current = null; setDragging(false); setX(0);
        }}
        onPointerCancel={() => { drag.current = null; setDragging(false); setX(0); }}
      >
        {children}
      </div>
    </div>
  );
}
