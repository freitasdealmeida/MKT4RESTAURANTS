// Contagem de visitas do menu NARRUA.
// Guarda só um número por hora (hora de Lisboa): nada sobre a pessoa, sem cookies.
// Armazenamento: Upstash Redis (REST), ligado pelo Vercel Marketplace.
// Sem base de dados configurada, em desenvolvimento usa memória do servidor.

const VISITS_KEY = 'narrua:visits:hourly';
export const VISITS_TIME_ZONE = 'Europe/Lisbon';

type RedisCommand = (string | number)[];

const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const devMemoryStore: Map<string, number> = ((
  globalThis as { narruaDevVisits?: Map<string, number> }
).narruaDevVisits ??= new Map());

export function isVisitStoreConfigured(): boolean {
  return Boolean(redisUrl && redisToken);
}

async function runRedisCommand<T>(command: RedisCommand): Promise<T> {
  const response = await fetch(redisUrl as string, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}` },
    body: JSON.stringify(command),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Redis respondeu ${response.status}`);
  }

  const payload = (await response.json()) as { result?: T; error?: string };
  if (payload.error) {
    throw new Error(payload.error);
  }
  return payload.result as T;
}

/** Chave da hora atual em Lisboa, no formato "2026-12-15T13". */
export function currentLisbonHourKey(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: VISITS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now);

  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '00';

  return `${part('year')}-${part('month')}-${part('day')}T${part('hour')}`;
}

export async function recordVisit(): Promise<void> {
  const hourKey = currentLisbonHourKey();

  if (!isVisitStoreConfigured()) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Base de dados de visitas não configurada.');
    }
    devMemoryStore.set(hourKey, (devMemoryStore.get(hourKey) ?? 0) + 1);
    return;
  }

  await runRedisCommand<number>(['HINCRBY', VISITS_KEY, hourKey, 1]);
}

/** Todas as contagens por hora: { "2026-12-15T13": 42, ... } */
export async function readHourlyVisits(): Promise<Record<string, number>> {
  if (!isVisitStoreConfigured()) {
    return Object.fromEntries(devMemoryStore);
  }

  const flat = await runRedisCommand<string[]>(['HGETALL', VISITS_KEY]);
  const hourly: Record<string, number> = {};
  for (let index = 0; index < flat.length; index += 2) {
    hourly[flat[index]] = Number(flat[index + 1]) || 0;
  }
  return hourly;
}
