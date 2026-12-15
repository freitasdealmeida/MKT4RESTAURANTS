// Estatísticas do menu NARRUA: visitas, produtos vistos e forma de navegar.
// Guarda só contadores agregados: nada sobre a pessoa, sem cookies.
// Armazenamento: Upstash Redis (REST), ligado pelo Vercel Marketplace.
// Sem base de dados configurada, em desenvolvimento usa memória do servidor.

export const VISITS_TIME_ZONE = 'Europe/Lisbon';

export const STATS_KEYS = {
  /** Visitas por hora de Lisboa: campo "2026-12-15T13". */
  visitsHourly: 'narrua:visits:hourly',
  /** Pessoas que viram cada produto no ecrã: campo = id do produto. */
  productsSeen: 'narrua:products:seen',
  /** Último produto (o mais abaixo no menu) que cada pessoa viu: campo = id do produto. */
  productsDeepest: 'narrua:products:deepest',
  /** Toques em cada produto (total de toques): campo = id do produto. */
  productTaps: 'narrua:products:taps',
  /** Pessoas que tocaram em cada produto (uma vez por visita): campo = id do produto. */
  productTappers: 'narrua:products:tappers',
  /** Toques em cada aba de categoria: campo = id da categoria. */
  categoryTabTaps: 'narrua:categories:tab-taps',
  /** Como chegaram a cada categoria: campo "id-da-categoria|tab" ou "id-da-categoria|scroll". */
  categoryArrivals: 'narrua:categories:arrivals',
} as const;

export type StatsKey = (typeof STATS_KEYS)[keyof typeof STATS_KEYS];
export type HashIncrement = [key: StatsKey, field: string, amount: number];
export type CountHash = Record<string, number>;

type RedisCommand = (string | number)[];

const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

const devMemoryStore: Map<string, Map<string, number>> = ((
  globalThis as { narruaDevStats?: Map<string, Map<string, number>> }
).narruaDevStats ??= new Map());

export function isVisitStoreConfigured(): boolean {
  return Boolean(redisUrl && redisToken);
}

function assertStoreAvailable(): void {
  if (!isVisitStoreConfigured() && process.env.NODE_ENV === 'production') {
    throw new Error('Base de dados de estatísticas não configurada.');
  }
}

async function runRedisPipeline<T>(commands: RedisCommand[]): Promise<T[]> {
  const response = await fetch(`${redisUrl}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${redisToken}` },
    body: JSON.stringify(commands),
    cache: 'no-store',
  });

  if (!response.ok) {
    throw new Error(`Redis respondeu ${response.status}`);
  }

  const payload = (await response.json()) as { result?: T; error?: string }[];
  return payload.map((entry) => {
    if (entry.error) throw new Error(entry.error);
    return entry.result as T;
  });
}

/** Soma vários contadores de uma só vez (um pedido à base de dados). */
export async function incrementCounters(increments: HashIncrement[]): Promise<void> {
  if (increments.length === 0) return;
  assertStoreAvailable();

  if (!isVisitStoreConfigured()) {
    for (const [key, field, amount] of increments) {
      const hash = devMemoryStore.get(key) ?? new Map<string, number>();
      hash.set(field, (hash.get(field) ?? 0) + amount);
      devMemoryStore.set(key, hash);
    }
    return;
  }

  await runRedisPipeline<number>(
    increments.map(([key, field, amount]) => ['HINCRBY', key, field, amount]),
  );
}

/** Lê vários contadores de uma só vez. */
export async function readCounters<K extends StatsKey>(keys: K[]): Promise<Record<K, CountHash>> {
  const result = {} as Record<K, CountHash>;

  if (!isVisitStoreConfigured()) {
    for (const key of keys) {
      result[key] = Object.fromEntries(devMemoryStore.get(key) ?? []);
    }
    return result;
  }

  const replies = await runRedisPipeline<string[]>(keys.map((key) => ['HGETALL', key]));
  keys.forEach((key, index) => {
    const flat = replies[index] ?? [];
    const hash: CountHash = {};
    for (let position = 0; position < flat.length; position += 2) {
      hash[flat[position]] = Number(flat[position + 1]) || 0;
    }
    result[key] = hash;
  });
  return result;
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
  await incrementCounters([[STATS_KEYS.visitsHourly, currentLisbonHourKey(), 1]]);
}
