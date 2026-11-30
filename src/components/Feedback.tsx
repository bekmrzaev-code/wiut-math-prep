import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type Tone = 'ok' | 'bad' | 'info' | 'warn';

interface ToastItem {
  id: number;
  text: string;
  tone: Tone;
}

interface ConfirmOptions {
  title: string;
  body?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

interface UI {
  toast: (text: string, tone?: Tone) => void;
  confirm: (o: ConfirmOptions) => Promise<boolean>;
}

const Ctx = createContext<UI | null>(null);

const TONE_ICON = { ok: CircleCheck, bad: CircleAlert, info: Info, warn: TriangleAlert };

export function UIProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [dialog, setDialog] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const seq = useRef(0);

  const toast = useCallback((text: string, tone: Tone = 'ok') => {
    const id = ++seq.current;
    setToasts((t) => [...t.slice(-2), { id, text, tone }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setDialog({ ...o, resolve })), []);

  const close = (v: boolean) => {
    dialog?.resolve(v);
    setDialog(null);
  };

  return (
    <Ctx.Provider value={{ toast, confirm }}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => {
          const I = TONE_ICON[t.tone];
          return (
            <div key={t.id} className={`toast ${t.tone}`}>
              <I size={18} aria-hidden />
              <span>{t.text}</span>
              <button className="toast-x" aria-label="Yopish" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
                <X size={15} />
              </button>
            </div>
          );
        })}
      </div>
      {dialog && <ConfirmDialog o={dialog} onClose={close} />}
    </Ctx.Provider>
  );
}

function ConfirmDialog({ o, onClose }: { o: ConfirmOptions; onClose: (v: boolean) => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      className="dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose(false);
      }}
      onClick={(e) => e.target === ref.current && onClose(false)}
      aria-labelledby="dlg-title"
    >
      <div className="dialog-body">
        <span className={`dialog-icon ${o.danger ? 'bad' : 'accent'}`} aria-hidden>
          {o.danger ? <TriangleAlert size={22} /> : <Info size={22} />}
        </span>
        <h2 id="dlg-title">{o.title}</h2>
        {o.body && <div className="muted">{o.body}</div>}
      </div>
      <div className="dialog-actions">
        <button className="btn" onClick={() => onClose(false)}>
          {o.cancelLabel ?? 'Bekor qilish'}
        </button>
        <button className={`btn ${o.danger ? 'danger-solid' : 'primary'}`} onClick={() => onClose(true)} autoFocus>
          {o.confirmLabel ?? 'Tasdiqlash'}
        </button>
      </div>
    </dialog>
  );
}

export function useUI(): UI {
  const u = useContext(Ctx);
  if (!u) throw new Error('UIProvider missing');
  return u;
}
