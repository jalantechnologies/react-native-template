import React, { forwardRef, useState } from 'react';
import { TextInput } from 'react-native-paper';
import VisibilityOffIcon from 'react-native-template/assets/icons/visibility-off.svg';
import VisibilityIcon from 'react-native-template/assets/icons/visibility.svg';

import { useAppTheme } from '../../theme';
import { InputRef, PasswordInputProps } from '../../types';

import Input from './input';

const PasswordInput = forwardRef<InputRef, PasswordInputProps>(
  ({ disabled, label = 'Password', testID, ...props }, ref) => {
    const { colors, iconSize } = useAppTheme();

    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    const VisibilitySvg = isPasswordVisible ? VisibilityIcon : VisibilityOffIcon;
    const renderVisibilityIcon = () => (
      <VisibilitySvg
        width={iconSize.sm}
        height={iconSize.sm}
        fill={disabled ? colors.onSurfaceDisabled : colors.primary}
      />
    );

    return (
      <Input
        {...props}
        ref={ref}
        disabled={disabled}
        endEnhancer={
          <TextInput.Icon
            accessibilityLabel={isPasswordVisible ? 'Hide password' : 'Show password'}
            forceTextInputFocus={false}
            icon={renderVisibilityIcon}
            onPress={() => setIsPasswordVisible(prev => !prev)}
            testID={testID && `${testID}-toggle-visibility`}
          />
        }
        label={label}
        secureTextEntry={!isPasswordVisible}
        testID={testID}
      />
    );
  },
);

export default PasswordInput;
