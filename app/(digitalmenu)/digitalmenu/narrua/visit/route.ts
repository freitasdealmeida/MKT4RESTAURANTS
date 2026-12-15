import { recordVisit } from '../visit-stats';

const BOT_USER_AGENT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

export async function POST(request: Request) {
  const userAgent = request.headers.get('user-agent') ?? '';
  const isPrefetch =
    request.headers.get('purpose') === 'prefetch' ||
    request.headers.get('sec-purpose')?.includes('prefetch');

  if (!userAgent || BOT_USER_AGENT.test(userAgent) || isPrefetch) {
    return new Response(null, { status: 204 });
  }

  try {
    await recordVisit();
  } catch (error) {
    console.error('[narrua] Falha ao registar visita:', error);
  }

  return new Response(null, { status: 204 });
}
