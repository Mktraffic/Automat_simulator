import React, { useState, useCallback, useEffect } from 'react';
import { Play, Pause, RotateCcw, SkipForward, ChevronRight, CheckCircle, XCircle, AlertCircle, Clock } from 'lucide-react';
import useAutomatonStore from '../store/automatonStore';
import AutomatonCanvas from './AutomatonCanvas';

const StepByStepSimulator = () => {
  const { automaton } = useAutomatonStore();
  
  // Estado de la simulación
  const [inputString, setInputString] = useState('');
  const [currentStep, setCurrentStep] = useState(0);
  const [simulationState, setSimulationState] = useState('idle'); // 'idle', 'running', 'completed', 'rejected'
  const [currentStateId, setCurrentStateId] = useState(null);
  const [simulationPath, setSimulationPath] = useState([]);
  const [transitionHistory, setTransitionHistory] = useState([]);
  const [error, setError] = useState(null);
  const [isAutoPlay, setIsAutoPlay] = useState(false);
  const [autoPlaySpeed, setAutoPlaySpeed] = useState(1000);

  // Auto-play effect
  useEffect(() => {
    let interval;
    if (isAutoPlay && simulationState === 'running') {
      interval = setInterval(() => {
        nextStep();
      }, autoPlaySpeed);
    }
    return () => clearInterval(interval);
  }, [isAutoPlay, simulationState, autoPlaySpeed, currentStep]);

  // Función para simular un paso
  const simulateStep = useCallback((step, currentState, input) => {
    if (step >= input.length) {
      // Simulación completada - verificar si el estado actual es de aceptación
      const accepted = automaton.acceptingStates.has(currentState);
      return {
        completed: true,
        accepted,
        nextState: currentState,
        error: null
      };
    }

    const symbol = input[step];
    
    // Buscar transiciones válidas desde el estado actual con el símbolo actual
    const validTransitions = Array.from(automaton.transitions.values())
      .filter(t => t.from === currentState && t.symbol === symbol);

    if (validTransitions.length === 0) {
      return {
        completed: true,
        accepted: false,
        nextState: currentState,
        error: `No hay transición desde ${automaton.states.get(currentState)?.label} con símbolo '${symbol}'`
      };
    }

    // Para DFA, tomar la primera transición válida
    const transition = validTransitions[0];
    return {
      completed: false,
      accepted: false,
      nextState: transition.to,
      transition,
      error: null
    };
  }, [automaton]);

  // Iniciar simulación
  const startSimulation = useCallback(() => {
    if (!automaton.initialState) {
      setError('No hay estado inicial definido');
      return;
    }

    if (inputString.trim() === '') {
      setError('Ingrese una cadena para simular');
      return;
    }

    // Verificar símbolos válidos
    const invalidSymbols = inputString.split('').filter(symbol => !automaton.alphabet.has(symbol));
    if (invalidSymbols.length > 0) {
      setError(`Símbolos no válidos: ${[...new Set(invalidSymbols)].join(', ')}`);
      return;
    }

    setError(null);
    setCurrentStep(0);
    setCurrentStateId(automaton.initialState);
    setSimulationState('running');
    setSimulationPath([{
      step: 0,
      stateId: automaton.initialState,
      symbol: null,
      stateName: automaton.states.get(automaton.initialState)?.label
    }]);
    setTransitionHistory([]);
  }, [automaton, inputString]);

  // Siguiente paso
  const nextStep = useCallback(() => {
    if (simulationState !== 'running') return;
    
    const result = simulateStep(currentStep, currentStateId, inputString);
    
    if (result.error) {
      setError(result.error);
      setSimulationState('rejected');
      setIsAutoPlay(false);
      return;
    }

    if (result.completed) {
      setSimulationState(result.accepted ? 'completed' : 'rejected');
      setIsAutoPlay(false);
      
      // Agregar el paso final
      setSimulationPath(prev => [...prev, {
        step: currentStep + 1,
        stateId: result.nextState,
        symbol: 'END',
        stateName: automaton.states.get(result.nextState)?.label,
        isFinal: true
      }]);
      
      return;
    }

    // Agregar la transición al historial
    const transition = result.transition;
    setTransitionHistory(prev => [...prev, {
      step: currentStep,
      from: automaton.states.get(transition.from)?.label,
      to: automaton.states.get(transition.to)?.label,
      symbol: transition.symbol,
      transitionId: transition.id
    }]);

    // Actualizar estado y path
    setCurrentStateId(result.nextState);
    setCurrentStep(prev => prev + 1);
    setSimulationPath(prev => [...prev, {
      step: currentStep + 1,
      stateId: result.nextState,
      symbol: inputString[currentStep],
      stateName: automaton.states.get(result.nextState)?.label
    }]);
  }, [simulationState, currentStep, currentStateId, inputString, simulateStep, automaton]);

  // Reset simulación
  const resetSimulation = useCallback(() => {
    setCurrentStep(0);
    setCurrentStateId(null);
    setSimulationState('idle');
    setSimulationPath([]);
    setTransitionHistory([]);
    setError(null);
    setIsAutoPlay(false);
  }, []);

  // Toggle auto-play
  const toggleAutoPlay = () => {
    setIsAutoPlay(prev => !prev);
  };

  // Obtener el símbolo actual siendo procesado
  const getCurrentSymbol = () => {
    if (currentStep === 0 || currentStep >= inputString.length) return null;
    return inputString[currentStep - 1];
  };

  // Obtener el próximo símbolo a procesar
  const getNextSymbol = () => {
    if (currentStep >= inputString.length) return null;
    return inputString[currentStep];
  };

  const getStatusColor = () => {
    switch (simulationState) {
      case 'completed': return 'text-green-600';
      case 'rejected': return 'text-red-600';
      case 'running': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  };

  const getStatusText = () => {
    switch (simulationState) {
      case 'completed': return 'Cadena Aceptada';
      case 'rejected': return 'Cadena Rechazada';
      case 'running': return 'Simulando...';
      default: return 'Listo para simular';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto bg-white rounded-lg shadow-lg">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 rounded-t-lg">
          <h1 className="text-2xl font-bold">Step-by-Step Simulator</h1>
          <p className="text-blue-200 text-sm mt-1">Simula cadenas paso a paso visualizando cada transición</p>
        </div>

        {/* Contenido */}
        <div className="flex">
          {/* Panel izquierdo - Canvas del Automaton */}
          <div className="w-1/2 p-6 border-r border-gray-300">
            <h2 className="text-xl font-bold text-gray-800 mb-4">Automata</h2>
            <div className="flex items-center justify-center bg-gray-50 rounded-lg border-2 border-gray-300 p-4" style={{minHeight: '400px'}}>
              <AutomatonCanvas />
            </div>
            
            {/* Estado actual */}
            {simulationState !== 'idle' && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border-2 border-blue-200">
                <h3 className="text-lg font-bold text-blue-800 mb-2">Estado Actual</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {currentStateId ? automaton.states.get(currentStateId)?.label : '?'}
                  </div>
                  <span className="text-blue-700 font-medium">
                    {currentStateId ? automaton.states.get(currentStateId)?.label : 'N/A'}
                    {automaton.acceptingStates.has(currentStateId) && ' (Final)'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Panel derecho - Controles y simulación */}
          <div className="w-1/2 p-6">
            {/* Entrada y controles */}
            <div className="mb-6">
              <label className="block text-sm font-bold text-gray-700 mb-2">
                Cadena de entrada
              </label>
              <div className="flex space-x-2 mb-4">
                <input
                  type="text"
                  value={inputString}
                  onChange={(e) => setInputString(e.target.value)}
                  disabled={simulationState === 'running'}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md font-mono text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Ingrese la cadena a simular..."
                />
              </div>

              {/* Información del alfabeto */}
              <div className="mb-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800">
                  <span className="font-bold">Alfabeto:</span> {
                    automaton.alphabet.size > 0 
                      ? Array.from(automaton.alphabet).join(', ') 
                      : 'Ninguno definido'
                  }
                </p>
              </div>

              {/* Controles */}
              <div className="flex items-center space-x-3">
                {simulationState === 'idle' && (
                  <button
                    onClick={startSimulation}
                    disabled={!inputString.trim() || !automaton.initialState}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center space-x-2 font-medium"
                  >
                    <Play size={16} />
                    <span>Iniciar</span>
                  </button>
                )}

                {simulationState === 'running' && (
                  <>
                    <button
                      onClick={nextStep}
                      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center space-x-2 font-medium"
                    >
                      <SkipForward size={16} />
                      <span>Siguiente</span>
                    </button>
                    
                    <button
                      onClick={toggleAutoPlay}
                      className={`px-4 py-2 rounded-md flex items-center space-x-2 font-medium ${
                        isAutoPlay 
                          ? 'bg-orange-600 text-white hover:bg-orange-700' 
                          : 'bg-gray-600 text-white hover:bg-gray-700'
                      }`}
                    >
                      {isAutoPlay ? <Pause size={16} /> : <Play size={16} />}
                      <span>{isAutoPlay ? 'Pausar' : 'Auto'}</span>
                    </button>
                  </>
                )}

                {(simulationState === 'completed' || simulationState === 'rejected') && (
                  <button
                    onClick={resetSimulation}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 flex items-center space-x-2 font-medium"
                  >
                    <RotateCcw size={16} />
                    <span>Reset</span>
                  </button>
                )}

                {simulationState === 'running' && isAutoPlay && (
                  <select
                    value={autoPlaySpeed}
                    onChange={(e) => setAutoPlaySpeed(Number(e.target.value))}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm"
                  >
                    <option value={2000}>Lento (2s)</option>
                    <option value={1000}>Normal (1s)</option>
                    <option value={500}>Rápido (0.5s)</option>
                  </select>
                )}
              </div>
            </div>

            {/* Status */}
            <div className="mb-6">
              <div className={`flex items-center space-x-2 text-lg font-bold ${getStatusColor()}`}>
                {simulationState === 'completed' && <CheckCircle size={20} />}
                {simulationState === 'rejected' && <XCircle size={20} />}
                {simulationState === 'running' && <Clock size={20} />}
                <span>{getStatusText()}</span>
              </div>
              
              {error && (
                <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center space-x-2 text-red-700">
                    <AlertCircle size={16} />
                    <span className="text-sm font-medium">{error}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Progreso de la cadena */}
            {simulationState !== 'idle' && (
              <div className="mb-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Progreso</h3>
                <div className="p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-1 font-mono text-lg mb-2">
                    {inputString.split('').map((char, index) => (
                      <span
                        key={index}
                        className={`px-2 py-1 rounded ${
                          index < currentStep
                            ? 'bg-green-200 text-green-800'
                            : index === currentStep
                            ? 'bg-blue-200 text-blue-800 ring-2 ring-blue-400'
                            : 'bg-gray-200 text-gray-600'
                        }`}
                      >
                        {char}
                      </span>
                    ))}
                  </div>
                  <div className="text-sm text-gray-600">
                    Paso {currentStep} de {inputString.length}
                    {getNextSymbol() && (
                      <span className="ml-2 text-blue-600 font-medium">
                        Próximo símbolo: <span className="font-mono">{getNextSymbol()}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Historial de transiciones */}
            {transitionHistory.length > 0 && (
              <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">Historial de Transiciones</h3>
                <div className="max-h-64 overflow-y-auto border border-gray-300 rounded-lg">
                  {transitionHistory.map((transition, index) => (
                    <div
                      key={index}
                      className={`p-3 border-b border-gray-200 ${
                        index === transitionHistory.length - 1 ? 'bg-blue-50' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center space-x-2 text-sm">
                        <span className="font-mono text-xs bg-gray-200 px-2 py-1 rounded">
                          {index + 1}
                        </span>
                        <span className="font-medium">{transition.from}</span>
                        <ChevronRight size={14} className="text-gray-400" />
                        <span className="font-mono bg-yellow-100 px-2 py-1 rounded text-yellow-800">
                          {transition.symbol}
                        </span>
                        <ChevronRight size={14} className="text-gray-400" />
                        <span className="font-medium text-blue-600">{transition.to}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Path completo al finalizar */}
            {simulationPath.length > 1 && (simulationState === 'completed' || simulationState === 'rejected') && (
              <div className="mt-6">
                <h3 className="text-lg font-bold text-gray-800 mb-3">Camino Completo</h3>
                <div className="p-4 bg-gray-50 rounded-lg border">
                  <div className="flex items-center space-x-2 text-sm flex-wrap">
                    {simulationPath.map((pathStep, index) => (
                      <React.Fragment key={index}>
                        <span className="font-medium text-blue-600">
                          {pathStep.stateName}
                        </span>
                        {index < simulationPath.length - 1 && (
                          <>
                            <ChevronRight size={14} className="text-gray-400" />
                            <span className="font-mono bg-yellow-100 px-2 py-1 rounded text-yellow-800">
                              {simulationPath[index + 1].symbol !== 'END' ? simulationPath[index + 1].symbol : ''}
                            </span>
                            <ChevronRight size={14} className="text-gray-400" />
                          </>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StepByStepSimulator;