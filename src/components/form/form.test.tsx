import { fireEvent, render, screen } from '@testing-library/react-native';
import React, { useState } from 'react';
import { TextInput } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../../theme';
import { InputStatus } from '../../types';
import {
  Button,
  Checkbox,
  FormControl,
  Input,
  OTPInput,
  PasswordInput,
  RadioButton,
} from '../index';

jest.mock('react-native-template/assets/icons/visibility.svg', () => 'VisibilityIcon');
jest.mock('react-native-template/assets/icons/visibility-off.svg', () => 'VisibilityOffIcon');

const renderWithTheme = (element: React.ReactElement) =>
  render(<PaperProvider theme={theme}>{element}</PaperProvider>);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Button', () => {
  it('calls onClick when pressed', () => {
    const onClick = jest.fn();
    renderWithTheme(<Button onClick={onClick}>Save</Button>);

    fireEvent.press(screen.getByText('Save'));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it.each([{ isLoading: true }, { disabled: true }])('ignores presses with %p', props => {
    const onClick = jest.fn();
    renderWithTheme(
      <Button {...props} onClick={onClick}>
        Save
      </Button>,
    );

    fireEvent.press(screen.getByText('Save'));

    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a text enhancer as text', () => {
    renderWithTheme(<Button startEnhancer="+">Add</Button>);

    expect(screen.getByText('+')).toBeTruthy();
  });
});

describe('Input', () => {
  it('shows a text enhancer while the field is empty', () => {
    renderWithTheme(<Input placeholder="Amount" startEnhancer="$" />);

    expect(screen.getByText('$')).toBeVisible();
  });

  it('shows the message only with an error or success status', () => {
    const { rerender } = renderWithTheme(<Input message="Too short" status={InputStatus.ERROR} />);
    expect(screen.getByText('Too short')).toBeTruthy();

    rerender(
      <PaperProvider theme={theme}>
        <Input message="Too short" />
      </PaperProvider>,
    );

    expect(screen.queryByText('Too short')).toBeNull();
  });

  it('cannot be edited when disabled', () => {
    renderWithTheme(<Input disabled value="Rao" />);

    expect(screen.getByDisplayValue('Rao').props.editable).toBe(false);
  });
});

describe('OTPInput', () => {
  const OTPForm = () => {
    const [otp, setOtp] = useState(['', '', '', '']);
    return <OTPInput length={4} otp={otp} setOtp={setOtp} />;
  };

  it('moves to the next box on a digit and back on backspace in an empty box', () => {
    renderWithTheme(<OTPForm />);
    const inputs = screen.UNSAFE_getAllByType(TextInput);
    const [focusFirst, focusSecond] = inputs.map(input => {
      input.instance.focus = jest.fn();
      return input.instance.focus;
    });

    fireEvent.changeText(inputs[0], '1');
    expect(focusSecond).toHaveBeenCalledTimes(1);

    fireEvent(inputs[0], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    fireEvent.changeText(inputs[1], '2');
    fireEvent(inputs[1], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    expect(focusFirst).not.toHaveBeenCalled();

    fireEvent.changeText(inputs[1], '');
    fireEvent(inputs[1], 'keyPress', { nativeEvent: { key: 'Backspace' } });
    expect(focusFirst).toHaveBeenCalledTimes(1);
    expect(screen.getByDisplayValue('1')).toBeTruthy();
  });
});

describe('PasswordInput', () => {
  it('shows and hides the password', () => {
    renderWithTheme(<PasswordInput value="secret" />);
    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(true);

    fireEvent.press(screen.getByLabelText('Show password'));

    expect(screen.getByDisplayValue('secret').props.secureTextEntry).toBe(false);
    expect(screen.getByLabelText('Hide password')).toBeTruthy();
  });
});

describe('Checkbox and RadioButton', () => {
  it('report their state and value', () => {
    const onCheck = jest.fn();
    const onSelect = jest.fn();
    renderWithTheme(
      <>
        <Checkbox checked label="Agree" onPress={onCheck} />
        <RadioButton label="Daily" onPress={onSelect} selected={false} value="daily" />
      </>,
    );

    fireEvent.press(screen.getByRole('checkbox', { checked: true }));
    fireEvent.press(screen.getByRole('radio', { selected: false }));

    expect(onCheck).toHaveBeenCalledWith('Agree');
    expect(onSelect).toHaveBeenCalledWith('daily');
  });
});

describe('FormControl', () => {
  it('shows the error only when there is one', () => {
    const { rerender } = renderWithTheme(<FormControl label="Title" error="Title is required" />);
    expect(screen.getByText('Title is required')).toBeTruthy();

    rerender(
      <PaperProvider theme={theme}>
        <FormControl label="Title" error="" />
      </PaperProvider>,
    );

    expect(screen.queryByText('Title is required')).toBeNull();
    expect(screen.getByText('Title')).toBeTruthy();
  });
});
