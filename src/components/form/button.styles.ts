import { StyleSheet, TextStyle, ViewStyle } from 'react-native';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { ButtonColor, ButtonKind, ButtonShape, ButtonSize } from '../../types';

const LABEL_SIZES: Record<ButtonSize, TextStyle> = {
  [ButtonSize.MINI]: { fontSize: 12, lineHeight: 18 },
  [ButtonSize.COMPACT]: { fontSize: 14, lineHeight: 20 },
  [ButtonSize.DEFAULT]: { fontSize: 16, lineHeight: 22 },
  [ButtonSize.LARGE]: { fontSize: 18, lineHeight: 24 },
};

interface ButtonStyleOptions {
  color: ButtonColor;
  disabled: boolean;
  iconPosition?: 'start' | 'end';
  kind: ButtonKind;
  shape: ButtonShape;
  size: ButtonSize;
}

export const useButtonStyles = ({
  color,
  disabled,
  iconPosition,
  kind,
  shape,
  size,
}: ButtonStyleOptions) => {
  const { colors, radius, spacing } = useAppTheme();

  const isLink = kind === ButtonKind.LINK;
  const isContained = kind === ButtonKind.CONTAINED;
  const isDense = size === ButtonSize.COMPACT || size === ButtonSize.MINI;
  const mainColor = palette[color][500];
  const paddingHorizontal = isDense ? spacing.sm : spacing.lg;

  // Paper adds this margin on the outer side of a compact button's icon or spinner.
  const paperIconMargin = isLink ? 6 : 8;

  const getBackgroundColor = () => {
    if (isLink) {
      return 'transparent';
    }
    if (disabled) {
      return colors.surfaceDisabled;
    }
    if (isContained) {
      return mainColor;
    }
    return kind === ButtonKind.DASHED ? colors.surface : 'transparent';
  };

  const getTextColor = () => {
    if (disabled) {
      return palette.secondary[300];
    }
    return isContained ? 'white' : mainColor;
  };

  const getBorderRadius = () => {
    if (shape === ButtonShape.CAPSULE) {
      return radius.full;
    }
    return isLink ? radius.xs : radius.sm;
  };

  return StyleSheet.create({
    button: {
      backgroundColor: getBackgroundColor(),
      borderColor: disabled ? palette.secondary[300] : mainColor,
      borderRadius: getBorderRadius(),
      borderStyle: kind === ButtonKind.DASHED ? 'dashed' : 'solid',
      borderWidth: isLink ? 0 : 1,
    } as ViewStyle,
    content: {
      gap: spacing.sm,
      paddingHorizontal,
      paddingVertical: isDense ? spacing.xs : spacing.sm,
      ...(iconPosition === 'start' && { paddingLeft: paddingHorizontal - paperIconMargin }),
      ...(iconPosition === 'end' && {
        flexDirection: 'row-reverse',
        paddingRight: paddingHorizontal - paperIconMargin,
      }),
    } as ViewStyle,
    label: {
      ...LABEL_SIZES[size],
      color: getTextColor(),
      marginHorizontal: 0,
      marginVertical: 0,
    },
  });
};
