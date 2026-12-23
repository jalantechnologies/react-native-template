import React, { useRef } from 'react';
import { NativeSyntheticEvent, TextInputKeyPressEventData, View } from 'react-native';

import { KeyboardKeys } from '../../constants';
import { InputRef, KeyboardTypes } from '../../types';

import Input from './input';
import { useOTPInputStyles } from './otp-input.styles';

interface OTPInputProps {
  length: number;
  otp: string[];
  setOtp: (otp: string[]) => void;
}

const OTPInput: React.FC<OTPInputProps> = ({ length, otp, setOtp }) => {
  const styles = useOTPInputStyles();
  const inputsRef = useRef<Array<InputRef | null>>([]);

  const handleChange = (text: string, index: number) => {
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);

    if (text && index < length - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
    index: number,
  ) => {
    if (event.nativeEvent.key === KeyboardKeys.BACKSPACE && index > 0 && otp[index] === '') {
      inputsRef.current[index - 1]?.focus();
    }
  };

  return (
    <View style={styles.container}>
      {Array.from({ length }, (_, index) => (
        <View key={index} style={styles.digit}>
          <Input
            ref={input => {
              inputsRef.current[index] = input;
            }}
            keyboardType={KeyboardTypes.NUMERIC}
            maxLength={1}
            onChangeText={text => handleChange(text, index)}
            onKeyPress={event => handleKeyPress(event, index)}
            textAlign="center"
            value={otp[index]}
          />
        </View>
      ))}
    </View>
  );
};

export default OTPInput;
