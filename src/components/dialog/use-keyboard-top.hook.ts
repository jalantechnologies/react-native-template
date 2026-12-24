import { useEffect, useState } from 'react';
import { Keyboard, KeyboardEvent } from 'react-native';

const KEYBOARD_HIDDEN_TOP = Infinity;

export const useKeyboardTop = (isListening: boolean) => {
  const [keyboardTop, setKeyboardTop] = useState(KEYBOARD_HIDDEN_TOP);

  useEffect(() => {
    if (!isListening) {
      return undefined;
    }

    const moveTo = (top: number, event: KeyboardEvent) => {
      Keyboard.scheduleLayoutAnimation(event);
      setKeyboardTop(top);
    };
    const onShow = (event: KeyboardEvent) => moveTo(event.endCoordinates.screenY, event);
    const onHide = (event: KeyboardEvent) => moveTo(KEYBOARD_HIDDEN_TOP, event);

    setKeyboardTop(Keyboard.metrics()?.screenY ?? KEYBOARD_HIDDEN_TOP);

    const subscriptions = [
      Keyboard.addListener('keyboardWillShow', onShow),
      Keyboard.addListener('keyboardDidShow', onShow),
      Keyboard.addListener('keyboardWillHide', onHide),
      Keyboard.addListener('keyboardDidHide', onHide),
    ];
    return () => subscriptions.forEach(subscription => subscription.remove());
  }, [isListening]);

  return keyboardTop;
};
