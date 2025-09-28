import React, { useRef, useState, useCallback } from 'react';
import { Stage, Layer, Line, Circle, Group } from 'react-konva';
import useAutomatonStore from '../store/automatonStore';
import StateNode from './StateNode';
import TransitionsLayer from './TransitionsLayer';

const STAGE_WIDTH = 800;
const STAGE_HEIGHT = 600;

const AutomatonCanvas = (props) => {
  const stageRef = useRef();
  const [connectionStart, setConnectionStart] = useState(null);
  const [tempLine, setTempLine] = useState(null);
  
  const {
    automaton: storeAutomaton,
    selectedTool,
    selectedStateId,
    simulationPath,
    isSimulating,
    addState,
    updateState,
    deleteState,
    addTransition,
    updateTransition,
    deleteTransition,
    setSelectedState,
    setSelectedTransition,
  } = useAutomatonStore();

  // Permitir prop automaton para forzar el autómata a usar
  const automaton = props.automaton || storeAutomaton;

  // Generar ID único
  const generateId = () => `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  // Verificar si el estado está activo en la simulación
  const isStateActive = useCallback((stateId) => {
    if (!isSimulating || !simulationPath.length) return false;
    const currentStep = simulationPath[simulationPath.length - 1];
    return currentStep.stateId === stateId;
  }, [isSimulating, simulationPath]);

  // Manejar doble click en texto de transición para editarlo
  const handleTransitionTextDoubleClick = (transitionId) => {
    const transition = automaton.transitions.get(transitionId);
    if (transition) {
      const newSymbol = prompt('Ingresa el nuevo símbolo para la transición:', transition.symbol);
      if (newSymbol !== null && newSymbol.trim() !== '') {
        updateTransition(transitionId, { symbol: newSymbol.trim() });
      }
    }
  };

  // Manejar doble click en texto de transición para editarlo
  const handleTransitionClick = useCallback((e, transitionId) => {
    const transition = automaton.transitions.get(transitionId);
    if (transition && selectedTool === 'delete') {      
        try {
          deleteTransition(transitionId);   
          setSelectedTransition(null);
        } catch (error) {
          console.error('Error deleting transition:', error);
        }        
    }
  },[selectedTool, automaton.transitions, deleteTransition, setSelectedTransition]);

  // Manejar click en el escenario
  const handleStageClick = useCallback((e) => {
    const target = e.target;
    const stage = target.getStage();
    const isStageBackground = target === stage || target.getClassName() === 'Layer';
    
    if (isStageBackground) {
      const pos = stage.getPointerPosition();
      
      if (selectedTool === 'state') {
        const id = generateId();
        addState(id, pos.x, pos.y);
      } else if (selectedTool === 'transition' && connectionStart) {
        setConnectionStart(null);
        setTempLine(null);
      } else {
        setSelectedState(null);
        setSelectedTransition(null);
        if (connectionStart) {
          setConnectionStart(null);
          setTempLine(null);
        }
      }
    }
  }, [selectedTool, addState, setSelectedState, setSelectedTransition, connectionStart]);

  // Manejar movimiento del mouse
  const handleStageMouseMove = useCallback((e) => {
    const stage = e.target.getStage();
    const pos = stage.getPointerPosition();
    
    if (connectionStart && selectedTool === 'transition') {
      setTempLine({
        x1: connectionStart.x,
        y1: connectionStart.y,
        x2: pos.x,
        y2: pos.y,
      });
    }
  }, [connectionStart, selectedTool]);

  // Manejar click en estado
  const handleStateClick = useCallback((e, stateId) => {
    e.cancelBubble = true;
    if (e.evt) {
      e.evt.stopPropagation();
      e.evt.preventDefault();
    }
    
    const state = automaton.states.get(stateId);
    if (!state) {
      console.warn('State not found:', stateId);
      return;
    }

    switch (selectedTool) {
      case 'select':
        setSelectedState(stateId);
        setSelectedTransition(null);
        if (connectionStart) {
          setConnectionStart(null);
          setTempLine(null);
        }
        break;
        
      case 'transition':
        if (!connectionStart) {
          setConnectionStart({ x: state.x, y: state.y, stateId });
          setSelectedState(null);
          setSelectedTransition(null);
        } else if (connectionStart.stateId !== stateId) {
          
          const symbol = prompt('Ingresa el símbolo para la transición:', '0');
          if (symbol !== null && symbol.trim() !== '') {
            const transitionId = generateId();
            try {
              addTransition(transitionId, connectionStart.stateId, stateId, symbol.trim());
            } catch (error) {
              console.error('Error creating transition:', error);
            }
          }
          
          setConnectionStart(null);
          setTempLine(null);
        } else {
          
          const symbol = prompt('Ingresa el símbolo para la auto-transición:', '0');
          if (symbol !== null && symbol.trim() !== '') {
            const transitionId = generateId();
            try {
              addTransition(transitionId, stateId, stateId, symbol.trim());
            } catch (error) {
              console.error('Error creating self-loop:', error);
            }
          }
          
          setConnectionStart(null);
          setTempLine(null);
        }
        break;
        
      case 'delete':
        try {
          deleteState(stateId);
          setSelectedState(null);
          setSelectedTransition(null);
        } catch (error) {
          console.error('Error deleting state:', error);
        }
        break;
        
      default:
        setSelectedState(stateId);
        setSelectedTransition(null);
        if (connectionStart) {
          setConnectionStart(null);
          setTempLine(null);
        }
    }
  }, [selectedTool, connectionStart, automaton.states, addTransition, deleteState, setSelectedState, setSelectedTransition]);

  // Manejar doble click en estado
  const handleStateDoubleClick = useCallback((e, stateId) => {
    e.cancelBubble = true;
    if (e.evt) {
      e.evt.stopPropagation();
      e.evt.preventDefault();
    }
    
    const state = automaton.states.get(stateId);
    if (!state) {
      console.warn('State not found for double click:', stateId);
      return;
    }

    if (e.evt && e.evt.shiftKey) {
      updateState(stateId, { isInitial: !state.isInitial });
    } else {
      updateState(stateId, { isFinal: !state.isFinal });
    }
  }, [automaton.states, updateState]);

  const getCursorClass = () => {
    if (selectedTool === 'transition') {
      return connectionStart ? 'cursor-pointer' : 'cursor-crosshair';
    }
    switch (selectedTool) {
      case 'state': return 'cursor-copy';
      case 'delete': return 'cursor-not-allowed';
      default: return 'cursor-default';
    }
  };

  const getToolLabel = () => {
    switch (selectedTool) {
      case 'select': return '🔍 Seleccionar (S)';
      case 'state': return '⭕ Crear Estado (A)';
      case 'transition': return '🔗 Crear Transición (T)';
      case 'delete': return '🗑️ Eliminar (D)';
      default: return '';
    }
  };

  return (
    <div className={`border border-gray-300 rounded-lg overflow-hidden bg-white relative ${getCursorClass()}`}>
      
      {/* Indicador de herramienta activa */}
      <div className="absolute top-2 left-2 z-10 bg-gray-900 bg-opacity-75 text-white px-2 py-1 rounded text-xs font-mono">
        {getToolLabel()}
      </div>
      
      {/* Indicador de conexión pendiente */}
      {connectionStart && (
        <div className="absolute top-2 right-2 z-10 bg-blue-500 text-white px-2 py-1 rounded text-xs">
          Conectando desde: {automaton.states.get(connectionStart.stateId)?.label}
        </div>
      )}
      
      <Stage
        width={STAGE_WIDTH}
        height={STAGE_HEIGHT}
        onClick={handleStageClick}
        onMouseMove={handleStageMouseMove}
        onTap={handleStageClick}
        ref={stageRef}
        listening={true}
      >
        <Layer>
          {/* Línea temporal durante creación de transición */}
          {tempLine && (
            <Group>
              <Line
                points={[tempLine.x1, tempLine.y1, tempLine.x2, tempLine.y2]}
                stroke="#3b82f6"
                strokeWidth={2}
                dash={[8, 4]}
                opacity={0.7}
              />
              <Circle
                x={tempLine.x2}
                y={tempLine.y2}
                radius={4}
                fill="#3b82f6"
                opacity={0.8}
              />
            </Group>
          )}
          
          {/* Transiciones */}
          <TransitionsLayer 
            automaton={automaton}
            onTransitionTextDoubleClick={handleTransitionTextDoubleClick}
            onTransitionClick={handleTransitionClick}
          />
          
          {/* Estados */}
          {Array.from(automaton.states.values()).map(state => {
            const isSelected = selectedStateId === state.id;
            const isActive = isStateActive(state.id);
            const isConnectionSource = connectionStart && connectionStart.stateId === state.id;
            const isConnectionTarget = selectedTool === 'transition' && connectionStart && connectionStart.stateId !== state.id;
            
            return (
              <StateNode
                key={state.id}
                state={state}
                isSelected={isSelected}
                isActive={isActive}
                isConnectionSource={isConnectionSource}
                isConnectionTarget={isConnectionTarget}
                selectedTool={selectedTool}
                onStateClick={handleStateClick}
                onStateDoubleClick={handleStateDoubleClick}
                updateState={updateState} 
              />
            );
          })}
        </Layer>
      </Stage>
    </div>
  );
};

export default AutomatonCanvas;