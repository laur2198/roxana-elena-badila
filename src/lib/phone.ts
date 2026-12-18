/**
 * Link-urile de telefon, dintr-o singură sursă: `contact` din src/site.config.ts (decizia D5/D14).
 * `null` cât nu există număr — componentele nu randează nimic atunci.
 * Formatul E.164 e garantat de scripts/check-config.mjs înainte de build.
 */
import { siteConfig } from '../site.config';

export interface PhoneLinks {
  /** Numărul, așa cum se afișează. */
  readonly display: string;
  /** `tel:+40…` */
  readonly telHref: string;
  /** `https://wa.me/40…` sau `null` dacă WhatsApp nu e activat. */
  readonly whatsappHref: string | null;
  /** Numele accesibil al link-ului-iconiță. */
  readonly label: string;
  readonly whatsappLabel: string;
}

export function phoneLinks(contact = siteConfig.contact): PhoneLinks | null {
  const display = contact.phoneDisplay.trim();
  const e164 = contact.phoneE164.trim();
  if (!display || !e164) return null;
  return {
    display,
    telHref: `tel:${e164}`,
    whatsappHref: contact.whatsapp ? `https://wa.me/${e164.replace(/\D/g, '')}` : null,
    label: `Sună la ${display}`,
    whatsappLabel: 'Scrie-mi pe WhatsApp',
  };
}

/** Numărul curent din config (sau `null`). */
export const phone = phoneLinks();
