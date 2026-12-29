import React from 'react';

import { AnimatedContainer } from './components/AnimatedContainer';
import { ErrorToast } from './components/ErrorToast';
import { InfoToast } from './components/InfoToast';
import { SuccessToast } from './components/SuccessToast';
import {
  ToastConfig,
  ToastConfigParams,
  ToastData,
  ToastHideParams,
  ToastOptions,
  ToastShowParams
} from './types';

export type ToastUIProps = {
  isVisible: boolean;
  options: Required<ToastOptions>;
  data: ToastData;
  show: (params: ToastShowParams) => void;
  hide: (params: ToastHideParams) => void;
  config?: ToastConfig;
  onRestorePosition?: () => void;
};

const defaultToastConfig: ToastConfig = {
  success: (props) => <SuccessToast {...props} />,
  error: (props) => <ErrorToast {...props} />,
  info: (props) => <InfoToast {...props} />
};

function renderComponent({
  data,
  options,
  config,
  isVisible,
  show,
  hide
}: ToastUIProps) {
  const { text1, text2 } = data;
  const {
    type,
    onPress,
    text1Style,
    text2Style,
    position,
    visibilityTime,
    props
  } = options;

  const toastConfig = {
    ...defaultToastConfig,
    ...config
  };
  // React 17's component types have a narrower return type than ToastConfig.
  const ToastComponent = toastConfig[type] as React.ComponentType<
    ToastConfigParams<unknown>
  >;

  if (!ToastComponent) {
    throw new Error(
      `Toast type: '${type}' does not exist. You can add it via the 'config' prop on the Toast instance. Learn more: https://github.com/calintamas/react-native-toast-message/blob/master/README.md`
    );
  }

  // Give each layout its own hook state and cleanup lifecycle.
  return React.createElement(ToastComponent, {
    key: type,
    position,
    type,
    isVisible,
    visibilityTime,
    text1,
    text2,
    text1Style,
    text2Style,
    show,
    hide,
    onPress,
    props
  });
}

export function ToastUI(props: ToastUIProps) {
  const { isVisible, options, hide, config, onRestorePosition } = props;
  const {
    position,
    topOffset,
    bottomOffset,
    keyboardOffset,
    avoidKeyboard,
    swipeable,
    animationConfig
  } = options;

  return (
    <AnimatedContainer
      isVisible={isVisible}
      unmountOnHide={Boolean(config?.[options.type])}
      position={position}
      topOffset={topOffset}
      bottomOffset={bottomOffset}
      keyboardOffset={keyboardOffset}
      avoidKeyboard={avoidKeyboard}
      swipeable={swipeable}
      animationConfig={animationConfig}
      onHide={hide}
      onRestorePosition={onRestorePosition}>
      {renderComponent(props)}
    </AnimatedContainer>
  );
}
