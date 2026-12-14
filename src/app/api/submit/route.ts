import { NextRequest, NextResponse } from 'next/server';
import { sendMetaLead } from './meta-conversions';

export const runtime = 'nodejs';

const UMBRELLA_WEBHOOK_URL =
  'https://crm-api.umbrellaecosystem.com.br/api/v1/webhooks/in/whin_HLnvMmJj21GqtYdP4rU0zmyQ3f1CPghY';

// Regra "Fonil Page" da Umbrella: recebe os leads da página institucional no lugar da regra do quiz.
// Não é segredo: ela só aceita envios dos domínios liberados no painel da Umbrella.
const UMBRELLA_PAGE_WEBHOOK_URL =
  'https://crm-api.umbrellaecosystem.com.br/api/v1/webhooks/in/e12525ad-8230-4e9a-8551-3092a4c17adb';

// Endereços da página institucional, que envia o cadastro para esta mesma rota.
const PAGE_ORIGINS = [
  'https://www.fonilgroup.com.br',
  'https://fonilgroup.com.br',
  'https://fonil-fonil-page-bio.hqzrjv.easypanel.host',
];

// Planilha Google que espelha os leads da Fonil; recebe o mesmo corpo enviado à Umbrella.
const SHEET_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbzhbtWJlzQDEH6U9uPRJpCtcyUhahPJbv6QNtR_EW0dKRKxAXWlEMqP0oEX8p7fWwvfvg/exec';

// CRM da Fonil (empresa Fonil Group). Respostas do quiz vão para Observações; UTMs e fbp para Origem da campanha.
const FONIL_CRM_WEBHOOK_URL =
  'https://crm.fonilgroup.com.br/api/webhooks/leads/cmpylrvkv000376i6bzhsl1lo';

async function postWebhook(url: string, name: string, payload: Record<string, string>, origin?: string) {
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...(origin ? { Origin: origin } : {}) },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      console.error(`Webhook ${name} error: ${res.status}`);
      return false;
    }

    const result = await res.json().catch(() => null);
    if (result?.success === false) {
      console.error(`Webhook ${name} rejected the submission.`);
      return false;
    }

    return true;
  } catch {
    console.error(`Webhook ${name} request failed.`);
    return false;
  }
}

function siteOrigin(req: NextRequest, pageUrl?: string) {
  const origin = req.headers.get('origin');
  if (origin && origin !== 'null') return origin;
  try {
    return pageUrl ? new URL(pageUrl).origin : undefined;
  } catch {
    return undefined;
  }
}

