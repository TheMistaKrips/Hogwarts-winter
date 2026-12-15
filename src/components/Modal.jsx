import { useEffect, useId, useRef } from 'react';

// стек открытых окон: Esc закрывает только верхнее, скролл страницы блокируется пока открыто хоть одно
const stack = [];

function lockScroll() {
  if (stack.length === 1) {
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = sbw ? `${sbw}px` : '';
  }
}
function unlockScroll() {
  if (stack.length === 0) {
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  }
}

export default function Modal({ open, onClose, children, className = '', label }) {
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement;
    stack.push(id);
    lockScroll();
    const onKey = (e) => {
      if (e.key === 'Escape' && stack[stack.length - 1] === id) onClose();
    };
    document.addEventListener('keydown', onKey);
    ref.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      const i = stack.indexOf(id);
      if (i !== -1) stack.splice(i, 1);
      unlockScroll();
      prevFocus?.focus?.({ preventScroll: true });
    };
  }, [open, onClose, id]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div ref={ref} className={`modal ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>
        <button type="button" className="modal__close" onClick={onClose} aria-label="Закрыть">
          ×
        </button>
        {children}
      </div>
    </div>
  );
}
