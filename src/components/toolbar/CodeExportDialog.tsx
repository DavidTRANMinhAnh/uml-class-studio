import { useMemo, useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { useDiagramStore } from '../../store/useDiagramStore';
import { toMermaid } from '../../lib/export/mermaid';
import { toPlantUML } from '../../lib/export/plantuml';
import { downloadText, slugify } from '../../lib/export/download';
import { Segmented } from '../ui/controls';

type Lang = 'mermaid' | 'plantuml';

export function CodeExportDialog({ onClose }: { onClose: () => void }) {
  const [lang, setLang] = useState<Lang>('mermaid');
  const [copied, setCopied] = useState(false);
  const nodes = useDiagramStore((s) => s.nodes);
  const edges = useDiagramStore((s) => s.edges);
  const name = useDiagramStore((s) => s.diagramName);

  const code = useMemo(
    () => (lang === 'mermaid' ? toMermaid(nodes, edges) : toPlantUML(nodes, edges, name)),
    [lang, nodes, edges, name],
  );

  const copy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="pointer-events-auto fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm" onMouseDown={onClose}>
      <div
        className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <header className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <h2 className="flex-1 text-sm font-semibold text-slate-800 dark:text-slate-100">Générer le code</h2>
          <div className="w-56">
            <Segmented<Lang>
              value={lang}
              onChange={setLang}
              options={[
                { value: 'mermaid', label: 'Mermaid.js' },
                { value: 'plantuml', label: 'PlantUML' },
              ]}
            />
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X size={16} />
          </button>
        </header>
        <pre className="flex-1 overflow-auto bg-slate-50 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:bg-slate-950 dark:text-slate-200">
          {code}
        </pre>
        <footer className="flex justify-end gap-2 border-t border-slate-200 px-4 py-3 dark:border-slate-800">
          <button
            type="button"
            onClick={() => downloadText(code, `${slugify(name)}.${lang === 'mermaid' ? 'mmd' : 'puml'}`)}
            className="flex items-center gap-2 rounded-md border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Download size={14} /> Télécharger
          </button>
          <button
            type="button"
            onClick={copy}
            className="flex items-center gap-2 rounded-md bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-500"
          >
            {copied ? <Check size={14} /> : <Copy size={14} />} {copied ? 'Copié' : 'Copier'}
          </button>
        </footer>
      </div>
    </div>
  );
}
