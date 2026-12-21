/**
 * Text cu bucăți inline (bold, italic, link-uri, „pe Instagram”) din src/content. Portat din redesign v3 (RichText.tsx).
 * Link-urile interne trec prin withBase(); cele externe se deschid în aceeași filă, cu rel="noopener" (ca în restul site-ului).
 * „pe Instagram” devine link doar când `siteConfig.contact.instagramUrl` e completat (D38: opțional, ascuns cât e gol).
 */
import { withBase } from '../../lib/url';
import { siteConfig } from '../../site.config';
import { Words } from './Words';

export type Inline =
  | string
  | { strong: string }
  | { em: string }
  | { instagram: string }
  | { text: string; to: string };
export type Rich = readonly Inline[];

const LINK = 'font-semibold text-accent underline decoration-accent/30 underline-offset-[0.2em] hover:decoration-accent';

function Piece({ piece }: { piece: Inline }) {
  // Cuvintele cu cratimă și o parte scurtă („Cluj-Napoca”, „să-ți”) nu se rup la cratimă (Words).
  if (typeof piece === 'string') return <Words text={piece} />;
  if ('strong' in piece) return <strong className="font-semibold text-forest">{piece.strong}</strong>;
  if ('em' in piece) return <em>{piece.em}</em>;
  if ('instagram' in piece) {
    const url = siteConfig.contact.instagramUrl;
    return url ? <a href={url} rel="noopener" className={LINK}>{piece.instagram}</a> : <>{piece.instagram}</>;
  }
  const external = /^https?:\/\//.test(piece.to);
  return (
    <a href={external ? piece.to : withBase(piece.to)} rel={external ? 'noopener' : undefined} className={LINK}>
      {piece.text}
    </a>
  );
}

export function RichText({ content }: { content: Rich }) {
  return <>{content.map((piece, i) => <Piece key={i} piece={piece} />)}</>;
}
