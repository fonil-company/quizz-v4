import { useId, type InputHTMLAttributes } from 'react';

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function QuizInput({ label, error, ...props }: Props) {
  const id = useId();
  return (
    <div className="w-full">
      <label htmlFor={id} className="mb-3 block text-[0.9375rem] text-ink-2">{label}</label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className="field w-full rounded-2xl px-5 py-4 text-base text-ink"
        {...props}
      />
      {error && <p id={`${id}-error`} className="mt-2 text-error">{error}</p>}
    </div>
  );
}
