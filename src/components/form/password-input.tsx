import React, { forwardRef, useState } from 'react';
import { TouchableOpacity } from 'react-native';
import VisibilityOffIcon from 'react-native-template/assets/icons/visibility-off.svg';
import VisibilityIcon from 'react-native-template/assets/icons/visibility.svg';

import { useAppTheme } from '../../theme';
import { InputRef, PasswordInputProps } from '../../types';

import Input from './input';

const PasswordInput = forwardRef<InputRef, PasswordInputProps>(
  ({ disabled, label = 'Password', testID, ...props }, ref) => {
    const { colors, iconSize, spacing } = useAppTheme();

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const VisibilitySvg = isPasswordVisible ? VisibilityIcon : VisibilityOffIcon;

    return (
      <Input
        {...props}
        ref={ref}
        disabled={disabled}
        endEnhancer={
          <TouchableOpacity
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            accessibilityRole="button"
            hitSlop={spacing.md}
            onPress={() => setIsPasswordVisible(prev => !prev)}
            testID={testID && `${testID}-toggle-visibility`}
          >
            <VisibilitySvg
              width={iconSize.sm}
              height={iconSize.sm}
              fill={disabled ? colors.onSurfaceDisabled : colors.primary}
            />
          </TouchableOpacity>
        }
        label={label}
        secureTextEntry={!isPasswordVisible}
        testID={testID}
      />
    );
  },
);

export default PasswordInput;
