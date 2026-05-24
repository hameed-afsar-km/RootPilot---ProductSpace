'use client';
import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Map } from 'lucide-react';
import AppShell from '@/components/layout/AppShell';
import { useTopology } from '@/lib/hooks';

const NODE_TYPE_COLOR: Record<string, { fill: string; stroke: string }> = {
  gateway:  { fill: '#1e3a5f', stroke: '#6366f1' },
  service:  { fill: '#1a2d4a', stroke: '#06b6d4' },
  cache:    { fill: '#2d1f4a', stroke: '#8b5cf6' },
  database: { fill: '#1f3a2d', stroke: '#22c55e' },
  queue:    { fill: '#3a2d1a', stroke: '#f97316' },
  infra:    { fill: '#1f2a3a', stroke: '#71717a' },
};

const STATUS_COLOR: Record<string, string> = {
  healthy:  '#22c55e',
  degraded: '#f97316',
  down:     '#ef4444',
};

export default function TopologyPage() {
  const { data } = useTopology();
  const svgRef = useRef<SVGSVGElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);

  const nodes: any[] = data?.nodes ?? [];
  const edges: any[] = data?.edges ?? [];
  const incidentActive = data?.incident_active;

  const findNode = (id: string) => nodes.find(n => n.id === id);

  return (
    <AppShell title="Service Topology Map" subtitle="Interactive infrastructure dependency graph">
      {incidentActive && (
        <div className="mb-4 rounded-xl px-4 py-3 flex items-center gap-3"
          style={{ background: 'rgba(15,15,26,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <span className="status-dot down" />
          <p className="text-sm text-red-300">Incident active — affected nodes highlighted in red</p>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        {[['healthy', '#22c55e'], ['degraded', '#f97316'], ['down', '#ef4444']].map(([label, color]) => (
          <div key={label} className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ background: color as string }} />
            <span className="text-[11px] text-zinc-500 capitalize">{label}</span>
          </div>
        ))}
        {[['gateway', '#6366f1'], ['service', '#06b6d4'], ['database', '#22c55e'], ['cache', '#8b5cf6'], ['queue', '#f97316']].map(([type, color]) => (
          <div key={type} className="flex items-center gap-1.5">
            <div className="w-3 h-0.5 rounded" style={{ background: color as string, opacity: 0.7 }} />
            <span className="text-[11px] text-zinc-500 capitalize">{type}</span>
          </div>
        ))}
      </div>

      <div className="rounded-xl p-4 overflow-hidden"
        style={{ background: 'rgba(15,15,26,0.6)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <svg ref={svgRef} viewBox="0 0 800 700" width="100%" height="600"
          style={{ background: 'rgba(0,0,0,0.2)', borderRadius: '8px' }}>

          {/* Grid lines */}
          <defs>
            <pattern id="topo-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(99,102,241,0.04)" strokeWidth="1" />
            </pattern>
            <filter id="glow-filter">
              <feGaussianBlur stdDeviation="3" result="coloredBlur" />
              <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>
          <rect width="800" height="700" fill="url(#topo-grid)" />

          {/* Edges */}
          {edges.map((edge, i) => {
            const src = findNode(edge.source);
            const tgt = findNode(edge.target);
            if (!src || !tgt) return null;
            const failing = edge.status === 'failing';
            return (
              <g key={i}>
                <line
                  x1={src.x} y1={src.y} x2={tgt.x} y2={tgt.y}
                  stroke={failing ? 'rgba(239,68,68,0.5)' : 'rgba(99,102,241,0.2)'}
                  strokeWidth={failing ? 2 : 1}
                  strokeDasharray={failing ? '5,3' : ''}
                />
                {edge.label && (
                  <text
                    x={(src.x + tgt.x) / 2} y={(src.y + tgt.y) / 2 - 5}
                    textAnchor="middle" fontSize="8" fill="rgba(161,161,170,0.5)">
                    {edge.label}
                  </text>
                )}
              </g>
            );
          })}

          {/* Nodes */}
          {nodes.map((node) => {
            const typeColor = NODE_TYPE_COLOR[node.type] ?? NODE_TYPE_COLOR.service;
            const statusColor = STATUS_COLOR[node.status] ?? STATUS_COLOR.healthy;
            const isHovered = hovered === node.id;
            const isDown = node.status === 'down';
            const isDegraded = node.status === 'degraded';
            const r = node.type === 'gateway' ? 28 : node.type === 'database' ? 26 : 22;

            return (
              <motion.g key={node.id} className="topo-node"
                onMouseEnter={() => setHovered(node.id)}
                onMouseLeave={() => setHovered(null)}>
                {/* Pulse ring for down/degraded */}
                {(isDown || isDegraded) && (
                  <motion.circle
                    cx={node.x} cy={node.y} r={r + 8}
                    fill="none" stroke={statusColor} strokeWidth="1" opacity={0.4}
                    animate={{ r: [r + 6, r + 14, r + 6], opacity: [0.4, 0, 0.4] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                )}

                {/* Node circle */}
                <circle
                  cx={node.x} cy={node.y} r={r}
                  fill={typeColor.fill}
                  stroke={isDown ? '#ef4444' : isDegraded ? '#f97316' : typeColor.stroke}
                  strokeWidth={isHovered ? 2.5 : 1.5}
                  filter={isDown || isDegraded ? 'url(#glow-filter)' : undefined}
                />

                {/* Status dot */}
                <circle cx={node.x + r - 5} cy={node.y - r + 5} r={4}
                  fill={statusColor}
                  filter={node.status !== 'healthy' ? 'url(#glow-filter)' : undefined} />

                {/* Label */}
                <text x={node.x} y={node.y + r + 14} textAnchor="middle"
                  fontSize="9" fill={isDown ? '#f87171' : isDegraded ? '#fb923c' : 'rgba(161,161,170,0.85)'}
                  fontFamily="JetBrains Mono, monospace">
                  {node.label.length > 14 ? node.label.slice(0, 14) + '…' : node.label}
                </text>

                {/* Type icon text */}
                <text x={node.x} y={node.y + 4} textAnchor="middle"
                  fontSize="9" fill="rgba(161,161,170,0.5)">
                  {node.type === 'database' ? 'DB' : node.type === 'cache' ? 'Cache' : node.type === 'gateway' ? 'GW' : node.type === 'queue' ? 'MQ' : 'SVC'}
                </text>

                {/* Hover tooltip */}
                {isHovered && (
                  <g>
                    <rect x={node.x + r + 4} y={node.y - 22} width={130} height={44} rx="5"
                      fill="rgba(15,15,26,0.95)" stroke="rgba(99,102,241,0.3)" strokeWidth="1" />
                    <text x={node.x + r + 10} y={node.y - 8} fontSize="9" fill="#e4e4ed" fontWeight="600">{node.label}</text>
                    <text x={node.x + r + 10} y={node.y + 5} fontSize="8" fill={statusColor}>{node.status.toUpperCase()}</text>
                    <text x={node.x + r + 10} y={node.y + 16} fontSize="8" fill="#71717a">{node.type}</text>
                  </g>
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>
    </AppShell>
  );
}
