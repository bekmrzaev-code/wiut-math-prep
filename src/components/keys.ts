import { useEffect, useRef } from 'react';

export interface KeyHandlers {
  /** positional option index 0..3 (A..D / 1..4) */
  onOption?: (pos: number) => void;
  onNext?: () => void;
  onPrev?: () => void;
  onHint?: () => void;
  onFlag?: () => void;
}

const isTyping = (t: EventTarget | null) => {
  const el = t as HTMLElement | null;
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable);
};

/** Keyboard shortcuts for answering: A–D or 1–4, Enter / → next, ← previous, H hint, F flag. */
export function useAnswerKeys(h: KeyHandlers, enabled = true) {
  const ref = useRef(h);
  ref.current = h;
  useEffect(() => {
    if (!enabled) return;
    const on = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || isTyping(e.target) || document.querySelector('dialog[open]')) return;
      const k = e.key.toLowerCase();
      const pos = 'abcd'.indexOf(k) >= 0 ? 'abcd'.indexOf(k) : '1234'.indexOf(k);
      if (pos >= 0 && k.length === 1 && ref.current.onOption) {
        e.preventDefault();
        ref.current.onOption(pos);
      } else if ((k === 'enter' || k === 'arrowright') && ref.current.onNext) {
        // let Enter activate a focused button normally
        if (k === 'enter' && (e.target as HTMLElement)?.tagName === 'BUTTON') return;
        e.preventDefault();
        ref.current.onNext();
      } else if (k === 'arrowleft' && ref.current.onPrev) {
        e.preventDefault();
        ref.current.onPrev();
      } else if (k === 'h' && ref.current.onHint) {
        ref.current.onHint();
      } else if (k === 'f' && ref.current.onFlag) {
        ref.current.onFlag();
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [enabled]);
}
