import React, { useEffect, useState } from 'react';
import Toolbar from './components/Toolbar';
import AutomatonCanvas from './components/AutomatonCanvas';
import PropertyPanel from './components/PropertyPanel';
import useAutomatonStore from './store/automatonStore';
import MultiInputWindow from './components/MultiInputWindow';
import StepByStepSimulator from './components/StepByStepSimulator';
import ReactDOM from "react-dom/client";
import { List } from 'lucide-react';
import './App.css';

function App() {
  const { setSelectedTool, automaton } = useAutomatonStore();

  const openMultiInputWindow = () => {
    const newWindow = window.open("", "_blank", "width=1400,height=900,scrollbars=yes,resizable=yes");

    if (newWindow) {
      // Crear un contenedor dentro del body de la ventana emergente
      const container = newWindow.document.createElement("div");
      newWindow.document.body.appendChild(container);

      // Crear raíz de React y renderizar el componente
      const root = ReactDOM.createRoot(container);
      root.render(<MultiInputWindow />);

      const link = newWindow.document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css";
      newWindow.document.head.appendChild(link);

    } else {
      alert("Por favor, permite ventanas emergentes para este sitio.");
    }
  };

  const openStepByStepInputWindow = () => {
    const newWindow = window.open("", "_blank", "width=1400,height=900,scrollbars=yes,resizable=yes");

    if (newWindow) {
      // Crear un contenedor dentro del body de la ventana emergente
      const container = newWindow.document.createElement("div");
      newWindow.document.body.appendChild(container);

      // Crear raíz de React y renderizar el componente
      const root = ReactDOM.createRoot(container);
      root.render(<StepByStepSimulator />);

      const link = newWindow.document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css";
      newWindow.document.head.appendChild(link);

    } else {
      alert("Por favor, permite ventanas emergentes para este sitio.");
    }
  };

  // Manejar atajos de teclado
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Solo actuar si no hay un input activo
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      switch (e.key.toLowerCase()) {
        case 's':
          console.log('Setting tool to select');
          setSelectedTool('select');
          break;
        case 'a':
          console.log('Setting tool to state');
          setSelectedTool('state');
          break;
        case 't':
          console.log('Setting tool to transition');
          setSelectedTool('transition');
          break;
        case 'd':
          console.log('Setting tool to delete');
          setSelectedTool('delete');
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [setSelectedTool]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Header con título */}
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Simulador de Autómatas Finitos</h1>
            <p className="text-sm text-gray-600 mt-1">
              Construye, visualiza y simula AFD de manera interactiva
            </p>
          </div>
        </div>

        {/* Barra de herramientas */}
        <Toolbar />

      </header>

      {/* Área principal */}
      <div className="flex-1 flex overflow-hidden">
        {/* Área del lienzo */}
        <div className="flex-1 flex flex-col">
          {/* Barra superior con alfabeto y botón de simulación múltiple */}
          <div className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-700">
                <span className="font-medium">Alfabeto:</span> {
                  automaton.alphabet.size > 0
                    ? Array.from(automaton.alphabet).join(', ')
                    : 'Se construye automáticamente'
                }
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => {
                  openMultiInputWindow();
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium shadow-sm"
                title="Abrir simulación múltiple en nueva ventana"
              >

                <List size={16} />
                <span>Multiple Run</span>
              </button>
              <button
                onClick={() => {
                  openStepByStepInputWindow();
                }}
                className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2 text-sm font-medium shadow-sm"
                title="Abrir simulación paso a paso en nueva ventana"
              >                
                <span>Step by Step Run</span>
              </button>
            </div>
          </div>

          {/* Canvas del autómata */}
          <div className="flex-1 p-6 overflow-auto bg-gray-50">
            <div className="flex justify-center">
              <AutomatonCanvas />
            </div>
          </div>
        </div>

        {/* Panel de propiedades */}
        <PropertyPanel />
      </div>
    </div>
  );
}

export default App
