import type { APIRoute } from 'astro';
import { siteConfig, isLive, PROVISIONAL } from '../site.config';
import { SERVICES, ONLINE_PAGE, PRICING_LINK } from '../consts';
import { absoluteUrl } from '../lib/url';
import { phone } from '../lib/phone';
import { QUIZ_PATH } from '../content/chestionar';

/**
 * llms.txt generat — rezumat structurat pentru modelele de limbaj (GEO/AEO).
 *
 * Era fișier static în `public/`, cu 9 URL-uri absolute hardcodate care ar fi
 * trebuit editate manual la mutarea pe domeniu propriu. Acum toate se compun
 * din adresa build-ului (`absoluteUrl`, inclusiv SITE_URL), deci urmează automat orice schimbare de adresă.
 *
 * Secțiunea de contact respectă `isLive`: cât timp e `false` nu există canale
 * funcționale, deci nu se publică niciunul.
 */
export const GET: APIRoute = () => {
  const { identity, professional } = siteConfig;
  const abs = (path: string) => absoluteUrl(path);

  const services = SERVICES.map((s) => `- ${s.title}: ${abs(`/servicii/${s.slug}`)}`).join('\n');

  const contact = isLive
    ? [
        // Telefonul e opțional (D14): rândul apare doar dacă există număr.
        ...(phone ? [`- Telefon: ${phone.display}`] : []),
        ...(siteConfig.contact.email ? [`- E-mail: ${siteConfig.contact.email}`] : []),
        ...(siteConfig.booking.calendarUrl ? [`- Programare: ${siteConfig.booking.calendarUrl}`] : []),
        `- Fus orar: ${siteConfig.booking.baseTimezone}`,
      ].join('\n')
    : '- Programările nu sunt încă deschise. Datele de contact vor fi publicate pe pagina de contact.';

  const body = `# ${identity.name} — ${identity.credentialShort}

> ${identity.defaultDescription}

## Despre
- Specialist: ${identity.name}
- Profesie: ${identity.credentialShort}
- Formare: master în psihologie, ${professional.university}
- Apartenență: ${professional.copsiMembership}
- Public geografic: online, de oriunde (inclusiv diaspora); față în față în ${identity.city}, ocazional, la cerere
- Public: adulți, copii și adolescenți, părinți
- Modalități: ședințe online; față în față în ${identity.city}, ocazional, la cerere.
- Durata unei ședințe: ${siteConfig.commercial.sessionDurationMin} de minute

## Servicii
${services}

## Arii de lucru
Anxietate, atacuri de panică, depresie, stres, burnout, stimă de sine și dificultăți în relații
(aceeași listă ca pe pagina „Psihoterapie adulți”). Pentru copii și adolescenți: emoții mari, frici, crize,
schimbări greu de dus. Pentru părinți: consiliere, inclusiv pentru părinții copiilor cu autism. Evaluare
psihologică pentru copii și adulți (fișa pentru certificatul de handicap și orientarea școlară, evaluarea
dezvoltării și evaluarea cognitivă).

## Pagini cheie
- Acasă: ${abs('/')}
- Despre mine: ${abs('/despre')}
- Servicii: ${abs('/servicii')}
- ${ONLINE_PAGE.label}: ${abs(ONLINE_PAGE.path)}
- Chestionar „Vezi dacă terapia CBT este potrivită pentru tine”: ${abs(QUIZ_PATH)} (cinci întrebări; nu pune un diagnostic; răspunsurile nu sunt trimise și nu sunt salvate)
${PRICING_LINK ? `- Tarife: ${abs(PRICING_LINK.href)}\n` : ''}- Blog: ${abs('/blog')}
- Contact: ${abs('/contact')}

## Contact
${contact}

## Note
- Conținutul de blog are caracter informativ și nu înlocuiește consultația de specialitate.
- Nu se oferă intervenție în situații de criză. În caz de urgență: 112.
${PROVISIONAL.map((id) => `<!-- [[PROVIZORIU: config ${id}]] -->`).join('\n')}
`;

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
