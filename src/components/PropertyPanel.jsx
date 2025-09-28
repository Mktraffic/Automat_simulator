import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';
import useAutomatonStore from '../store/automatonStore';

const PropertyPanel = () => {
  const {
    automaton,
    selectedStateId,
    selectedTransitionId,
    updateState,    
    deleteState,    
    setSelectedState,    
  } = useAutomatonStore();

  const [editingLabel, setEditingLabel] = useState('');
  const [editingSymbol, setEditingSymbol] = useState('');

  const selectedState = selectedStateId ? automaton.states.get(selectedStateId) : null;
  const selectedTransition = selectedTransitionId ? automaton.transitions.get(selectedTransitionId) : null;

  useEffect(() => {
    if (selectedState) {
      setEditingLabel(selectedState.label);
    }
  }, [selectedState]);

  useEffect(() => {
    if (selectedTransition) {
      setEditingSymbol(selectedTransition.symbol);
    }
  }, [selectedTransition]);

  const handleStateUpdate = (field, value) => {
    if (selectedStateId) {
      updateState(selectedStateId, { [field]: value });
    }
  };

  const handleLabelSave = () => {
    if (selectedStateId && editingLabel.trim()) {
      updateState(selectedStateId, { label: editingLabel.trim() });
    }
  };

  return (
    <div className="w-80 bg-gray-50 border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900">Propiedades</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Propiedades del Estado */}
        {selectedState && (
          <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-md font-medium text-gray-800">Estado: {selectedState.label}</h4>
              <button
                onClick={() => setSelectedState(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X size={16} />
              </button>
            </div>

            {/* Etiqueta */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Etiqueta
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={editingLabel}
                  onChange={(e) => setEditingLabel(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleLabelSave()}
                  className="flex-1 input-field text-sm"
                  placeholder="Nombre del estado"
                />
                <button
                  onClick={handleLabelSave}
                  className="p-2 text-green-600 hover:text-green-700"
                >
                  <Check size={16} />
                </button>
              </div>
            </div>

            {/* Posición */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">X</label>
                <input
                  type="number"
                  value={Math.round(selectedState.x)}
                  onChange={(e) => handleStateUpdate('x', parseInt(e.target.value) || 0)}
                  className="w-full input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Y</label>
                <input
                  type="number"
                  value={Math.round(selectedState.y)}
                  onChange={(e) => handleStateUpdate('y', parseInt(e.target.value) || 0)}
                  className="w-full input-field text-sm"
                />
              </div>
            </div>

            {/* Propiedades booleanas */}
            <div className="space-y-3">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedState.isInitial}
                  onChange={(e) => handleStateUpdate('isInitial', e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Estado inicial</span>
              </label>
              
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={selectedState.isFinal}
                  onChange={(e) => handleStateUpdate('isFinal', e.target.checked)}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                <span className="ml-2 text-sm text-gray-700">Estado final</span>
              </label>
            </div>

            {/* Acciones */}
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={() => {
                  deleteState(selectedStateId);
                  setSelectedState(null);
                }}
                className="w-full btn-danger text-sm"
              >
                Eliminar Estado
              </button>
            </div>
          </div>
        )}

        {/* Instrucciones simplificadas */}
        {!selectedState && !selectedTransition && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">            
            <div className="text-xs text-blue-700 space-y-1">
              <p><strong>S</strong> - Herramienta de selección</p>
              <p><strong>A</strong> - Agregar estado</p>
              <p><strong>T</strong> - Crear transición</p>
              <p><strong>D</strong> - Eliminar elemento</p>
              <p><strong>Doble clic</strong> - Establecer estado final</p>
              <p><strong>Shift + Doble clic</strong> - Establecer estado inicial</p>
              <p><strong>Arrastrar</strong> - Mover estado</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PropertyPanel;
