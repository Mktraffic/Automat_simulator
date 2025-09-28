// Utilidades para autómatas finitos

/**
 * Convierte un NFA a DFA usando el algoritmo de construcción de subconjuntos
 * @param {Object} nfa - El autómata no determinista
 * @returns {Object} - El autómata determinista equivalente
 */
export const nfaToDfa = (nfa) => {
  const { states, transitions, alphabet, initialState, acceptingStates } = nfa;
  
  if (!initialState) {
    throw new Error('El NFA debe tener un estado inicial');
  }

  // Función para calcular el epsilon-cierre de un conjunto de estados
  const epsilonClosure = (stateSet) => {
    const closure = new Set(stateSet);
    const stack = [...stateSet];
    
    while (stack.length > 0) {
      const currentState = stack.pop();
      
      // Buscar todas las transiciones epsilon desde el estado actual
      for (const transition of transitions.values()) {
        if (transition.from === currentState && transition.symbol === 'ε') {
          if (!closure.has(transition.to)) {
            closure.add(transition.to);
            stack.push(transition.to);
          }
        }
      }
    }
    
    return closure;
  };

  // Función para obtener el conjunto de estados alcanzables con un símbolo
  const move = (stateSet, symbol) => {
    const result = new Set();
    
    for (const state of stateSet) {
      for (const transition of transitions.values()) {
        if (transition.from === state && transition.symbol === symbol) {
          result.add(transition.to);
        }
      }
    }
    
    return result;
  };

  // Inicializar el DFA
  const dfaStates = new Map();
  const dfaTransitions = new Map();
  const dfaAcceptingStates = new Set();
  
  // Estado inicial del DFA es el epsilon-cierre del estado inicial del NFA
  const initialClosure = epsilonClosure([initialState]);
  const initialStateId = Array.from(initialClosure).sort().join(',');
  
  dfaStates.set(initialStateId, {
    id: initialStateId,
    label: `{${Array.from(initialClosure).map(id => states.get(id)?.label || id).join(',')}}`,
    nfaStates: initialClosure,
    isInitial: true,
    isFinal: false,
    x: states.get(initialState)?.x || 100,
    y: states.get(initialState)?.y || 100,
  });

  // Verificar si el estado inicial es de aceptación
  for (const nfaState of initialClosure) {
    if (acceptingStates.has(nfaState)) {
      dfaAcceptingStates.add(initialStateId);
      dfaStates.get(initialStateId).isFinal = true;
      break;
    }
  }

  const dfaInitialState = initialStateId;
  
  // Cola de estados por procesar
  const queue = [initialStateId];
  const processed = new Set();
  
  while (queue.length > 0) {
    const currentDfaStateId = queue.shift();
    if (processed.has(currentDfaStateId)) continue;
    
    processed.add(currentDfaStateId);
    const currentDfaState = dfaStates.get(currentDfaStateId);
    
    // Para cada símbolo del alfabeto (excluyendo epsilon)
    for (const symbol of alphabet) {
      if (symbol === 'ε') continue;
      
      // Calcular el conjunto de estados alcanzables
      const moveResult = move(currentDfaState.nfaStates, symbol);
      if (moveResult.size === 0) continue;
      
      const targetClosure = epsilonClosure([...moveResult]);
      const targetStateId = Array.from(targetClosure).sort().join(',');
      
      // Crear el estado de destino si no existe
      if (!dfaStates.has(targetStateId)) {
        // Calcular posición aproximada para el nuevo estado
        const avgX = Array.from(targetClosure).reduce((sum, id) => sum + (states.get(id)?.x || 100), 0) / targetClosure.size;
        const avgY = Array.from(targetClosure).reduce((sum, id) => sum + (states.get(id)?.y || 100), 0) / targetClosure.size;
        
        dfaStates.set(targetStateId, {
          id: targetStateId,
          label: `{${Array.from(targetClosure).map(id => states.get(id)?.label || id).join(',')}}`,
          nfaStates: targetClosure,
          isInitial: false,
          isFinal: false,
          x: avgX,
          y: avgY,
        });

        // Verificar si es estado de aceptación
        for (const nfaState of targetClosure) {
          if (acceptingStates.has(nfaState)) {
            dfaAcceptingStates.add(targetStateId);
            dfaStates.get(targetStateId).isFinal = true;
            break;
          }
        }
        
        queue.push(targetStateId);
      }
      
      // Crear la transición
      const transitionId = `${currentDfaStateId}-${symbol}-${targetStateId}`;
      dfaTransitions.set(transitionId, {
        id: transitionId,
        from: currentDfaStateId,
        to: targetStateId,
        symbol: symbol,
      });
    }
  }

  return {
    states: dfaStates,
    transitions: dfaTransitions,
    alphabet: new Set([...alphabet].filter(s => s !== 'ε')),
    initialState: dfaInitialState,
    acceptingStates: dfaAcceptingStates,
    type: 'DFA',
  };
};

/**
 * Valida si un autómata es válido
 * @param {Object} automaton - El autómata a validar
 * @returns {Object} - Resultado de la validación
 */
