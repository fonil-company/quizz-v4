import Mark from './Mark';

interface Props {
  /** Trechos entre *asteriscos* ficam em destaque. */
  title: string;
  intro?: string;
  text?: string;
}

export default function Heading({ title, intro, text }: Props) {
  return (
    <div className="t-stagger-line flex flex-col gap-4 md:gap-5">
      {intro && <p className="text-ink-2">{intro}</p>}
      <h2 className="text-balance text-[1.625rem] font-medium leading-[1.3] tracking-[-0.02em] md:text-[2.125rem]">
        <Mark>{title}</Mark>
      </h2>
      {text && (
        <p className="max-w-[58ch] text-pretty leading-[1.75] text-ink-2">
          <Mark className="text-ink">{text}</Mark>
        </p>
      )}
    </div>
  );
}
