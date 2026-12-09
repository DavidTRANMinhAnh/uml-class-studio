import type { MarkerKind } from '../../lib/uml/relations';

interface UMLMarkerProps {
  id: string;
  kind: Exclude<MarkerKind, 'none'>;
  stroke: string;
  /** Remplissage des formes « creuses » = couleur du fond du canevas */
  background: string;
}

/**
 * Marqueurs SVG UML. Ils sont rendus dans chaque lien (ids uniques) pour
 * rester dans le sous-arbre capturé par html-to-image lors de l'export.
 */
export function UMLMarker({ id, kind, stroke, background }: UMLMarkerProps) {
  const common = {
    id,
    markerUnits: 'userSpaceOnUse' as const,
    orient: 'auto-start-reverse',
  };

  switch (kind) {
    case 'hollowTriangle':
      return (
        <marker {...common} viewBox="0 0 20 20" refX={19} refY={10} markerWidth={18} markerHeight={18}>
          <path d="M1,1 L19,10 L1,19 Z" fill={background} stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" />
        </marker>
      );
    case 'openArrow':
      return (
        <marker {...common} viewBox="0 0 20 20" refX={19} refY={10} markerWidth={16} markerHeight={16}>
          <path d="M2,2 L19,10 L2,18" fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </marker>
      );
    case 'hollowDiamond':
    case 'filledDiamond':
      return (
        <marker {...common} viewBox="0 0 26 14" refX={25} refY={7} markerWidth={24} markerHeight={13}>
          <path
            d="M1,7 L13,1 L25,7 L13,13 Z"
            fill={kind === 'filledDiamond' ? stroke : background}
            stroke={stroke}
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        </marker>
      );
  }
}