export const validateAutomaton = (automaton) => {
  const errors = [];
  const warnings = [];
  
  const { states, transitions, initialState, acceptingStates, type } = automaton;
  
  // Validar que hay al menos un estado
  if (states.size === 0) {
    errors.push('El autómata debe tener al menos un estado');
  }
  
  // Validar estado inicial
  if (!initialState) {
    errors.push('Debe definir un estado inicial');
  } else if (!states.has(initialState)) {
    errors.push('El estado inicial no existe');
  }
  
  // Validar que hay al menos un estado final
  if (acceptingStates.size === 0) {
    warnings.push('No hay estados finales definidos');
  }
  
  // Validar que todos los estados finales existen
  for (const stateId of acceptingStates) {
    if (!states.has(stateId)) {
      errors.push(`El estado final '${stateId}' no existe`);
    }
  }
  
  // Validar transiciones
  const transitionErrors = [];
  for (const transition of transitions.values()) {
    if (!states.has(transition.from)) {
      transitionErrors.push(`Transición desde estado inexistente: ${transition.from}`);
    }
    if (!states.has(transition.to)) {
      transitionErrors.push(`Transición hacia estado inexistente: ${transition.to}`);
    }
  }
  errors.push(...transitionErrors);
  
  // Validaciones específicas para DFA
  if (type === 'DFA') {
    const determinismErrors = checkDeterminism(automaton);
    errors.push(...determinismErrors);
  }
  
  // Verificar estados inalcanzables
  const reachableStates = getReachableStates(automaton);
  const unreachableStates = [];
  for (const stateId of states.keys()) {
    if (!reachableStates.has(stateId)) {
      unreachableStates.push(stateId);
    }
  }
  if (unreachableStates.length > 0) {
    warnings.push(`Estados inalcanzables: ${unreachableStates.map(id => states.get(id)?.label || id).join(', ')}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings,
  };
};

/**
 * Verifica si un DFA es determinista
 * @param {Object} automaton - El autómata a verificar
 * @returns {Array} - Lista de errores de determinismo
 */
const checkDeterminism = (automaton) => {
  const errors = [];
  const { states, transitions, alphabet } = automaton;
  
  for (const stateId of states.keys()) {
    for (const symbol of alphabet) {
      if (symbol === 'ε') {
        errors.push('Un DFA no puede tener transiciones epsilon');
        continue;
      }
      
      const transitionsFromState = Array.from(transitions.values())
        .filter(t => t.from === stateId && t.symbol === symbol);
      
      if (transitionsFromState.length > 1) {
        errors.push(`Estado '${states.get(stateId)?.label}' tiene múltiples transiciones con símbolo '${symbol}'`);
      }
    }
  }
  
  return errors;
};

/**
 * Obtiene todos los estados alcanzables desde el estado inicial
 * @param {Object} automaton - El autómata
 * @returns {Set} - Conjunto de estados alcanzables
 */
const getReachableStates = (automaton) => {
  const { states, transitions, initialState } = automaton;
  
  if (!initialState || !states.has(initialState)) {
    return new Set();
  }
  
  const visited = new Set();
  const queue = [initialState];
  
  while (queue.length > 0) {
    const currentState = queue.shift();
    if (visited.has(currentState)) continue;
    
    visited.add(currentState);
    
    // Agregar todos los estados alcanzables desde este estado
    for (const transition of transitions.values()) {
      if (transition.from === currentState && !visited.has(transition.to)) {
        queue.push(transition.to);
      }
    }
  }
  
  return visited;
};

/**
 * Simula la ejecución de una cadena en un autómata
 * @param {Object} automaton - El autómata
 * @param {string} input - La cadena de entrada
 * @returns {Object} - Resultado de la simulación
 */
export const simulateString = (automaton, input) => {
  const { states, transitions, initialState, acceptingStates, type } = automaton;
  
  if (!initialState || !states.has(initialState)) {
    return {
      accepted: false,
      error: 'No hay estado inicial definido',
      path: [],
    };
  }
  
  const path = [{ stateId: initialState, symbol: null, step: 0 }];
  let currentStates = new Set([initialState]);
  
  // Para NFA, agregar epsilon-cierre inicial
  if (type === 'NFA') {
    currentStates = epsilonClosureSet(currentStates, transitions);
  }
  
  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    const nextStates = new Set();
    
    // Encontrar todas las transiciones válidas
    for (const stateId of currentStates) {
      for (const transition of transitions.values()) {
        if (transition.from === stateId && transition.symbol === symbol) {
          nextStates.add(transition.to);
        }
      }
    }
    
    if (nextStates.size === 0) {
      return {
        accepted: false,
        error: `No hay transición válida desde estado(s) ${Array.from(currentStates).join(', ')} con símbolo '${symbol}'`,
        path,
      };
    }
    
    // Para NFA, agregar epsilon-cierre
    if (type === 'NFA') {
      currentStates = epsilonClosureSet(nextStates, transitions);
    } else {
      currentStates = nextStates;
    }
    
    // Agregar al camino (para DFA, tomar el primer estado)
    const representativeState = Array.from(currentStates)[0];
    path.push({
      stateId: representativeState,
      symbol,
      step: i + 1,
    });
  }
  
  // Verificar si algún estado actual es de aceptación
  const accepted = Array.from(currentStates).some(stateId => acceptingStates.has(stateId));
  
  return {
    accepted,
    path,
    finalStates: Array.from(currentStates),
  };
};

/**
 * Calcula el epsilon-cierre de un conjunto de estados
 * @param {Set} stateSet - Conjunto de estados
 * @param {Map} transitions - Transiciones del autómata
 * @returns {Set} - Epsilon-cierre
 */
const epsilonClosureSet = (stateSet, transitions) => {
  const closure = new Set(stateSet);
  const stack = [...stateSet];
  
  while (stack.length > 0) {
    const currentState = stack.pop();
    
    for (const transition of transitions.values()) {
      if (transition.from === currentState && transition.symbol === 'ε') {
        if (!closure.has(transition.to)) {
          closure.add(transition.to);
          stack.push(transition.to);
        }
      }
    }
  }
  
  return closure;
};
