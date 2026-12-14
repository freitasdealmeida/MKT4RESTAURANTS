'use client';

import { useEffect, useRef, useState } from 'react';

interface CategoryTabItem {
  id: string;
  label: string;
}

interface CategoryTabsProps {
  categories: CategoryTabItem[];
}

export default function CategoryTabs({ categories }: CategoryTabsProps) {
  const [activeId, setActiveId] = useState<string>(categories[0]?.id ?? '');
  const listRef = useRef<HTMLUListElement>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const sections = categories
      .map((cat) => document.getElementById(cat.id))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

        if (visibleEntries.length > 0) {
          setActiveId(visibleEntries[0].target.id);
        }
      },
      {
        rootMargin: '-90px 0px -55% 0px',
        threshold: 0.05,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [categories]);

  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }

    const listEl = listRef.current;
    if (!listEl || !activeId) return;

    const activeLink = listEl.querySelector<HTMLAnchorElement>(
      `a[href="#${CSS.escape(activeId)}"]`
    );

    if (activeLink) {
      const targetLeft =
        activeLink.offsetLeft -
        listEl.clientWidth / 2 +
        activeLink.clientWidth / 2;

      listEl.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }, [activeId]);

  return (
    <nav className="category-tabs-nav" aria-label="Categorias do menu">
      <ul ref={listRef} className="category-tabs-list">
        {categories.map((category) => {
          const isActive = activeId === category.id;

          return (
            <li key={category.id} className="category-tab-item">
              <a
                href={`#${category.id}`}
                onClick={() => setActiveId(category.id)}
                className={`category-tab-link ${isActive ? 'is-active' : ''}`}
                aria-current={isActive ? 'location' : undefined}
              >
                {category.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
