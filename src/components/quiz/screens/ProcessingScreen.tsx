import { useEffect, useState } from 'react';
import { BarChart3, RefreshCw, TrendingUp, Users } from 'lucide-react';
import { Check } from '../OptionCard';

const ITEMS = [
  { icon: BarChart3, label: 'Estrutura comercial' },
  { icon: Users, label: 'Canal de vendas atual' },
  { icon: TrendingUp, label: 'Potencial de crescimento' },
  { icon: RefreshCw, label: 'Recompra e base de clientes' },
];

export default function ProcessingScreen({ firstName }: { firstName: string }) {
  const [percent, setPercent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setPercent(p => Math.min(100, p + 2)), 50);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex flex-col gap-9" role="status">
      <p className="text-[4rem] font-medium leading-none tracking-[-0.06em] tabular-nums md:text-[5.5rem]" aria-hidden="true">
        {percent}%
      </p>
      <div className="flex flex-col gap-5">
        <h2 className="text-[1.625rem] font-medium leading-[1.3] tracking-[-0.02em] md:text-[2.125rem]">
          Estamos preparando <span className="text-green">seu cadastro</span>, {firstName}.
        </h2>
        <p className="max-w-[52ch] leading-[1.75] text-ink-2">
          Organizando suas respostas para que <span className="text-ink">nosso time entre em contato</span> e agende sua consultoria gratuita.
        </p>
      </div>
      <div className="h-[3px] overflow-hidden rounded-full bg-white/15" aria-hidden="true">
        <div className="h-full origin-left transition-transform duration-100" style={{ background: 'var(--green-grad)', transform: `scaleX(${percent / 100})` }} />
      </div>
      <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2" aria-hidden="true">
        {ITEMS.map(({ icon: Icon, label }, i) => {
          const done = percent >= (i + 1) * 22;
          return (
            <li key={label} className={`flex items-center gap-3 transition-opacity duration-500 ${done ? '' : 'opacity-35'}`}>
              <span className={`flex size-6 shrink-0 items-center justify-center ${done ? 'text-green' : 'text-ink-3'}`}>
                {done ? <Check size={18} /> : <Icon size={18} />}
              </span>
              <span>{label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
