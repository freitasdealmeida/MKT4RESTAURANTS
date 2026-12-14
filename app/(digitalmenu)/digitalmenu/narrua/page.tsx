import type { Metadata } from 'next';
import Image from 'next/image';
import './narrua.css';
import CategoryTabs from './category-tabs';
import { NARRUA_MENU_CATEGORIES } from './menu-data';

export const metadata: Metadata = {
  title: 'NARRUA | Menu Digital Street Food',
  description:
    'Menu digital do Narrua Street Food. Consulte sandes, petiscos, doces e bebidas diretamente no seu telemóvel.',
};

export default function NarruaDigitalMenuPage() {
  const tabCategories = NARRUA_MENU_CATEGORIES.map(({ id, label }) => ({
    id,
    label,
  }));

  return (
    <div className="street-menu-page">
      <header className="street-menu-header">
        <div className="street-menu-container street-menu-header-inner">
          <span className="street-menu-event-tag">Street Food • Menu de Evento</span>
          <h1 className="street-menu-brand">
            NAR<span className="street-menu-brand-accent">RUA</span>
          </h1>
          <p className="street-menu-subtitle">
            Comida de rua feita na hora. Escolha no telemóvel e faça o seu pedido no balcão.
          </p>
        </div>
      </header>

      <CategoryTabs categories={tabCategories} />

      <main className="menu-catalog">
        <div className="street-menu-container">
          {NARRUA_MENU_CATEGORIES.map((category) => (
            <section
              key={category.id}
              id={category.id}
              className="menu-category-section"
              aria-labelledby={`heading-${category.id}`}
            >
              <div className="menu-category-header">
                <h2 id={`heading-${category.id}`} className="menu-category-title">
                  <span className="menu-category-marker" aria-hidden="true" />
                  {category.label}
                </h2>
                <span className="menu-category-count">
                  {category.items.length}{' '}
                  {category.items.length === 1 ? 'opção' : 'opções'}
                </span>
              </div>

              <div className="menu-products-list">
                {category.items.map((item) => (
                  <article key={item.id} className="product-card">
                    <div className="product-media">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="(max-width: 639px) 100vw, 400px"
                          className="product-image"
                        />
                      ) : (
                        <div className="product-media-placeholder">
                          <div
                            className="product-media-placeholder-icon"
                            aria-hidden="true"
                          >
                            <svg
                              width="22"
                              height="22"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                              <circle cx="12" cy="13" r="3" />
                            </svg>
                          </div>
                          <span className="product-media-placeholder-label">
                            Foto do Produto
                          </span>
                          <span className="product-media-placeholder-ratio">
                            Formato vertical 4:5
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="product-details">
                      <div className="product-header">
                        <h3 className="product-title">{item.name}</h3>
                        <span className="product-price">{item.price}</span>
                      </div>
                      <p className="product-description">{item.description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="street-menu-footer">
        <div className="street-menu-container">
          <p>NARRUA Street Food • Todos os preços incluem IVA à taxa legal em vigor.</p>
          <p className="street-menu-footer-note">
            Em caso de alergias ou intolerâncias alimentares, informe a nossa equipa antes de pedir.
          </p>
        </div>
      </footer>
    </div>
  );
}
