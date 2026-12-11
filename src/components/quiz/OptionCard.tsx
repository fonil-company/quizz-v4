interface Props {
  label: string;
  selected: boolean;
  onClick: () => void;
}

export default function OptionCard({ label, selected, onClick }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className="option flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left"
    >
      <span className="relative text-[0.9375rem] font-medium leading-snug text-balance">{label.replaceAll('R$ ', 'R$\u00a0')}</span>
      <span
        className={`relative flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 ${selected ? 'border-green bg-green text-on-green' : 'border-line-strong'}`}
      >
        {selected && <Check />}
      </span>
    </button>
  );
}

export function Check({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 12 12" width={size} height={size} fill="none" aria-hidden="true">
      <path className="draw" pathLength={1} d="M2 6.3l2.8 2.7L10 3.4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
