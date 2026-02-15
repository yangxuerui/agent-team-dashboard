import { useMemo } from 'react';
import {
  ReactFlow,
  Background,
  type Node,
  type Edge,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import type { Task, TaskStatus } from '@agent-dash/shared';

const statusNodeColors: Record<TaskStatus, string> = {
  pending: '#94a3b8',
  in_progress: '#3b82f6',
  completed: '#22c55e',
};

export function TaskGraph({ tasks }: { tasks: Task[] }) {
  const { nodes, edges } = useMemo(() => {
    if (tasks.length === 0) return { nodes: [], edges: [] };

    // Compute depth via topological analysis
    const depthMap = new Map<string, number>();
    const taskMap = new Map(tasks.map((t) => [t.id, t]));

    function getDepth(id: string, visited: Set<string>): number {
      if (depthMap.has(id)) return depthMap.get(id)!;
      if (visited.has(id)) return 0; // cycle guard
      visited.add(id);
      const task = taskMap.get(id);
      if (!task || task.blockedBy.length === 0) {
        depthMap.set(id, 0);
        return 0;
      }
      const maxParent = Math.max(
        ...task.blockedBy
          .filter((bid) => taskMap.has(bid))
          .map((bid) => getDepth(bid, visited))
      );
      const depth = (maxParent >= 0 ? maxParent : 0) + 1;
      depthMap.set(id, depth);
      return depth;
    }

    for (const t of tasks) {
      getDepth(t.id, new Set());
    }

    // Group by depth, position nodes
    const byDepth = new Map<number, Task[]>();
    for (const t of tasks) {
      const d = depthMap.get(t.id) ?? 0;
      if (!byDepth.has(d)) byDepth.set(d, []);
      byDepth.get(d)!.push(t);
    }

    const nodeWidth = 180;
    const nodeHeight = 50;
    const xGap = 220;
    const yGap = 70;

    const nodes: Node[] = [];
    for (const [depth, depthTasks] of byDepth) {
      depthTasks.forEach((t, i) => {
        nodes.push({
          id: t.id,
          position: { x: depth * xGap + 20, y: i * yGap + 20 },
          data: { label: `#${t.id} ${t.subject}` },
          style: {
            background: statusNodeColors[t.status],
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            fontSize: '11px',
            padding: '6px 10px',
            width: nodeWidth,
            height: nodeHeight,
          },
        });
      });
    }

    const edges: Edge[] = [];
    for (const t of tasks) {
      for (const blockedById of t.blockedBy) {
        if (taskMap.has(blockedById)) {
          edges.push({
            id: `${blockedById}->${t.id}`,
            source: blockedById,
            target: t.id,
            style: { stroke: '#475569' },
          });
        }
      }
    }

    return { nodes, edges };
  }, [tasks]);

  if (tasks.length === 0) {
    return (
      <div className="text-text-muted text-sm p-4 text-center">
        No tasks to visualize
      </div>
    );
  }

  return (
    <div className="h-64 w-full rounded-lg overflow-hidden border border-border-subtle bg-bg-primary">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        proOptions={{ hideAttribution: true }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag
        zoomOnScroll
      >
        <Background color="#334155" gap={20} />
      </ReactFlow>
    </div>
  );
}
