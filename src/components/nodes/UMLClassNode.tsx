import { memo, useState, type ReactNode } from 'react';
import { Handle, NodeResizer, Position, type NodeProps } from '@xyflow/react';
import { Plus } from 'lucide-react';
import { VISIBILITY_SYMBOL, type ClassNode } from '../../types/uml';
import { useDiagramStore } from '../../store/useDiagramStore';
import {
  formatAttribute,
  formatConstructor,
  formatMethod,
  formatParameters,
  parseAttribute,
  parseConstructor,
  parseMethod,
} from '../../lib/uml/format';
import { InlineInput } from '../ui/InlineInput';

type EditTarget =
  | { kind: 'name' }
  | { kind: 'attribute'; id: string }
  | { kind: 'constructor'; id: string }
  | { kind: 'method'; id: string };

const HANDLES: { id: string; position: Position }[] = [
  { id: 'top', position: Position.Top },
  { id: 'right', position: Position.Right },
  { id: 'bottom', position: Position.Bottom },
  { id: 'left', position: Position.Left },
];

function UMLClassNodeComponent({ id, data, selected }: NodeProps<ClassNode>) {
  const [editing, setEditing] = useState<EditTarget | null>(null);
  const commit = useDiagramStore((s) => s.commit);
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

  const stopEditing = () => setEditing(null);
  const constructors = data.constructors ?? [];
  const stereotype = data.kind === 'interface' ? 'interface' : data.stereotype;

  return (
    <div className="relative h-full w-full min-w-[180px]">
      <NodeResizer
        isVisible={selected}
        minWidth={180}
        minHeight={72}
        onResizeStart={() => commit()}
        lineClassName="!border-indigo-400"
        handleClassName="!h-2 !w-2 !rounded-sm !border-indigo-500 !bg-white"
      />
      {HANDLES.map((h) => (
        <Handle key={h.id} id={h.id} type="source" position={h.position} className="uml-handle" />
      ))}

      <div
        className={`flex h-full w-full flex-col overflow-hidden rounded-md border bg-white text-slate-800 shadow-sm transition-shadow dark:bg-slate-900 dark:text-slate-100 ${
          selected
            ? 'border-indigo-500 shadow-indigo-500/20 ring-2 ring-indigo-500/25'
            : 'border-slate-400 dark:border-slate-500'
        }`}
      >
        {/* ---------------------------- Compartiment Nom ---------------------------- */}
        <div
          className="px-3 py-2 text-center"
          onDoubleClick={(e) => {
            e.stopPropagation();
            setEditing({ kind: 'name' });
          }}
        >
          {stereotype && (
            <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">
              «{stereotype}»
            </div>
          )}
          {editing?.kind === 'name' ? (
            <InlineInput
              value={data.name}
              className="text-center font-semibold"
              onCommit={(v) => {
                const name = v.trim();
                if (name && name !== data.name) updateClass(id, { name });
                stopEditing();
              }}
              onCancel={stopEditing}
            />
          ) : (
            <div
              className={`truncate text-sm font-semibold ${data.kind === 'abstract' ? 'italic' : ''}`}
              title="Double-cliquez pour renommer"
            >
              {data.name || 'SansNom'}
            </div>
          )}
        </div>

        {/* -------------------------- Compartiment Attributs ------------------------- */}
        <Compartment
          title="attribut"
          onAdd={() => setEditing({ kind: 'attribute', id: addAttribute(id) })}
        >
          {data.attributes.map((a) =>
            editing?.kind === 'attribute' && editing.id === a.id ? (
              <InlineInput
                key={a.id}
                value={formatAttribute(a)}
                placeholder="- nom: Type"
                className="font-mono text-xs"
                onCommit={(v) => {
                  const parsed = parseAttribute(v, a);
                  if (!parsed) removeAttribute(id, a.id);
                  else if (formatAttribute(parsed) !== formatAttribute(a)) updateAttribute(id, a.id, parsed);
                  stopEditing();
                }}
                onCancel={stopEditing}
              />
            ) : (
              <MemberRow
                key={a.id}
                underline={a.isStatic}
                onDoubleClick={() => setEditing({ kind: 'attribute', id: a.id })}
              >
                <span className="text-slate-500 dark:text-slate-400">{VISIBILITY_SYMBOL[a.visibility]}</span>{' '}
                {a.name}
                {a.type && <span className="text-sky-700 dark:text-sky-300">: {a.type}</span>}
                {a.defaultValue && <span className="text-slate-500"> = {a.defaultValue}</span>}
              </MemberRow>
            ),
          )}
        </Compartment>

        {/* ------------------------ Compartiment Constructeurs ----------------------- */}
        <Compartment
          title="constructeur"
          onAdd={() => setEditing({ kind: 'constructor', id: addConstructor(id) })}
        >
          {constructors.map((c) =>
            editing?.kind === 'constructor' && editing.id === c.id ? (
              <InlineInput
                key={c.id}
                value={formatConstructor(c, data.name)}
                placeholder={`+ ${data.name}(param: Type)`}
                className="font-mono text-xs"
                onCommit={(v) => {
                  const parsed = parseConstructor(v, c);
                  if (!parsed) removeConstructor(id, c.id);
                  else if (formatConstructor(parsed, data.name) !== formatConstructor(c, data.name))
                    updateConstructor(id, c.id, parsed);
                  stopEditing();
                }}
                onCancel={stopEditing}
              />
            ) : (
              <MemberRow key={c.id} onDoubleClick={() => setEditing({ kind: 'constructor', id: c.id })}>
                <span className="text-slate-500 dark:text-slate-400">{VISIBILITY_SYMBOL[c.visibility]}</span>{' '}
                {`${data.name}(${formatParameters(c.parameters)})`}
              </MemberRow>
            ),
          )}
        </Compartment>

        {/* --------------------------- Compartiment Méthodes -------------------------- */}
        <Compartment title="méthode" grow onAdd={() => setEditing({ kind: 'method', id: addMethod(id) })}>
          {data.methods.map((m) =>
            editing?.kind === 'method' && editing.id === m.id ? (
              <InlineInput
                key={m.id}
                value={formatMethod(m)}
                placeholder="+ nom(param: Type): Retour"
                className="font-mono text-xs"
                onCommit={(v) => {
                  const parsed = parseMethod(v, m);
                  if (!parsed) removeMethod(id, m.id);
                  else if (formatMethod(parsed) !== formatMethod(m)) updateMethod(id, m.id, parsed);
                  stopEditing();
                }}
                onCancel={stopEditing}
              />
            ) : (
              <MemberRow
                key={m.id}
                underline={m.isStatic}
                italic={m.isAbstract}
                onDoubleClick={() => setEditing({ kind: 'method', id: m.id })}
              >
                <span className="text-slate-500 dark:text-slate-400">{VISIBILITY_SYMBOL[m.visibility]}</span>{' '}
                {m.name}({formatParameters(m.parameters)})
                {m.returnType && <span className="text-sky-700 dark:text-sky-300">: {m.returnType}</span>}
              </MemberRow>
            ),
          )}
        </Compartment>
      </div>
    </div>
  );
}

