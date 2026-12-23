import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { CheckboxShape, CheckboxSize } from '../../types';

interface CheckboxStyleOptions {
  checked: boolean;
  disabled: boolean;
  shape: CheckboxShape;
  size: CheckboxSize;
}

export const useCheckboxStyles = ({ checked, disabled, shape, size }: CheckboxStyleOptions) => {
  const { colors, radius, spacing } = useAppTheme();

  const isSmall = size === CheckboxSize.SMALL;
  const boxSize = isSmall ? 16 : 20;

  // A Material Design icon is 24 units wide: its square box fills 18 of them, its circle 20.
  const iconSize = boxSize * (24 / (shape === CheckboxShape.SQUARE ? 18 : 20));

  const getIconColor = () => {
    if (disabled) {
      return palette.secondary[300];
    }
    return checked ? colors.primary : palette.secondary[400];
  };

  const styles = StyleSheet.create({
    container: {
      alignItems: 'center',
      flexDirection: 'row',
      gap: spacing.sm,
    },
    box: {
      borderRadius: radius.sm,
      margin: (boxSize - iconSize) / 2,
    },
    label: {
      color: disabled ? colors.onSurfaceDisabled : colors.onSurface,
      fontSize: isSmall ? 14 : 18,
    },
  });

  return { iconColor: getIconColor(), iconSize, styles };
};
