/**
 * Mesajul de urgență (112), text din `URGENTA` (src/consts.ts), cu „112” îngroșat.
 * Vizibil, dar calm (CLAUDE.md, regula 4). Footer și /contact/.
 */
import { Phone } from 'lucide-react';
import { URGENTA } from '../../consts';

function NoticeText() {
  const [before, ...rest] = URGENTA.split('112');
  if (rest.length === 0) return <>{URGENTA}</>;
  return (
    <>
      {before}
      <strong className="font-semibold text-forest">112</strong>
      {rest.join('112')}
    </>
  );
}

export function CrisisNotice({ className = '' }: { className?: string }) {
  return (
    <div role="note" className={`flex items-start gap-4 rounded-card border border-blush bg-blush-50 p-5 text-forest-soft sm:items-center ${className}`}>
      <span aria-hidden="true" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blush text-fuchsia-deep">
        <Phone className="h-[1.125rem] w-[1.125rem]" strokeWidth={1.75} />
      </span>
      <p className="text-base leading-relaxed sm:text-lg">
        <NoticeText />
      </p>
    </div>
  );
}
