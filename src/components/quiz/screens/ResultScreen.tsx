import type { CSSProperties } from 'react';

const order = (i: number) => ({ '--i': i }) as CSSProperties;

export default function ResultScreen({ firstName }: { firstName: string }) {
  return (
    <div className="flex flex-col gap-8 py-3 md:py-6">
      <svg viewBox="0 0 64 64" className="size-16 text-green md:size-20" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle className="draw" style={{ animationDuration: '.8s' }} pathLength={1} cx="32" cy="32" r="29" transform="rotate(-90 32 32)" />
        <path className="draw" style={{ '--delay': '.6s' } as CSSProperties} pathLength={1} d="M20 33l8.5 8.5L45 24" />
      </svg>
      <h1 className="t-stagger-line text-balance text-[1.75rem] font-medium leading-[1.28] tracking-[-0.025em] md:text-[2.5rem]" style={order(3)}>
        {firstName}, <span className="text-green">obrigado</span> por responder a essas perguntas!
      </h1>
      <p className="t-stagger-line max-w-[52ch] leading-[1.75] text-ink-2" style={order(5)}>
        Em breve, <span className="text-ink">nosso time entrará em contato</span> para agendar sua reunião de consultoria e apresentar o <span className="text-ink">sistema de aquisição de novos clientes</span>.
      </p>
    </div>
  );
}
