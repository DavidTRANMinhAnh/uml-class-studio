import type { RelationType } from '../../types/uml';
import { RELATION_STYLES } from '../../lib/uml/relations';

/** Aperçu miniature d'un type de relation (palette, menus). */
export function RelationIcon({ type, className = '' }: { type: RelationType; className?: string }) {
  const s = RELATION_STYLES[type];
  const end = s.marker === 'hollowDiamond' || s.marker === 'filledDiamond' ? 24 : s.marker === 'none' ? 38 : 28;
  return (
    <svg viewBox="0 0 40 16" className={`h-4 w-10 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.5}>
      <line x1={2} y1={8} x2={end} y2={8} strokeDasharray={s.dashed ? '3 2.5' : undefined} />
      {s.marker === 'hollowTriangle' && <path d="M28,2 L38,8 L28,14 Z" strokeLinejoin="round" />}
      {s.marker === 'openArrow' && <path d="M30,3 L38,8 L30,13" strokeLinejoin="round" strokeLinecap="round" />}
      {(s.marker === 'hollowDiamond' || s.marker === 'filledDiamond') && (
        <path d="M24,8 L31,3.5 L38,8 L31,12.5 Z" fill={s.marker === 'filledDiamond' ? 'currentColor' : 'none'} strokeLinejoin="round" />
      )}
    </svg>
  );
}
