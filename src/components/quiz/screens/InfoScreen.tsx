import type { CSSProperties } from 'react';
import { Target, TrendingUp, Users } from 'lucide-react';
import Heading from '../Heading';
import Mark from '../Mark';
import QuizButton from '../QuizButton';
import type { ScreenProps } from './types';

const PILLARS = [
  { icon: Target, label: 'Geração consistente de *oportunidades*' },
  { icon: Users, label: 'Acompanhamento estruturado do *comercial*' },
  { icon: TrendingUp, label: 'Transformação de novos contatos em *receita recorrente*' },
];

export default function InfoScreen({ answers, next }: ScreenProps) {
  return (
    <div className="flex flex-col gap-10">
      <Heading
        intro={`Entendido, ${answers.firstName}.`}
        text="Empresas que crescem com *mais previsibilidade* geralmente não dependem apenas de indicação, carteira antiga ou esforço individual dos vendedores. Elas possuem uma estrutura capaz de *gerar oportunidades*, acompanhar o comercial e transformar novos contatos em *receita recorrente*."
        title="Agora vamos olhar para a *estrutura comercial*."
      />
      <ul className="divide-y divide-line border-y border-line">
        {PILLARS.map(({ icon: Icon, label }, i) => (
          <li key={label} className="t-stagger-line flex items-center gap-4 py-5" style={{ '--i': i * 2 + 3 } as CSSProperties}>
            <Icon size={20} className="shrink-0 text-green" aria-hidden="true" />
            <span className="leading-snug text-ink-2"><Mark className="text-ink">{label}</Mark></span>
          </li>
        ))}
      </ul>
      <QuizButton onClick={next}>Continuar cadastro</QuizButton>
    </div>
  );
}
