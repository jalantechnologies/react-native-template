import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';
import { palette } from '../../../theme/palette';

export const useTaskStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    actions: {
      padding: 0,
      paddingBottom: spacing.sm,
    },
    card: {
      backgroundColor: colors.surfaceVariant,
      borderColor: colors.outline,
      borderRadius: 8,
      borderWidth: 1,
      shadowColor: palette.primary[900],
    },
    cardContent: {
      paddingHorizontal: spacing.xl,
      paddingVertical: spacing.md,
    },
    container: {
      flexDirection: 'row',
      gap: spacing.lg,
      marginTop: spacing['3xl'],
    },
    description: {
      paddingHorizontal: 0,
    },
    descriptionText: {
      fontSize: 14,
      lineHeight: 24,
    },
    title: {
      minHeight: 0,
      paddingBottom: spacing.sm,
      paddingLeft: 0,
    },
    titleText: {
      color: palette.primary[900],
      fontWeight: 'bold',
      letterSpacing: 0.5,
      lineHeight: 24,
      marginBottom: 0,
      minHeight: 0,
      paddingRight: 0,
    },
  });
};
