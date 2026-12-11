import { useState } from 'react';
import { cleanPhone, formatWhatsApp, validateWhatsApp } from '@/lib/utils';
import Heading from '../Heading';
import QuizButton from '../QuizButton';
import QuizInput from '../QuizInput';
import type { ScreenProps } from './types';

export default function PhoneScreen({ answers, updateAnswers, next }: ScreenProps) {
  const [error, setError] = useState('');

  const submit = () => {
    if (!validateWhatsApp(answers.whatsapp)) return setError('Informe seu número de WhatsApp com DDD.');
    next();
  };

  return (
    <div className="flex flex-col gap-10">
      <Heading title={`${answers.firstName}, qual número você usa no *WhatsApp*?`} text="Informe seu telefone *com DDD*." />
      <div className="flex flex-col gap-4">
        <QuizInput
          label="Número do WhatsApp"
          placeholder="(86) 99999-9999"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          autoFocus
          value={answers.whatsapp}
          error={error}
          onChange={e => {
            const whatsapp = formatWhatsApp(e.target.value);
            updateAnswers({ whatsapp, whatsappClean: cleanPhone(whatsapp) });
            setError('');
          }}
          onKeyDown={e => e.key === 'Enter' && submit()}
        />
        <p className="text-[0.9375rem] leading-[1.75] text-ink-2">
          Vamos utilizar esse número para entrar em contato com você para <span className="text-ink">agendar a consultoria</span>
        </p>
      </div>
      <QuizButton onClick={submit} disabled={!answers.whatsapp.trim()}>Continuar</QuizButton>
    </div>
  );
}
