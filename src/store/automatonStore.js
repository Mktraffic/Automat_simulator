import { create } from 'zustand';

// Función helper para reconstruir alfabeto dinámicamente desde las transiciones
const buildAlphabetFromTransitions = (transitions) => {
  const alphabet = new Set();
  for (const transition of transitions.values()) {
    if (transition.symbol && transition.symbol !== 'ε') {
      alphabet.add(transition.symbol);
    }
  }
  return alphabet;
};

const useAutomatonStore = create((set, get) => ({
  // Estado del autómata
  automaton: {
    states: new Map(), // Map<id, StateNode>
    transitions: new Map(), // Map<id, Transition>
    alphabet: new Set(), // Símbolos del alfabeto (construido dinámicamente)
    initialState: null, // id del estado inicial
    acceptingStates: new Set(), // Set de ids de estados finales
    type: 'DFA', // 'DFA' o 'NFA'
  },
  
  // Estado de la interfaz
  selectedTool: 'select', // 'select', 'state', 'transition', 'delete'
  selectedStateId: null,
  selectedTransitionId: null,
  isSimulating: false,
  simulationStep: 0,
  simulationPath: [],
  currentInput: '',
  simulationHistory: [],
  
  // Acciones para manejar estados
  addState: (id, x, y) => set((state) => {
    const newState = {
      id,
      x,
      y,
      label: `q${state.automaton.states.size}`,
      isInitial: state.automaton.states.size === 0, // El primer estado es inicial por defecto
      isFinal: false,
    };
    
    const newStates = new Map(state.automaton.states);
    newStates.set(id, newState);
    
    return {
      automaton: {
        ...state.automaton,
        states: newStates,
        initialState: newState.isInitial ? id : state.automaton.initialState,
      }
    };
  }),
  
  updateState: (id, updates) => set((state) => {
    console.log('Updating state:', id, 'with updates:', updates);
    const newStates = new Map(state.automaton.states);
    const currentState = newStates.get(id);
    if (!currentState) {
      return state;
    }
    
    newStates.set(id, { ...currentState, ...updates });
    
    let newAutomaton = { ...state.automaton, states: newStates };
    
    // Actualizar estado inicial si cambió
    if (updates.isInitial !== undefined) {
      if (updates.isInitial) {
        // Remover isInitial de otros estados
        for (const [stateId, stateData] of newStates) {
          if (stateId !== id && stateData.isInitial) {
            newStates.set(stateId, { ...stateData, isInitial: false });
          }
        }
        newAutomaton.initialState = id;
      } else if (state.automaton.initialState === id) {
        newAutomaton.initialState = null;
      }
    }
    
    // Actualizar estados finales
    if (updates.isFinal !== undefined) {
      const newAcceptingStates = new Set(state.automaton.acceptingStates);
      if (updates.isFinal) {
        newAcceptingStates.add(id);
      } else {
        newAcceptingStates.delete(id);
      }
      newAutomaton.acceptingStates = newAcceptingStates;
    }
    
    return { automaton: newAutomaton };
  }),
  
  deleteState: (id) => set((state) => {
    const newStates = new Map(state.automaton.states);
    const newTransitions = new Map(state.automaton.transitions);
    const newAcceptingStates = new Set(state.automaton.acceptingStates);
    
    // Verificar que el estado existe
    if (!newStates.has(id)) {
      return state;
    }
    
    newStates.delete(id);
    newAcceptingStates.delete(id);
    
    // Eliminar transiciones relacionadas
    let deletedTransitions = 0;
    for (const [transId, transition] of newTransitions) {
      if (transition.from === id || transition.to === id) {
        newTransitions.delete(transId);
        deletedTransitions++;
      }
    }
    
    // Reconstruir alfabeto dinámicamente después de eliminar transiciones
    const newAlphabet = buildAlphabetFromTransitions(newTransitions);
    
    return {
      automaton: {
        ...state.automaton,
        states: newStates,
        transitions: newTransitions,
        acceptingStates: newAcceptingStates,
        alphabet: newAlphabet,
        initialState: state.automaton.initialState === id ? null : state.automaton.initialState,
      },
      selectedStateId: state.selectedStateId === id ? null : state.selectedStateId,
    };
  }),
  
  // Acciones para manejar transiciones
  addTransition: (id, from, to, symbol) => set((state) => {
    const newTransitions = new Map(state.automaton.transitions);
    const transitionSymbol = symbol || 'ε';
    const newTransition = { id, from, to, symbol: transitionSymbol };
    newTransitions.set(id, newTransition);
    
    // Reconstruir alfabeto dinámicamente desde todas las transiciones
    const newAlphabet = buildAlphabetFromTransitions(newTransitions);

    return {
      automaton: {
        ...state.automaton,
        transitions: newTransitions,
        alphabet: newAlphabet,
      }
    };
  }),
  
  updateTransition: (id, updates) => set((state) => {
    const newTransitions = new Map(state.automaton.transitions);
    const currentTransition = newTransitions.get(id);
    if (currentTransition) {
      newTransitions.set(id, { ...currentTransition, ...updates });
      
      // Reconstruir alfabeto dinámicamente
      const newAlphabet = buildAlphabetFromTransitions(newTransitions);
      
      return {
        automaton: {
          ...state.automaton,
          transitions: newTransitions,
          alphabet: newAlphabet,
        }
      };
    }
    return state;
  }),
  
  deleteTransition: (id) => set((state) => {    
    const newTransitions = new Map(state.automaton.transitions);
    
    if (!newTransitions.has(id)) {      
      return state;
    }
    
    newTransitions.delete(id);    
    
    // Reconstruir alfabeto dinámicamente después de eliminar transición
    const newAlphabet = buildAlphabetFromTransitions(newTransitions);
    
    return {
      automaton: {
        ...state.automaton,
        transitions: newTransitions,
        alphabet: newAlphabet,
      },
      selectedTransitionId: state.selectedTransitionId === id ? null : state.selectedTransitionId,
    };
  }),
  
  // Acciones para la interfaz
  setSelectedTool: (tool) => {    
    set({ selectedTool: tool });
  },
  setSelectedState: (id) => {    
    set({ selectedStateId: id });
  },
  setSelectedTransition: (id) => {    
    set({ selectedTransitionId: id });
  },
  setAutomatonType: (type) => set((state) => ({
    automaton: { ...state.automaton, type }
  })),
  
  // Simulación
  setSimulationInput: (input) => set({ currentInput: input }),
  
  startSimulation: () => {
    const state = get();
    if (!state.automaton.initialState || !state.currentInput.trim()) return;
    
    set({
      isSimulating: true,
      simulationStep: 0,
      simulationPath: [{ stateId: state.automaton.initialState, symbol: null, step: 0 }],
      simulationHistory: [],
    });
  },
  
  stepSimulation: () => {
    const state = get();
    if (!state.isSimulating) return;
    
    const { automaton, currentInput, simulationStep, simulationPath } = state;
    
    if (simulationStep >= currentInput.length) {
      // Simulación completada
      const currentState = simulationPath[simulationPath.length - 1];
      const accepted = automaton.acceptingStates.has(currentState.stateId);
      
      set({
        isSimulating: false,
        simulationHistory: [...state.simulationHistory, {
          input: currentInput,
          accepted,
          path: simulationPath,
          timestamp: new Date().toLocaleTimeString(),
        }]
      });
      return;
    }
    
    const currentSymbol = currentInput[simulationStep];
    const currentStateId = simulationPath[simulationPath.length - 1].stateId;
    
    // Encontrar transiciones válidas
    const validTransitions = Array.from(automaton.transitions.values())
      .filter(t => t.from === currentStateId && (t.symbol === currentSymbol || t.symbol === 'ε'));
    
    if (validTransitions.length === 0) {
      // No hay transiciones válidas - cadena rechazada
      set({
        isSimulating: false,
        simulationHistory: [...state.simulationHistory, {
          input: currentInput,
          accepted: false,
          path: simulationPath,
          timestamp: new Date().toLocaleTimeString(),
          error: 'No transition found',
        }]
      });
      return;
    }
    
    // Para DFA, tomar la primera transición válida
    // Para NFA, aquí se podría implementar exploración de múltiples caminos
    const nextTransition = validTransitions[0];
    const nextPath = [...simulationPath, {
      stateId: nextTransition.to,
      symbol: currentSymbol,
      step: simulationStep + 1,
      transitionId: nextTransition.id,
    }];
    
    set({
      simulationStep: simulationStep + 1,
      simulationPath: nextPath,
    });
  },
  
  resetSimulation: () => set({
    isSimulating: false,
    simulationStep: 0,
    simulationPath: [],
    currentInput: '',
  }),

  clearAutomaton: () => set({
    automaton: {
      states: new Map(),
      transitions: new Map(),
      alphabet: new Set(), // Alfabeto vacío - se construirá dinámicamente
      initialState: null,
      acceptingStates: new Set(),
      type: 'DFA',
    },
    selectedStateId: null,
    selectedTransitionId: null,
    isSimulating: false,
    simulationStep: 0,
    simulationPath: [],
    currentInput: '',
  }),
}));

export default useAutomatonStore;
