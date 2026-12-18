/**
 * Buton-link: `primary` = pastila fucsia; `quiet` = link subliniat cu săgeată.
 * Portat din redesign v2 (components/ui/ButtonLink.tsx): `Link` → `<a href={withBase()}>`.
 * `href` e o cale internă logică ('/contact') sau un URL absolut.
 */
import { ArrowRight } from 'lucide-react';
import type { ComponentChildren } from 'preact';
import { withBase } from '../../lib/url';

interface ButtonLinkProps {
  href: string;
  children: ComponentChildren;
  variant?: 'primary' | 'quiet';
  className?: string;
  /** Link-urile `quiet` din celule înguste pot curge pe mai multe rânduri, cu săgeata după ultimul cuvânt. */
  wrap?: boolean;
}

export function ButtonLink({ href, children, variant = 'primary', className = '', wrap = false }: ButtonLinkProps) {
  const flowing = wrap && variant === 'quiet';
  const target = /^https?:/.test(href) ? href : withBase(href);
  return (
    <a href={target} className={`${variant === 'primary' ? 'btn-primary' : 'link-quiet'} ${flowing ? '!inline' : ''} ${className}`}>
      {children}
      <ArrowRight aria-hidden="true" className={`h-4 w-4 shrink-0 ${flowing ? 'ml-2 inline-block align-[-0.15em]' : ''}`} strokeWidth={2} />
    </a>
  );
}
