// Shared simulation registry (allowlist). simulationId -> lazy loader of a trusted view module.
// Host-created so every lesson owner can append exactly one entry; never import code named by content/JSON.
// Shape is finalised by task htw-a04 (apps/web); keep entries lazy (dynamic import) so heavy renderers are code-split.
export const simulationRegistry = {
  // 'ohms-law': () => import('@htw/renderer-2d/views/ohms-law'),
} as const;
