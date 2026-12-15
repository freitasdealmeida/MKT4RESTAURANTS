import { NARRUA_MENU_CATEGORIES } from '../menu-data';
import type { CountHash } from '../visit-stats';
import type { CountRow } from './visit-summary';

export interface CategoryNavigationRow {
  label: string;
  tabTaps: number;
  tabArrivals: number;
  scrollArrivals: number;
}

export interface EngagementSummary {
  hasData: boolean;
  productsSeen: CountRow[];
  productsDeepest: CountRow[];
  productTappers: CountRow[];
  totalProductTaps: number;
  categories: CategoryNavigationRow[];
  totalTabArrivals: number;
  totalScrollArrivals: number;
}

type MenuProduct = (typeof NARRUA_MENU_CATEGORIES)[number]['items'][number];

/** Nome legível no painel: "Simples" passa a "Batatas simples", por exemplo. */
function productLabel(item: MenuProduct): string {
  const name = item.name.replace('*', '').trim();
  if (item.posterTitle && item.posterSubtitle && !name.includes(item.posterTitle)) {
    return `${item.posterTitle} ${item.posterSubtitle}`;
  }
  return name;
}

export function summarizeEngagement(counters: {
  productsSeen: CountHash;
  productsDeepest: CountHash;
  productTaps: CountHash;
  productTappers: CountHash;
  categoryTabTaps: CountHash;
  categoryArrivals: CountHash;
}): EngagementSummary {
  const products = NARRUA_MENU_CATEGORIES.flatMap((category) => category.items);

  const productsSeen = products.map((item) => ({
    label: productLabel(item),
    count: counters.productsSeen[item.id] ?? 0,
  }));
  const productsDeepest = products.map((item) => ({
    label: productLabel(item),
    count: Math.max(0, counters.productsDeepest[item.id] ?? 0),
  }));

  const productTappers = products.map((item) => ({
    label: productLabel(item),
    count: counters.productTappers[item.id] ?? 0,
  }));
  const totalProductTaps = Object.values(counters.productTaps).reduce((sum, count) => sum + count, 0);

  // A primeira categoria já está à vista ao abrir o menu: só se chega lá pela aba.
  const categories = NARRUA_MENU_CATEGORIES.map((category) => ({
    label: category.label,
    tabTaps: counters.categoryTabTaps[category.id] ?? 0,
    tabArrivals: counters.categoryArrivals[`${category.id}|tab`] ?? 0,
    scrollArrivals: counters.categoryArrivals[`${category.id}|scroll`] ?? 0,
  }));

  const totalTabArrivals = categories.reduce((sum, row) => sum + row.tabArrivals, 0);
  const totalScrollArrivals = categories.reduce((sum, row) => sum + row.scrollArrivals, 0);
  const hasData =
    productsSeen.some((row) => row.count > 0) ||
    totalProductTaps > 0 ||
    categories.some((row) => row.tabTaps > 0) ||
    totalTabArrivals + totalScrollArrivals > 0;

  return {
    hasData,
    productsSeen,
    productsDeepest,
    productTappers,
    totalProductTaps,
    categories, totalTabArrivals, totalScrollArrivals };
}
