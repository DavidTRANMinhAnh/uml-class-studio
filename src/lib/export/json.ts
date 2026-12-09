import type { ClassNode, DiagramDocument, RelationEdge } from '../../types/uml';

export function serializeDiagram(name: string, nodes: ClassNode[], edges: RelationEdge[]): string {
  const doc: DiagramDocument = {
    format: 'uml-class-studio',
    version: 1,
    name,
    nodes: nodes.map(({ id, type, position, width, height, data }) => ({ id, type, position, width, height, data })),
    edges: edges.map(({ id, type, source, target, sourceHandle, targetHandle, data }) => ({
      id,
      type,
      source,
      target,
      sourceHandle,
      targetHandle,
      data,
    })),
  };
  return JSON.stringify(doc, null, 2);
}

/** Validation minimale d'un fichier importé. Lève une erreur lisible si invalide. */
export function parseDiagram(text: string): DiagramDocument {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('Le fichier n’est pas un JSON valide.');
  }
  const doc = raw as Partial<DiagramDocument>;
  if (!doc || !Array.isArray(doc.nodes) || !Array.isArray(doc.edges)) {
    throw new Error('Format inattendu : « nodes » et « edges » sont requis.');
  }
  const nodeIds = new Set<string>();
  for (const n of doc.nodes) {
    if (!n?.id || !n.position || !n.data || typeof n.data.name !== 'string') {
      throw new Error('Une classe du fichier est invalide.');
    }
    nodeIds.add(n.id);
  }
  const nodes = doc.nodes.map((n) => ({
    ...n,
    type: 'umlClass' as const,
    data: {
      ...n.data,
      kind: n.data.kind ?? 'class',
      attributes: n.data.attributes ?? [],
      constructors: n.data.constructors ?? [],
      methods: n.data.methods ?? [],
    },
  }));
  const edges = doc.edges
    .filter((e) => e && nodeIds.has(e.source) && nodeIds.has(e.target))
    .map((e) => ({
      ...e,
      type: 'umlRelation' as const,
      data: {
        relationType: e.data?.relationType ?? 'association',
        label: e.data?.label ?? '',
        sourceEnd: e.data?.sourceEnd ?? { multiplicity: '', role: '' },
        targetEnd: e.data?.targetEnd ?? { multiplicity: '', role: '' },
      },
    }));
  return { format: 'uml-class-studio', version: 1, name: doc.name ?? 'Diagramme importé', nodes, edges };
}
