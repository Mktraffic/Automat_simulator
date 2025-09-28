import React, { useState, useCallback, useEffect } from 'react';
import { Play, CheckCircle, XCircle, AlertCircle, Zap } from 'lucide-react';
import useAutomatonStore from '../store/automatonStore';
import AutomatonCanvas from './AutomatonCanvas';
import { generateAcceptedStrings, formatStringsForDisplay, getStringStatistics } from '../utils/stringGenerator';

const MultiInputWindow = () => {
  const { automaton } = useAutomatonStore();
  
  // Estado para las entradas múltiples
  const [inputs, setInputs] = useState([{ id: 1, value: '', result: null, error: null }]);
  const [nextId, setNextId] = useState(2);
  const [isRunning, setIsRunning] = useState(false);
  
  // Estado para la generación de cadenas
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStrings, setGeneratedStrings] = useState([]);
  const [showGenerated, setShowGenerated] = useState(false);

  // Función para simular una cadena específica
  const simulateString = useCallback((input) => {
    // Verificar que hay estado inicial
    if (!automaton.initialState) {
      return { accepted: false, error: 'No hay estado inicial definido' };
    }

    // Verificar cadena vacía
    if (input === '') {
      // Para cadena vacía, verificar si el estado inicial es final
      return { 
        accepted: automaton.acceptingStates.has(automaton.initialState),
        path: [automaton.initialState]
      };
    }

    // Verificar que todos los símbolos estén en el alfabeto
    const invalidSymbols = input.split('').filter(symbol => !automaton.alphabet.has(symbol));
    if (invalidSymbols.length > 0) {
      return { 
        accepted: false, 
        error: `Símbolos no válidos: ${[...new Set(invalidSymbols)].join(', ')}` 
      };
    }

    // Simular la cadena
    let currentState = automaton.initialState;
    const path = [currentState];

    for (let i = 0; i < input.length; i++) {
      const symbol = input[i];
      
      // Buscar transiciones válidas desde el estado actual con el símbolo actual
      const validTransitions = Array.from(automaton.transitions.values())
        .filter(t => t.from === currentState && t.symbol === symbol);

      if (validTransitions.length === 0) {
        return { 
          accepted: false, 
          error: `No hay transición desde ${automaton.states.get(currentState)?.label} con símbolo '${symbol}'`,
          path 
        };
      }

      // Para DFA, tomar la primera transición válida
      const nextTransition = validTransitions[0];
      currentState = nextTransition.to;
      path.push(currentState);
    }

    // Verificar si el estado final es de aceptación
    const accepted = automaton.acceptingStates.has(currentState);
    
    return { accepted, path };
  }, [automaton]);

  // Agregar una nueva entrada
  const addInput = () => {
    setInputs(prev => [...prev, { id: nextId, value: '', result: null, error: null }]);
    setNextId(prev => prev + 1);
  };

  // Actualizar el valor de una entrada
  const updateInput = (id, value) => {
    setInputs(prev => prev.map(input => 
      input.id === id ? { ...input, value, result: null, error: null } : input
    ));
  };

  // Manejar Enter para agregar nueva fila
  const handleKeyPress = (e, id) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      
      // Agregar nueva fila siempre que se presione Enter
      addInput();
      
      // Focus en la nueva entrada después de un breve delay
      setTimeout(() => {
        const newInput = document.querySelector(`input[data-id="${nextId}"]`);
        if (newInput) {
          newInput.focus();
        }
      }, 50);
    }
  };

  // Ejecutar todas las cadenas
  const runAllInputs = async () => {
    setIsRunning(true);
    
    // Simular cada entrada una por una con un pequeño delay para efecto visual
    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i];
      if (input.value.trim() !== '') {
        const result = simulateString(input.value);
        
        setInputs(prev => prev.map(inp => 
          inp.id === input.id 
            ? { ...inp, result: result.accepted ? 'accepted' : 'rejected', error: result.error || null }
            : inp
        ));
        
        // Pequeño delay para efecto visual
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }
    
    setIsRunning(false);
  };

  // Limpiar todos los resultados
  const clearResults = () => {
    setInputs(prev => prev.map(input => ({ ...input, result: null, error: null })));
    setShowGenerated(false);
    setGeneratedStrings([]);
  };

  // Generar cadenas aceptadas automáticamente
  const generateStrings = async () => {
    if (!automaton.initialState) {
      alert('No hay estado inicial definido');
      return;
    }

    if (automaton.acceptingStates.size === 0) {
      alert('No hay estados finales definidos');
      return;
    }

    if (automaton.alphabet.size === 0) {
      alert('No hay símbolos en el alfabeto');
      return;
    }

    setIsGenerating(true);
    setShowGenerated(false);

    try {
      // Simular delay para mostrar el estado de carga
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Generar las primeras 10 cadenas aceptadas
      const strings = generateAcceptedStrings(automaton, 10, 8);
      const formattedStrings = formatStringsForDisplay(strings);
      
      setGeneratedStrings(formattedStrings);
      setShowGenerated(true);
    } catch (error) {
      alert(`Error al generar cadenas: ${error.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Cargar cadenas generadas en la tabla
  const loadGeneratedStrings = () => {
    if (generatedStrings.length === 0) return;

    // Filtrar entradas vacías
    const nonEmptyInputs = inputs.filter(input => input.value.trim() !== '');
    
    const newInputs = generatedStrings.map((strObj, index) => ({
      id: nextId + index,
      value: strObj.originalValue,
      result: null,
      error: null
    }));
    
    // Si no hay entradas no vacías, agregar una entrada vacía al final
    const finalInputs = nonEmptyInputs.length > 0 
      ? [...nonEmptyInputs, ...newInputs, { id: nextId + generatedStrings.length, value: '', result: null, error: null }]
      : [...newInputs, { id: nextId + generatedStrings.length, value: '', result: null, error: null }];
    
    setInputs(finalInputs);
    setNextId(prev => prev + generatedStrings.length + 1);
    setShowGenerated(false);
  };

  // Limpiar tabla completamente
  const clearTable = () => {
    setInputs([{ id: 1, value: '', result: null, error: null }]);
    setNextId(2);
    setShowGenerated(false);
    setGeneratedStrings([]);
  };

  const getResultIcon = (result, error) => {
    if (error) return <AlertCircle className="text-orange-500" size={16} />;
    if (result === 'accepted') return <CheckCircle className="text-green-500" size={16} />;
    if (result === 'rejected') return <XCircle className="text-red-500" size={16} />;
    return null;
  };

  const getResultText = (result, error) => {
    if (error) return 'Error';
    if (result === 'accepted') return 'Accept';
    if (result === 'rejected') return 'Reject';
    return '';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 rounded-t-lg">
          <h1 className="text-2xl font-bold">Multiple Run</h1>
        </div>

        {/* Contenido */}
        <div className="flex">
          {/* Panel izquierdo - Canvas del Automaton */}
          <div className="w-1/2 p-6 border-r border-gray-300">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Automata</h2>
            <div className="flex items-center justify-center bg-gray-50 rounded-lg border-2 border-gray-300 p-4" style={{minHeight: '400px'}}>
              <AutomatonCanvas />
            </div>
          </div>

          {/* Panel derecho - Tabla de simulación */}
          <div className="w-1/2 p-6">
            {/* Controles superiores */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-800">Tabla de entradas</h2>
              
              <div className="flex items-center space-x-3">
                <button
                  onClick={generateStrings}
                  disabled={isGenerating || !automaton.initialState || automaton.acceptingStates.size === 0}
                  className="px-4 py-2 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors font-medium"
                  title="Genera automáticamente las primeras 10 cadenas aceptadas por el autómata, ordenadas por longitud"
                >
                  <Zap size={16} />
                  <span>{isGenerating ? 'Generando...' : 'Generar cadenas'}</span>
                </button>
                
                <button
                  onClick={clearResults}
                  className="px-4 py-2 text-sm border-2 border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium"
                  disabled={isRunning}
                >
                  Limpiar resultados
                </button>

                <button
                  onClick={clearTable}
                  className="px-4 py-2 text-sm border-2 border-red-300 text-red-700 rounded-md hover:bg-red-50 transition-colors font-medium"
                  disabled={isRunning}
                >
                  Limpiar tabla
                </button>
                
                <button
                  onClick={runAllInputs}
                  disabled={isRunning || !automaton.initialState || inputs.every(i => !i.value.trim())}
                  className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2 transition-colors font-medium"
                >
                  <Play size={18} />
                  <span>{isRunning ? 'Ejecutando...' : 'Ejecutar entradas'}</span>
                </button>
              </div>
            </div>

            {/* Información del alfabeto */}
            <div className="mb-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
              <p className="text-sm text-blue-800 font-medium">
                <span className="font-bold">Alfabeto:</span> {
                  automaton.alphabet.size > 0 
                    ? Array.from(automaton.alphabet).join(', ') 
                    : 'Construido automáticamente'
                }
              </p>
              {!automaton.initialState && (
                <p className="text-sm text-red-700 mt-2 font-bold">
                  ⚠️ No se ha establecito un estado inicial
                </p>
              )}
            </div>

            {/* Sección de cadenas generadas */}
            {showGenerated && generatedStrings.length > 0 && (
              <div className="mb-4 p-4 bg-purple-50 rounded-lg border-2 border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-purple-800">
                    Cadenas generadas ({generatedStrings.length})
                  </h3>
                  <button
                    onClick={loadGeneratedStrings}
                    className="px-3 py-1 text-sm bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors font-medium"
                  >
                    Cargar en tabla
                  </button>
                </div>
                
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {generatedStrings.map((strObj) => (
                    <div
                      key={strObj.id}
                      className="px-3 py-2 bg-white border border-purple-300 rounded text-center font-mono text-sm"
                      title={`Longitud: ${strObj.length}`}
                    >
                      {strObj.value}
                    </div>
                  ))}
                </div>
                
                <p className="text-xs text-purple-700 font-medium">
                  Primeras {generatedStrings.length} cadenas aceptadas por el autómata, ordenadas por longitud
                </p>
              </div>
            )}

            {showGenerated && generatedStrings.length === 0 && (
              <div className="mb-4 p-4 bg-yellow-50 rounded-lg border-2 border-yellow-200">
                <p className="text-sm text-yellow-800 font-medium">
                  ⚠️ No se encontraron cadenas aceptadas en las longitudes analizadas (hasta 8 caracteres)
                </p>
              </div>
            )}

            {/* Tabla de entradas y resultados */}
            <div className="border-2 border-gray-400 rounded-lg overflow-hidden bg-white mb-4">
              {/* Encabezados */}
              <div className="grid grid-cols-2 bg-gray-200 border-b-2 border-gray-400">
                <div className="px-4 py-3 text-sm font-bold text-gray-900 border-r-2 border-gray-400 text-center">
                  Entrada
                </div>
                <div className="px-4 py-3 text-sm font-bold text-gray-900 text-center">
                  Resultado
                </div>
              </div>

              {/* Filas de entrada */}
              <div style={{maxHeight: '300px', overflowY: 'auto'}}>
                {inputs.map((input, index) => (
                  <div 
                    key={input.id} 
                    className={`grid grid-cols-2 border-b border-gray-300 hover:bg-blue-50 transition-colors ${
                      isRunning && input.value.trim() ? 'animate-pulse' : ''
                    } ${input.result === 'accepted' ? 'bg-green-100' : 
                         input.result === 'rejected' || input.error ? 'bg-red-100' : 
                         'bg-white'}`}
                  >
                    {/* Campo de entrada */}
                    <div className="px-4 py-3 border-r border-gray-300">
                      <input
                        type="text"
                        data-id={input.id}
                        value={input.value}
                        onChange={(e) => updateInput(input.id, e.target.value)}
                        onKeyPress={(e) => handleKeyPress(e, input.id)}
                        disabled={isRunning}
                        className="w-full px-3 py-2 border border-gray-400 rounded text-sm font-mono focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="Enter string..."
                        autoFocus={index === 0}
                      />
                    </div>

                    {/* Resultado */}
                    <div className="px-4 py-3 flex items-center justify-center">
                      <div className="flex items-center space-x-2">
                        {getResultIcon(input.result, input.error)}
                        <span className={`font-bold text-sm ${
                          input.error ? 'text-orange-700' :
                          input.result === 'accepted' ? 'text-green-700' :
                          input.result === 'rejected' ? 'text-red-700' :
                          'text-gray-500'
                        }`}>
                          {getResultText(input.result, input.error)}
                        </span>
                      </div>
                      {input.error && (
                        <div className="ml-2" title={input.error}>
                          <AlertCircle size={16} className="text-orange-500" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Estadísticas */}
            <div className="grid grid-cols-3 gap-4 text-center mb-4">
              <div className="bg-gray-100 p-3 rounded-lg border-2 border-gray-300">
                <p className="text-xs text-gray-700 font-bold">Total</p>
                <p className="text-2xl font-bold text-gray-900">
                  {inputs.filter(i => i.value.trim()).length}
                </p>
              </div>
              
              <div className="bg-green-100 p-3 rounded-lg border-2 border-green-300">
                <p className="text-xs text-green-700 font-bold">Accept</p>
                <p className="text-2xl font-bold text-green-800">
                  {inputs.filter(i => i.result === 'accepted').length}
                </p>
              </div>
              
              <div className="bg-red-100 p-3 rounded-lg border-2 border-red-300">
                <p className="text-xs text-red-700 font-bold">Reject</p>
                <p className="text-2xl font-bold text-red-800">
                  {inputs.filter(i => i.result === 'rejected' || i.error).length}
                </p>
              </div>
            </div>

            {/* Instrucciones y ayuda */}
            <div className="space-y-2">
              <div className="text-xs text-gray-600 text-center font-medium">
                Presiona <kbd className="px-2 py-1 bg-gray-200 rounded font-mono">Enter</kbd> para añadir una nueva fila
              </div>
              
              <div className="text-xs text-gray-500 text-center">
                <strong>Tip:</strong> Usa "Generar cadenas" para obtener automáticamente las primeras 10 cadenas aceptadas por el autómata
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MultiInputWindow;