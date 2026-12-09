import { memo } from 'react';
import { BaseEdge, getSmoothStepPath, Position, type EdgeProps } from '@xyflow/react';
import type { RelationEdge, RelationEnd } from '../../types/uml';
import { RELATION_STYLES } from '../../lib/uml/relations';
import { useDiagramStore } from '../../store/useDiagramStore';
import { CANVAS_COLORS } from '../../lib/theme';
import { UMLMarker } from './UMLMarker';

interface EndLabelLayout {
  mult: { x: number; y: number };
  role: { x: number; y: number };
  anchor: 'start' | 'end';
}

/** Place multiplicité et rôle de part et d'autre du lien, près de l'extrémité. */
function endLabelLayout(x: number, y: number, pos: Position): EndLabelLayout {
  const d = 10;
  switch (pos) {
    case Position.Right:
      return { mult: { x: x + d, y: y - 6 }, role: { x: x + d, y: y + 16 }, anchor: 'start' };
    case Position.Left:
      return { mult: { x: x - d, y: y - 6 }, role: { x: x - d, y: y + 16 }, anchor: 'end' };
    case Position.Top:
      return { mult: { x: x + 8, y: y - 12 }, role: { x: x - 8, y: y - 12 }, anchor: 'start' };
    case Position.Bottom:
    default:
      return { mult: { x: x + 8, y: y + 22 }, role: { x: x - 8, y: y + 22 }, anchor: 'start' };
  }
}

function EndLabels({ end, x, y, pos, color, halo }: { end: RelationEnd; x: number; y: number; pos: Position; color: string; halo: string }) {
  const l = endLabelLayout(x, y, pos);
  const vertical = pos === Position.Top || pos === Position.Bottom;
  const textProps = {
    fill: color,
    stroke: halo,
    strokeWidth: 3,
    paintOrder: 'stroke' as const,
    fontSize: 11,
    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
  };
  return (
    <g className="pointer-events-none select-none">
      {end.multiplicity && (
        <text x={l.mult.x} y={l.mult.y} textAnchor={l.anchor} {...textProps}>
          {end.multiplicity}
        </text>
      )}
      {end.role && (
        <text x={l.role.x} y={l.role.y} textAnchor={vertical ? 'end' : l.anchor} fontStyle="italic" {...textProps}>
          {end.role}
        </text>
      )}
    </g>
  );
}

function UMLRelationEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<RelationEdge>) {
  const theme = useDiagramStore((s) => s.theme);
  const colors = CANVAS_COLORS[theme];
  const relationType = data?.relationType ?? 'association';
  const style = RELATION_STYLES[relationType];
  const stroke = selected ? colors.selected : colors.stroke;
  const markerId = `uml-marker-${id}`;

  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    borderRadius: 6,
    offset: 24,
  });

  return (
    <>
      {style.marker !== 'none' && (
        <defs>
          <UMLMarker id={markerId} kind={style.marker} stroke={stroke} background={colors.bg} />
        </defs>
      )}
      <BaseEdge
        id={id}
        path={path}
        markerEnd={style.marker !== 'none' ? `url(#${markerId})` : undefined}
        interactionWidth={18}
        style={{
          stroke,
          strokeWidth: selected ? 2 : 1.5,
          strokeDasharray: style.dashed ? '7 5' : undefined,
        }}
      />
      {data && (
        <>
          <EndLabels end={data.sourceEnd} x={sourceX} y={sourceY} pos={sourcePosition} color={colors.text} halo={colors.halo} />
          <EndLabels end={data.targetEnd} x={targetX} y={targetY} pos={targetPosition} color={colors.text} halo={colors.halo} />
          {data.label && (
            <text
              x={labelX}
              y={labelY - 6}
              textAnchor="middle"
              fill={colors.text}
              stroke={colors.halo}
              strokeWidth={4}
              paintOrder="stroke"
              fontSize={12}
              fontWeight={500}
              fontFamily="ui-sans-serif, system-ui, sans-serif"
              className="pointer-events-none select-none"
            >
              {data.label}
            </text>
          )}
        </>
      )}
    </>
  );
}

export const UMLRelationEdge = memo(UMLRelationEdgeComponent);
