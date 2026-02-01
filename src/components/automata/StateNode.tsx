import React, { memo } from 'react';
import { Handle, Position, NodeProps, Node } from '@xyflow/react';

export type StateNodeData = {
  label: string;
  isStart: boolean;
  isAccept: boolean;
  isActive: boolean;
};

export type StateNode = Node<StateNodeData, 'state'>;

const StateNode = ({ data }: NodeProps<StateNode>) => {
  return (
    <div className={`
      relative flex items-center justify-center w-16 h-16 rounded-full border-2 
      ${data.isActive ? 'bg-blue-900 border-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' : 'bg-slate-900 border-slate-400'}
      ${data.isAccept ? 'after:content-[""] after:absolute after:inset-1 after:rounded-full after:border-2 after:border-inherit' : ''}
      transition-all duration-300
    `}>
      {data.isStart && (
        <div className="absolute -left-8 top-1/2 -translate-y-1/2 w-0 h-0 border-t-[8px] border-t-transparent border-b-[8px] border-b-transparent border-l-[12px] border-l-slate-400" />
      )}
      
      <span className="text-white font-mono font-bold">{data.label}</span>

      <Handle type="target" position={Position.Top} className="opacity-0" />
      <Handle type="source" position={Position.Bottom} className="opacity-0" />
      {/* React Flow needs handles to connect. In a real DFA editor, we might want handles all around or dynamic. */}
      <Handle type="target" position={Position.Left} className="opacity-0" />
      <Handle type="source" position={Position.Right} className="opacity-0" />
    </div>
  );
};

export default memo(StateNode);
