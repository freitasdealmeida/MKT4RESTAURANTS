import { NARRUA_MENU_CATEGORIES } from '../menu-data';
import { isAutomatedRequest } from '../request-filter';
import { incrementCounters, STATS_KEYS, type HashIncrement, type StatsKey } from '../visit-stats';
import type { EngagementReport } from '../engagement-report';

const PRODUCT_IDS = new Set(NARRUA_MENU_CATEGORIES.flatMap((category) => category.items.map((item) => item.id)));
const CATEGORY_IDS = new Set(NARRUA_MENU_CATEGORIES.map((category) => category.id));
const MAX_TAPS_PER_REPORT = 30;

function validIds(values: unknown, allowed: Set<string>): string[] {
  if (!Array.isArray(values)) return [];
  return [...new Set(values.filter((value): value is string => typeof value === 'string' && allowed.has(value)))];
}

function tapIncrements(taps: unknown, allowed: Set<string>, key: StatsKey): HashIncrement[] {
  if (!taps || typeof taps !== 'object') return [];
  return Object.entries(taps).flatMap(([id, count]): HashIncrement[] => {
    if (!allowed.has(id) || typeof count !== 'number') return [];
    const amount = Math.min(Math.max(Math.floor(count), 0), MAX_TAPS_PER_REPORT);
    return amount > 0 ? [[key, id, amount]] : [];
  });
}

function toIncrements(report: Partial<EngagementReport>): HashIncrement[] {
  const increments: HashIncrement[] = [];

  for (const productId of validIds(report.seen, PRODUCT_IDS)) {
    increments.push([STATS_KEYS.productsSeen, productId, 1]);
  }

  // O "último produto visto" pode avançar ao longo da visita: troca o anterior pelo novo.
  const [deepest] = validIds([report.deepest], PRODUCT_IDS);
  const [previousDeepest] = validIds([report.previousDeepest], PRODUCT_IDS);
  if (deepest && deepest !== previousDeepest) {
    increments.push([STATS_KEYS.productsDeepest, deepest, 1]);
    if (previousDeepest) increments.push([STATS_KEYS.productsDeepest, previousDeepest, -1]);
  }

  increments.push(...tapIncrements(report.tabTaps, CATEGORY_IDS, STATS_KEYS.categoryTabTaps));
  increments.push(...tapIncrements(report.productTaps, PRODUCT_IDS, STATS_KEYS.productTaps));
  for (const productId of validIds(report.newProductTappers, PRODUCT_IDS)) {
    increments.push([STATS_KEYS.productTappers, productId, 1]);
  }

  for (const method of ['tab', 'scroll'] as const) {
    const arrivals = method === 'tab' ? report.tabArrivals : report.scrollArrivals;
    for (const categoryId of validIds(arrivals, CATEGORY_IDS)) {
      increments.push([STATS_KEYS.categoryArrivals, `${categoryId}|${method}`, 1]);
    }
  }

  return increments;
}

export async function POST(request: Request) {
  if (isAutomatedRequest(request)) {
    return new Response(null, { status: 204 });
  }

  try {
    const report = JSON.parse(await request.text()) as Partial<EngagementReport>;
    await incrementCounters(toIncrements(report));
  } catch (error) {
    console.error('[narrua] Falha ao registar navegação:', error);
  }

  return new Response(null, { status: 204 });
}
