import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { RadioButtonKind, RadioButtonSize } from '../../types';

interface RadioButtonStyleOptions {
  disabled: boolean;
  kind: RadioButtonKind;
  selected: boolean;
  size: RadioButtonSize;
}

export const useRadioButtonStyles = ({
  disabled,
  kind,
  selected,
  size,
}: RadioButtonStyleOptions) => {
  const { colors, spacing } = useAppTheme();

  const isSmall = size === RadioButtonSize.SMALL;
  const circleSize = isSmall ? 16 : 24;

  // The circle fills 20 of the 24 units of a Material Design icon.
  const iconSize = circleSize * (24 / 20);

  const getIconColor = () => {
    if (disabled) {
      return palette.secondary[300];
    }
    return selected ? colors[kind] : palette.secondary[400];
  };

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.xs,
    },
    label: {
      color: disabled ? palette.secondary[400] : colors.onSurface,
      fontSize: isSmall ? 14 : 16,
    },
  });

  return { iconColor: getIconColor(), iconSize, styles };
};
