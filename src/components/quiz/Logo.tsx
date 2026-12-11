import Image from 'next/image';

/** Logo horizontal (nome completo), versão para fundo escuro. */
export default function Logo() {
  return (
    <Image src="/logo-fonil-nome.svg" alt="Fonil" width={1130} height={293} unoptimized preload className="h-auto w-[92px] shrink-0" />
  );
}
