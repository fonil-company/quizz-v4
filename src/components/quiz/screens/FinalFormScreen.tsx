import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { cleanPhone, formatWhatsApp, validateEmail, validateWhatsApp } from '@/lib/utils';
import CitySelect from '../CitySelect';
import Heading from '../Heading';
import { Check } from '../OptionCard';
import QuizButton from '../QuizButton';
import QuizInput from '../QuizInput';
import type { ScreenProps } from './types';

const STATES = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];

type Field = 'companyName' | 'whatsapp' | 'email' | 'city' | 'state' | 'consent';

interface Props extends ScreenProps {
  onSubmit: () => Promise<void>;
  submitError: string;
}

export default function FinalFormScreen({ answers, updateAnswers, onSubmit, submitError }: Omit<Props, 'next'>) {
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [loading, setLoading] = useState(false);
  const stateId = useId();
  const form = useRef<HTMLDivElement>(null);
  const [attempts, setAttempts] = useState(0);

  // Ao tentar enviar com erro, leva a pessoa até o primeiro campo pendente.
  useEffect(() => {
    if (attempts) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [attempts]);

  const change = (field: Field, updates: Parameters<typeof updateAnswers>[0]) => {
    updateAnswers(updates);
    setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  const validate = () => {
    const e: typeof errors = {};
    if (!answers.companyName.trim()) e.companyName = 'Informe o nome da empresa.';
    if (!answers.whatsapp.trim()) e.whatsapp = 'Informe seu WhatsApp.';
    else if (!validateWhatsApp(answers.whatsapp)) e.whatsapp = 'WhatsApp inválido. Informe DDD + número.';
    if (!answers.email.trim()) e.email = 'Informe seu e-mail.';
    else if (!validateEmail(answers.email)) e.email = 'Formato de e-mail inválido.';
    if (!answers.city.trim()) e.city = 'Selecione a cidade.';
    if (!answers.state) e.state = 'Selecione o estado.';
    if (!answers.privacyConsent) e.consent = 'Aceite o termo para continuar.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    if (!validate()) return setAttempts(n => n + 1);
    setLoading(true);
    await onSubmit();
    setLoading(false);
  };

  return (
    <div ref={form} className="flex flex-col gap-9">
      <Heading intro={`${answers.firstName}, agora falta pouco.`} title="Agendar *consultoria*" />

      <div className="relative z-10 grid gap-x-5 gap-y-7 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <QuizInput
            label="Nome da empresa *"
            placeholder="Ex: Distribuidora Silva Ltda"
            autoComplete="organization"
            value={answers.companyName}
            error={errors.companyName}
            onChange={e => change('companyName', { companyName: e.target.value })}
          />
        </div>
        <QuizInput
          label="WhatsApp *"
          placeholder="(86) 99999-9999"
          inputMode="tel"
          autoComplete="tel"
          value={answers.whatsapp}
          error={errors.whatsapp}
          onChange={e => {
            const whatsapp = formatWhatsApp(e.target.value);
            change('whatsapp', { whatsapp, whatsappClean: cleanPhone(whatsapp) });
          }}
        />
        <QuizInput
          label="E-mail *"
          placeholder="seu@email.com.br"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={answers.email}
          error={errors.email}
          onChange={e => change('email', { email: e.target.value.trim() })}
        />
        <div>
          <label htmlFor={stateId} className="mb-3 block text-[0.9375rem] text-ink-2">Estado *</label>
          <div className="relative">
            <select
              id={stateId}
              value={answers.state}
              aria-invalid={Boolean(errors.state)}
              onChange={e => {
                // A cidade escolhida antes não pertence ao novo estado.
                change('city', { city: '' });
                change('state', { state: e.target.value });
              }}
              className={`field w-full cursor-pointer appearance-none rounded-2xl px-5 py-4 pr-11 text-base ${answers.state ? 'text-ink' : 'text-ink-3'}`}
            >
              <option value="" disabled>Selecione o estado</option>
              {STATES.map(uf => <option key={uf} value={uf} className="bg-panel text-ink">{uf}</option>)}
            </select>
            <ChevronDown size={20} className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-3" />
          </div>
          {errors.state && <p className="mt-2 text-error">{errors.state}</p>}
        </div>
        <CitySelect
          uf={answers.state}
          value={answers.city}
          error={errors.city}
          onChange={city => change('city', { city })}
        />
      </div>

      <div className="flex flex-col gap-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={answers.privacyConsent}
            aria-invalid={Boolean(errors.consent)}
            onChange={e => change('consent', { privacyConsent: e.target.checked })}
            className="peer sr-only"
          />
          <span
            className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-green ${answers.privacyConsent ? 'border-green bg-green text-on-green' : errors.consent ? 'border-error' : 'border-line-strong'}`}
          >
            {answers.privacyConsent && <Check />}
          </span>
          <span className="text-[0.9375rem] leading-relaxed text-ink-2">
            Aceito agendar minha consultoria e autorizo o contato da Fonil com base nas informações enviadas.
          </span>
        </label>
        {errors.consent && <p className="ml-9 text-error">{errors.consent}</p>}
        <p className="ml-9 text-sm text-ink-3">Seus dados são protegidos. Política de Privacidade</p>
      </div>

      {submitError && <p role="alert" className="text-error">{submitError}</p>}
      <QuizButton onClick={submit} loading={loading}>Agendar consultoria</QuizButton>
    </div>
  );
}
