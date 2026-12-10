"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);

  const toast = useCallback((text: string) => {
    setMessage(text);
  }, []);

  useEffect(() => {
    if (!message) return;
    const id = window.setTimeout(() => setMessage(null), 2200);
    return () => window.clearTimeout(id);
  }, [message]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {message ? (
        <div className="fixed bottom-[22px] left-1/2 z-30 -translate-x-1/2 rounded-[14px] bg-navy px-4 py-[11px] text-[13.5px] font-bold text-white shadow-[0_10px_30px_#06143344]">
          {message}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
