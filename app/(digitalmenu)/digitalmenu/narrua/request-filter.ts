const BOT_USER_AGENT = /bot|crawl|spider|slurp|preview|facebookexternalhit|whatsapp|headless|lighthouse/i;

/** Robôs, pré-visualizações de links e pré-carregamentos não contam como clientes. */
export function isAutomatedRequest(request: Request): boolean {
  const userAgent = request.headers.get('user-agent') ?? '';
  const isPrefetch =
    request.headers.get('purpose') === 'prefetch' ||
    Boolean(request.headers.get('sec-purpose')?.includes('prefetch'));

  return !userAgent || BOT_USER_AGENT.test(userAgent) || isPrefetch;
}
