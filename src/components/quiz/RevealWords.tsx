import { Fragment, type CSSProperties } from 'react';

/** Revela o texto palavra por palavra. Trechos entre *asteriscos* ficam em verde. */
export default function RevealWords({ children, from = 0 }: { children: string; from?: number }) {
  const words = children.split('*').flatMap((part, i) =>
    part.trim().split(/\s+/).map(word => ({ word, marked: i % 2 === 1 })),
  );
  return words.map(({ word, marked }, i) => (
    <Fragment key={i}>
      {i > 0 && ' '}
      <span
        className={`t-stagger-line t-stagger-word ${marked ? 'text-green' : ''}`}
        style={{ '--i': from + i } as CSSProperties}
      >
        {word}
      </span>
    </Fragment>
  ));
}
