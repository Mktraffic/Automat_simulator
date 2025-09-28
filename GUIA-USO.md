# 🚀 Guía de Uso Rápido - Simulador de Autómatas

## Primeros Pasos

### 1. Crear tu Primer Autómata
1. **Agregar Estados**: Presiona `A` o click en el botón "Agregar Estado"
2. **Click en el lienzo** para crear estados
3. **Doble-click** en un estado para marcarlo como inicial o final
4. **Crear Transiciones**: Presiona `T`, luego click en estado origen y destino

### 2. Configurar Propiedades
- Usa el **panel lateral** para editar nombres y propiedades
- Agrega símbolos al alfabeto según tus necesidades
- Cambia entre **DFA** y **NFA** en la barra superior

### 3. Simular Cadenas
1. Ingresa una cadena en el **panel de simulación**
2. Click **"Iniciar"** para comenzar
3. Usa **"Paso"** para avanzar manualmente
4. Observa cómo se resaltan los estados activos

## Ejemplos Incluidos

En la carpeta `examples/` encontrarás:

### 🔹 ejemplo-dfa.json
**DFA que acepta cadenas binarias que terminan en "01"**
- Estados: q0 (inicial), q1, q2 (final)
- Alfabeto: {0, 1}
- Prueba con: "01", "101", "0001", "10"

### 🔹 ejemplo-nfa.json
**NFA con transiciones epsilon**
- Estados: q0 (inicial), q1, q2, q3 (final)
- Alfabeto: {a, b, ε}
- Incluye transiciones epsilon desde q1 y q2 hacia q3

## Atajos de Teclado
- `S` - Seleccionar
- `A` - Agregar Estado
- `T` - Transición
- `D` - Eliminar

## Funciones Avanzadas

### Conversión NFA → DFA
1. Construye un NFA válido
2. Ve al panel "Herramientas Avanzadas"
3. Click "Convertir NFA a DFA"

### Exportar/Importar
- **Exportar**: Click en "Exportar" para guardar como JSON
- **Importar**: Click en "Importar" y selecciona un archivo JSON

### Validación
- El panel de validación muestra errores y advertencias en tiempo real
- Revisa que tengas estado inicial y al menos un estado final

## Tips y Trucos

1. **Mover Estados**: Selecciona la herramienta y arrastra los estados
2. **Edición Rápida**: Usa Enter para confirmar cambios en campos de texto
3. **Transiciones Epsilon**: Usa el botón "ε" para transiciones NFA
4. **Historial**: El panel mantiene registro de todas las simulaciones

## Solución de Problemas Comunes

### ❌ "Debe definir un estado inicial"
- Doble-click en un estado para marcarlo como inicial

### ❌ "No hay transición válida"
- Verifica que todos los símbolos de la cadena estén en el alfabeto
- Asegúrate de que existan las transiciones necesarias

### ❌ Error al convertir NFA a DFA
- Revisa que el NFA sea válido
- Asegúrate de que todos los estados estén conectados correctamente

## Casos de Uso Educativos

### Para Estudiantes
1. **Práctica de construcción**: Crea autómatas para diferentes lenguajes
2. **Visualización**: Observa cómo funcionan los algoritmos paso a paso
3. **Experimentación**: Compara DFA vs NFA para el mismo lenguaje

### Para Docentes
1. **Demostración en clase**: Muestra conceptos de manera interactiva
2. **Ejemplos prácticos**: Usa los archivos de ejemplo como base
3. **Evaluación**: Los estudiantes pueden exportar sus trabajos

¡Comienza explorando los ejemplos y experimenta con diferentes configuraciones!

---
**Consejo**: Guarda tu trabajo frecuentemente usando la función de exportar.
