import type { ReactNode } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';

interface Props {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export default function QuizButton({ children, onClick, disabled, loading }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled || loading}
      className="btn flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full px-6 py-4 text-base font-semibold text-on-green disabled:cursor-not-allowed disabled:text-ink-3"
    >
      {children}
      {loading ? <Loader2 size={20} className="animate-spin" /> : <ArrowRight size={20} className="btn-arrow" />}
    </button>
  );
}
