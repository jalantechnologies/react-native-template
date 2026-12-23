import React from 'react';
import { Pressable } from 'react-native';
import { Icon, Text } from 'react-native-paper';

import { RadioButtonKind, RadioButtonProps, RadioButtonSize } from '../../types';

import { useRadioButtonStyles } from './radio-button.styles';

const RadioButton: React.FC<RadioButtonProps> = ({
  disabled = false,
  kind = RadioButtonKind.PRIMARY,
  label,
  onPress,
  selected,
  size = RadioButtonSize.LARGE,
  value,
}) => {
  const { iconColor, iconSize, styles } = useRadioButtonStyles({ disabled, kind, selected, size });

  return (
    <Pressable
      accessibilityLabel={label || value}
      accessibilityRole="radio"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={() => onPress(value)}
      style={styles.container}
    >
      <Icon
        color={iconColor}
        size={iconSize}
        source={selected ? 'radiobox-marked' : 'radiobox-blank'}
      />
      {label && <Text style={styles.label}>{label}</Text>}
    </Pressable>
  );
};

export default RadioButton;
