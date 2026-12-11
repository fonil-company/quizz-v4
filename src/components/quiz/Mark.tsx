import { Fragment } from 'react';

/** Destaca os trechos entre *asteriscos*. `className` define a cor do destaque. */
export default function Mark({ children, className = 'text-green' }: { children: string; className?: string }) {
  return children.split('*').map((part, i) =>
    i % 2 ? <span key={i} className={className}>{part}</span> : <Fragment key={i}>{part}</Fragment>,
  );
}
