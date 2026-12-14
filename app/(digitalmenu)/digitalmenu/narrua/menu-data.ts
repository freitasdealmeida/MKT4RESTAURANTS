export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: string;
  /** Caminho da foto vertical (4:5) em /public, ex: '/images/narrua/vitela-ao-alho.webp' */
  imageUrl?: string;
  /** Título grande em arco sobre a foto (ex.: 'Batatas') */
  posterTitle?: string;
  /** Linha menor por baixo do título (ex.: 'com queijo e bacon') */
  posterSubtitle?: string;
}

export interface MenuCategory {
  id: string;
  label: string;
  items: MenuItem[];
}

export const NARRUA_MENU_CATEGORIES: MenuCategory[] = [
  {
    id: 'sandes',
    label: 'Sandes',
    items: [
      {
        id: 'vitela-ao-alho',
        name: 'Vitela ao Alho*',
        description:
          'Pão, bife em tiras, salada, queijo, cebola frita e molho de alho.',
        price: '10 €',
        imageUrl: '/images/narrua/vitela-ao-alho.webp',
        posterTitle: 'Vitela',
        posterSubtitle: 'ao alho',
      },
      {
        id: 'frango-molho-tartaro',
        name: 'Frango e Molho Tártaro*',
        description:
          'Pão, tiras de frango, salada, tomate, cebola caramelizada e molho tártaro.',
        price: '9,50 €',
        imageUrl: '/images/narrua/frango-molho-tartaro.webp',
        posterTitle: 'Frango',
        posterSubtitle: 'e molho tártaro',
      },
      {
        id: 'cogumelos-ananas-grelhado',
        name: 'Cogumelos e Ananás Grelhado*',
        description:
          'Pão, cogumelo grelhado, salada, ananás grelhado, cebola frita e molho de alho.',
        price: '9 €',
        imageUrl: '/images/narrua/cogumelos-ananas-grelhado.webp',
        posterTitle: 'Cogumelos',
        posterSubtitle: 'e ananás grelhado',
      },
    ],
  },
  {
    id: 'batatas',
    label: 'Batatas',
    items: [
      {
        id: 'batatas-simples',
        name: 'Simples',
        description: 'Batatas fritas simples.',
        price: '3,50 €',
        imageUrl: '/images/narrua/batatas-simples.webp',
        posterTitle: 'Batatas',
        posterSubtitle: 'simples',
      },
      {
        id: 'batatas-queijo-bacon',
        name: 'Queijo e Bacon',
        description: 'Batatas fritas com queijo e bacon.',
        price: '6,50 €',
        imageUrl: '/images/narrua/batatas-queijo-bacon.webp',
        posterTitle: 'Batatas',
        posterSubtitle: 'com queijo e bacon',
      },
    ],
  },
  {
    id: 'tacas',
    label: 'Taças',
    items: [
      {
        id: 'taca-frango-crocante',
        name: 'Taça Frango Crocante',
        description:
          'Crocante por fora, macio por dentro! Batatas fritas, frango crocante, molho cheddar, maionese e cebolinho.',
        price: '10 €',
      },
      {
        id: 'taca-francesinha',
        name: 'Taça Francesinha',
        description:
          'O clássico português. Batatas fritas, vitela grelhada, salsicha, queijo e molho de francesinha.',
        price: '12 €',
      },
    ],
  },
  {
    id: 'bebidas',
    label: 'Bebidas',
    items: [
      {
        id: 'agua',
        name: 'Água',
        description: 'Água mineral.',
        price: '1,50 €',
      },
      {
        id: 'refrigerantes',
        name: 'Refrigerantes',
        description: 'Refrigerantes variados.',
        price: '2,50 €',
      },
      {
        id: 'redbull',
        name: 'RedBull',
        description: 'Bebida energética RedBull.',
        price: '4 €',
      },
      {
        id: 'limonada',
        name: 'Limonada',
        description: 'Limonada fresca.',
        price: '2,50 €',
      },
      {
        id: 'cerveja',
        name: 'Cerveja',
        description: 'Cerveja bem fria.',
        price: '2,50 €',
      },
      {
        id: 'cafe',
        name: 'Café',
        description: 'Café expresso.',
        price: '1 €',
      },
      {
        id: 'cafe-com-leite',
        name: 'Café com Leite',
        description: 'Café com leite.',
        price: '2,50 €',
      },
    ],
  },
];
