import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useProfileInfoStyles = () => {
  const { colors, spacing } = useAppTheme();

  return StyleSheet.create({
    avatar: {
      backgroundColor: colors.outline,
    },
    avatarText: {
      color: colors.primary,
      fontSize: 18,
      fontWeight: 'bold',
    },
    name: {
      fontWeight: '600',
      lineHeight: 32,
      marginRight: spacing.sm,
    },
    phoneNumber: {
      fontSize: 14,
      lineHeight: 24,
    },
  });
};
