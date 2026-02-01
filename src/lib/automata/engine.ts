import { Automaton, StateId, SimulationStep } from './types';

export const EPSILON = 'ε';

export class AutomataEngine {
  static getNextStates(
    automaton: Automaton,
    currentStates: StateId[],
    symbol: string
  ): StateId[] {
    const nextStates = new Set<StateId>();

    for (const stateId of currentStates) {
      const transitions = automaton.transitions.filter(
        (t) => t.from === stateId && t.symbols.includes(symbol)
      );
      transitions.forEach((t) => nextStates.add(t.to));
    }

    // After moving with a symbol, we must also include all states reachable via epsilon transitions
    return this.epsilonClosure(automaton, Array.from(nextStates));
  }

  static epsilonClosure(automaton: Automaton, states: StateId[]): StateId[] {
    const closure = new Set<StateId>(states);
    const stack = [...states];

    while (stack.length > 0) {
      const stateId = stack.pop()!;
      const epsilonTransitions = automaton.transitions.filter(
        (t) => t.from === stateId && t.symbols.includes(EPSILON)
      );

      for (const t of epsilonTransitions) {
        if (!closure.has(t.to)) {
          closure.add(t.to);
          stack.push(t.to);
        }
      }
    }

    return Array.from(closure);
  }

  static simulate(automaton: Automaton, input: string): SimulationStep[] {
    const steps: SimulationStep[] = [];
    
    // Find start state(s)
    let currentStates = automaton.states
      .filter((s) => s.isStart)
      .map((s) => s.id);
    
    // Apply initial epsilon closure
    currentStates = this.epsilonClosure(automaton, currentStates);

    steps.push({
      currentStateIds: currentStates,
      remainingInput: input,
      consumedInput: '',
    });

    let consumed = '';
    let remaining = input;

    for (let i = 0; i < input.length; i++) {
      const symbol = input[i];
      currentStates = this.getNextStates(automaton, currentStates, symbol);
      consumed += symbol;
      remaining = input.slice(i + 1);

      steps.push({
        currentStateIds: currentStates,
        remainingInput: remaining,
        consumedInput: consumed,
        symbol,
      });

      if (currentStates.length === 0) break;
    }

    return steps;
  }

  static isAccepted(automaton: Automaton, lastStep: SimulationStep): boolean {
    const acceptStateIds = new Set(
      automaton.states.filter((s) => s.isAccept).map((s) => s.id)
    );
    return lastStep.currentStateIds.some((id) => acceptStateIds.has(id)) && lastStep.remainingInput === '';
  }
}
