/**
 * Link-urile de telefon și WhatsApp, din src/lib/phone.ts (sursa: `contact` din
 * src/site.config.ts, D5/D14). Nu randează NIMIC cât nu există număr.
 */
import { MessageCircle, Phone } from 'lucide-react';
import { phone } from '../../lib/phone';

interface PhoneLinkProps {
  /** text = iconiță + număr; icon = buton rotund de 44px (header-ul pe ecrane mai mici). */
  variant?: 'text' | 'icon';
  className?: string;
}

export function PhoneLink({ variant = 'text', className = '' }: PhoneLinkProps) {
  if (!phone) return null;
  if (variant === 'icon') {
    return (
      <a
        href={phone.telHref}
        aria-label={phone.label}
        className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border border-sage/50 text-forest transition-colors hover:bg-sage-light ${className}`}
      >
        <Phone aria-hidden="true" className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} />
      </a>
    );
  }
  return (
    <a href={phone.telHref} className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-medium tabular-nums transition-colors ${className}`}>
      <Phone aria-hidden="true" className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={1.75} />
      {phone.display}
    </a>
  );
}

/** Link-ul WhatsApp pe același număr: doar dacă `contact.whatsapp` e true și numărul există. */
export function WhatsAppLink({ className = '' }: { className?: string }) {
  if (!phone?.whatsappHref) return null;
  return (
    <a
      href={phone.whatsappHref}
      rel="noopener"
      className={`inline-flex min-h-11 items-center gap-2 whitespace-nowrap font-medium transition-colors ${className}`}
    >
      <MessageCircle aria-hidden="true" className="h-[1.125rem] w-[1.125rem] shrink-0" strokeWidth={1.75} />
      {phone.whatsappLabel}
    </a>
  );
}
