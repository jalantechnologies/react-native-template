import { StyleSheet } from 'react-native';

import { useAppTheme } from '../../../theme';

export const useTaskAddEditModalStyles = () => {
  const { spacing } = useAppTheme();

  return StyleSheet.create({
    form: {
      gap: spacing.lg,
      padding: spacing.lg,
    },
  });
};
