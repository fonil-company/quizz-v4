/** Fundo preto com um brilho verde fraco no rodapé, que cresce de leve conforme o quiz avança. */
export default function Backdrop({ progress, pulse }: { progress: number; pulse: number }) {
  return (
    <div className="backdrop" aria-hidden="true">
      <div className="backdrop-glow" style={{ opacity: 0.6 + progress * 0.4 }} />
      {pulse > 0 && <div key={pulse} className="backdrop-pulse" />}
      <div className="backdrop-grain" />
    </div>
  );
}
