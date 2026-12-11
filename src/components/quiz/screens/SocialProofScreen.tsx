import { useRef } from 'react';
import Heading from '../Heading';
import QuizButton from '../QuizButton';
import type { ScreenProps } from './types';

const TESTIMONIALS = [
  {
    name: 'Maykon',
    company: 'Rio Piranhas / Brave',
    quote: 'Faço parte da operação comercial e vi de perto o canal de vendas ganhar previsibilidade.',
    video: '/depoimentos/maykon.mp4',
  },
  {
    name: 'Jessica',
    company: 'Cliente Fonil',
    quote: 'Veja como a Fonil ajudou a estruturar o canal de vendas.',
    video: '/depoimentos/jessica.mp4',
  },
  {
    name: 'Remédios',
    company: 'Cliente Fonil',
    quote: 'Veja como a Fonil ajudou a estruturar o canal de vendas.',
    video: '/depoimentos/remedios.mp4',
  },
];

export default function SocialProofScreen({ answers, next }: ScreenProps) {
  const row = useRef<HTMLUListElement>(null);

  const pauseOthers = (current: HTMLVideoElement) => {
    row.current?.querySelectorAll('video').forEach(video => {
      if (video !== current) video.pause();
    });
  };

  return (
    <div className="flex flex-col gap-10">
      <Heading
        intro={`${answers.firstName}, você não está sozinho.`}
        text="Distribuidoras e indústrias que estruturaram seu *canal de vendas* com a Fonil."
        title="Veja o que *empresas como a sua* estão dizendo."
      />
      <ul ref={row} className="snap-row -mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 md:mx-0 md:grid md:grid-cols-3 md:gap-5 md:px-0">
        {TESTIMONIALS.map(item => (
          <li key={item.name} className="w-[72%] shrink-0 snap-start md:w-auto">
            <video
              src={item.video}
              poster={item.video.replace('.mp4', '.jpg')}
              aria-label={`Depoimento de ${item.name}`}
              controls
              playsInline
              preload="none"
              onPlay={e => pauseOthers(e.currentTarget)}
              className="aspect-[9/16] w-full rounded-2xl bg-black object-cover"
            />
            <p className="mt-4 text-[0.9375rem] leading-normal">{item.quote}</p>
            <p className="mt-2 text-sm text-ink-3">{item.name} · {item.company}</p>
          </li>
        ))}
      </ul>
      <QuizButton onClick={next}>Continuar</QuizButton>
    </div>
  );
}
