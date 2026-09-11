import { createPortal } from "react-dom";
import "./bottom-sheet.css";

// Painel que sobe do rodapé (mobile) — casca usada por ModalLancamento e ModalEditar.
// eyebrow: texto pequeno acima do título · title: string ou nó · children: conteúdo do formulário
export default function BottomSheet({ eyebrow, title, onClose, children }) {
  return createPortal(
    <>
      <div className="sheet-overlay" onClick={onClose} />
      <div className="sheet">
        <div className="sheet__grab" />

        <div className="sheet__head">
          <div>
            {eyebrow && <div className="sheet__eyebrow">{eyebrow}</div>}
            <div className="sheet__title">{title}</div>
          </div>
          <button className="sheet__close" onClick={onClose} aria-label="Fechar">✕</button>
        </div>

        {children}
      </div>
    </>,
    document.body
  );
}
