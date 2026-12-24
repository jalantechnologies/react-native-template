import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { AlertPosition, ButtonColor } from '../../types';

interface AlertStyleOptions {
  color: ButtonColor;
  position: AlertPosition;
}

export const useAlertStyles = ({ color, position }: AlertStyleOptions) => {
  const { bottom } = useSafeAreaInsets();
  const { colors, radius, spacing } = useAppTheme();

  const isBottom = position === AlertPosition.BOTTOM;

  return StyleSheet.create({
    dialog: {
      alignSelf: 'center',
      borderRadius: radius.xl,
      marginHorizontal: 0,
      width: '80%',
      ...(isBottom && {
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
        marginBottom: -bottom,
        marginTop: 'auto',
        width: '100%',
      }),
    },
    content: {
      marginTop: 0,
      paddingBottom: isBottom ? bottom + spacing.sm : spacing.xl,
      paddingHorizontal: isBottom ? spacing.lg : spacing.xl,
      paddingTop: spacing.sm,
    },
    header: {
      alignItems: 'center',
      paddingBottom: spacing.md,
    },
    closeButton: {
      alignSelf: 'flex-end',
    },
    handleBar: {
      backgroundColor: colors.outline,
      borderRadius: radius.xs,
      height: spacing.xs,
      marginBottom: spacing.xl,
      width: '30%',
    },
    icon: {
      alignItems: 'center',
      backgroundColor: palette[color][50],
      borderRadius: radius.lg,
      height: 48,
      justifyContent: 'center',
      width: 48,
    },
    actions: {
      flexGrow: 0,
      flexWrap: 'wrap',
      gap: spacing.md,
      paddingBottom: 0,
      paddingHorizontal: 0,
      paddingTop: spacing.xl,
    },
    action: {
      flexGrow: 1,
      marginRight: 0,
      minWidth: 96,
    },
  });
};

export const useAlertTextStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    title: {
      fontSize: 18,
      lineHeight: 22,
      marginBottom: spacing.sm,
      marginHorizontal: 0,
      marginTop: 0,
      textAlign: 'center',
    },
    body: {
      alignItems: 'center',
      paddingBottom: 0,
      paddingHorizontal: 0,
    },
  });
};
