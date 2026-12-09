import { useCallback } from 'react';
import { useReactFlow } from '@xyflow/react';
import { toPng, toSvg } from 'html-to-image';
import { useDiagramStore } from '../store/useDiagramStore';
import { CANVAS_COLORS } from '../lib/theme';
import { downloadDataUrl, slugify } from '../lib/export/download';
import type { ClassNode, RelationEdge } from '../types/uml';

const PADDING = 48;

/** Exporte tout le diagramme (pas seulement la vue courante) en PNG ou SVG. */
export function useImageExport() {
  const { getNodes, getNodesBounds } = useReactFlow<ClassNode, RelationEdge>();

  return useCallback(
    async (format: 'png' | 'svg') => {
      const nodes = getNodes();
      const viewport = document.querySelector<HTMLElement>('.react-flow__viewport');
      if (!nodes.length || !viewport) return;

      const { theme, diagramName, clearSelection } = useDiagramStore.getState();
      clearSelection();
      // Laisse React retirer les styles de sélection avant la capture
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

      const bounds = getNodesBounds(nodes);
      const width = Math.ceil(bounds.width + PADDING * 2);
      const height = Math.ceil(bounds.height + PADDING * 2);

      const options = {
        backgroundColor: CANVAS_COLORS[theme].bg,
        width,
        height,
        style: {
          width: `${width}px`,
          height: `${height}px`,
          transform: `translate(${PADDING - bounds.x}px, ${PADDING - bounds.y}px) scale(1)`,
        },
        filter: (el: HTMLElement) =>
          !el.classList?.contains('react-flow__handle') &&
          !el.classList?.contains('react-flow__resize-control'),
      };

      const dataUrl = format === 'png' ? await toPng(viewport, { ...options, pixelRatio: 2 }) : await toSvg(viewport, options);
      downloadDataUrl(dataUrl, `${slugify(diagramName)}.${format}`);
    },
    [getNodes, getNodesBounds],
  );
}
