import React, { RefObject } from 'react';
import {
  Animated,
  GestureResponderEvent,
  PanResponder,
  PanResponderGestureState
} from 'react-native';

import { ToastPosition } from '../types';

export function startShouldSetPanResponder() {
  return true;
}

export function moveShouldSetPanResponder(
  _event: GestureResponderEvent,
  gesture: PanResponderGestureState
) {
  const { dx, dy } = gesture;
  // Fixes onPress handler
  // https://github.com/calintamas/react-native-toast-message/issues/113
  const offset = 2;
  return Math.abs(dx) > offset || Math.abs(dy) > offset;
}

export function shouldDismissView(
  newAnimatedValue: number,
  gesture: PanResponderGestureState,
  position: ToastPosition
) {
  const dismissThreshold = 0.65;
  const { vy, dy } = gesture;
  const isTowardsEdge = position === 'bottom' ? dy > 0 : dy < 0;
  return (
    newAnimatedValue <= dismissThreshold ||
    (Math.abs(vy) >= dismissThreshold && isTowardsEdge)
  );
}

export type UsePanResponderParams = {
  animatedValue: RefObject<Animated.Value>;
  position: ToastPosition;
  computeNewAnimatedValueForGesture: (
    gesture: PanResponderGestureState
  ) => number;
  onDismiss: () => void;
  onRestore: () => void;
  onStart: () => void;
  onEnd: () => void;
  disable?: boolean;
};

export function usePanResponder({
  animatedValue,
  position,
  computeNewAnimatedValueForGesture,
  onDismiss,
  onRestore,
  onStart,
  onEnd,
  disable
}: UsePanResponderParams) {
  const onGrant = React.useCallback(() => {
      if (disable) return;
      onStart();
    },
    [onStart, disable]
  );

  const onMove = React.useCallback(
    (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
      if (disable) return;

      const newAnimatedValue = computeNewAnimatedValueForGesture(gesture);

      animatedValue.current?.setValue(newAnimatedValue);
    },
    [animatedValue, computeNewAnimatedValueForGesture, disable]
  );

  const onRelease = React.useCallback(
    (_event: GestureResponderEvent, gesture: PanResponderGestureState) => {
      onEnd();

      if (disable) return;

      const newAnimatedValue = computeNewAnimatedValueForGesture(gesture);
      if (shouldDismissView(newAnimatedValue, gesture, position)) {
        onDismiss();
      } else {
        onRestore();
      }
    },
    [
      computeNewAnimatedValueForGesture,
      onEnd,
      onDismiss,
      onRestore,
      disable,
      position
    ]
  );

  const onTerminate = React.useCallback(() => {
    onEnd();
    if (disable) return;
    onRestore();
  }, [onEnd, onRestore, disable]);

  const panResponder = React.useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: startShouldSetPanResponder,
        onPanResponderGrant: onGrant,
        onMoveShouldSetPanResponder: moveShouldSetPanResponder,
        onMoveShouldSetPanResponderCapture: moveShouldSetPanResponder,
        onPanResponderMove: onMove,
        onPanResponderRelease: onRelease,
        onPanResponderTerminate: onTerminate
      }),
    [onMove, onRelease, onTerminate, onGrant]
  );

  return {
    panResponder,
    onGrant,
    onMove,
    onRelease,
    onTerminate
  };
}
