import { NextRequest, NextResponse } from 'next/server';
import { sendMetaLead } from './meta-conversions';

export const runtime = 'nodejs';

// Os endereços dos CRMs e da planilha contêm tokens: ficam só nas variáveis de ambiente (ver .env.example).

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

// Os botões da página da Fonil abrem o quiz com ?origem=fonil-page, que fica na url_pagina do cadastro.
function cameFromPage(pageUrl: unknown) {
  if (typeof pageUrl !== 'string') return false;
  try {
    return new URL(pageUrl).searchParams.get('origem') === 'fonil-page';
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    // CRM principal (Umbrella): sem a confirmação dele, o cadastro não é aceito.
    const webhookUrl = process.env.WEBHOOK_LEADS_URL?.trim();
    // Regra "Fonil Page" da Umbrella: recebe, no lugar da regra do quiz, os leads que vieram dos botões
    // da página da Fonil (eles chegam com ?origem=fonil-page). Sem ela, vão para a regra do quiz.
    const pageWebhookUrl = process.env.WEBHOOK_LEADS_PAGE_URL?.trim();
    const supabaseWebhookUrl = process.env.WEBHOOK_SUPABASE_URL?.trim();
    // Segundo webhook da Umbrella: recebe todos os leads; falhas aqui não bloqueiam o lead.
    const umbrellaExtraWebhookUrl = process.env.WEBHOOK_UMBRELLA_EXTRA_URL?.trim();
    // CRM da Fonil: recebe todos os leads; falhas aqui não bloqueiam o lead.
    // Respostas do quiz vão para Observações; UTMs e fbp para Origem da campanha.
    const fonilWebhookUrl = process.env.WEBHOOK_FONIL_URL?.trim();
    // Planilha Google que espelha os leads; recebe o mesmo corpo enviado à Umbrella.
    const sheetWebhookUrl = process.env.WEBHOOK_SHEET_URL?.trim();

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

    if (!webhookUrl) {
      console.error('WEBHOOK_LEADS_URL is not configured: leads cannot be received.');
      return NextResponse.json(
        { success: false, crm_received: false, error: 'CRM not configured' },
        { status: 503 },
      );
    }
    if (!fonilWebhookUrl) console.error('WEBHOOK_FONIL_URL is not configured: lead not sent to the Fonil CRM.');
    if (!sheetWebhookUrl) console.error('WEBHOOK_SHEET_URL is not configured: lead not sent to the sheet.');

    const fromPage = cameFromPage(body.url_pagina);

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
      origem_lead:              fromPage ? 'Página Fonil' : 'Quiz',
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
      time_vendas_interno:      body.time_vendas_interno    ?? '',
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
        : url.startsWith('https://crm-api.umbrellaecosystem.com.br/') || url === sheetWebhookUrl ? umbrellaPayload
          : payload;

    const mainUrl = fromPage && pageWebhookUrl ? pageWebhookUrl : webhookUrl;
    const targets = [{ name: 'CRM', url: mainUrl, payload: payloadFor(mainUrl) }];
    const secondaryTargets = [
      { name: 'Supabase', url: supabaseWebhookUrl },
      { name: 'Umbrella (2º webhook)', url: umbrellaExtraWebhookUrl },
      { name: 'Planilha', url: sheetWebhookUrl },
      { name: 'CRM Fonil', url: fonilWebhookUrl },
    ];
    for (const { name, url } of secondaryTargets) {
      if (url && !targets.some(t => t.url === url)) targets.push({ name, url, payload: payloadFor(url) });
    }
    // A Umbrella só aceita envios de domínios liberados no painel, identificados pelo Origin.
    const origin = siteOrigin(req, payload.url_pagina);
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
