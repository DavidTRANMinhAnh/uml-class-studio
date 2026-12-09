import type { ClassNode, RelationEdge, RelationType } from '../../types/uml';
import { VISIBILITY_SYMBOL } from '../../types/uml';

const ident = (name: string) =>
  name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]/g, '_') || 'Classe';

const ARROWS: Record<RelationType, { arrow: string; targetFirst: boolean }> = {
  inheritance: { arrow: '<|--', targetFirst: true },
  implementation: { arrow: '<|..', targetFirst: true },
  composition: { arrow: '*--', targetFirst: true },
  aggregation: { arrow: 'o--', targetFirst: true },
  dependency: { arrow: '..>', targetFirst: false },
  association: { arrow: '--', targetFirst: false },
};

const endLabel = (mult: string, role: string) => {
  const text = [role, mult].filter(Boolean).join(' ');
  return text ? ` "${text.replace(/"/g, "'")}"` : '';
};

export function toPlantUML(nodes: ClassNode[], edges: RelationEdge[], title?: string): string {
  const ids = new Map<string, string>();
  const used = new Set<string>();
  for (const n of nodes) {
    let id = ident(n.data.name);
    while (used.has(id)) id += '_';
    used.add(id);
    ids.set(n.id, id);
  }

  const lines: string[] = ['@startuml'];
  if (title) lines.push(`title ${title}`);
  lines.push('skinparam classAttributeIconSize 0', '');

  for (const n of nodes) {
    const d = n.data;
    const id = ids.get(n.id)!;
    const keyword = d.kind === 'interface' ? 'interface' : d.kind === 'abstract' ? 'abstract class' : 'class';
    const alias = id !== d.name ? `"${d.name.replace(/"/g, "'")}" as ${id}` : id;
    const stereo = d.stereotype && d.kind !== 'interface' ? ` <<${d.stereotype}>>` : '';
    lines.push(`${keyword} ${alias}${stereo} {`);
    for (const a of d.attributes) {
      const mods = a.isStatic ? '{static} ' : '';
      const type = a.type ? ` : ${a.type}` : '';
      const def = a.defaultValue ? ` = ${a.defaultValue}` : '';
      lines.push(`  ${VISIBILITY_SYMBOL[a.visibility]}${mods}${a.name}${type}${def}`);
    }
    const constructors = d.constructors ?? [];
    if (d.attributes.length && (constructors.length || d.methods.length)) lines.push('  --');
    for (const c of constructors) {
      const params = c.parameters.map((p) => (p.type ? `${p.name} : ${p.type}` : p.name)).join(', ');
      lines.push(`  ${VISIBILITY_SYMBOL[c.visibility]}<<create>> ${d.name}(${params})`);
    }
    if (constructors.length && d.methods.length) lines.push('  --');
    for (const m of d.methods) {
      const mods = `${m.isStatic ? '{static} ' : ''}${m.isAbstract ? '{abstract} ' : ''}`;
      const params = m.parameters.map((p) => (p.type ? `${p.name} : ${p.type}` : p.name)).join(', ');
      const ret = m.returnType ? ` : ${m.returnType}` : '';
      lines.push(`  ${VISIBILITY_SYMBOL[m.visibility]}${mods}${m.name}(${params})${ret}`);
    }
    lines.push('}', '');
  }

  for (const e of edges) {
    if (!e.data) continue;
    const { arrow, targetFirst } = ARROWS[e.data.relationType];
    const src = ids.get(e.source);
    const tgt = ids.get(e.target);
    if (!src || !tgt) continue;
    const [left, right] = targetFirst ? [tgt, src] : [src, tgt];
    const [lEnd, rEnd] = targetFirst ? [e.data.targetEnd, e.data.sourceEnd] : [e.data.sourceEnd, e.data.targetEnd];
    const label = e.data.label ? ` : ${e.data.label}` : '';
    lines.push(
      `${left}${endLabel(lEnd.multiplicity, lEnd.role)} ${arrow}${endLabel(rEnd.multiplicity, rEnd.role)} ${right}${label}`,
    );
  }

  lines.push('@enduml');
  return lines.join('\n') + '\n';
}
