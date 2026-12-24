import { Position, ReactFlow, type Node } from '@xyflow/react';
import { stepEdges } from './edges';
import '@xyflow/react/style.css';
import { useId } from 'react';

export interface GraphNode {
  id: string;
  kind: 'actor' | 'server' | 'cache' | 'key' | 'message' | 'data';
  label: string;
  description?: string;
  /** Top-left corner in flow coordinates. Allow 150px plus spacing per node. */
  position: { x: number; y: number };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
}

export interface GraphStep {
  /** Localized narrative including endpoints, readable independently of the graph. */
  text: string;
  activeEdges?: readonly string[];
}

export interface GraphRendererProps {
  label: string;
  nodes: readonly GraphNode[];
  edges: readonly GraphEdge[];
  steps: readonly GraphStep[];
  currentStep: number;
  mode?: 'read-only' | 'interactive';
  onNodeActivate?: (id: string) => void;
  height?: number;
}

const symbols = { actor: '●', server: '▤', cache: '▥', key: '⚿', message: '✉', data: '▦' };

/** Directed lesson graph with a permanent ordered transcript. Index steps from
 * zero (include the initial state). Interactive mode enables pan, zoom and
 * node activation by click, Enter or Space. Topology always belongs to the view.
 */
export function GraphRenderer({
  label, nodes, edges, steps, currentStep, mode = 'read-only', onNodeActivate, height = 320,
}: GraphRendererProps) {
  const id = useId();
  const interactive = mode === 'interactive';
  const activate = interactive ? onNodeActivate : undefined;
  const flowNodes: Node[] = nodes.map(node => ({
    id: node.id, position: node.position, ariaLabel: node.label,
    ariaRole: activate ? 'button' : 'group',
    sourcePosition: Position.Right, targetPosition: Position.Left,
    data: { label: <><span aria-hidden="true">{symbols[node.kind]} </span>{node.label}</> },
    domAttributes: {
      'aria-description': node.description,
      onKeyDown: (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (activate && (event.key === 'Enter' || event.key === ' ')) {
          event.preventDefault();
          activate(node.id);
        }
      },
    },
    style: {
      background: 'var(--surface)', color: 'var(--ink)', borderColor: 'var(--accent)',
      borderRadius: node.kind === 'actor' ? 30 : 6, cursor: activate ? 'pointer' : 'default',
    },
  }));
  const flowEdges = stepEdges(edges, steps[currentStep]);
  return (
    <figure aria-label={label} style={{ margin: 0 }}>
      <div style={{ height }}>
        <ReactFlow id={id} aria-label={label} nodes={flowNodes} edges={flowEdges}
          fitView minZoom={0.1} nodesFocusable edgesFocusable={false} disableKeyboardA11y
          panActivationKeyCode={null} zoomActivationKeyCode={null}
          nodesDraggable={false} nodesConnectable={false} elementsSelectable={false}
          deleteKeyCode={null} panOnDrag={interactive} zoomOnScroll={interactive}
          zoomOnPinch={interactive} zoomOnDoubleClick={interactive} preventScrolling={interactive}
          onNodeClick={activate ? (_, node) => activate(node.id) : undefined} />
      </div>
      <ol start={0}>
        {steps.map(({ text }, index) => (
          <li key={index} aria-current={index === currentStep ? 'step' : undefined}
            style={index === currentStep ? { fontWeight: 700, color: 'var(--accent)' } : undefined}>
            {text}
          </li>
        ))}
      </ol>
    </figure>
  );
}
