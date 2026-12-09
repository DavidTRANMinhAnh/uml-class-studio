import { ArrowLeftRight, Trash2 } from 'lucide-react';
import { MULTIPLICITY_PRESETS, type RelationEdge, type RelationEnd } from '../../types/uml';
import { RELATION_STYLES, RELATION_TYPES } from '../../lib/uml/relations';
import { useDiagramStore } from '../../store/useDiagramStore';
import { Field, Section, TextInput } from '../ui/controls';
import { RelationIcon } from '../ui/RelationIcon';

export function RelationInspector({ edge }: { edge: RelationEdge }) {
  const data = edge.data;
  const nodes = useDiagramStore((s) => s.nodes);
  const updateRelation = useDiagramStore((s) => s.updateRelation);
  const updateRelationEnd = useDiagramStore((s) => s.updateRelationEnd);
  const reverseRelation = useDiagramStore((s) => s.reverseRelation);
  const deleteSelection = useDiagramStore((s) => s.deleteSelection);
  if (!data) return null;

  const nameOf = (nodeId: string) => nodes.find((n) => n.id === nodeId)?.data.name ?? '?';

  return (
    <>
      <Section title="Type de relation">
        <div className="grid grid-cols-2 gap-1.5">
          {RELATION_TYPES.map((t) => (
            <button
              key={t}
              type="button"
              title={RELATION_STYLES[t].description}
              onClick={() => updateRelation(edge.id, { relationType: t })}
              className={`flex flex-col items-center gap-1 rounded-md border px-2 py-2 text-[11px] transition ${
                data.relationType === t
                  ? 'border-indigo-400 bg-indigo-50 text-indigo-700 dark:border-indigo-500 dark:bg-indigo-500/15 dark:text-indigo-300'
                  : 'border-slate-200 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:text-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <RelationIcon type={t} />
              {RELATION_STYLES[t].label}
            </button>
          ))}
        </div>
        <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">
          {RELATION_STYLES[data.relationType].description}
        </p>
      </Section>

      <Section title="Libellé">
        <TextInput
          value={data.label}
          placeholder="ex. possède, utilise…"
          onChange={(e) => updateRelation(edge.id, { label: e.target.value }, `${edge.id}:label`)}
        />
      </Section>

      <EndEditor
        title={`Extrémité source · ${nameOf(edge.source)}`}
        end={data.sourceEnd}
        listId={`mult-src-${edge.id}`}
        onChange={(patch, field) => updateRelationEnd(edge.id, 'sourceEnd', patch, `${edge.id}:src:${field}`)}
      />
      <EndEditor
        title={`Extrémité cible · ${nameOf(edge.target)}`}
        end={data.targetEnd}
        listId={`mult-tgt-${edge.id}`}
        onChange={(patch, field) => updateRelationEnd(edge.id, 'targetEnd', patch, `${edge.id}:tgt:${field}`)}
      />

      <div className="space-y-2 p-4">
        <button
          type="button"
          onClick={() => reverseRelation(edge.id)}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-200 py-1.5 text-sm text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <ArrowLeftRight size={14} /> Inverser le sens
        </button>
        <button
          type="button"
          onClick={deleteSelection}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-red-200 py-1.5 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <Trash2 size={14} /> Supprimer la relation
        </button>
      </div>
    </>
  );
}

function EndEditor({
  title,
  end,
  listId,
  onChange,
}: {
  title: string;
  end: RelationEnd;
  listId: string;
  onChange: (patch: Partial<RelationEnd>, field: string) => void;
}) {
  return (
    <Section title={title}>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Multiplicité">
          <TextInput
            list={listId}
            value={end.multiplicity}
            placeholder="—"
            className="font-mono"
            onChange={(e) => onChange({ multiplicity: e.target.value }, 'mult')}
          />
          <datalist id={listId}>
            {MULTIPLICITY_PRESETS.map((m) => (
              <option key={m} value={m} />
            ))}
          </datalist>
        </Field>
        <Field label="Rôle">
          <TextInput value={end.role} placeholder="—" onChange={(e) => onChange({ role: e.target.value }, 'role')} />
        </Field>
      </div>
      <div className="flex flex-wrap gap-1">
        {MULTIPLICITY_PRESETS.map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange({ multiplicity: end.multiplicity === m ? '' : m }, 'preset')}
            className={`rounded px-1.5 py-0.5 font-mono text-[11px] transition ${
              end.multiplicity === m
                ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            {m}
          </button>
        ))}
      </div>
    </Section>
  );
}
