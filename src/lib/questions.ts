import { CLIENT_SOURCE, MARKETING, OPERATION_TYPE, REVENUE, ROLE, SALES_TEAM, SEGMENT } from './labels';

export type AnswerKey = 'role' | 'operationType' | 'segment' | 'revenue' | 'clientSource' | 'marketing' | 'salesTeam';

export interface Question {
  field: AnswerKey;
  /** Trechos entre *asteriscos* aparecem em destaque. */
  title: string;
  intro?: (firstName: string) => string;
  options: { value: string; label: string }[];
  columns?: 2;
  /** Campo livre exibido quando a pessoa escolhe "outro". */
  other?: { field: 'roleOther' | 'operationTypeOther' | 'segmentOther'; label: string; placeholder: string };
}

const toOptions = (map: Record<string, string>) =>
  Object.entries(map).map(([value, label]) => ({ value, label }));

export const ROLE_QUESTION: Question = {
  field: 'role',
  title: 'Qual é o seu *cargo* na empresa?',
  options: [...toOptions(ROLE), { value: 'outro', label: 'Outro' }],
  columns: 2,
  other: { field: 'roleOther', label: 'Qual é o seu cargo?', placeholder: 'Ex: Coordenador de operações' },
};

export const OPERATION_QUESTION: Question = {
  field: 'operationType',
  title: 'Qual dessas opções descreve melhor a *sua operação* hoje?',
  intro: name => `Prazer, ${name}. Agora vamos entender o perfil da sua empresa.`,
  options: [...toOptions(OPERATION_TYPE), { value: 'outro', label: 'Outro modelo de negócio' }],
  columns: 2,
  other: {
    field: 'operationTypeOther',
    label: 'Qual é o modelo da sua empresa?',
    placeholder: 'Ex: importadora, varejo, e-commerce B2B',
  },
};

const SEGMENTS = ['alimentos_bebidas', 'farmacia_cosmeticos', 'construcao_eletrico', 'moda_calcados'];

export const SEGMENT_QUESTION: Question = {
  field: 'segment',
  title: 'Em qual *segmento* sua empresa atua?',
  options: [
    ...SEGMENTS.map(value => ({ value, label: SEGMENT[value] })),
    { value: 'outro', label: 'Outro segmento' },
  ],
  other: {
    field: 'segmentOther',
    label: 'Qual segmento sua empresa atende?',
    placeholder: 'Ex: embalagens, papelaria, produtos hospitalares',
  },
};

export const REVENUE_QUESTION: Question = {
  field: 'revenue',
  title: 'Qual é o *faturamento médio mensal* da sua empresa?',
  options: toOptions(REVENUE),
  columns: 2,
};

export const SOURCE_QUESTION: Question = {
  field: 'clientSource',
  title: 'Hoje, de onde vêm a maior parte dos *novos clientes* da sua empresa?',
  options: toOptions(CLIENT_SOURCE),
};

export const MARKETING_QUESTION: Question = {
  field: 'marketing',
  title: 'Sua empresa já investe em *marketing ou anúncios* para gerar oportunidades comerciais?',
  options: toOptions(MARKETING),
};

export const SALES_TEAM_QUESTION: Question = {
  field: 'salesTeam',
  title: 'Você possui *time de vendas interno*?',
  options: toOptions(SALES_TEAM),
  columns: 2,
};
