import type { RelationType } from '../../types/uml';

export type MarkerKind = 'none' | 'hollowTriangle' | 'openArrow' | 'hollowDiamond' | 'filledDiamond';

export interface RelationStyle {
  label: string;
  description: string;
  dashed: boolean;
  marker: MarkerKind;
}

export const RELATION_STYLES: Record<RelationType, RelationStyle> = {
  association: {
    label: 'Association',
    description: 'Lien structurel simple entre deux classes',
    dashed: false,
    marker: 'none',
  },
  inheritance: {
    label: 'Héritage',
    description: 'Enfant → parent (flèche creuse)',
    dashed: false,
    marker: 'hollowTriangle',
  },
  implementation: {
    label: 'Implémentation',
    description: 'Classe → interface (pointillés + flèche creuse)',
    dashed: true,
    marker: 'hollowTriangle',
  },
  aggregation: {
    label: 'Agrégation',
    description: 'Partie → tout (losange vide côté tout)',
    dashed: false,
    marker: 'hollowDiamond',
  },
  composition: {
    label: 'Composition',
    description: 'Partie → tout (losange plein côté tout)',
    dashed: false,
    marker: 'filledDiamond',
  },
  dependency: {
    label: 'Dépendance',
    description: 'Client → fournisseur (pointillés + flèche simple)',
    dashed: true,
    marker: 'openArrow',
  },
};

export const RELATION_TYPES = Object.keys(RELATION_STYLES) as RelationType[];
