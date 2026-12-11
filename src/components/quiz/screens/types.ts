import type { QuizAnswers } from '@/lib/types';

export interface ScreenProps {
  answers: QuizAnswers;
  updateAnswers: (updates: Partial<QuizAnswers>) => void;
  next: () => void;
}
