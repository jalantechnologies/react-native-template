import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { InputStatus } from '../../types';

const BORDER_WIDTH = 1;

interface InputStyleOptions {
  disabled: boolean;
  hasEndEnhancer: boolean;
  hasStartEnhancer: boolean;
  multiline: boolean;
  status: InputStatus;
}

export const useInputStyles = ({
  disabled,
  hasEndEnhancer,
  hasStartEnhancer,
  multiline,
  status,
}: InputStyleOptions) => {
  const { colors, radius, spacing } = useAppTheme();

  const paddingHorizontal = spacing.md + BORDER_WIDTH;

  const getDisabledBorderColor = () => {
    if (status === InputStatus.ERROR) {
      return colors.error;
    }
    return status === InputStatus.SUCCESS ? colors.success : colors.outline;
  };

  return StyleSheet.create({
    wrapper: {
      gap: spacing.sm,
    },
    label: {
      color: disabled ? colors.onSurfaceDisabled : colors.onSurface,
      fontSize: 14,
      fontWeight: '400',
      lineHeight: 20,
      paddingVertical: 0,
    },
    input: {
      backgroundColor: disabled ? colors.surfaceVariant : colors.surface,
      fontSize: 16,
      fontWeight: '400',
    },
    outline: {
      borderRadius: radius.md,
      borderWidth: BORDER_WIDTH,
      ...(disabled && { borderColor: getDisabledBorderColor() }),
    },
    content: {
      color: status === InputStatus.ERROR ? palette.danger[800] : colors.onSurface,
      flex: 1,
      minWidth: 0,
      paddingLeft: hasStartEnhancer ? 0 : paddingHorizontal,
      paddingRight: hasEndEnhancer ? 0 : paddingHorizontal,
      ...(multiline && { minHeight: 96, paddingBottom: spacing.sm, paddingTop: spacing.sm }),
    },
    row: {
      alignItems: 'center',
      flexDirection: 'row',
      paddingLeft: hasStartEnhancer ? paddingHorizontal : 0,
      paddingRight: hasEndEnhancer ? paddingHorizontal : 0,
    },
    enhancer: {
      marginHorizontal: spacing.xs,
    },
    message: {
      color: status === InputStatus.ERROR ? colors.error : colors.success,
      fontSize: 12,
      fontWeight: '400',
      lineHeight: undefined,
      paddingVertical: 0,
    },
  });
};
