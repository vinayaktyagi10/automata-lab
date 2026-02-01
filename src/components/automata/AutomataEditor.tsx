'use client';

import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  ReactFlow,
  addEdge,
  Background,
  Controls,
  Connection,
  Edge,
  Node,
  useNodesState,
  useEdgesState,
  Panel,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { 
  Play, RotateCcw, Plus, Trash2, CheckCircle2, 
  XCircle, Undo2, Redo2, AlertCircle, Info 
} from 'lucide-react';

import StateNode, { StateNodeData } from './StateNode';
import AutomatonEdge from './AutomatonEdge';
import { AutomataEngine } from '@/lib/automata/engine';

const nodeTypes = {
  state: StateNode,
};

const edgeTypes = {
  automaton: AutomatonEdge,
};

const initialNodes: Node<StateNodeData>[] = [
  {
    id: 'q0',
    type: 'state',
    position: { x: 100, y: 150 },
    data: { label: 'q0', isStart: true, isAccept: false, isActive: false },
  },
];

export default function AutomataEditor() {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [alphabet, setAlphabet] = useState(['a', 'b']);
  const [inputString, setInputString] = useState('a');
  const [simulationSteps, setSimulationSteps] = useState<any[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [isSimulating, setIsSimulating] = useState(false);
  const [activeLecture, setActiveLecture] = useState(5);

  const [history, setHistory] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);
  const [redoStack, setRedoStack] = useState<{ nodes: Node[]; edges: Edge[] }[]>([]);

  const lectures = [
    { id: 3, title: 'L3: DFA Design', objective: 'Model a DFA for a given problem' },
    { id: 5, title: 'L5: NFA Design', objective: 'Transition diagram and table of NFA' },
    { id: 6, title: 'L6: NFA to DFA', objective: 'Apply Subset Construction algorithm' },
    { id: 8, title: 'L8: Minimization', objective: 'Apply state reduction (Myhill-Nerode)' },
    { id: 10, title: 'L10: Mealy Machine', objective: 'FA with output on transitions' },
  ];

  const validation = useMemo(() => {
    const hasEpsilon = edges.some(e => e.label?.toString().includes('ε'));
    let isDFA = !hasEpsilon;
    const dfaIssues: string[] = [];

    nodes.forEach(node => {
      alphabet.forEach(symbol => {
        const matchingEdges = edges.filter(e => e.source === node.id && e.label?.toString().split(',').map(s => s.trim()).includes(symbol));
        if (matchingEdges.length === 0) {
          isDFA = false;
          dfaIssues.push(`${node.data.label} missing '${symbol}'`);
        } else if (matchingEdges.length > 1) {
          isDFA = false;
          dfaIssues.push(`${node.data.label} multiple '${symbol}'`);
        }
      });
    });

    const reachable = new Set<string>();
    const startNode = nodes.find(n => n.data.isStart);
    if (startNode) {
      const queue = [startNode.id];
      reachable.add(startNode.id);
      while (queue.length > 0) {
        const curr = queue.shift()!;
        edges.filter(e => e.source === curr).forEach(e => {
          if (!reachable.has(e.target)) {
            reachable.add(e.target);
            queue.push(e.target);
          }
        });
      }
    }
    const hasUnreachable = nodes.some(n => !reachable.has(n.id));

    return { isDFA, isMinimal: isDFA && !hasUnreachable && nodes.length > 0, dfaIssues, hasUnreachable };
  }, [nodes, edges, alphabet]);

  const saveToHistory = useCallback(() => {
    setHistory((prev) => [...prev.slice(-20), { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }]);
    setRedoStack([]);
  }, [nodes, edges]);

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setRedoStack((prev) => [...prev, { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }]);
    setNodes(previous.nodes as any);
    setEdges(previous.edges);
    setHistory((prev) => prev.slice(0, -1));
  }, [history, nodes, edges, setNodes, setEdges]);

  const redo = useCallback(() => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setHistory((prev) => [...prev, { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) }]);
    setNodes(next.nodes as any);
    setEdges(next.edges);
    setRedoStack((prev) => prev.slice(0, -1));
  }, [redoStack, nodes, edges, setNodes, setEdges]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'z') { e.preventDefault(); undo(); }
      if (e.ctrlKey && (e.key === 'r' || e.key === 'y')) { e.preventDefault(); redo(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [undo, redo]);

  const onConnect = useCallback((params: Connection) => {
    saveToHistory();
    const existingEdge = edges.find(e => e.source === params.source && e.target === params.target);
    if (existingEdge) {
      const currentLabels = existingEdge.label?.toString().split(',').map(s => s.trim()) || [];
      const nextSymbol = currentLabels.includes('a') ? 'b' : 'a';
      const newSymbol = prompt(`Add symbol:`, nextSymbol);
      if (newSymbol) setEdges((eds) => eds.map(e => e.id === existingEdge.id ? { ...e, label: `${e.label}, ${newSymbol}` } : e));
      return;
    }
    setEdges((eds) => addEdge({ 
      ...params, 
      id: `e${Date.now()}`, 
      label: 'a', 
      type: 'automaton',
      markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' }, 
      style: { stroke: '#94a3b8', strokeWidth: 2 } 
    }, eds));
  }, [edges, setEdges, saveToHistory]);

  const addState = useCallback(() => {
    saveToHistory();
    const id = `q${nodes.length}`;
    setNodes((nds) => nds.concat({ id, type: 'state', position: { x: Math.random() * 400, y: Math.random() * 400 }, data: { label: id, isStart: false, isAccept: false, isActive: false } }));
  }, [nodes.length, setNodes, saveToHistory]);

  const clearCanvas = useCallback(() => {
    if (confirm('Clear all?')) { saveToHistory(); setNodes([]); setEdges([]); setSimulationSteps([]); }
  }, [setNodes, setEdges, saveToHistory]);

  const isAccepted = useMemo(() => {
    if (simulationSteps.length === 0 || currentStepIndex === -1) return null;
    const lastStep = simulationSteps[simulationSteps.length - 1];
    const automaton = { 
      states: nodes.map(n => ({ ...n.data, id: n.id })), 
      transitions: edges.map(e => ({ from: e.source, to: e.target, symbols: e.label?.toString().split(',').map(s => s.trim()) || [] })) 
    };
    return AutomataEngine.isAccepted(automaton as any, lastStep);
  }, [simulationSteps, currentStepIndex, nodes, edges]);

  const runSimulation = useCallback(() => {
    const automaton = { 
      states: nodes.map(n => ({ ...n.data, id: n.id })), 
      transitions: edges.map(e => ({ from: e.source, to: e.target, symbols: e.label?.toString().split(',').map(s => s.trim()) || [] })) 
    };
    const steps = AutomataEngine.simulate(automaton as any, inputString);
    setSimulationSteps(steps); setCurrentStepIndex(0); setIsSimulating(true);
  }, [nodes, edges, inputString]);

  return (
    <div className="w-full h-screen bg-slate-950 text-slate-200 flex flex-col font-mono">
      <header className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 shadow-2xl z-10">
        <div className="flex items-center gap-6">
          <div className="flex flex-col">
            <h1 className="text-xl font-bold tracking-tighter text-blue-400 leading-none">AUTOMATA_LAB</h1>
            <div className="flex gap-2 mt-2">
               <button onClick={undo} className="text-slate-500 hover:text-white transition-colors"><Undo2 size={12} /></button>
               <button onClick={redo} className="text-slate-500 hover:text-white transition-colors"><Redo2 size={12} /></button>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-slate-950 border border-slate-800 rounded px-3 py-1">
             <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">Σ =</span>
             <input className="bg-transparent w-20 text-xs outline-none text-blue-400" value={alphabet.join(',')} onChange={e => setAlphabet(e.target.value.split(',').map(s => s.trim()))} />
          </div>
        </div>
        <div className="flex gap-4">
          <input type="text" value={inputString} onChange={(e) => setInputString(e.target.value)} placeholder="Test string..." className="bg-slate-800 border border-slate-700 rounded px-3 py-1 text-sm focus:border-blue-500 outline-none w-48" />
          <button onClick={runSimulation} className="bg-blue-600 hover:bg-blue-700 px-4 py-1 rounded text-sm flex items-center gap-2 transition-colors"><Play size={14} /> Run</button>
          <button onClick={clearCanvas} className="bg-red-900/30 hover:bg-red-900/50 border border-red-800/50 text-red-400 px-4 py-1 rounded text-sm transition-colors"><Trash2 size={14} /></button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <aside className="w-72 border-r border-slate-800 bg-slate-900/50 flex flex-col p-4 gap-6 overflow-y-auto">
          <section>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <AlertCircle size={12} /> Machine Status
            </h2>
            <div className="space-y-2">
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-xs">DFA Properties</span>
                {validation.isDFA ? <CheckCircle2 size={14} className="text-green-500" /> : <XCircle size={14} className="text-red-500" />}
              </div>
              <div className="flex items-center justify-between bg-slate-950 p-2 rounded border border-slate-800">
                <span className="text-xs">Is Minimal</span>
                {validation.isMinimal ? <CheckCircle2 size={14} className="text-green-500" /> : <Info size={14} className="text-blue-500" />}
              </div>
            </div>
            {!validation.isDFA && validation.dfaIssues.length > 0 && (
              <div className="mt-2 text-[9px] text-red-400 bg-red-900/10 p-2 rounded border border-red-900/20">
                {validation.dfaIssues.slice(0, 3).map((issue, i) => <div key={i}>• {issue}</div>)}
              </div>
            )}
            {validation.hasUnreachable && <div className="mt-2 text-[9px] text-amber-400 bg-amber-900/10 p-2 rounded border border-amber-900/20">• Unreachable states present</div>}
          </section>

          <section>
            <h2 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Syllabus Guide</h2>
            <div className="space-y-1">
              {lectures.map((l) => (
                <button key={l.id} onClick={() => setActiveLecture(l.id)} className={`w-full text-left p-2 rounded text-[10px] transition-colors ${activeLecture === l.id ? 'bg-blue-600/20 border border-blue-500/30 text-blue-400 font-bold' : 'text-slate-400 hover:bg-slate-800'}`}>
                  {l.title}
                </button>
              ))}
            </div>
          </section>
        </aside>

        <main className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={(nds) => { saveToHistory(); onNodesChange(nds); }}
            onEdgesChange={(eds) => { saveToHistory(); onEdgesChange(eds); }}
            onConnect={onConnect}
            onNodeClick={(e, n) => { saveToHistory(); setNodes(nds => nds.map(node => node.id === n.id ? { ...node, data: { ...node.data, isAccept: !node.data.isAccept } } : node)); }}
            onEdgeClick={(_ , edge) => { saveToHistory(); const label = prompt('Symbols:', edge.label as string); if (label !== null) setEdges(eds => eds.map(e => e.id === edge.id ? { ...e, label } : e)); }}
            onNodeContextMenu={(e, n) => { e.preventDefault(); saveToHistory(); setNodes(nds => nds.map(node => ({ ...node, data: { ...node.data, isStart: node.id === n.id } }))); }}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            defaultEdgeOptions={{ type: 'automaton' }}
            fitView
            className="bg-slate-950"
          >
            <Background color="#1e293b" variant={'dots' as any} />
            <Controls />
            <Panel position="top-right" className="bg-slate-900/80 border border-slate-800 p-3 rounded backdrop-blur-md">
              <h3 className="text-[10px] font-bold text-slate-500 uppercase mb-2">Transition Table</h3>
              <table className="text-[10px]">
                <thead><tr className="text-slate-400"><th className="pr-4 pb-1">q</th>{alphabet.map(s => <th key={s} className="pr-4 pb-1">{s}</th>)}</tr></thead>
                <tbody>
                  {nodes.map(n => (
                    <tr key={n.id} className="border-t border-slate-800/50">
                      <td className="pr-4 py-1 text-blue-400">{n.data.label}{n.data.isAccept ? '*' : ''}</td>
                      {alphabet.map(s => <td key={s} className="pr-4 py-1">{edges.filter(e => e.source === n.id && e.label?.toString().split(',').map(ss => ss.trim()).includes(s)).map(e => nodes.find(nn => nn.id === e.target)?.data.label).join(',') || '-'}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Panel>
            <Panel position="top-left"><button onClick={addState} className="bg-slate-800 border border-slate-700 p-2 rounded hover:bg-slate-700 flex items-center gap-2"><Plus size={16} /> <span className="text-xs">NEW_STATE</span></button></Panel>
            {simulationSteps.length > 0 && (
              <Panel position="bottom-center" className="bg-slate-900 border border-slate-800 p-4 rounded shadow-2xl mb-4 w-96">
                <div className="flex flex-col gap-3">
                  <div className="flex justify-between items-center text-[10px] uppercase tracking-widest text-slate-500 font-bold">Progress {currentStepIndex === simulationSteps.length - 1 && <span className={isAccepted ? 'text-green-400' : 'text-red-400'}>{isAccepted ? 'Accepted' : 'Rejected'}</span>}</div>
                  <div className="flex gap-1 text-lg justify-center"><span className="text-slate-500">{simulationSteps[currentStepIndex]?.consumedInput}</span><span className="bg-blue-500/20 text-blue-400 px-1 rounded animate-pulse">{simulationSteps[currentStepIndex]?.remainingInput[0] || '⌙'}</span><span className="text-slate-700">{simulationSteps[currentStepIndex]?.remainingInput.slice(1)}</span></div>
                  <div className="flex justify-between"><button onClick={() => setCurrentStepIndex(Math.max(0, currentStepIndex - 1))} className="text-xs bg-slate-800 px-3 py-1 rounded">Prev</button><button onClick={() => setCurrentStepIndex(Math.min(simulationSteps.length - 1, currentStepIndex + 1))} className="text-xs bg-blue-600 px-3 py-1 rounded">Next</button></div>
                </div>
              </Panel>
            )}
          </ReactFlow>
        </main>
      </div>
    </div>
  );
}
