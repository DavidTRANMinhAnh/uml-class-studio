import type { Edge, Node, Viewport } from '@xyflow/react';

/* -------------------------------------------------------------------------- */
/*  Visibilité                                                                */
/* -------------------------------------------------------------------------- */

export type Visibility = 'public' | 'private' | 'protected' | 'package';

export const VISIBILITY_SYMBOL: Record<Visibility, string> = {
  public: '+',
  private: '-',
  protected: '#',
  package: '~',
};

export const SYMBOL_VISIBILITY: Record<string, Visibility> = {
  '+': 'public',
  '-': 'private',
  '#': 'protected',
  '~': 'package',
};

/* -------------------------------------------------------------------------- */
/*  Membres d'une classe                                                      */
/* -------------------------------------------------------------------------- */

export interface Attribute {
  id: string;
  name: string;
  /** Type de donnée, ex. `String`, `int`, `List<User>` */
  type: string;
  visibility: Visibility;
  isStatic?: boolean;
  defaultValue?: string;
}

export interface Parameter {
  id: string;
  name: string;
  type: string;
}

export interface Method {
  id: string;
  name: string;
  /** Type de retour ; chaîne vide = aucun (constructeur) */
  returnType: string;
  visibility: Visibility;
  parameters: Parameter[];
  isStatic?: boolean;
  isAbstract?: boolean;
}

/** Constructeur : son nom est toujours celui de la classe. */
export interface Constructor {
  id: string;
  visibility: Visibility;
  parameters: Parameter[];
}

/* -------------------------------------------------------------------------- */
/*  Classe (nœud)                                                             */
/* -------------------------------------------------------------------------- */

export type ClassKind = 'class' | 'abstract' | 'interface';

/**
 * Données métier d'une classe UML.
 * `extends Record<string, unknown>` est exigé par React Flow v12 pour `Node<T>`.
 */
export interface ClassData extends Record<string, unknown> {
  name: string;
  kind: ClassKind;
  /** Stéréotype libre en plus du type (ex. `entity`, `service`) */
  stereotype?: string;
  attributes: Attribute[];
  /** Compartiment dédié, affiché entre les attributs et les méthodes */
  constructors: Constructor[];
  methods: Method[];
}

export type ClassNode = Node<ClassData, 'umlClass'>;

/* -------------------------------------------------------------------------- */
/*  Relations (liens)                                                         */
/* -------------------------------------------------------------------------- */

export type RelationType =
  | 'association'
  | 'inheritance'
  | 'implementation'
  | 'aggregation'
  | 'composition'
  | 'dependency';

export const MULTIPLICITY_PRESETS = ['0..1', '1', '0..*', '1..*', '*'] as const;

export interface RelationEnd {
  /** Multiplicité libre ; préréglages dans MULTIPLICITY_PRESETS */
  multiplicity: string;
  /** Nom du rôle à cette extrémité */
  role: string;
}

/**
 * Convention de direction : le marqueur UML est toujours dessiné côté `target`.
 * - Héritage : enfant → parent
 * - Implémentation : classe → interface
 * - Agrégation / Composition : partie → tout (losange côté tout)
 * - Dépendance : client → fournisseur
 * - Association : source → cible (sans marqueur)
 */
export interface RelationData extends Record<string, unknown> {
  relationType: RelationType;
  label: string;
  sourceEnd: RelationEnd;
  targetEnd: RelationEnd;
}

export type RelationEdge = Edge<RelationData, 'umlRelation'>;

/* -------------------------------------------------------------------------- */
/*  Document                                                                  */
/* -------------------------------------------------------------------------- */

export interface DiagramDocument {
  format: 'uml-class-studio';
  version: 1;
  name: string;
  nodes: ClassNode[];
  edges: RelationEdge[];
  viewport?: Viewport;
}

export type Theme = 'light' | 'dark';
