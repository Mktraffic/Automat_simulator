# 🎯 Guía de Uso - Simulador de Autómatas Finitos

## 🚀 Inicio Rápido

### 1. Crear tu primer autómata

1. **Agregar Estados**:
   - Haz clic en el botón "Agregar Estado" (⭕) o presiona `A`
   - Haz clic en el canvas para crear estados
   - El primer estado será automáticamente inicial (flecha verde)

2. **Crear Transiciones**:
   - Haz clic en "Agregar Transición" (🔗) o presiona `T`
   - Haz clic en el estado origen
   - Luego haz clic en el estado destino
   - La transición se crea automáticamente

3. **Configurar Estados Finales**:
   - Selecciona la herramienta "Seleccionar" (🎯) o presiona `S`
   - Haz **doble clic** en un estado para convertirlo en final
   - Los estados finales aparecen con doble círculo rojo

### 2. Propiedades Avanzadas

- **Cambiar estado inicial**: `Shift + doble clic` en un estado
- **Editar etiquetas**: Selecciona un estado y edita en el panel lateral
- **Modificar transiciones**: Selecciona una transición y cambia el símbolo
- **Gestionar alfabeto**: Agrega/elimina símbolos en el panel lateral

### 3. Simulación

1. **Configurar cadena**:
   - En el panel inferior, ingresa la cadena a probar
   - Los símbolos deben estar en el alfabeto definido

2. **Ejecutar simulación**:
   - Haz clic en "Iniciar" para comenzar
   - Usa "Paso" para avanzar manualmente
   - O activa "Auto" para simulación automática

3. **Ver resultado**:
   - Verde ✅ = Cadena aceptada
   - Rojo ❌ = Cadena rechazada
   - El camino se muestra visualmente

### 4. Herramientas Útiles

- **Validación automática**: El panel derecho muestra errores y warnings
- **Ejemplos incluidos**: Usa el menú "Ejemplos" para cargar DFA y NFA de muestra
- **Exportar/Importar**: Guarda tus autómatas como archivos JSON
- **Conversión NFA→DFA**: Disponible para autómatas no deterministas

### 5. Atajos de Teclado

| Tecla | Herramienta |
|-------|-------------|
| `S` | Seleccionar |
| `A` | Agregar Estado |
| `T` | Transición |
| `D` | Eliminar |

## 📝 Tips y Trucos

1. **Estados iniciales**: Solo puede haber uno. Al cambiar, el anterior deja de serlo.

2. **Transiciones múltiples**: Puedes tener varias transiciones entre los mismos estados con diferentes símbolos.

3. **Auto-transiciones**: Haz clic en el mismo estado con la herramienta de transición.

4. **Transiciones épsilon (NFA)**: Usa el símbolo `ε` para transiciones vacías.

5. **Validación en tiempo real**: El panel lateral muestra si tu autómata es válido.

## 🔧 Solución de Problemas

**El simulador no responde**:
- Verifica que tienes un estado inicial definido
- Asegúrate de que todos los símbolos estén en el alfabeto
- Revisa que haya al menos un estado final

**No puedo crear transiciones**:
- Verifica que tienes la herramienta correcta seleccionada (`T`)
- Asegúrate de hacer clic primero en origen, luego en destino
- Los estados deben existir antes de crear la transición

**La simulación falla**:
- Verifica que la cadena solo contenga símbolos del alfabeto
- Asegúrate de que existe un camino desde el estado inicial
- Para DFA, cada estado debe tener exactamente una transición por símbolo

---

¡Disfruta creando y simulando autómatas! 🤖
