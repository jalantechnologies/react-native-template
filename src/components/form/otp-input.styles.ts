import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../theme';

export const useOTPInputStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      gap: spacing.sm,
      width: '100%',
    },
    digit: {
      flex: 1,
    },
  });
};
