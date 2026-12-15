'use client';

import { useState, useCallback, useRef } from 'react';
import { ArrowLeft } from 'lucide-react';
import { type QuizAnswers, type QuizState, INITIAL_ANSWERS } from '@/lib/types';
import { calculateResult, getQualificationLevel } from '@/lib/scoring';
import { getUTMParams, generateEventId } from '@/lib/utils';
import { stepPath } from '@/lib/step-url';
import { submitLead } from '@/lib/lead-submit';
import { ROLE_QUESTION, OPERATION_QUESTION, SEGMENT_QUESTION, REVENUE_QUESTION, SOURCE_QUESTION, MARKETING_QUESTION, SALES_TEAM_QUESTION, type Question } from '@/lib/questions';
import { label, OPERATION_TYPE, SEGMENT, AUDIENCE, REVENUE, WHATSAPP_USAGE, COMMERCIAL_SIZE, CLIENT_SOURCE, MARKETING, TRACK_SALES, REPURCHASE, CAPACITY, SALES_TEAM, OBJECTIVE, RESULT, ROLE } from '@/lib/labels';

import Backdrop from './Backdrop';
import Logo from './Logo';
import ProgressBar from './ProgressBar';
import WelcomeScreen from './screens/WelcomeScreen';
import NameScreen from './screens/NameScreen';
import PhoneScreen from './screens/PhoneScreen';
import ChoiceScreen from './screens/ChoiceScreen';
import InfoScreen from './screens/InfoScreen';
import FinalFormScreen from './screens/FinalFormScreen';
import ProcessingScreen from './screens/ProcessingScreen';
import ResultScreen from './screens/ResultScreen';

// Steps: 0=welcome, 1=name, 2=phone, 3=role, 4-9=questions/info, 10=sales team, 11=form, 12=processing, 13=result
const PROGRESS_STEPS = [1, 2, 3, 4, 5, 6, 8, 9, 10, 11];

const EXIT_MS = 180; // o CSS de .t-stagger.is-hiding termina em 200ms

