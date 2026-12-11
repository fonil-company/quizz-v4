import { useState } from 'react';
import { extractFirstName } from '@/lib/utils';
import Heading from '../Heading';
import QuizButton from '../QuizButton';
import QuizInput from '../QuizInput';
import type { ScreenProps } from './types';

export default function NameScreen({ answers, updateAnswers, next }: ScreenProps) {
  const [error, setError] = useState('');

  const submit = () => {
    if (!answers.fullName.trim()) return setError('Por favor, informe seu nome.');
    next();
  };

  return (
    <div className="flex flex-col gap-10">
      <Heading
        title="Antes de conhecermos sua empresa, me diga *seu nome*"
        text="Vamos usar essa informação apenas para *personalizar sua experiência* durante a consultoria."
      />
      <QuizInput
        label="Seu nome"
        placeholder="Ex: Miguel"
        autoComplete="name"
        autoFocus
        value={answers.fullName}
        error={error}
        onChange={e => {
          const fullName = e.target.value.replace(/\s{2,}/g, ' ');
          updateAnswers({ fullName, firstName: extractFirstName(fullName) });
          setError('');
        }}
        onKeyDown={e => e.key === 'Enter' && submit()}
      />
      <QuizButton onClick={submit} disabled={!answers.fullName.trim()}>Começar cadastro</QuizButton>
    </div>
  );
}
