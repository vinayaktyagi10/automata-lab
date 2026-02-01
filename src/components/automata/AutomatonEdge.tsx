import React from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  EdgeProps,
  getBezierPath,
} from '@xyflow/react';

export default function AutomatonEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  label,
}: EdgeProps) {
  const isSelfLoop = sourceX === targetX && sourceY === targetY;

  let edgePath = '';
  let labelX = 0;
  let labelY = 0;

  if (isSelfLoop) {
    // Custom path for self-loop: a loop above the node
    const radiusX = 30;
    const radiusY = 40;
    edgePath = `M ${sourceX} ${sourceY} C ${sourceX - radiusX} ${sourceY - radiusY} ${sourceX + radiusX} ${sourceY - radiusY} ${targetX} ${targetY}`;
    labelX = sourceX;
    labelY = sourceY - radiusY - 10;
  } else {
    // Use default bezier path for other edges
    const [path, x, y] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });
    edgePath = path;
    labelX = x;
    labelY = y;
  }

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      {label && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              pointerEvents: 'all',
            }}
            className="bg-slate-900 border border-slate-700 px-1.5 py-0.5 rounded text-[10px] font-mono text-blue-300 shadow-xl"
          >
            {label}
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}