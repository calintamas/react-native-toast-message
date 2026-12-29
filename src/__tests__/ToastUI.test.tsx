/* eslint-env jest */

import { act, render } from '@testing-library/react-native';
import React from 'react';
import { Animated } from 'react-native';

import { ToastUI, ToastUIProps } from '../ToastUI';
import { DEFAULT_OPTIONS } from '../useToast';

const setup = (props?: Partial<ToastUIProps>) => {
  const show = jest.fn();
  const hide = jest.fn();

  const utils = render(
    <ToastUI
      isVisible
      options={DEFAULT_OPTIONS}
      data={{
        text1: 'text1',
        text2: 'text2'
      }}
      show={show}
      hide={hide}
      {...props}
    />
  );
  return {
    ...utils
  };
};

describe('test ToastUI component', () => {
  it('renders defaults', () => {
    const { queryByText } = setup();
    expect(queryByText('text1')).toBeDefined();
    expect(queryByText('text2')).toBeDefined();
  });

  it('renders error type Toast', () => {
    const { queryByText } = setup({
      options: {
        ...DEFAULT_OPTIONS,
        type: 'error'
      }
    });
    expect(queryByText('text1')).toBeDefined();
    expect(queryByText('text2')).toBeDefined();
  });

  it('renders info type Toast', () => {
    const { queryByText } = setup({
      options: {
        ...DEFAULT_OPTIONS,
        type: 'info'
      }
    });
    expect(queryByText('text1')).toBeDefined();
    expect(queryByText('text2')).toBeDefined();
  });

  it('passes visibilityTime to custom Toast layouts', () => {
    const customToast = jest.fn((_props: unknown) => null);

    setup({
      options: {
        ...DEFAULT_OPTIONS,
        type: 'custom',
        visibilityTime: 10000
      },
      config: {
        custom: customToast
      }
    });

    expect(customToast.mock.calls[0][0]).toEqual(
      expect.objectContaining({ visibilityTime: 10000 })
    );
  });

  it('keeps hooks local to each custom layout when switching types', () => {
    const cleanup = jest.fn();
    const mounted = jest.fn();
    const First = () => {
      React.useEffect(() => cleanup, []);
      return null;
    };
    const Second = () => {
      React.useEffect(() => {
        mounted();
      }, []);
      return null;
    };
    const props = {
      data: {},
      show: jest.fn(),
      hide: jest.fn(),
      config: { first: First, second: Second }
    };
    const { rerender } = setup({
      ...props,
      options: { ...DEFAULT_OPTIONS, type: 'first' }
    });
    rerender(
      <ToastUI
        {...props}
        isVisible
        options={{ ...DEFAULT_OPTIONS, type: 'second' }}
      />
    );
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(mounted).toHaveBeenCalledTimes(1);
  });

  it('unmounts a custom layout only after its current exit finishes', () => {
    const start = jest.fn();
    const spring = jest.spyOn(Animated, 'spring').mockReturnValue({
      start,
      stop: jest.fn(),
      reset: jest.fn()
    });
    const cleanup = jest.fn();
    const Custom = () => {
      React.useEffect(() => cleanup, []);
      return null;
    };
    const props = {
      data: {},
      show: jest.fn(),
      hide: jest.fn(),
      config: { custom: Custom },
      options: { ...DEFAULT_OPTIONS, type: 'custom' }
    };
    try {
      const { rerender } = setup(props);
      rerender(<ToastUI {...props} isVisible={false} />);
      const firstExit = start.mock.calls[start.mock.calls.length - 1][0];
      expect(cleanup).not.toHaveBeenCalled();
      rerender(<ToastUI {...props} isVisible />);
      act(() => firstExit({ finished: true }));
      expect(cleanup).not.toHaveBeenCalled();

      rerender(<ToastUI {...props} isVisible={false} />);
      const lastExit = start.mock.calls[start.mock.calls.length - 1][0];
      act(() => lastExit({ finished: true }));
      expect(cleanup).toHaveBeenCalledTimes(1);
    } finally {
      spring.mockRestore();
    }
  });

  it('throws when trying to render an undefined Toast type', () => {
    const type = 'mock';
    expect(() =>
      setup({
        options: {
          ...DEFAULT_OPTIONS,
          type
        }
      })
    ).toThrow(
      new Error(
        `Toast type: '${type}' does not exist. You can add it via the 'config' prop on the Toast instance. Learn more: https://github.com/calintamas/react-native-toast-message/blob/master/README.md`
      )
    );
  });
});
