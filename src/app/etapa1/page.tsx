import QuizApp from '@/components/quiz/QuizApp';

// Entrada de quem vem dos botões da página da Fonil: pula a tela de boas-vindas.
export default function FirstStep() {
  return <QuizApp initialStep={1} />;
}
