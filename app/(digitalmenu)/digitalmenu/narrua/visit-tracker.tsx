'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const MENU_PATH = '/digitalmenu/narrua';
const VISIT_ENDPOINT = `${MENU_PATH}/visit`;

/** Regista a abertura do menu depois de a página estar visível, sem atrasar nada. */
export default function VisitTracker() {
  const pathname = usePathname();
  const isMenuPage = pathname === MENU_PATH;

  useEffect(() => {
    if (!isMenuPage || navigator.webdriver) return;

    const sendVisit = () => {
      if (navigator.sendBeacon?.(VISIT_ENDPOINT)) return;
      fetch(VISIT_ENDPOINT, { method: 'POST', keepalive: true }).catch(() => {});
    };

    if ('requestIdleCallback' in window) {
      const idleId = window.requestIdleCallback(sendVisit, { timeout: 3000 });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = globalThis.setTimeout(sendVisit, 1500);
    return () => globalThis.clearTimeout(timeoutId);
  }, [isMenuPage]);

  return null;
}
