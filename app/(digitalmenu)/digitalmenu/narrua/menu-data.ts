export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  /** Caminho da foto vertical (4:5) em /public, ex: '/images/narrua/smash-classico.jpg' */
  imageUrl?: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  items: MenuItem[];
}

export const NARRUA_MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'sandes-burgers',
    label: 'Sandes & Burgers',
    items: [
      {
        id: 'produto-sandes-01',
        name: 'Produto Exemplo 01',
        description:
          'Espaço reservado para descrição curta do prato, ingredientes principais e molho especial da casa.',
        price: '9,50 €',
      },
      {
        id: 'produto-sandes-02',
        name: 'Produto Exemplo 02',
        description:
          'Espaço reservado para descrição curta do prato, pão artesanal tostado e combinação de sabores.',
        price: '10,50 €',
      },
    ],
  },
  {
    id: 'para-picar',
    label: 'Para Picar',
    items: [
      {
        id: 'produto-picar-01',
        name: 'Produto Exemplo 03',
        description:
          'Espaço reservado para entrada ou acompanhamento crocante ideal para partilhar na rua.',
        price: '5,50 €',
      },
      {
        id: 'produto-picar-02',
        name: 'Produto Exemplo 04',
        description:
          'Espaço reservado para porção quente preparada no momento com tempero de assinatura.',
        price: '6,50 €',
      },
    ],
  },
  {
    id: 'doces',
    label: 'Doces',
    items: [
      {
        id: 'produto-doce-01',
        name: 'Produto Exemplo 05',
        description:
          'Espaço reservado para sobremesa prática de comer à mão durante o evento.',
        price: '4,50 €',
      },
      {
        id: 'produto-doce-02',
        name: 'Produto Exemplo 06',
        description:
          'Espaço reservado para doce artesanal finalizado na hora com cobertura.',
        price: '5,00 €',
      },
    ],
  },
  {
    id: 'bebidas',
    label: 'Bebidas',
    items: [
      {
        id: 'produto-bebida-01',
        name: 'Produto Exemplo 07',
        description:
          'Espaço reservado para bebida fresca artesanal ou refrigerante bem gelado.',
        price: '3,00 €',
      },
      {
        id: 'produto-bebida-02',
        name: 'Produto Exemplo 08',
        description:
          'Espaço reservado para cerveja artesanal, sidra ou bebida de evento.',
        price: '4,00 €',
      },
    ],
  },
];
