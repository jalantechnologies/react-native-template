import React, { PropsWithChildren } from 'react';
import { View } from 'react-native';
import { HelperText } from 'react-native-paper';

import { useFormControlStyles } from './form-control.styles';

interface FormControlProps {
  error?: string;
  label?: string;
}

const FormControl: React.FC<PropsWithChildren<FormControlProps>> = ({ children, error, label }) => {
  const styles = useFormControlStyles();

  return (
    <View style={styles.container}>
      {label && (
        <HelperText maxFontSizeMultiplier={null} type="info" padding="none" style={styles.label}>
          {label}
        </HelperText>
      )}
      <View style={[styles.inputContainer, error ? styles.inputContainerError : undefined]}>
        {children}
      </View>
      {error && (
        <HelperText maxFontSizeMultiplier={null} type="error" padding="none" style={styles.error}>
          {error}
        </HelperText>
      )}
    </View>
  );
};

export default FormControl;
