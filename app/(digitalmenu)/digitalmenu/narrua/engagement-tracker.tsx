'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import type { EngagementReport } from './engagement-report';

const MENU_PATH = '/digitalmenu/narrua';
const ENGAGEMENT_ENDPOINT = `${MENU_PATH}/engagement`;
/** Tempo mínimo no ecrã para um produto contar como visto (passar a correr não conta). */
const PRODUCT_DWELL_MS = 600;
/** Depois de tocar numa aba, o scroll automático até à categoria não conta como scroll. */
const TAB_SCROLL_WINDOW_MS = 1800;
/** Um toque é curto e quase sem movimento; arrastar para fazer scroll não conta. */
const TAP_MAX_MS = 600;
const TAP_MAX_MOVE_PX = 12;

export interface MenuCategoryOutline {
  id: string;
  productIds: string[];
}

interface EngagementTrackerProps {
  categories: MenuCategoryOutline[];
}

/** Regista que produtos aparecem no ecrã e se a pessoa navega pelas abas ou por scroll. */
export default function EngagementTracker({ categories }: EngagementTrackerProps) {
  const pathname = usePathname();
  const isMenuPage = pathname === MENU_PATH;

  useEffect(() => {
    if (!isMenuPage || navigator.webdriver || !('IntersectionObserver' in window)) return;

    // Ordem dos produtos no menu, para saber até onde a pessoa chegou.
    const productOrder = new Map<Element, { id: string; position: number }>();
    let position = 0;
    for (const category of categories) {
      const cards = document.getElementById(category.id)?.querySelectorAll('article.product-card') ?? [];
      cards.forEach((card, index) => {
        const id = category.productIds[index];
        if (id) productOrder.set(card, { id, position: position++ });
      });
      if (cards.length === 0) position += category.productIds.length;
    }

    const seenProducts = new Set<string>();
    const arrivedCategories = new Set<string>();
    let deepest: { id: string; position: number } | undefined;
    let sentDeepestId: string | undefined;
    let pendingSeen: string[] = [];
    let pendingTabTaps: Record<string, number> = {};
    let pendingProductTaps: Record<string, number> = {};
    const tappedProducts = new Set<string>();
    let pointerStart: { card: Element; x: number; y: number; time: number } | undefined;
    let pendingTabArrivals: string[] = [];
    let pendingScrollArrivals: string[] = [];
    let tabTarget: { id: string; until: number } | undefined;
    let isFirstCategoryCallback = true;
    const firstCategoryId = categories[0]?.id;
    const dwellTimers = new Map<Element, number>();

    const markProductSeen = (card: Element) => {
      const product = productOrder.get(card);
      if (!product || seenProducts.has(product.id)) return;
      seenProducts.add(product.id);
      pendingSeen.push(product.id);
      if (!deepest || product.position > deepest.position) deepest = product;
    };

    const productObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const timer = dwellTimers.get(entry.target);
          if (entry.isIntersecting && timer === undefined) {
            dwellTimers.set(
              entry.target,
              window.setTimeout(() => {
                dwellTimers.delete(entry.target);
                markProductSeen(entry.target);
              }, PRODUCT_DWELL_MS),
            );
          } else if (!entry.isIntersecting && timer !== undefined) {
            window.clearTimeout(timer);
            dwellTimers.delete(entry.target);
          }
        }
      },
      { threshold: 0.5 },
    );
    productOrder.forEach((_, card) => productObserver.observe(card));

    const categoryObserver = new IntersectionObserver(
      (entries) => {
        const now = Date.now();
        for (const entry of entries) {
          const categoryId = entry.target.id;
          if (!entry.isIntersecting || arrivedCategories.has(categoryId)) continue;

          const isTabNavigation = tabTarget !== undefined && now < tabTarget.until;
          if (isTabNavigation) {
            // Durante o scroll automático da aba, as categorias pelo caminho não contam.
            if (tabTarget?.id !== categoryId) continue;
            arrivedCategories.add(categoryId);
            pendingTabArrivals.push(categoryId);
            continue;
          }

          // A primeira categoria é o início do menu: só conta quando se chega lá pela aba.
          if (categoryId === firstCategoryId) continue;

          arrivedCategories.add(categoryId);
          // O que já está à vista ao abrir o menu não é uma chegada por scroll.
          if (!isFirstCategoryCallback) pendingScrollArrivals.push(categoryId);
        }
        isFirstCategoryCallback = false;
      },
      { rootMargin: '-90px 0px -55% 0px', threshold: 0.05 },
    );
    for (const category of categories) {
      const section = document.getElementById(category.id);
      if (section) categoryObserver.observe(section);
    }

    const handleTabTap = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest<HTMLAnchorElement>('a.category-tab-link');
      const categoryId = link?.hash.slice(1);
      if (!categoryId || !categories.some((category) => category.id === categoryId)) return;
      pendingTabTaps[categoryId] = (pendingTabTaps[categoryId] ?? 0) + 1;
      tabTarget = { id: categoryId, until: Date.now() + TAB_SCROLL_WINDOW_MS };
    };

    // Toques nos cartões dos produtos (que não fazem nada): mostram vontade de saber mais.
    const handlePointerDown = (event: PointerEvent) => {
      const card = (event.target as Element | null)?.closest('article.product-card');
      pointerStart =
        card && productOrder.has(card)
          ? { card, x: event.clientX, y: event.clientY, time: Date.now() }
          : undefined;
    };

    const handlePointerUp = (event: PointerEvent) => {
      const start = pointerStart;
      pointerStart = undefined;
      if (!start) return;
      const moved = Math.hypot(event.clientX - start.x, event.clientY - start.y);
      if (moved > TAP_MAX_MOVE_PX || Date.now() - start.time > TAP_MAX_MS) return;
      const productId = productOrder.get(start.card)?.id;
      if (productId) pendingProductTaps[productId] = (pendingProductTaps[productId] ?? 0) + 1;
    };

    const handlePointerCancel = () => {
      pointerStart = undefined;
    };

    const flush = () => {
      const deepestChanged = deepest !== undefined && deepest.id !== sentDeepestId;
      const hasNews =
        pendingSeen.length > 0 ||
        deepestChanged ||
        Object.keys(pendingTabTaps).length > 0 ||
        Object.keys(pendingProductTaps).length > 0 ||
        pendingTabArrivals.length > 0 ||
        pendingScrollArrivals.length > 0;
      if (!hasNews) return;

      const report: EngagementReport = {
        seen: pendingSeen,
        deepest: deepestChanged ? deepest?.id : undefined,
        previousDeepest: deepestChanged ? sentDeepestId : undefined,
        tabTaps: pendingTabTaps,
        productTaps: pendingProductTaps,
        newProductTappers: Object.keys(pendingProductTaps).filter((id) => !tappedProducts.has(id)),
        tabArrivals: pendingTabArrivals,
        scrollArrivals: pendingScrollArrivals,
      };
      const body = JSON.stringify(report);
      if (!navigator.sendBeacon?.(ENGAGEMENT_ENDPOINT, body)) {
        fetch(ENGAGEMENT_ENDPOINT, { method: 'POST', body, keepalive: true }).catch(() => {});
      }

      if (deepestChanged) sentDeepestId = deepest?.id;
      report.newProductTappers.forEach((id) => tappedProducts.add(id));
      pendingProductTaps = {};
      pendingSeen = [];
      pendingTabTaps = {};
      pendingTabArrivals = [];
      pendingScrollArrivals = [];
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') flush();
    };

    document.addEventListener('click', handleTabTap, { capture: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    document.addEventListener('pointerup', handlePointerUp, { passive: true });
    document.addEventListener('pointercancel', handlePointerCancel, { passive: true });
    window.addEventListener('pagehide', flush);

    return () => {
      flush();
      productObserver.disconnect();
      categoryObserver.disconnect();
      dwellTimers.forEach((timer) => window.clearTimeout(timer));
      document.removeEventListener('click', handleTabTap, { capture: true });
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointercancel', handlePointerCancel);
      window.removeEventListener('pagehide', flush);
    };
  }, [isMenuPage, categories]);

  return null;
}
