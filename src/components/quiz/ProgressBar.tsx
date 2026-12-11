export default function ProgressBar({ current, total }: { current: number; total: number }) {
  return (
    <div
      role="progressbar"
      aria-label="Progresso do cadastro"
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={current}
      className="flex items-center gap-1.5"
    >
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/15">
          <span
            className="block h-full origin-left rounded-full transition-transform duration-500 ease-out"
            style={{ background: 'var(--green-grad)', transform: `scaleX(${i < current ? 1 : 0})` }}
          />
        </span>
      ))}
      <span className="ml-2 text-sm tabular-nums text-ink-3">
        {current}/{total}
      </span>
    </div>
  );
}
