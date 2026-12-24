import { ToastItem } from '../types/recipe';

interface ToastContainerProps {
  toasts: ToastItem[];
}

export default function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-6 z-50 flex flex-col gap-2 pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast-enter px-5 py-3 rounded-lg shadow-lg text-white text-sm font-medium ${
            toast.type === 'error' ? 'bg-danger' : 'bg-primary'
          }`}
        >
          {toast.message}
        </div>
      ))}
    </div>
  );
}
