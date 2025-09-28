# 🤖 Simulador de Autómatas Finitos

Una aplicación web interactiva para diseñar, visualizar y simular autómatas finitos deterministas (DFA) y no deterministas (NFA), desarrollada con React + Vite.

## ✨ Características Principales

### 🎨 Interfaz Gráfica Interactiva
- **Construcción visual**: Crea estados y transiciones con clicks y drag & drop
- **Estados configurables**: Marca estados como iniciales y/o finales
- **Transiciones dinámicas**: Conecta estados con símbolos del alfabeto o epsilon (ε)
- **Editor de propiedades**: Panel lateral para editar estados y transiciones

### 🔧 Funcionalidades Avanzadas
- **Soporte DFA y NFA**: Cambia entre tipos de autómatas sobre la marcha
- **Conversión NFA → DFA**: Algoritmo automático de construcción de subconjuntos
- **Validación en tiempo real**: Detecta errores y advertencias en el autómata
- **Gestión de alfabeto**: Agrega/elimina símbolos dinámicamente

### 🎮 Simulación Interactiva
- **Simulación paso a paso**: Visualiza cómo se procesa cada símbolo
- **Animación en tiempo real**: Estados y transiciones activos se resaltan
- **Modo automático**: Ejecución continua con velocidad ajustable
- **Historial completo**: Registro de todas las simulaciones realizadas
- **Resultado visual**: Indicadores claros de aceptación/rechazo

### 💾 Persistencia y Portabilidad
- **Guardado automático**: LocalStorage para no perder el trabajo
- **Exportar/Importar**: Archivos JSON para compartir autómatas
- **Interfaz responsiva**: Funciona en dispositivos móviles y desktop

## 🚀 Instalación y Uso

### Prerrequisitos
- Node.js (versión 16 o superior)
- npm o yarn

### Instalación
```bash
# Clonar el repositorio
git clone [URL_DEL_REPO]
cd automath-simulator

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### Scripts Disponibles
```bash
npm run dev      # Servidor de desarrollo
npm run build    # Construir para producción
npm run preview  # Vista previa de la build
npm run lint     # Verificar código con ESLint
```

## 🎯 Cómo Usar

### Construcción de Autómatas

1. **Crear Estados**
   - Selecciona la herramienta "Agregar Estado" (A)
   - Haz click en el lienzo para crear un nuevo estado
   - Doble-click para alternar entre estado inicial/final

2. **Crear Transiciones**
   - Selecciona la herramienta "Transición" (T)
   - Click en el estado origen, luego en el estado destino
   - Edita el símbolo de transición en el panel de propiedades

3. **Configurar Propiedades**
   - Usa el panel lateral para editar nombres, posiciones y propiedades
   - Gestiona el alfabeto agregando/eliminando símbolos
   - Cambia entre DFA y NFA según tus necesidades

### Simulación

1. **Preparar Simulación**
   - Asegúrate de tener un estado inicial definido
   - Configura al menos un estado final
   - Define el alfabeto necesario

2. **Ejecutar Simulación**
   - Ingresa una cadena en el campo de texto
   - Click "Iniciar" para comenzar la simulación
   - Usa "Paso" para avanzar manualmente o "Auto" para ejecución continua

3. **Analizar Resultados**
   - Observa el camino tomado por la simulación
   - Revisa el historial para comparar diferentes cadenas
   - El resultado final indica si la cadena fue aceptada o rechazada

## 🛠️ Arquitectura Técnica

### Tecnologías Utilizadas
- **Frontend**: React 19 + Vite
- **Estado Global**: Zustand
- **Gráficos**: Konva.js + React-Konva
- **Estilos**: Tailwind CSS
- **Iconos**: Lucide React
- **Validación**: ESLint

### Estructura del Proyecto
```
src/
├── components/          # Componentes React
│   ├── AutomatonCanvas.jsx    # Lienzo interactivo
│   ├── Toolbar.jsx           # Barra de herramientas
│   ├── PropertyPanel.jsx     # Panel de propiedades
│   ├── SimulationPanel.jsx   # Panel de simulación
│   └── ValidationPanel.jsx   # Validación y herramientas
├── store/              # Estado global (Zustand)
│   └── automatonStore.js
├── utils/              # Utilidades y algoritmos
│   └── automatonUtils.js
└── App.jsx             # Componente principal
```

### Algoritmos Implementados

#### Conversión NFA → DFA
- Construcción de subconjuntos (Subset Construction)
- Cálculo de epsilon-clausura
- Eliminación de estados inalcanzables

#### Simulación
- Validación de cadenas en DFA
- Soporte para transiciones epsilon en NFA
- Detección de estados de aceptación

## 📚 Funcionalidades Educativas

Este simulador está diseñado para apoyar el aprendizaje de:

- **Teoría de Autómatas**: Conceptos básicos de DFA y NFA
- **Lenguajes Formales**: Reconocimiento y aceptación de cadenas
- **Algoritmos**: Conversión entre tipos de autómatas
- **Visualización**: Comprensión gráfica de conceptos abstractos

## 🎨 Interfaz de Usuario

### Atajos de Teclado
- **S**: Herramienta de selección
- **A**: Agregar estado
- **T**: Crear transición
- **D**: Eliminar elemento

### Indicadores Visuales
- **Verde**: Estados iniciales
- **Rojo**: Estados finales
- **Azul**: Estados/transiciones activos durante simulación
- **Amarillo**: Elementos seleccionados

## 🤝 Contribuciones

Este proyecto está abierto a contribuciones. Algunas ideas para mejoras:

- [ ] Soporte para autómatas con pila (PDA)
- [ ] Generación de expresiones regulares
- [ ] Minimización de DFA
- [ ] Modo de edición colaborativo
- [ ] Exportación a diferentes formatos (SVG, PNG)
- [ ] Temas visuales personalizables

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## 👥 Desarrolladores

Desarrollado como proyecto académico para el curso de Lenguajes Formales.

---

**¿Encontraste un bug o tienes una sugerencia?** ¡Abre un issue en GitHub!

**¿Te gusta el proyecto?** ¡Dale una estrella ⭐ en GitHub!
