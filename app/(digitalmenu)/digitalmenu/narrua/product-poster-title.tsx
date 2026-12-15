interface ProductPosterTitleProps {
  id: string;
  title: string;
  subtitle?: string;
}

/** Largura útil do arco no viewBox (1000 de largura). */
const TITLE_MAX_WIDTH = 860;
const SUBTITLE_MAX_WIDTH = 760;

/** Estimativa da largura média de um caractere da Jost 800, em em. */
const TITLE_CHAR_EM = 0.62;
const SUBTITLE_CHAR_EM = 0.58;

function fitFontSize(text: string, maxWidth: number, charEm: number, max: number) {
  return Math.min(max, Math.round(maxWidth / (text.length * charEm)));
}

/**
 * Título em arco sobre a foto do produto, no estilo dos cartazes NARRUA:
 * palavra principal grande e uma linha menor por baixo, ambas curvas.
 */
export default function ProductPosterTitle({ id, title, subtitle }: ProductPosterTitleProps) {
  const titleSize = fitFontSize(title, TITLE_MAX_WIDTH, TITLE_CHAR_EM, 190);
  const subtitleSize = subtitle
    ? fitFontSize(subtitle, SUBTITLE_MAX_WIDTH, SUBTITLE_CHAR_EM, 82)
    : 0;

  return (
    <svg
      className="product-poster-art"
      viewBox="0 0 1000 440"
      aria-hidden="true"
      focusable="false"
    >
      <path id={`arc-title-${id}`} d="M 40 250 Q 500 80 960 250" fill="none" />
      <path id={`arc-subtitle-${id}`} d="M 110 340 Q 520 210 930 340" fill="none" />
      <text className="product-poster-art-title" fontSize={titleSize}>
        <textPath href={`#arc-title-${id}`} startOffset="50%" textAnchor="middle">
          {title}
        </textPath>
      </text>
      {subtitle && (
        <text className="product-poster-art-subtitle" fontSize={subtitleSize}>
          <textPath href={`#arc-subtitle-${id}`} startOffset="50%" textAnchor="middle">
            {subtitle}
          </textPath>
        </text>
      )}
    </svg>
  );
}