export default function QuizApp({ initialStep = 0 }: { initialStep?: number }) {
  const [state, setState] = useState<QuizState>(() => ({
    currentStep: initialStep,
    answers: INITIAL_ANSWERS,
    result: null,
    isSubmitting: false,
    utmParams: getUTMParams(),
  }));
  const [leaving, setLeaving] = useState(false); // tela atual saindo
  const [pulse, setPulse] = useState(0); // onda nas lâminas do fundo
  const [submissionError, setSubmissionError] = useState('');
  const submitInFlight = useRef(false);
  const exitTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const goTo = useCallback((step: number) => {
    setLeaving(true);
    setPulse(p => p + 1);
    clearTimeout(exitTimer.current);
    exitTimer.current = setTimeout(() => {
      setLeaving(false);
      setState(prev => ({ ...prev, currentStep: step }));
      // A query string é mantida para não perder UTMs e fbclid no meio do quiz.
      window.history.replaceState(null, '', stepPath(step) + window.location.search);
      window.scrollTo({ top: 0 });
    }, EXIT_MS);
  }, []);

  const next = useCallback(() => goTo(state.currentStep + 1), [state.currentStep, goTo]);
  const back = useCallback(() => goTo(state.currentStep - 1), [state.currentStep, goTo]);

  const updateAnswers = useCallback((updates: Partial<QuizAnswers>) => {
    setState(prev => ({
      ...prev,
      answers: { ...prev.answers, ...updates },
    }));
  }, []);

  const submitAndShowResult = useCallback(async () => {
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    setSubmissionError('');

    const result = calculateResult(state.answers);
    const qualification = getQualificationLevel(result);

    setState(prev => ({ ...prev, result, isSubmitting: true }));
    goTo(12); // show processing screen

    // Build submission payload
    const payload = {
      // Personal data
      nome_completo: state.answers.fullName,
      primeiro_nome: state.answers.firstName,
      empresa: state.answers.companyName,
      whatsapp: state.answers.whatsapp,
      whatsapp_limpo: state.answers.whatsappClean,
      email: state.answers.email,
      cnpj: state.answers.cnpj,
      cnpj_limpo: state.answers.cnpjClean,
      cidade: state.answers.city,
      estado: state.answers.state,
      cargo: state.answers.role === 'outro' ? state.answers.roleOther : label(ROLE, state.answers.role),
      // Quiz answers (labels em português)
      tipo_operacao: state.answers.operationType === 'outro' ? state.answers.operationTypeOther : label(OPERATION_TYPE, state.answers.operationType),
      segmento: state.answers.segment === 'outro' ? state.answers.segmentOther : label(SEGMENT, state.answers.segment),
      publico_atendido: label(AUDIENCE, state.answers.audience),
      faturamento: label(REVENUE, state.answers.revenue),
      uso_whatsapp: label(WHATSAPP_USAGE, state.answers.whatsappUsage),
      tamanho_comercial: label(COMMERCIAL_SIZE, state.answers.commercialSize),
      origem_clientes: label(CLIENT_SOURCE, state.answers.clientSource),
      investimento_marketing: label(MARKETING, state.answers.marketing),
      rastreio_vendas: label(TRACK_SALES, state.answers.trackSales),
      recompra: label(REPURCHASE, state.answers.repurchase),
      capacidade: label(CAPACITY, state.answers.capacity),
      time_vendas_interno: label(SALES_TEAM, state.answers.salesTeam),
      objetivo: label(OBJECTIVE, state.answers.objective),
      // Result
      resultado_diagnostico: label(RESULT, result),
      nivel_qualificacao: qualification,
      // Meta e rastreamento
      event_id: generateEventId(),
      ...state.utmParams,
      ...getUTMParams(),
      // Página de entrada, sem o /etapaN da tela atual
      url_pagina: typeof window !== 'undefined' ? `${window.location.origin}/${window.location.search}` : '',
      dispositivo: typeof window !== 'undefined' ? (window.innerWidth <= 768 ? 'mobile' : 'desktop') : '',
      navegador: typeof window !== 'undefined' ? navigator.userAgent : '',
    };

    try {
      await submitLead(payload);

      // Keep the processing screen briefly after the CRM confirms receipt.
      await new Promise(r => setTimeout(r, 2500));
      goTo(13);
    } catch {
      setSubmissionError('Não foi possível enviar seu cadastro. Por favor, tente novamente.');
      goTo(11);
    } finally {
      submitInFlight.current = false;
      setState(prev => ({ ...prev, isSubmitting: false }));
    }
  }, [state.answers, state.utmParams, goTo]);

  const step = state.currentStep;
  const inQuestions = step >= 1 && step <= 11;
  const canGoBack = inQuestions && step > initialStep;
  const progressCurrent = PROGRESS_STEPS.filter(s => s <= step).length;

  const renderScreen = () => {
    const props = { answers: state.answers, updateAnswers, next };
    const choice = (question: Question) => (
      <ChoiceScreen {...props} question={question} onSelect={() => setPulse(p => p + 1)} />
    );
    switch (step) {
      case 0: return <WelcomeScreen onStart={next} />;
      case 1: return <NameScreen {...props} />;
      case 2: return <PhoneScreen {...props} />;
      case 3: return choice(ROLE_QUESTION);
      case 4: return choice(OPERATION_QUESTION);
      case 5: return choice(SEGMENT_QUESTION);
      case 6: return choice(REVENUE_QUESTION);
      case 7: return <InfoScreen {...props} />;
      case 8: return choice(SOURCE_QUESTION);
      case 9: return choice(MARKETING_QUESTION);
      case 10: return choice(SALES_TEAM_QUESTION);
      case 11: return <FinalFormScreen answers={props.answers} updateAnswers={updateAnswers} onSubmit={submitAndShowResult} submitError={submissionError} />;
      case 12: return <ProcessingScreen firstName={state.answers.firstName} />;
      case 13: return <ResultScreen firstName={state.answers.firstName} />;
      default: return null;
    }
  };

  return (
    <>
      <Backdrop progress={inQuestions ? progressCurrent / PROGRESS_STEPS.length : 1} pulse={pulse} />

      <div className="relative z-10 flex min-h-svh flex-col px-4">
        <header className="mx-auto mt-5 flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-1 md:mt-8 md:px-5">
          <Logo />
          {canGoBack ? (
            <button
              type="button"
              onClick={back}
              className="-mr-2 flex cursor-pointer items-center gap-2 rounded-full px-3 py-3 text-sm text-ink-2 transition-colors hover:text-ink"
            >
              <ArrowLeft size={16} /> Voltar
            </button>
          ) : (
            <span className="text-xs whitespace-nowrap text-ink-2 sm:text-sm">Consultoria <span className="text-ink">gratuita</span></span>
          )}
        </header>

        <main className="flex flex-1 flex-col items-center pt-8 pb-[12vh] md:justify-center md:pt-12 md:pb-[10vh]">
          <div className={`w-full ${step === 0 ? 'max-w-5xl' : 'panel max-w-[740px]'}`}>
            {inQuestions && (
              <div className="px-5 pt-7 md:px-12 md:pt-12">
                <ProgressBar current={progressCurrent} total={PROGRESS_STEPS.length} />
              </div>
            )}
            <div className={step === 0 ? 'clip-x px-1 md:px-5' : 'clip-x px-5 pt-9 pb-8 md:px-12 md:pt-11 md:pb-12'}>
              <div key={step} className={`t-stagger ${leaving ? 'is-hiding' : ''}`}>
                {renderScreen()}
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  );
}
