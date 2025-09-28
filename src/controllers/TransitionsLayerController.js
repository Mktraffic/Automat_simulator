export class TransitionsLayerController {
  constructor(props) {
    this.props = props;
    this.STATE_RADIUS = 30;
  }

  // Agrupar transiciones por (from, to)
  groupTransitions() {
    const grouped = {};
    const { automaton } = this.props;

    for (const t of automaton.transitions.values()) {
      const key = `${t.from}__${t.to}`;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(t);
    }
    return grouped;
  }

  // Obtener símbolos únicos de las transiciones
  getSymbolsText(transitions) {
    return Array.from(new Set(
      transitions.map(tr => tr.symbol && tr.symbol.length > 0 ? tr.symbol : 'λ')
    )).join(',');
  }

  // Verificar si una transición es un bucle
  isSelfLoop(from, to) {
    return from === to;
  }

  // Verificar si existe una transición reversa
  hasReverseTransition(grouped, to, from) {
    const reverseKey = `${to}__${from}`;
    return !!grouped[reverseKey];
  }

  // Calcular punto en curva de Bézier
  bezierPoint(t, p0, p1, p2, p3) {
    const mt = 1 - t;
    return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3;
  }

  // Calcular propiedades para auto-bucle (self-loop)
  calculateSelfLoopProps(fromState) {
    const loopRadius = 48;
    const angleStart = -Math.PI / 2 - 1.1;
    const angleEnd = -Math.PI / 2 + 1.1;

    const x0 = fromState.x + Math.cos(angleStart) * this.STATE_RADIUS;
    const y0 = fromState.y + Math.sin(angleStart) * this.STATE_RADIUS;
    const x3 = fromState.x + Math.cos(angleEnd) * this.STATE_RADIUS;
    const y3 = fromState.y + Math.sin(angleEnd) * this.STATE_RADIUS;

    const verticalBoost = 38;
    const cx1 = fromState.x + Math.cos(angleStart) * (this.STATE_RADIUS + loopRadius);
    const cy1 = fromState.y + Math.sin(angleStart) * (this.STATE_RADIUS + loopRadius) - verticalBoost;
    const cx2 = fromState.x + Math.cos(angleEnd) * (this.STATE_RADIUS + loopRadius);
    const cy2 = fromState.y + Math.sin(angleEnd) * (this.STATE_RADIUS + loopRadius) - verticalBoost;

    return {
      curvePoints: [x0, y0, cx1, cy1, cx2, cy2, x3, y3],
      endPoint: { x: x3, y: y3 },
      controlPoint: { x: cx2, y: cy2 },
      labelPosition: {
        x: this.bezierPoint(0.5, x0, cx1, cx2, x3),
        y: this.bezierPoint(0.5, y0, cy1, cy2, y3) - 8
      }
    };
  }

  // Calcular propiedades de la flecha para auto-bucle
  calculateSelfLoopArrow(endPoint, controlPoint) {
    const arrowLength = 14;
    const arrowAngle = Math.atan2(endPoint.y - controlPoint.y, endPoint.x - controlPoint.x);
    const arrowBaseX = endPoint.x - Math.cos(arrowAngle) * 2;
    const arrowBaseY = endPoint.y - Math.sin(arrowAngle) * 2;

    return [
      endPoint.x, endPoint.y,
      arrowBaseX - Math.cos(arrowAngle - Math.PI / 7) * arrowLength,
      arrowBaseY - Math.sin(arrowAngle - Math.PI / 7) * arrowLength,
      endPoint.x, endPoint.y,
      arrowBaseX - Math.cos(arrowAngle + Math.PI / 7) * arrowLength,
      arrowBaseY - Math.sin(arrowAngle + Math.PI / 7) * arrowLength
    ];
  }

  // Calcular propiedades para transición normal
  calculateNormalTransitionProps(fromState, toState, hasReverse) {
    const deltaX = toState.x - fromState.x;
    const deltaY = toState.y - fromState.y;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    if (distance === 0) return null;

    const unitX = deltaX / distance;
    const unitY = deltaY / distance;
    const extraPad = 0;
    const startX = fromState.x + unitX * (this.STATE_RADIUS + extraPad);
    const startY = fromState.y + unitY * (this.STATE_RADIUS + extraPad);
    const endX = toState.x - unitX * (this.STATE_RADIUS + extraPad);
    const endY = toState.y - unitY * (this.STATE_RADIUS + extraPad);

    let points, textX, textY, arrowEndX, arrowEndY, ux, uy;

    if (hasReverse) {
      const curvature = 0.25;
      const perpX = -unitY;
      const perpY = unitX;
      const curveSign = 1;

      const control1X = (startX + endX) / 2 + curveSign * curvature * distance * perpX;
      const control1Y = (startY + endY) / 2 + curveSign * curvature * distance * perpY;
      const control2X = control1X;
      const control2Y = control1Y;

      points = [startX, startY, control1X, control1Y, control2X, control2Y, endX, endY];
      textX = control1X;
      textY = control1Y - 8;

      ux = endX - control2X;
      uy = endY - control2Y;
      const norm = Math.sqrt(ux * ux + uy * uy);
      if (norm > 0) { ux /= norm; uy /= norm; }
      arrowEndX = endX;
      arrowEndY = endY;
    } else {
      points = [startX, startY, endX, endY];
      textX = (startX + endX) / 2;
      textY = (startY + endY) / 2 - 8;
      ux = unitX;
      uy = unitY;
      arrowEndX = endX;
      arrowEndY = endY;
    }

    return {
      points,
      textPosition: { x: textX, y: textY },
      arrowProps: { endX: arrowEndX, endY: arrowEndY, ux, uy },
      isBezier: points.length === 8
    };
  }

  // Calcular puntos de la flecha normal
  calculateNormalArrow(arrowProps) {
    const { endX, endY, ux, uy } = arrowProps;
    const arrowLength = 12;
    const arrowWidth = 6;

    return [
      endX,
      endY,
      endX - arrowLength * ux - arrowWidth * uy,
      endY - arrowLength * uy + arrowWidth * ux,
      endX - arrowLength * ux + arrowWidth * uy,
      endY - arrowLength * uy - arrowWidth * ux
    ];
  }

  // Obtener propiedades comunes para líneas
  getLineBaseProps() {
    return {
      stroke: '#374151',
      strokeWidth: 2,
      fill: "transparent",
      listening: true,
      perfectDrawEnabled: false,
      shadowForStrokeEnabled: false
    };
  }

  // Obtener propiedades para líneas de Bézier
  getBezierLineProps(points) {
    return {
      ...this.getLineBaseProps(),
      points,
      bezier: true
    };
  }

  // Obtener propiedades para líneas rectas
  getStraightLineProps(points) {
    return {
      ...this.getLineBaseProps(),
      points
    };
  }

  // Obtener propiedades para flechas
  getArrowProps(points) {
    return {
      points,
      stroke: '#374151',
      strokeWidth: 2,
      fill: '#374151',
      closed: true,
      listening: true,
      perfectDrawEnabled: false,
      shadowForStrokeEnabled: false
    };
  }

  // Obtener propiedades para texto
  getTextProps(x, y, text, transitionId) {
    const { onTransitionTextDoubleClick } = this.props;

    return {
      x,
      y,
      text,
      fontSize: 14,
      fontFamily: "monospace",
      fill: '#374151',
      listening: true,
      perfectDrawEnabled: false,
      offsetX: text.length * 4,
      offsetY: 7,
      onClick: (e) => {
        e.cancelBubble = true;
        this.props.onTransitionClick?.(e, transitionId);
      },
      onDblClick: (e) => {
        e.cancelBubble = true;
        this.props.onTransitionTextDoubleClick?.(transitionId);
      }
      // onMouseDown: (e) => e.cancelBubble = true
    };
  }

  // Obtener datos procesados para renderizado
  getProcessedTransitions() {
    const { automaton } = this.props;
    const grouped = this.groupTransitions();
    const processedTransitions = [];

    Object.entries(grouped).forEach(([key, transitions]) => {
      const from = transitions[0].from;
      const to = transitions[0].to;
      const fromState = automaton.states.get(from);
      const toState = automaton.states.get(to);

      if (!fromState || !toState) return;

      const isSelfLoop = this.isSelfLoop(from, to);
      const hasReverse = this.hasReverseTransition(grouped, to, from);
      const symbols = this.getSymbolsText(transitions);

      processedTransitions.push({
        key,
        transitions,
        fromState,
        toState,
        isSelfLoop,
        hasReverse,
        symbols,
        transitionId: transitions[0].id
      });
    });

    return processedTransitions;
  }
}