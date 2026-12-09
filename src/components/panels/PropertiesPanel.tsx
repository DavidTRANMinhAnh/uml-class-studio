import { useMemo } from 'react';
import { Boxes, GitBranch, X } from 'lucide-react';
import { useDiagramStore } from '../../store/useDiagramStore';
import { ClassInspector } from './ClassInspector';
import { RelationInspector } from './RelationInspector';

/**
 * Inspecteur à droite : visible uniquement quand quelque chose est sélectionné.
 * - 1 classe  → ClassInspector
 * - 1 lien    → RelationInspector
 * - plusieurs → résumé de la sélection
 */
export function PropertiesPanel() {
  const nodes = useDiagramStore((s) => s.nodes);
  const edges = useDiagramStore((s) => s.edges);
  const clearSelection = useDiagramStore((s) => s.clearSelection);
  const deleteSelection = useDiagramStore((s) => s.deleteSelection);

  const selectedNodes = useMemo(() => nodes.filter((n) => n.selected), [nodes]);
  const selectedEdges = useMemo(() => edges.filter((e) => e.selected), [edges]);
  const total = selectedNodes.length + selectedEdges.length;
  if (total === 0) return null;

  let title = `${total} éléments`;
  let icon = <Boxes size={15} />;
  let body = (
    <div className="space-y-3 p-4 text-sm text-slate-600 dark:text-slate-300">
      <p>
        {selectedNodes.length} classe(s), {selectedEdges.length} relation(s) sélectionnée(s).
      </p>
      <button
        type="button"
        onClick={deleteSelection}
        className="w-full rounded-md border border-red-200 py-1.5 text-red-600 hover:bg-red-50 dark:border-red-900/60 dark:text-red-400 dark:hover:bg-red-950/40"
      >
        Supprimer la sélection
      </button>
    </div>
  );

  if (selectedNodes.length === 1 && selectedEdges.length === 0) {
    title = 'Classe';
    body = <ClassInspector node={selectedNodes[0]} />;
  } else if (selectedEdges.length === 1 && selectedNodes.length === 0) {
    title = 'Relation';
    icon = <GitBranch size={15} />;
    body = <RelationInspector edge={selectedEdges[0]} />;
  }

  return (
    <aside className="pointer-events-auto absolute bottom-3 right-3 top-3 z-10 flex w-80 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white/95 shadow-xl shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-slate-200 px-4 dark:border-slate-800">
        <span className="text-indigo-500">{icon}</span>
        <h2 className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
        <button
          type="button"
          onClick={clearSelection}
          title="Fermer (Échap)"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X size={15} />
        </button>
      </header>
      <div className="flex-1 overflow-y-auto">{body}</div>
    </aside>
  );
}
