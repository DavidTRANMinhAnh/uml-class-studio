import { useEffect } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { DiagramCanvas } from './components/canvas/DiagramCanvas';
import { Toolbar } from './components/toolbar/Toolbar';
import { PropertiesPanel } from './components/panels/PropertiesPanel';
import { useDiagramStore } from './store/useDiagramStore';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

function Editor() {
  const theme = useDiagramStore((s) => s.theme);
  const diagramName = useDiagramStore((s) => s.diagramName);
  const setDiagramName = useDiagramStore((s) => s.setDiagramName);
  useKeyboardShortcuts();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return (
    <div className="relative h-screen w-screen overflow-hidden">
      <DiagramCanvas />

      {/* Calque d'interface flottante */}
      <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start gap-3">
        <div className="pointer-events-auto flex h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white/95 pl-3 pr-1 shadow-lg shadow-slate-900/5 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
          <div className="grid h-6 w-6 place-items-center rounded-md bg-indigo-600 text-[10px] font-bold text-white">UML</div>
          <input
            value={diagramName}
            onChange={(e) => setDiagramName(e.target.value)}
            spellCheck={false}
            className="w-44 rounded-md bg-transparent px-2 py-1 text-sm font-medium text-slate-800 outline-none hover:bg-slate-100 focus:bg-slate-100 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:bg-slate-800"
          />
        </div>
        <div className="flex flex-1 justify-center">
          <Toolbar />
        </div>
        <div className="w-[236px] max-lg:hidden" />
      </div>

      <PropertiesPanel />

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1 text-xs text-slate-500 shadow-sm backdrop-blur dark:bg-slate-900/80 dark:text-slate-400 max-md:hidden">
        Double-clic : nouvelle classe · Glisser depuis un point d’ancrage : relation · Double-clic sur un membre : éditer
      </p>
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <Editor />
    </ReactFlowProvider>
  );
}
