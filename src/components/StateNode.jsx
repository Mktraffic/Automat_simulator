import React from 'react';
import { Circle, Text, Arrow, Group } from 'react-konva';
import { StateNodeController } from '../controllers/StateNodeController';

const StateNode = (props) => {
  const controller = new StateNodeController(props);

  return (
    <Group key={controller.getGroupKey()} {...controller.getGroupProps()}>
      {/* Estado principal */}
      <Circle {...controller.getMainCircleProps()} />
      
      {/* Círculo interno para estados finales */}
      {controller.shouldShowFinalCircle() && (
        <Circle {...controller.getFinalCircleProps()} />
      )}
      
      {/* Etiqueta del estado */}
      <Text {...controller.getTextProps()} />
      
      {/* Flecha de estado inicial */}
      {controller.shouldShowInitialArrow() && (
        <Arrow {...controller.getArrowProps()} />
      )}
    </Group>
  );
};

export default StateNode;