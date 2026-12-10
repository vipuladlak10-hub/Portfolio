import { useState } from 'react';
import type { ArchitectureNode } from '@/types/projects';

interface ArchitectureDiagramProps {
  nodes: ArchitectureNode[];
}

const LAYER_ORDER: ArchitectureNode['layer'][] = [
  'Client',
  'API / Logic',
  'Intelligence',
  'Data / External',
];

export function ArchitectureDiagram({ nodes }: ArchitectureDiagramProps) {
  const [selectedId, setSelectedId] = useState<string>(nodes[0]?.id ?? '');

  const selectedNode = nodes.find((n) => n.id === selectedId) ?? nodes[0];
  const connectedIds = new Set(selectedNode?.connections ?? []);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {LAYER_ORDER.map((layer) => {
          const layerNodes = nodes.filter((n) => n.layer === layer);
          if (layerNodes.length === 0) return null;

          return (
            <div
              key={layer}
              className="flex flex-col gap-2.5 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--bg)]/50 p-3.5"
            >
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                {layer}
              </span>

              <div className="flex flex-col gap-2">
                {layerNodes.map((node) => {
                  const isSelected = node.id === selectedNode?.id;
                  const isConnected = connectedIds.has(node.id);

                  return (
                    <button
                      key={node.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => setSelectedId(node.id)}
                      className={`rounded-[var(--radius-md)] border px-3 py-2.5 text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]'
                          : isConnected
                            ? 'border-[var(--accent-secondary)]/60 bg-[var(--accent-secondary-soft)] text-[var(--text-primary)]'
                            : 'border-[var(--border)] bg-[var(--surface)]/80 text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-semibold">{node.label}</span>
                        {isConnected && !isSelected && (
                          <span className="font-mono text-[9px] uppercase text-[var(--accent-secondary)]">
                            linked
                          </span>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        {node.technologies.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-[var(--surface-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-muted)]"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Component Inspector */}
      {selectedNode && (
        <div className="rounded-[var(--radius-lg)] border border-[var(--border-strong)] bg-[var(--surface-elevated)]/70 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-widest text-[var(--accent-secondary)]">
                Component Inspector · {selectedNode.layer}
              </span>
              <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                {selectedNode.label}
              </h4>
            </div>
            {selectedNode.connections.length > 0 && (
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Connects to:{' '}
                <span className="text-[var(--text-secondary)]">
                  {selectedNode.connections
                    .map((id) => nodes.find((n) => n.id === id)?.label ?? id)
                    .join(', ')}
                </span>
              </span>
            )}
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
            {selectedNode.role}
          </p>
        </div>
      )}
    </div>
  );
}
