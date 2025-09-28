/**
 * Utilidades para la generación de cadenas del lenguaje de un autómata
 */

/**
 * Genera las primeras N cadenas aceptadas por un autómata finito determinista
 * @param {Object} automaton - El autómata
 * @param {number} maxStrings - Número máximo de cadenas a generar (por defecto 10)
 * @param {number} maxLength - Longitud máxima de cadenas a considerar (por defecto 10)
 * @returns {Array} - Array de cadenas aceptadas ordenadas por longitud
 */
export const generateAcceptedStrings = (automaton, maxStrings = 10, maxLength = 10) => {
  const { states, transitions, initialState, acceptingStates, alphabet } = automaton;
  
  // Validaciones básicas
  if (!initialState || !states.has(initialState)) {
    throw new Error('No hay estado inicial definido');
  }
  
  if (acceptingStates.size === 0) {
    throw new Error('No hay estados finales definidos');
  }
  
  if (alphabet.size === 0) {
    throw new Error('No hay símbolos en el alfabeto');
  }
  
  const acceptedStrings = [];
  const alphabetArray = Array.from(alphabet).sort(); // Ordenar alfabeto para consistencia
  
  // Verificar si la cadena vacía es aceptada
  if (acceptingStates.has(initialState)) {
    acceptedStrings.push('');
    if (acceptedStrings.length >= maxStrings) {
      return acceptedStrings;
    }
  }
  
  // Generar cadenas por longitud, de menor a mayor, usando generador iterativo para mejor rendimiento
  for (let length = 1; length <= maxLength && acceptedStrings.length < maxStrings; length++) {
    // Usar generador para evitar crear todas las cadenas en memoria
    const stringGenerator = generateStringsOfLengthIterative(alphabetArray, length);
    
    for (const string of stringGenerator) {
      if (acceptedStrings.length >= maxStrings) break;
      
      if (isStringAccepted(automaton, string)) {
        acceptedStrings.push(string);
      }
    }
  }
  
  return acceptedStrings;
};

/**
 * Genera todas las cadenas posibles de una longitud específica usando un generador iterativo
 * @param {Array} alphabet - Array con los símbolos del alfabeto
 * @param {number} length - Longitud de las cadenas a generar
 * @returns {Generator} - Generador de cadenas de la longitud especificada
 */
function* generateStringsOfLengthIterative(alphabet, length) {
  if (length === 0) {
    yield '';
    return;
  }
  
  if (length === 1) {
    for (const symbol of alphabet) {
      yield symbol;
    }
    return;
  }
  
  const totalCombinations = Math.pow(alphabet.length, length);
  
  for (let i = 0; i < totalCombinations; i++) {
    let string = '';
    let temp = i;
    
    for (let pos = 0; pos < length; pos++) {
      const symbolIndex = temp % alphabet.length;
      string = alphabet[symbolIndex] + string;
      temp = Math.floor(temp / alphabet.length);
    }
    
    yield string;
  }
}

/**
 * Genera todas las cadenas posibles de una longitud específica
 * @param {Array} alphabet - Array con los símbolos del alfabeto
 * @param {number} length - Longitud de las cadenas a generar
 * @returns {Array} - Array de cadenas de la longitud especificada
 */
const generateStringsOfLength = (alphabet, length) => {
  return Array.from(generateStringsOfLengthIterative(alphabet, length));
};

/**
 * Verifica si una cadena es aceptada por el autómata
 * @param {Object} automaton - El autómata
 * @param {string} input - La cadena a verificar
 * @returns {boolean} - true si la cadena es aceptada, false en caso contrario
 */
const isStringAccepted = (automaton, input) => {
  const { states, transitions, initialState, acceptingStates } = automaton;
  
  let currentState = initialState;
  
  // Procesar cada símbolo de la cadena
  for (let i = 0; i < input.length; i++) {
    const symbol = input[i];
    
    // Buscar transición válida desde el estado actual con el símbolo actual
    const validTransitions = Array.from(transitions.values())
      .filter(t => t.from === currentState && t.symbol === symbol);
    
    if (validTransitions.length === 0) {
      return false; // No hay transición válida
    }
    
    // Para DFA, tomar la primera (y única) transición válida
    currentState = validTransitions[0].to;
  }
  
  // Verificar si el estado final es de aceptación
  return acceptingStates.has(currentState);
};

/**
 * Genera estadísticas sobre las cadenas generadas
 * @param {Array} strings - Array de cadenas generadas
 * @returns {Object} - Objeto con estadísticas
 */
export const getStringStatistics = (strings) => {
  if (strings.length === 0) {
    return {
      total: 0,
      byLength: {},
      minLength: 0,
      maxLength: 0,
      averageLength: 0,
    };
  }
  
  const byLength = {};
  let totalLength = 0;
  
  strings.forEach(string => {
    const length = string.length;
    totalLength += length;
    
    if (!byLength[length]) {
      byLength[length] = [];
    }
    byLength[length].push(string);
  });
  
  const lengths = strings.map(s => s.length);
  const minLength = Math.min(...lengths);
  const maxLength = Math.max(...lengths);
  const averageLength = totalLength / strings.length;
  
  return {
    total: strings.length,
    byLength,
    minLength,
    maxLength,
    averageLength: parseFloat(averageLength.toFixed(2)),
  };
};

/**
 * Formatea las cadenas para mostrarlas en la interfaz
 * @param {Array} strings - Array de cadenas
 * @returns {Array} - Array de objetos con información de las cadenas
 */
export const formatStringsForDisplay = (strings) => {
  return strings.map((string, index) => ({
    id: index + 1,
    value: string === '' ? 'ε' : string,
    originalValue: string,
    length: string.length,
  }));
};
