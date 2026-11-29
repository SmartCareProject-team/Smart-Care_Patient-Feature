import { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message, type) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500);
  }, []);

  const api = {
    success: (message) => show(message, 'success'),
    error: (message) => show(message, 'error'),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-24 left-4 z-50 flex flex-col items-center gap-2 sm:left-auto sm:items-end lg:bottom-6">
        {toasts.map((t) => {
          const error = t.type === 'error';
          const Icon = error ? AlertCircle : CheckCircle2;
          return (
            <div
              key={t.id}
              role="status"
              className="pointer-events-auto flex animate-pop items-center gap-3 rounded-xl border border-line bg-white py-3 pr-5 pl-4 text-sm font-medium text-ink shadow-[0_12px_32px_-12px_rgba(20,37,58,0.25)]"
            >
              <Icon className={`size-5 ${error ? 'text-brick-600' : 'text-sage-600'}`} aria-hidden="true" />
              {t.message}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
