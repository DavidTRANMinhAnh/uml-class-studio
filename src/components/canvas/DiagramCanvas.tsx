import { useCallback, type MouseEvent } from 'react';
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type EdgeTypes,
  type IsValidConnection,
  type NodeTypes,
} from '@xyflow/react';
import { UMLClassNode } from '../nodes/UMLClassNode';
import { UMLRelationEdge } from '../edges/UMLRelationEdge';
import { useDiagramStore } from '../../store/useDiagramStore';
import { CANVAS_COLORS } from '../../lib/theme';
import type { ClassNode, RelationEdge } from '../../types/uml';

// Définis hors du composant : React Flow exige des références stables.
const nodeTypes: NodeTypes = { umlClass: UMLClassNode };
const edgeTypes: EdgeTypes = { umlRelation: UMLRelationEdge };

export const GRID_SIZE = 16;

export function DiagramCanvas() {
  const nodes = useDiagramStore((s) => s.nodes);
  const edges = useDiagramStore((s) => s.edges);
  const theme = useDiagramStore((s) => s.theme);
  const onNodesChange = useDiagramStore((s) => s.onNodesChange);
  const onEdgesChange = useDiagramStore((s) => s.onEdgesChange);
  const onConnect = useDiagramStore((s) => s.onConnect);
  const commit = useDiagramStore((s) => s.commit);
  const addClass = useDiagramStore((s) => s.addClass);
  const { screenToFlowPosition } = useReactFlow<ClassNode, RelationEdge>();

  /** Double-clic sur le fond (et seulement le fond) = nouvelle classe */
  const handleDoubleClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      const target = event.target as HTMLElement;
      if (!target.classList.contains('react-flow__pane')) return;
      const p = screenToFlowPosition({ x: event.clientX, y: event.clientY });
      addClass({
        x: Math.round((p.x - 90) / GRID_SIZE) * GRID_SIZE,
        y: Math.round((p.y - 30) / GRID_SIZE) * GRID_SIZE,
      });
    },
    [addClass, screenToFlowPosition],
  );

  const isValidConnection: IsValidConnection<RelationEdge> = useCallback(
    (c) => c.source !== c.target,
    [],
  );

  return (
    <ReactFlow<ClassNode, RelationEdge>
      nodes={nodes}
      edges={edges}
      nodeTypes={nodeTypes}
      edgeTypes={edgeTypes}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      isValidConnection={isValidConnection}
      // Historique : une étape avant chaque déplacement / suppression
      onNodeDragStart={() => commit()}
      onSelectionDragStart={() => commit()}
      onBeforeDelete={async () => {
        commit();
        return true;
      }}
      onDoubleClick={handleDoubleClick}
      colorMode={theme}
      connectionMode={ConnectionMode.Loose}
      connectionLineType={ConnectionLineType.SmoothStep}
      connectionLineStyle={{ stroke: CANVAS_COLORS[theme].selected, strokeWidth: 1.5 }}
      snapToGrid
      snapGrid={[GRID_SIZE, GRID_SIZE]}
      zoomOnDoubleClick={false}
      deleteKeyCode={['Delete', 'Backspace']}
      multiSelectionKeyCode={['Meta', 'Control', 'Shift']}
      selectionOnDrag
      panOnDrag={[1, 2]}
      panOnScroll
      selectNodesOnDrag={false}
      fitView
      fitViewOptions={{ padding: 0.2, maxZoom: 1 }}
      minZoom={0.2}
      maxZoom={2.5}
      proOptions={{ hideAttribution: true }}
      style={{ background: CANVAS_COLORS[theme].bg }}
    >
      <Background variant={BackgroundVariant.Dots} gap={GRID_SIZE} size={1.2} />
      <Controls position="bottom-left" showInteractive={false} />
      <MiniMap
        position="bottom-right"
        pannable
        zoomable
        className="!rounded-lg !border !border-slate-200 dark:!border-slate-700"
        nodeBorderRadius={4}
      />
    </ReactFlow>
  );
}
