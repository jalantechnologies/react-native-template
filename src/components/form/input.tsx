import React, { forwardRef } from 'react';
import { Platform, Text, View } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';

import { MAX_FONT_SCALE } from '../../constants';
import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { InputProps, InputRef, InputStatus, KeyboardTypes } from '../../types';

import { useInputStyles } from './input.styles';

const toAdornment = (enhancer: React.ReactNode) => {
  if (!enhancer) {
    return undefined;
  }
  if (React.isValidElement(enhancer) && enhancer.type === TextInput.Icon) {
    return enhancer;
  }
  return (
    <TextInput.Icon
      accessible={false}
      icon={() =>
        typeof enhancer === 'string' ? (
          <Text maxFontSizeMultiplier={MAX_FONT_SCALE}>{enhancer}</Text>
        ) : (
          enhancer
        )
      }
    />
  );
};

const Input = forwardRef<InputRef, InputProps>(
  (
    {
      disabled = false,
      endEnhancer,
      keyboardType = KeyboardTypes.DEFAULT,
      label,
      message,
      multiline = false,
      startEnhancer,
      status = InputStatus.DEFAULT,
      textAlign = 'left',
      ...props
    },
    ref,
  ) => {
    const { colors } = useAppTheme();
    const styles = useInputStyles({ disabled, multiline, status });

    const isSuccess = status === InputStatus.SUCCESS;

    return (
      <View style={styles.wrapper}>
        {label && (
          <HelperText maxFontSizeMultiplier={null} type="info" padding="none" style={styles.label}>
            {label}
          </HelperText>
        )}
        <TextInput
          cursorColor={colors.primary}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          selectionColor={Platform.OS === 'ios' ? colors.primary : undefined}
          {...props}
          ref={ref as React.ComponentProps<typeof TextInput>['ref']}
          activeOutlineColor={isSuccess ? colors.success : palette.primary[300]}
          autoCapitalize="none"
          autoCorrect={false}
          contentStyle={styles.content}
          dense
          disabled={disabled}
          error={status === InputStatus.ERROR}
          keyboardType={keyboardType}
          left={toAdornment(startEnhancer)}
          mode="outlined"
          multiline={multiline}
          outlineColor={isSuccess ? colors.success : colors.outline}
          outlineStyle={styles.outline}
          placeholderTextColor={disabled ? colors.onSurfaceDisabled : colors.onSurfaceVariant}
          right={toAdornment(endEnhancer)}
          style={[styles.input, { textAlign }]}
        />
        {status !== InputStatus.DEFAULT && !!message && (
          <HelperText
            maxFontSizeMultiplier={null}
            type={status === InputStatus.ERROR ? 'error' : 'info'}
            padding="none"
            style={styles.message}
          >
            {message}
          </HelperText>
        )}
      </View>
    );
  },
);

export default Input;
