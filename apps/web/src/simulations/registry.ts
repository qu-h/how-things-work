// Shared simulation registry (allowlist). simulationId -> lazy loader of a trusted view module.
// Host-created so every lesson owner can append exactly one entry; never import code named by content/JSON.
import type { ComponentType } from "react";
import type { LessonViewProps } from "@htw/simulation-engine";

type ViewLoader = () => Promise<{ default: ComponentType<LessonViewProps> }>;
export const simulationRegistry = {
  'piston': () => import('@htw/renderer-3d/views/piston'),
  'btree-index': () => import('@htw/renderer-2d/views/btree-index'),
  'dns-resolution': () => import('@htw/renderer-graph/views/dns-resolution'),
  'extract-method': () => import('@htw/renderer-2d/views/extract-method'),
  'observer-pattern': () => import('@htw/renderer-graph/views/observer-pattern'),
  'public-key': () => import('@htw/renderer-graph/views/public-key'),
  'tls-handshake': () => import('@htw/renderer-graph/views/tls-handshake'),
  'ohms-law': () => import('@htw/renderer-2d/views/ohms-law'),
  'series-parallel': () => import('@htw/renderer-2d/views/series-parallel'),
  'rc-circuit': () => import('@htw/renderer-2d/views/rc-circuit'),
  'logic-gates': () => import('@htw/renderer-2d/views/logic-gates'),
} as const satisfies Record<string, ViewLoader>;
