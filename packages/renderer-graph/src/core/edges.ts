import { MarkerType, type Edge } from '@xyflow/react';
import type { GraphEdge, GraphStep } from './graph';

export function stepEdges(edges: readonly GraphEdge[], step?: GraphStep): Edge[] {
  const active = new Set(step?.activeEdges);
  return edges.map(edge => {
    const highlighted = active.has(edge.id);
    const color = highlighted ? 'var(--accent)' : 'var(--muted)';
    return {
      ...edge, zIndex: highlighted ? 1 : 0,
      style: { stroke: color, strokeWidth: highlighted ? 4 : 1.5 },
      markerEnd: { type: MarkerType.ArrowClosed, color },
      labelStyle: { fill: color, fontWeight: highlighted ? 700 : 400 },
      labelBgStyle: { fill: 'var(--surface)' },
    };
  });
}