export async function POST(req: NextRequest) {
  try {
    // CRM principal: Umbrella, a menos que WEBHOOK_LEADS_URL aponte para outro.
    const webhookUrl = process.env.WEBHOOK_LEADS_URL?.trim() || UMBRELLA_WEBHOOK_URL;
    const supabaseWebhookUrl = process.env.WEBHOOK_SUPABASE_URL?.trim();
    // Segundo webhook da Umbrella: recebe todos os leads; falhas aqui não bloqueiam o lead.
    const umbrellaExtraWebhookUrl = process.env.WEBHOOK_UMBRELLA_EXTRA_URL?.trim();
    // CRM da Fonil: recebe todos os leads; falhas aqui não bloqueiam o lead.
    const fonilWebhookUrl = process.env.WEBHOOK_FONIL_URL?.trim() || FONIL_CRM_WEBHOOK_URL;

    const body = await req.json();
    if (typeof body.event_id !== 'string' || !body.event_id.trim()) {
      return NextResponse.json(
        { success: false, crm_received: false, error: 'Missing event ID' },
        { status: 400 },
      );
    }

    // Em `npm run dev` nada é enviado: um cadastro de teste não pode virar lead real.
    if (process.env.NODE_ENV === 'development') {
      console.log('[dev] Lead simulado, nada foi enviado.');
      return NextResponse.json({ success: true, crm_received: true, meta_sent: false });
    }

    const raw: Record<string, string> = {
      // ── Campos padrão reconhecidos pelo CRM ──────────────────────────────
      phone:          body.whatsapp_limpo      ?? '',
      name:           body.nome_completo       ?? '',
      email:          body.email               ?? '',
      document:       body.cnpj_limpo          ?? '',
      city:           body.cidade              ?? '',
      state:          body.estado              ?? '',
      pipeline_stage: body.nivel_qualificacao  ?? '',

      // ── Campos extras → vão automaticamente para Observações no CRM ──────
      empresa:                  body.empresa                ?? '',
      cargo:                    body.cargo                  ?? '',
      resultado_diagnostico:    body.resultado_diagnostico  ?? '',
      tipo_operacao:            body.tipo_operacao          ?? '',
      segmento:                 body.segmento               ?? '',
      publico_atendido:         body.publico_atendido       ?? '',
      faturamento:              body.faturamento            ?? '',
      uso_whatsapp:             body.uso_whatsapp           ?? '',
      equipe_comercial:         body.tamanho_comercial      ?? '',
      origem_clientes:          body.origem_clientes        ?? '',
      investimento_marketing:   body.investimento_marketing ?? '',
      rastreio_vendas:          body.rastreio_vendas        ?? '',
      recompra:                 body.recompra               ?? '',
      capacidade_atendimento:   body.capacidade             ?? '',
      objetivo_principal:       body.objetivo               ?? '',
      utm_source:               body.utm_source             ?? '',
      utm_medium:               body.utm_medium             ?? '',
      utm_campaign:             body.utm_campaign           ?? '',
      utm_content:              body.utm_content            ?? '',
      utm_term:                 body.utm_term               ?? '',
      event_id:                 body.event_id,
      fbclid:                   body.fbclid                 ?? '',
      fbc:                      body.fbc                    ?? '',
      fbp:                      body.fbp                    ?? '',
      url_pagina:               body.url_pagina             ?? '',
      dispositivo:              body.dispositivo            ?? '',
    };

    // Remove campos vazios antes de enviar
    const payload = Object.fromEntries(
      Object.entries(raw).filter(([, v]) => v.trim() !== '')
    );

    // Mesmos nomes de campo usados pelo snippet de rastreamento do Umbrella.
    const umbrellaPayload: Record<string, string> = { ...payload, browserEventId: body.event_id };
    if (payload.url_pagina) umbrellaPayload.landingUrl = payload.url_pagina;
    if (payload.fbc) umbrellaPayload._fbc = payload.fbc;
    if (payload.fbp) umbrellaPayload._fbp = payload.fbp;
    // No CRM da Fonil, pipeline_stage precisa ser o nome de uma etapa do funil. O nível de ICP do quiz
    // não é uma etapa: vai como nivel_qualificacao (Observações) e o lead entra na etapa inicial.
    const { pipeline_stage: nivelQualificacao, ...fonilPayload } = payload;
    if (nivelQualificacao) fonilPayload.nivel_qualificacao = nivelQualificacao;
    const payloadFor = (url: string) =>
      url === fonilWebhookUrl ? fonilPayload
        : url.startsWith('https://crm-api.umbrellaecosystem.com.br/') || url === SHEET_WEBHOOK_URL ? umbrellaPayload
          : payload;

    // A Umbrella só aceita envios de domínios liberados no painel, identificados pelo Origin.
    const origin = siteOrigin(req, payload.url_pagina);
    // Lead da página institucional: troca a regra do quiz pela regra da página.
    const fromPage = Boolean(origin && PAGE_ORIGINS.includes(origin));
    const ruleFor = (url: string) =>
      fromPage && url === UMBRELLA_WEBHOOK_URL ? UMBRELLA_PAGE_WEBHOOK_URL : url;

    const mainUrl = ruleFor(webhookUrl);
    const targets = [{ name: 'CRM', url: mainUrl, payload: payloadFor(mainUrl) }];
    const secondaryTargets = [
      { name: 'Supabase', url: supabaseWebhookUrl },
      { name: 'Umbrella (2º webhook)', url: umbrellaExtraWebhookUrl },
      { name: 'Planilha', url: SHEET_WEBHOOK_URL },
      { name: 'CRM Fonil', url: fonilWebhookUrl },
    ];
    for (const { name, url: configuredUrl } of secondaryTargets) {
      const url = configuredUrl && ruleFor(configuredUrl);
      if (url && !targets.some(t => t.url === url)) targets.push({ name, url, payload: payloadFor(url) });
    }
    const [crmReceived] = await Promise.all(targets.map(t => postWebhook(t.url, t.name, t.payload, origin)));

    if (!crmReceived) {
      return NextResponse.json(
        { success: false, crm_received: false, error: 'CRM submission failed' },
        { status: 502 },
      );
    }

    const metaSent = await sendMetaLead(body, req);
    return NextResponse.json({ success: true, crm_received: true, meta_sent: metaSent });
  } catch {
    console.error('Submit request failed.');
    return NextResponse.json({ success: false, crm_received: false, error: 'Internal error' }, { status: 500 });
  }
}