function Compartment({
  title,
  grow,
  onAdd,
  children,
}: {
  title: string;
  grow?: boolean;
  onAdd: () => void;
  children: ReactNode;
}) {
  return (
    <div
      className={`group/comp relative min-h-[14px] border-t border-slate-400 px-2 py-1 dark:border-slate-500 ${
        grow ? 'flex-1' : ''
      }`}
    >
      {children}
      <button
        type="button"
        title={`Ajouter un ${title}`}
        onClick={(e) => {
          e.stopPropagation();
          onAdd();
        }}
        className="nodrag absolute -top-2.5 right-1.5 hidden h-5 w-5 items-center justify-center rounded-full border border-slate-300 bg-white text-slate-600 shadow-sm hover:border-indigo-400 hover:text-indigo-600 group-hover/comp:flex dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300"
      >
        <Plus size={12} />
      </button>
    </div>
  );
}

function MemberRow({
  children,
  underline,
  italic,
  onDoubleClick,
}: {
  children: ReactNode;
  underline?: boolean;
  italic?: boolean;
  onDoubleClick: () => void;
}) {
  return (
    <div
      onDoubleClick={(e) => {
        e.stopPropagation();
        onDoubleClick();
      }}
      title="Double-cliquez pour éditer (vider pour supprimer)"
      className={`cursor-text truncate whitespace-nowrap rounded-sm px-1 font-mono text-xs leading-5 hover:bg-slate-100 dark:hover:bg-slate-800 ${
        underline ? 'underline' : ''
      } ${italic ? 'italic' : ''}`}
    >
      {children}
    </div>
  );
}

export const UMLClassNode = memo(UMLClassNodeComponent);
