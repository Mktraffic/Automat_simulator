import React from 'react';
import { Line, Text, Group } from 'react-konva';
import { TransitionsLayerController } from '../controllers/TransitionsLayerController';

const SelfLoopTransition = ({ controller, data }) => {
  const loopProps = controller.calculateSelfLoopProps(data.fromState);
  const arrowPoints = controller.calculateSelfLoopArrow(loopProps.endPoint, loopProps.controlPoint);

  return (
    <Group key={data.key}>
      <Line {...controller.getBezierLineProps(loopProps.curvePoints)} />
      <Line {...controller.getArrowProps(arrowPoints)} />
      <Text {...controller.getTextProps(
        loopProps.labelPosition.x,
        loopProps.labelPosition.y,
        data.symbols,
        data.transitionId
      )} />
    </Group>
  );
};

const NormalTransition = ({ controller, data }) => {
  const transitionProps = controller.calculateNormalTransitionProps(
    data.fromState, 
    data.toState, 
    data.hasReverse
  );

  if (!transitionProps) return null;

  const arrowPoints = controller.calculateNormalArrow(transitionProps.arrowProps);

  return (
    <Group key={data.key}>
      {transitionProps.isBezier ? (
        <Line {...controller.getBezierLineProps(transitionProps.points)} />
      ) : (
        <Line {...controller.getStraightLineProps(transitionProps.points)} />
      )}
      <Line {...controller.getArrowProps(arrowPoints)} />
      <Text {...controller.getTextProps(
        transitionProps.textPosition.x,
        transitionProps.textPosition.y,
        data.symbols,
        data.transitionId
      )} />
    </Group>
  );
};

const TransitionsLayer = (props) => {
  const controller = new TransitionsLayerController(props);
  const processedTransitions = controller.getProcessedTransitions();

  return (
    <>
      {processedTransitions.map((data) => {
        if (data.isSelfLoop) {
          return <SelfLoopTransition key={data.key} controller={controller} data={data} />;
        } else {
          return <NormalTransition key={data.key} controller={controller} data={data} />;
        }
      })}
    </>
  );
};

export default TransitionsLayer;