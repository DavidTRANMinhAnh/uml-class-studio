import type { ClassNode, RelationEdge, RelationType } from '../../types/uml';
import { VISIBILITY_SYMBOL } from '../../types/uml';

/** Identifiant Mermaid sûr (lettres, chiffres, _). */
const ident = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]/g, '_') || 'Classe';

const q = (s: string) => (s ? ` "${s.replace(/"/g, "'")}"` : '');

/**
 * Notre convention : marqueur côté target. Mermaid place la flèche du côté
 * gauche pour <|-- , *-- , o-- : on écrit donc « target ARROW source ».
 */
const ARROWS: Record<RelationType, { arrow: string; targetFirst: boolean }> = {
  inheritance: { arrow: '<|--', targetFirst: true },
  implementation: { arrow: '<|..', targetFirst: true },
  composition: { arrow: '*--', targetFirst: true },
  aggregation: { arrow: 'o--', targetFirst: true },
  dependency: { arrow: '..>', targetFirst: false },
  association: { arrow: '--', targetFirst: false },
};

export function toMermaid(nodes: ClassNode[], edges: RelationEdge[]): string {
  const ids = new Map<string, string>();
  const used = new Set<string>();
  for (const n of nodes) {
    let id = ident(n.data.name);
    while (used.has(id)) id += '_';
    used.add(id);
    ids.set(n.id, id);
  }

  const lines: string[] = ['classDiagram'];

  for (const n of nodes) {
    const d = n.data;
    const id = ids.get(n.id)!;
    const label = id !== d.name ? `["${d.name.replace(/"/g, "'")}"]` : '';
    lines.push(`  class ${id}${label} {`);
    if (d.kind === 'interface') lines.push('    <<interface>>');
    else if (d.kind === 'abstract') lines.push('    <<abstract>>');
    if (d.stereotype && d.kind !== 'interface') lines.push(`    <<${d.stereotype}>>`);
    for (const a of d.attributes) {
      const type = a.type ? `${a.type} ` : '';
      lines.push(`    ${VISIBILITY_SYMBOL[a.visibility]}${type}${a.name}${a.isStatic ? '$' : ''}`);
    }
    for (const c of d.constructors ?? []) {
      const params = c.parameters.map((p) => (p.type ? `${p.type} ${p.name}` : p.name)).join(', ');
      lines.push(`    ${VISIBILITY_SYMBOL[c.visibility]}${id}(${params})`);
    }
    for (const m of d.methods) {
      const params = m.parameters.map((p) => (p.type ? `${p.type} ${p.name}` : p.name)).join(', ');
      const flag = m.isAbstract ? '*' : m.isStatic ? '$' : '';
      const ret = m.returnType ? ` ${m.returnType}` : '';
      lines.push(`    ${VISIBILITY_SYMBOL[m.visibility]}${m.name}(${params})${flag}${ret}`);
    }
    lines.push('  }');
  }

  if (edges.length) lines.push('');
  for (const e of edges) {
    if (!e.data) continue;
    const { arrow, targetFirst } = ARROWS[e.data.relationType];
    const src = ids.get(e.source);
    const tgt = ids.get(e.target);
    if (!src || !tgt) continue;
    const [left, right] = targetFirst ? [tgt, src] : [src, tgt];
    const [lEnd, rEnd] = targetFirst ? [e.data.targetEnd, e.data.sourceEnd] : [e.data.sourceEnd, e.data.targetEnd];
    // Mermaid ne gère pas les rôles : on les ajoute à la cardinalité.
    const lm = [lEnd.multiplicity, lEnd.role].filter(Boolean).join(' ');
    const rm = [rEnd.multiplicity, rEnd.role].filter(Boolean).join(' ');
    const label = e.data.label ? ` : ${e.data.label}` : '';
    lines.push(`  ${left}${q(lm)} ${arrow}${q(rm)} ${right}${label}`);
  }

  return lines.join('\n') + '\n';
}
