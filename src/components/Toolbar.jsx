import React from 'react';
import { 
  MousePointer, 
  Circle, 
  ArrowRight, 
  Trash2, 
  RotateCcw
} from 'lucide-react';
import useAutomatonStore from '../store/automatonStore';

const Toolbar = () => {
  const {
    selectedTool,
    automaton,
    isSimulating,
    setSelectedTool,
    clearAutomaton
  } = useAutomatonStore();

  const tools = [
    { id: 'select', icon: MousePointer, label: 'Seleccionar', hotkey: 'S' },
    { id: 'state', icon: Circle, label: 'Agregar Estado', hotkey: 'A' },
    { id: 'transition', icon: ArrowRight, label: 'Agregar Transición', hotkey: 'T' },
    { id: 'delete', icon: Trash2, label: 'Eliminar', hotkey: 'D' },
  ];

  return (
    <div className="bg-white border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          {/* Herramientas principales */}
         
          <div className="flex items-center space-x-1 mr-4">
            {tools.map((tool) => {
              const Icon = tool.icon;
              const isActive = selectedTool === tool.id;
              return (
                <button
                  key={tool.id}
                  onClick={() => {
                    console.log('Tool button clicked:', tool.id);
                    setSelectedTool(tool.id);
                  }}
                  disabled={isSimulating}
                  className={`
                    flex items-center justify-center w-10 h-10 rounded-lg transition-colors duration-200
                    ${isActive 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}
                    ${isSimulating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
                  `}
                  title={`${tool.label} (${tool.hotkey})`}
                >
                  <Icon size={18} />
                </button>
              );
            })}
            
            {/* Indicador para herramienta de transición */}
            {selectedTool === 'transition' && (
              <div className="text-xs text-blue-600 px-2 py-1 bg-blue-100 rounded ml-2">
                🔗 Conectar dos estados
              </div>
            )}

            {/* Indicador para herramienta de estado */}
            {selectedTool === 'state' && (
              <div className="text-xs text-green-600 px-2 py-1 bg-green-100 rounded ml-2">
                ⭕ Agregar estado
              </div>
            )}

            {/* Indicador para herramienta de eliminar */}
            {selectedTool === 'delete' && (
              <div className="text-xs text-red-600 px-2 py-1 bg-red-100 rounded ml-2">
                🗑️ Eliminar elemento
              </div>
            )}
          </div>

          {/* Información del autómata - Solo estados y transiciones */}
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Estados: {automaton.states.size}</span>
            <span>Transiciones: {automaton.transitions.size}</span>
          </div>
        </div>

        {/* Acciones */}
        <div className="flex items-center space-x-2">
          {/* Limpiar */}
          <button
            onClick={clearAutomaton}
            disabled={isSimulating}
            className="btn-danger flex items-center space-x-1"
            title="Limpiar autómata"
          >
            <RotateCcw size={16} />
            <span className="hidden sm:inline">Limpiar</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Toolbar;
