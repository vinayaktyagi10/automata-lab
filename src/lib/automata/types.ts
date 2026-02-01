export type StateId = string;

export interface AutomatonState {
  id: StateId;
  label: string;
  isStart: boolean;
  isAccept: boolean;
  x?: number;
  y?: number;
}

export interface Transition {
  id: string;
  from: StateId;
  to: StateId;
  symbols: string[]; // Array of symbols like ['a', 'b'] or ['ε']
}

export interface Automaton {
  type: 'DFA' | 'NFA';
  states: AutomatonState[];
  transitions: Transition[];
  alphabet: string[];
}

export interface SimulationStep {
  currentStateIds: StateId[];
  remainingInput: string;
  consumedInput: string;
  symbol?: string;
}
