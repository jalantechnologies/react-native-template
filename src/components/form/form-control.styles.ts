import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';

export const useFormControlStyles = () => {
  const { colors, radius, spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      gap: spacing.xs,
      marginBottom: spacing.xs,
      padding: spacing.xs,
    },
    label: {
      color: colors.primary,
      fontSize: 14,
      lineHeight: undefined,
      minHeight: 24,
      paddingVertical: 0,
    },
    inputContainer: {
      borderRadius: radius.md,
    },
    inputContainerError: {
      borderColor: colors.error,
      borderWidth: 1,
    },
    error: {
      letterSpacing: 0.5,
      lineHeight: undefined,
      marginTop: spacing.xxs,
      paddingVertical: 0,
    },
  });
};
