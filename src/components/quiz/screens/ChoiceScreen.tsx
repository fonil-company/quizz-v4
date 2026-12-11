import type { CSSProperties } from 'react';
import type { Question } from '@/lib/questions';
import Heading from '../Heading';
import OptionCard from '../OptionCard';
import QuizButton from '../QuizButton';
import QuizInput from '../QuizInput';
import type { ScreenProps } from './types';

interface Props extends ScreenProps {
  question: Question;
  onSelect: () => void;
}

export default function ChoiceScreen({ answers, updateAnswers, next, question, onSelect }: Props) {
  const { field, other } = question;
  const value = answers[field];
  const needsText = Boolean(other) && value === 'outro';
  const ready = Boolean(value) && (!needsText || Boolean(other && answers[other.field].trim()));

  const choose = (option: string) => {
    updateAnswers({ [field]: option });
    // Perguntas sem campo livre avançam sozinhas, depois que a seleção aparece.
    if (other) onSelect();
    else setTimeout(next, 420);
  };

  return (
    <div className="flex flex-col gap-9">
      <Heading intro={question.intro?.(answers.firstName)} title={question.title} />

      <div className={`grid gap-3.5 ${question.columns === 2 ? 'sm:grid-cols-2' : ''}`}>
        {question.options.map((option, i) => (
          <div key={option.value} className="t-stagger-line" style={{ '--i': i + 1 } as CSSProperties}>
            <OptionCard label={option.label} selected={value === option.value} onClick={() => choose(option.value)} />
          </div>
        ))}
      </div>

      {needsText && other && (
        <div className="t-stagger-line">
          <QuizInput
            label={other.label}
            placeholder={other.placeholder}
            autoFocus
            value={answers[other.field]}
            onChange={e => updateAnswers({ [other.field]: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && ready && next()}
          />
        </div>
      )}

      <QuizButton onClick={next} disabled={!ready}>Continuar</QuizButton>
    </div>
  );
}
