// utils/toast.tsx
import { toast } from 'react-hot-toast';
import { CheckCircle, XCircle, AlertCircle, X } from 'lucide-react'; // Added 'X' for close icon

type ToastType = 'success' | 'error' | 'info';

const icons = {
  success: <CheckCircle aria-hidden="true" className="text-green-500 w-8 h-8" />,
  error: <XCircle aria-hidden="true" className="text-red-500 w-8 h-8" />,
  info: <AlertCircle aria-hidden="true" className="text-blue-500 w-8 h-8" />,
};

export const CustomToast = ({
  title,
  message,
  type = 'success',
}: {
  title: string;
  message: string;
  type?: ToastType;
}) => {
  toast.custom((t) => (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      aria-live={type === 'error' ? 'assertive' : 'polite'}
      className={`${
        t.visible ? 'animate-enter' : 'animate-leave'
      } max-w-md w-fit bg-white dark:bg-zinc-900 shadow-lg rounded-xl pointer-events-auto flex items-start ring-1 ring-black ring-opacity-5 px-4 py-3 gap-4`}
    >
      <div className="flex-shrink-0 pt-1">{icons[type]}</div>
      <div className="flex-1">
        <p className="text-base font-semibold text-zinc-800 dark:text-zinc-100">{title}</p>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{message}</p>
      </div>
      <button
        type="button"
        onClick={() => toast.dismiss(t.id)}
        aria-label="Dismiss notification"
        className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
      >
        <X aria-hidden="true" className="w-5 h-5" />
      </button>
    </div>
  ));
};
