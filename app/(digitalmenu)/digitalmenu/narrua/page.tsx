import type { Metadata } from 'next';
import Image from 'next/image';
import './narrua.css';
import CategoryTabs from './category-tabs';
import ProductPosterTitle from './product-poster-title';
import { NARRUA_MENU_CATEGORIES } from './menu-data';

export const metadata: Metadata = {
  title: 'NARRUA | Menu Digital Food Truck',
  description:
    'Menu digital do Food Truck NARRUA (Est. 2016). Consulte sandes, batatas, taças e bebidas diretamente no seu telemóvel.',
  metadataBase: new URL('https://www.mkt4restaurants.com'),
  alternates: { canonical: '/digitalmenu/narrua' },
  openGraph: {
    title: 'NARRUA | Menu Perlim',
    description: 'Comida de rua feita na hora. Veja o menu do Food Truck NARRUA no telemóvel.',
    url: '/digitalmenu/narrua',
    siteName: 'NARRUA Food Truck',
    locale: 'pt_PT',
    type: 'website',
  },
  twitter: { card: 'summary_large_image' },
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
          <h1 className="street-menu-brand">
            <Image
              src="/images/narrua/narrua-logo.webp"
              alt="NARRUA Food Truck, Est. 2016"
              width={560}
              height={281}
              loading="eager"
              fetchPriority="high"
              sizes="(max-width: 639px) 220px, 260px"
              className="street-menu-logo"
            />
          </h1>
          <p className="street-menu-subtitle">
            <span className="street-menu-slogan">Comida de rua feita na hora.</span>
            <span className="street-menu-order-hint">
              Escolha no telemóvel e faça o seu pedido ao balcão.
            </span>
          </p>
        </div>
        <div className="street-menu-event">
          <div className="street-menu-container street-menu-event-inner">
            <h2 className="street-menu-event-title">Menu Perlim</h2>
            <p className="street-menu-event-dates">28 Nov - 30 Dez</p>
          </div>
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
                  <article
                    key={item.id}
                    className={`product-card${item.imageUrl ? '' : ' is-text-only'}`}
                  >
                    {item.imageUrl && (
                      <div className="product-media">
                        <h3 className="product-poster-title" aria-label={item.name}>
                          <ProductPosterTitle
                            id={item.id}
                            title={item.posterTitle ?? item.name}
                            subtitle={item.posterSubtitle}
                          />
                        </h3>
                        <Image
                          src={item.imageUrl}
                          alt={item.name.replace('*', '')}
                          fill
                          sizes="(max-width: 639px) 92vw, 400px"
                          className="product-image"
                        />
                      </div>
                    )}

                    <div className="product-details">
                      <div className="product-header">
                        {!item.imageUrl && (
                          <h3 className="product-title">{item.name}</h3>
                        )}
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
          <p>NARRUA Food Truck • Todos os produtos incluem IVA à taxa legal em vigor.</p>
          <p className="street-menu-footer-note">
            Todos os produtos contêm ou podem conter glúten e lactose. Todas as imagens são apenas ilustrativas.
          </p>
        </div>
      </footer>
    </div>
  );
}
