import { useRef, useState } from 'react';
import { useReactFlow } from '@xyflow/react';
import {
  ChevronDown,
  Code2,
  Download,
  FileJson,
  FilePlus2,
  Image,
  Moon,
  Plus,
  Redo2,
  Sun,
  Trash2,
  Undo2,
  Upload,
} from 'lucide-react';
import { selectCanRedo, selectCanUndo, useDiagramStore } from '../../store/useDiagramStore';
import { RELATION_STYLES, RELATION_TYPES } from '../../lib/uml/relations';
import { parseDiagram, serializeDiagram } from '../../lib/export/json';
import { downloadText, slugify } from '../../lib/export/download';
import { useImageExport } from '../../hooks/useImageExport';
import { IconButton } from '../ui/controls';
import { Dropdown, MenuItem } from '../ui/Dropdown';
import { RelationIcon } from '../ui/RelationIcon';
import { CodeExportDialog } from './CodeExportDialog';
import { GRID_SIZE } from '../canvas/DiagramCanvas';
import type { ClassNode, RelationEdge } from '../../types/uml';

const Divider = () => <div className="mx-1 h-5 w-px bg-slate-200 dark:bg-slate-700" />;

export function Toolbar() {
  const [showCode, setShowCode] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const { screenToFlowPosition, fitView } = useReactFlow<ClassNode, RelationEdge>();
  const exportImage = useImageExport();

  const theme = useDiagramStore((s) => s.theme);
  const canUndo = useDiagramStore(selectCanUndo);
  const canRedo = useDiagramStore(selectCanRedo);
  const hasSelection = useDiagramStore((s) => s.nodes.some((n) => n.selected) || s.edges.some((e) => e.selected));
  const newRelationType = useDiagramStore((s) => s.newRelationType);
  const { addClass, undo, redo, deleteSelection, toggleTheme, setNewRelationType, loadDocument, newDiagram } =
    useDiagramStore.getState();

  const addClassAtCenter = () => {
    const p = screenToFlowPosition({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
    const jitter = (Math.random() - 0.5) * 64;
    addClass({
      x: Math.round((p.x - 90 + jitter) / GRID_SIZE) * GRID_SIZE,
      y: Math.round((p.y - 40 + jitter) / GRID_SIZE) * GRID_SIZE,
    });
  };

  const exportJson = () => {
    const { diagramName, nodes, edges } = useDiagramStore.getState();
    downloadText(serializeDiagram(diagramName, nodes, edges), `${slugify(diagramName)}.json`, 'application/json');
  };

  const importJson = async (file: File) => {
    try {
      const doc = parseDiagram(await file.text());
      loadDocument(doc);
      requestAnimationFrame(() => fitView({ padding: 0.2, maxZoom: 1 }));
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Import impossible.');
    }
  };

  return (
    <>
      <div className="pointer-events-auto flex h-11 items-center gap-0.5 rounded-xl border border-slate-200 bg-white/95 px-1.5 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
        <IconButton onClick={addClassAtCenter} title="Nouvelle classe (ou double-clic sur le canevas)">
          <Plus size={16} />
          <span className="hidden sm:inline">Classe</span>
        </IconButton>

        <Dropdown
          trigger={(open, toggle) => (
            <IconButton onClick={toggle} active={open} title="Type des nouveaux liens">
              <RelationIcon type={newRelationType} />
              <ChevronDown size={14} />
            </IconButton>
          )}
        >
          {(close) => (
            <>
              <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Nouveaux liens
              </p>
              {RELATION_TYPES.map((t) => (
                <MenuItem
                  key={t}
                  icon={<RelationIcon type={t} />}
                  label={RELATION_STYLES[t].label}
                  active={t === newRelationType}
                  onClick={() => {
                    setNewRelationType(t);
                    close();
                  }}
                />
              ))}
            </>
          )}
        </Dropdown>

        <Divider />
        <IconButton onClick={undo} disabled={!canUndo} title="Annuler (Ctrl+Z)">
          <Undo2 size={16} />
        </IconButton>
        <IconButton onClick={redo} disabled={!canRedo} title="Rétablir (Ctrl+Y)">
          <Redo2 size={16} />
        </IconButton>
        <IconButton onClick={deleteSelection} disabled={!hasSelection} title="Supprimer la sélection (Suppr)">
          <Trash2 size={16} />
        </IconButton>

        <Divider />
        <IconButton onClick={() => fileInput.current?.click()} title="Importer un projet .json">
          <Upload size={16} />
        </IconButton>
        <Dropdown
          align="right"
          trigger={(open, toggle) => (
            <IconButton onClick={toggle} active={open} title="Exporter">
              <Download size={16} />
              <ChevronDown size={14} />
            </IconButton>
          )}
        >
          {(close) => (
            <>
              <MenuItem icon={<Image size={15} />} label="Image PNG" onClick={() => (close(), exportImage('png'))} />
              <MenuItem icon={<Image size={15} />} label="Image SVG" onClick={() => (close(), exportImage('svg'))} />
              <MenuItem icon={<FileJson size={15} />} label="Projet JSON" onClick={() => (close(), exportJson())} />
              <MenuItem icon={<Code2 size={15} />} label="Mermaid / PlantUML…" onClick={() => (close(), setShowCode(true))} />
            </>
          )}
        </Dropdown>
        <IconButton onClick={() => setShowCode(true)} title="Générer Mermaid / PlantUML">
          <Code2 size={16} />
        </IconButton>

        <Divider />
        <IconButton onClick={toggleTheme} title={theme === 'dark' ? 'Mode clair' : 'Mode sombre'}>
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
        </IconButton>
        <IconButton
          onClick={() => confirm('Créer un nouveau diagramme vide ? (Ctrl+Z pour revenir)') && newDiagram()}
          title="Nouveau diagramme"
        >
          <FilePlus2 size={16} />
        </IconButton>

        <input
          ref={fileInput}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void importJson(file);
            e.target.value = '';
          }}
        />
      </div>
      {showCode && <CodeExportDialog onClose={() => setShowCode(false)} />}
    </>
  );
}
