import { Plus, Trash2, X } from 'lucide-react';
import type { ClassKind, ClassNode, Parameter, Visibility } from '../../types/uml';
import { useDiagramStore } from '../../store/useDiagramStore';
import { Field, IconButton, Section, Segmented, Select, TextInput, Toggle } from '../ui/controls';
import { createId } from '../../lib/id';

const VISIBILITY_OPTIONS: { value: Visibility; label: string }[] = [
  { value: 'public', label: '+' },
  { value: 'private', label: '-' },
  { value: 'protected', label: '#' },
  { value: 'package', label: '~' },
];

const KIND_OPTIONS: { value: ClassKind; label: string }[] = [
  { value: 'class', label: 'Classe' },
  { value: 'abstract', label: 'Abstraite' },
  { value: 'interface', label: 'Interface' },
];

function VisibilitySelect({ value, onChange }: { value: Visibility; onChange: (v: Visibility) => void }) {
  return (
    <Select
      value={value}
      onChange={(e) => onChange(e.target.value as Visibility)}
      className="!w-11 shrink-0 text-center font-mono"
      title="Visibilité"
    >
      {VISIBILITY_OPTIONS.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </Select>
  );
}

export function ClassInspector({ node }: { node: ClassNode }) {
  const { id, data } = node;
  const constructors = data.constructors ?? [];
  const updateClass = useDiagramStore((s) => s.updateClass);
  const addAttribute = useDiagramStore((s) => s.addAttribute);
  const updateAttribute = useDiagramStore((s) => s.updateAttribute);
  const removeAttribute = useDiagramStore((s) => s.removeAttribute);
  const addConstructor = useDiagramStore((s) => s.addConstructor);
  const updateConstructor = useDiagramStore((s) => s.updateConstructor);
  const removeConstructor = useDiagramStore((s) => s.removeConstructor);
  const addMethod = useDiagramStore((s) => s.addMethod);
  const updateMethod = useDiagramStore((s) => s.updateMethod);
  const removeMethod = useDiagramStore((s) => s.removeMethod);
  const deleteSelection = useDiagramStore((s) => s.deleteSelection);

  return (
    <>
      <Section title="Classe">
        <Field label="Nom">
          <TextInput value={data.name} onChange={(e) => updateClass(id, { name: e.target.value }, `${id}:name`)} />
        </Field>
        <Field label="Type">
          <Segmented
            value={data.kind}
            options={KIND_OPTIONS}
            onChange={(kind) =>
              updateClass(id, {
                kind,
                // Une interface n'a que des méthodes abstraites par nature : on ne force rien, mais
                // on retire le stéréotype redondant.
                stereotype: kind === 'interface' && data.stereotype === 'interface' ? '' : data.stereotype,
              })
            }
          />
        </Field>
        {data.kind !== 'interface' && (
          <Field label="Stéréotype (optionnel)">
            <TextInput
              value={data.stereotype ?? ''}
              placeholder="ex. entity, service"
              onChange={(e) => updateClass(id, { stereotype: e.target.value }, `${id}:stereotype`)}
            />
          </Field>
        )}
      </Section>

      <Section
        title={`Attributs (${data.attributes.length})`}
        action={
          <IconButton onClick={() => addAttribute(id)} title="Ajouter un attribut" className="!h-6 !min-w-6 !px-1">
            <Plus size={14} />
          </IconButton>
        }
      >
        {data.attributes.length === 0 && <Empty>Aucun attribut</Empty>}
        {data.attributes.map((a) => {
          const key = `${id}:${a.id}`;
          return (
            <div key={a.id} className="group rounded-md border border-slate-200 p-1.5 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <VisibilitySelect value={a.visibility} onChange={(visibility) => updateAttribute(id, a.id, { visibility })} />
                <TextInput
                  value={a.name}
                  placeholder="nom"
                  onChange={(e) => updateAttribute(id, a.id, { name: e.target.value }, `${key}:name`)}
                />
                <span className="text-slate-400">:</span>
                <TextInput
                  value={a.type}
                  placeholder="Type"
                  className="font-mono text-xs"
                  onChange={(e) => updateAttribute(id, a.id, { type: e.target.value }, `${key}:type`)}
                />
              </div>
              <div className="mt-1 flex items-center gap-1">
                <TextInput
                  value={a.defaultValue ?? ''}
                  placeholder="= valeur par défaut"
                  className="!h-6 text-xs"
                  onChange={(e) => updateAttribute(id, a.id, { defaultValue: e.target.value }, `${key}:default`)}
                />
                <Toggle label="static" checked={!!a.isStatic} onChange={(isStatic) => updateAttribute(id, a.id, { isStatic })} />
                <IconButton onClick={() => removeAttribute(id, a.id)} title="Supprimer" className="!h-6 !min-w-6 !px-1 hover:!text-red-500">
                  <Trash2 size={13} />
                </IconButton>
              </div>
            </div>
          );
        })}
      </Section>

      <Section
        title={`Constructeurs (${constructors.length})`}
        action={
          <IconButton onClick={() => addConstructor(id)} title="Ajouter un constructeur" className="!h-6 !min-w-6 !px-1">
            <Plus size={14} />
          </IconButton>
        }
      >
        {constructors.length === 0 && <Empty>Aucun constructeur</Empty>}
        {constructors.map((c) => {
          const key = `${id}:${c.id}`;
          return (
            <div key={c.id} className="rounded-md border border-slate-200 p-1.5 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <VisibilitySelect value={c.visibility} onChange={(visibility) => updateConstructor(id, c.id, { visibility })} />
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-600 dark:text-slate-300">
                  {data.name || 'SansNom'}(…)
                </span>
                <IconButton onClick={() => removeConstructor(id, c.id)} title="Supprimer" className="!h-6 !min-w-6 !px-1 hover:!text-red-500">
                  <Trash2 size={13} />
                </IconButton>
              </div>
              <ParametersEditor
                parameters={c.parameters}
                keyPrefix={key}
                onChange={(parameters, k) => updateConstructor(id, c.id, { parameters }, k)}
              />
            </div>
          );
        })}
      </Section>

      <Section
        title={`Méthodes (${data.methods.length})`}
        action={
          <IconButton onClick={() => addMethod(id)} title="Ajouter une méthode" className="!h-6 !min-w-6 !px-1">
            <Plus size={14} />
          </IconButton>
        }
      >
        {data.methods.length === 0 && <Empty>Aucune méthode</Empty>}
        {data.methods.map((m) => {
          const key = `${id}:${m.id}`;
          return (
            <div key={m.id} className="rounded-md border border-slate-200 p-1.5 dark:border-slate-800">
              <div className="flex items-center gap-1">
                <VisibilitySelect value={m.visibility} onChange={(visibility) => updateMethod(id, m.id, { visibility })} />
                <TextInput
                  value={m.name}
                  placeholder="nom"
                  onChange={(e) => updateMethod(id, m.id, { name: e.target.value }, `${key}:name`)}
                />
                <span className="text-slate-400">:</span>
                <TextInput
                  value={m.returnType}
                  placeholder="void"
                  className="font-mono text-xs"
                  onChange={(e) => updateMethod(id, m.id, { returnType: e.target.value }, `${key}:ret`)}
                />
              </div>

              <ParametersEditor
                parameters={m.parameters}
                keyPrefix={key}
                onChange={(parameters, k) => updateMethod(id, m.id, { parameters }, k)}
              />

              <div className="mt-1 flex items-center justify-end gap-1">
                <Toggle label="static" checked={!!m.isStatic} onChange={(isStatic) => updateMethod(id, m.id, { isStatic })} />
                <Toggle label="abstract" checked={!!m.isAbstract} onChange={(isAbstract) => updateMethod(id, m.id, { isAbstract })} />
                <IconButton onClick={() => removeMethod(id, m.id)} title="Supprimer" className="!h-6 !min-w-6 !px-1 hover:!text-red-500">
                  <Trash2 size={13} />
                </IconButton>
              </div>
            </div>
          );
        })}
      </Section>

      <div className="p-4">
        <button
          type="button"
          onClick={deleteSelection}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-red-200 py-1.5 text-sm text-red-600 transition hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
        >
          <Trash2 size={14} /> Supprimer la classe
        </button>
      </div>
    </>
  );
}

/** Liste éditable de paramètres (méthodes et constructeurs). */
function ParametersEditor({
  parameters,
  keyPrefix,
  onChange,
}: {
  parameters: Parameter[];
  keyPrefix: string;
  /** `coalesceKey` regroupe les frappes d'un même champ dans l'historique */
  onChange: (parameters: Parameter[], coalesceKey?: string) => void;
}) {
  const patch = (pid: string, p: Partial<Parameter>, field: string) =>
    onChange(
      parameters.map((x) => (x.id === pid ? { ...x, ...p } : x)),
      `${keyPrefix}:${pid}:${field}`,
    );

  return (
    <div className="mt-1.5 space-y-1 border-l-2 border-slate-200 pl-2 dark:border-slate-700">
      {parameters.map((p) => (
        <div key={p.id} className="flex items-center gap-1">
          <TextInput
            value={p.name}
            placeholder="param"
            className="!h-6 text-xs"
            onChange={(e) => patch(p.id, { name: e.target.value }, 'name')}
          />
          <span className="text-xs text-slate-400">:</span>
          <TextInput
            value={p.type}
            placeholder="Type"
            className="!h-6 font-mono text-xs"
            onChange={(e) => patch(p.id, { type: e.target.value }, 'type')}
          />
          <IconButton
            title="Retirer le paramètre"
            className="!h-6 !min-w-6 !px-1"
            onClick={() => onChange(parameters.filter((x) => x.id !== p.id))}
          >
            <X size={12} />
          </IconButton>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          onChange([...parameters, { id: createId('p'), name: `p${parameters.length + 1}`, type: 'String' }])
        }
        className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
      >
        + paramètre
      </button>
    </div>
  );
}

function Empty({ children }: { children: string }) {
  return <p className="text-xs italic text-slate-400">{children}</p>;
}
