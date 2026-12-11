import type { CSSProperties } from 'react';
import { BarChart3, TrendingUp, Zap } from 'lucide-react';
import Mark from '../Mark';
import QuizButton from '../QuizButton';
import RevealWords from '../RevealWords';

const BENEFITS = [
  { icon: BarChart3, label: 'Análise da *estrutura comercial*' },
  { icon: TrendingUp, label: 'Mapeamento do *potencial de crescimento*' },
  { icon: Zap, label: '*Consultoria gratuita* para sua empresa' },
];

const order = (i: number) => ({ '--i': i }) as CSSProperties;

export default function WelcomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="mx-auto flex max-w-[820px] flex-col items-center text-center">
      <p className="t-stagger-line rounded-2xl border border-green/25 bg-green/8 px-5 py-2.5 text-sm leading-normal text-ink-2 md:rounded-full md:px-6 md:text-[0.9375rem]">
        <Mark className="font-medium text-green">
          {'Exclusivo para *distribuidoras/indústrias* que faturam *mais de R$\u00a0100.000,00*'}
        </Mark>
      </p>

      <p className="t-stagger-line mt-9 text-ink-2 md:mt-12" style={order(1)}>Agende a sua consultoria</p>
      <h1 className="mt-4 text-balance text-[1.75rem] font-medium leading-[1.28] tracking-[-0.025em] md:mt-5 md:text-[2.5rem] lg:text-[2.75rem]">
        <RevealWords from={2}>Implemente uma nova fonte de aquisição de clientes *que não depende de representante* na sua distribuidora.</RevealWords>
      </h1>
      <p className="t-stagger-line mt-6 max-w-[46ch] leading-[1.75] text-ink-2 md:mt-7" style={order(11)}>
        <Mark className="text-ink">Responda essas perguntas rápidas para receber uma *consultoria gratuita* com nosso time</Mark>
      </p>

      <div className="t-stagger-line mt-9 flex w-full flex-col gap-4 md:mt-10 md:max-w-sm" style={order(14)}>
        <QuizButton onClick={onStart}>Iniciar cadastro</QuizButton>
        <p className="text-[0.8125rem] text-ink-3">Consultoria gratuita · Para distribuidoras e indústrias</p>
      </div>

      <ul className="t-stagger-line mt-10 grid w-full gap-5 border-t border-line pt-9 text-left md:mt-14 md:grid-cols-3 md:gap-10 md:pt-10" style={order(17)}>
        {BENEFITS.map(({ icon: Icon, label }) => (
          <li key={label} className="flex items-center gap-4">
            <Icon size={18} className="shrink-0 text-green" aria-hidden="true" />
            <span className="text-[0.9375rem] leading-normal text-ink-2"><Mark className="text-ink">{label}</Mark></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
