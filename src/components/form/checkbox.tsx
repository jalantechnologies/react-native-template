import React from 'react';
import { View } from 'react-native';
import { Icon, Text, TouchableRipple } from 'react-native-paper';

import { useAppTheme } from '../../theme';
import { CheckboxProps, CheckboxShape, CheckboxSize } from '../../types';

import { useCheckboxStyles } from './checkbox.styles';

const ICONS = {
  [CheckboxShape.SQUARE]: {
    checked: 'checkbox-marked',
    indeterminate: 'minus-box',
    unchecked: 'checkbox-blank-outline',
  },
  [CheckboxShape.CIRCLE]: {
    checked: 'check-circle',
    indeterminate: 'minus-circle',
    unchecked: 'checkbox-blank-circle-outline',
  },
};

const Checkbox: React.FC<CheckboxProps> = ({
  accessibilityLabel,
  checked = false,
  disabled = false,
  indeterminate = false,
  label,
  onPress,
  shape = CheckboxShape.SQUARE,
  size = CheckboxSize.SMALL,
}) => {
  const { spacing } = useAppTheme();
  const { iconColor, iconSize, styles } = useCheckboxStyles({ checked, disabled, shape, size });

  const getStatus = () => {
    if (!checked) {
      return 'unchecked';
    }
    return indeterminate ? 'indeterminate' : 'checked';
  };

  return (
    <View style={styles.container}>
      <TouchableRipple
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: checked && indeterminate ? 'mixed' : checked, disabled }}
        borderless
        disabled={disabled}
        hitSlop={spacing.md}
        onPress={() => onPress(label)}
        style={styles.box}
      >
        <Icon color={iconColor} size={iconSize} source={ICONS[shape][getStatus()]} />
      </TouchableRipple>
      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
};

export default Checkbox;
