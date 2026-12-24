import { StyleSheet, useWindowDimensions } from 'react-native';

import { useAppTheme } from '../../theme';

const MAX_DIALOG_WIDTH = 400;

export const useModalStyles = () => {
  const { colors, radius, spacing } = useAppTheme();
  const { width } = useWindowDimensions();

  return StyleSheet.create({
    screen: {
      flex: 1,
    },
    dialog: {
      alignSelf: 'center',
      borderRadius: radius.md,
      marginHorizontal: 0,
      marginVertical: 0,
      width: Math.min(width * 0.9, MAX_DIALOG_WIDTH),
    },
    content: {
      marginTop: 0,
      padding: spacing.sm,
    },
    header: {
      alignItems: 'center',
      flexDirection: 'row',
      paddingVertical: spacing.xs,
    },
    title: {
      color: colors.primary,
      flex: 1,
      fontSize: 18,
      lineHeight: 22,
      marginBottom: 0,
      marginHorizontal: 0,
      marginTop: 0,
    },
    body: {
      paddingBottom: spacing.lg,
      paddingHorizontal: 0,
      paddingTop: spacing.lg,
    },
    footer: {
      alignItems: 'center',
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.lg,
      justifyContent: 'flex-end',
      margin: spacing.lg,
    },
    // Lets the buttons sit side by side and stack when they no longer fit.
    action: {
      flexGrow: 1,
      minWidth: 120,
    },
  });
};
