/** O que o telemóvel envia sobre uma visita (apenas ids do menu e contagens). */
export interface EngagementReport {
  /** Produtos que apareceram no ecrã desde o último envio. */
  seen: string[];
  /** Produto mais abaixo no menu que a pessoa viu até agora. */
  deepest?: string;
  /** O "mais abaixo" já enviado antes nesta visita (para não contar duas vezes). */
  previousDeepest?: string;
  /** Toques em cada aba desde o último envio. */
  tabTaps: Record<string, number>;
  /** Toques em cada produto (cartão ou foto) desde o último envio. */
  productTaps: Record<string, number>;
  /** Produtos em que a pessoa tocou pela primeira vez nesta visita. */
  newProductTappers: string[];
  /** Categorias a que chegou pela aba, pela primeira vez nesta visita. */
  tabArrivals: string[];
  /** Categorias a que chegou só a fazer scroll, pela primeira vez nesta visita. */
  scrollArrivals: string[];
}
