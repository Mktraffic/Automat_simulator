export class StateNodeController {
  constructor(props) {
    this.props = props;
    this.STATE_RADIUS = 30;
    this.FINAL_STATE_INNER_RADIUS = 25;
  }

  // Getters para obtener valores computados
  getFillColor() {
    const { isActive, isSelected, isConnectionSource, isConnectionTarget } = this.props;

    if (isActive) return '#dbeafe';
    if (isSelected) return '#fef3c7';
    if (isConnectionSource) return '#fee2e2';
    if (isConnectionTarget) return '#f0fdf4';
    return 'white';
  }

  getStrokeColor() {
    const { isActive, isConnectionSource, isConnectionTarget, state } = this.props;

    if (isActive) return '#2563eb';
    if (isConnectionSource) return '#ef4444';
    if (isConnectionTarget) return '#22c55e';
    if (state.isInitial) return '#059669';
    if (state.isFinal) return '#dc2626';
    return '#6b7280';
  }

  getStrokeWidth() {
    const { isActive, isConnectionSource, isSelected } = this.props;

    if (isActive || isConnectionSource) return 3;
    if (isSelected) return 2;
    return 1;
  }

  getFinalStateStrokeColor() {
    const { state } = this.props;
    return state.isInitial ? '#059669' : '#dc2626';
  }

  getTextOffsetX() {
    const { state } = this.props;
    return state.label.length * 4;
  }

  getArrowPoints() {
    return [-this.STATE_RADIUS - 30, 0, -this.STATE_RADIUS, 0];
  }

  // Métodos para manejar eventos
  handleMouseDown = (e) => {
    const { selectedTool, onMouseDown, state } = this.props;

    if (selectedTool === 'select') {
      console.log('Mouse down on state:', state.id);
      e.cancelBubble = true;
      e.evt.preventDefault();
    }

    if (onMouseDown) {
      onMouseDown(e, state.id);
    }
  };

  handleClick = (e) => {
    const { selectedTool, onStateClick, state } = this.props;

    if (selectedTool !== 'select') {
      onStateClick(e, state.id);
    }
    e.cancelBubble = true;
  };

  handleDoubleClick = (e) => {
    const { onStateDoubleClick, state } = this.props;

    console.log('Group double clicked for state:', state.id);
    onStateDoubleClick(e, state.id);
  };

  // Método para obtener todas las propiedades del círculo principal
  getMainCircleProps() {
    return {
      x: 0,
      y: 0,
      radius: this.STATE_RADIUS,
      fill: this.getFillColor(),
      stroke: this.getStrokeColor(),
      strokeWidth: this.getStrokeWidth(),
      listening: true,
      perfectDrawEnabled: false,
      shadowForStrokeEnabled: false
    };
  }

  // Método para obtener propiedades del círculo interno (estados finales)
  getFinalCircleProps() {
    return {
      x: 0,
      y: 0,
      radius: this.FINAL_STATE_INNER_RADIUS,
      stroke: this.getFinalStateStrokeColor(),
      strokeWidth: 1,
      fill: "transparent",
      listening: false,
      perfectDrawEnabled: false
    };
  }

  // Método para obtener propiedades del texto
  getTextProps() {
    const { state } = this.props;

    return {
      x: 0,
      y: 0,
      text: state.label,
      fontSize: 14,
      fontFamily: "Arial",
      fill: "#374151",
      offsetX: this.getTextOffsetX(),
      offsetY: 7,
      listening: false,
      perfectDrawEnabled: false
    };
  }

  // Método para obtener propiedades de la flecha
  getArrowProps() {
    return {
      points: this.getArrowPoints(),
      pointerLength: 8,
      pointerWidth: 8,
      stroke: "#059669",
      strokeWidth: 2,
      fill: "#059669",
      listening: false,
      perfectDrawEnabled: false
    };
  }

  // Método para obtener propiedades del grupo principal (sin key)
  getGroupProps() {
    const { state, selectedTool } = this.props;

    return {
      x: state.x,
      y: state.y,
      draggable: selectedTool === 'select', // <-- solo arrastrable en modo seleccionar
      onMouseDown: this.handleMouseDown,
      onClick: this.handleClick,
      onDblClick: this.handleDoubleClick,
      onDragEnd: this.handleDragEnd, // <-- actualiza coordenadas al soltar
      listening: true,
      perfectDrawEnabled: false
    };
  }


  handleDragEnd = (e) => {
    const { state, updateState } = this.props;
    updateState(state.id, { x: e.target.x(), y: e.target.y() });
  };


  // Método para obtener la key del grupo
  getGroupKey() {
    return this.props.state.id;
  }

  // Método para verificar si debe mostrar el círculo final
  shouldShowFinalCircle() {
    return this.props.state.isFinal;
  }

  // Método para verificar si debe mostrar la flecha inicial
  shouldShowInitialArrow() {
    return this.props.state.isInitial;
  }
}