import { StyleSheet, ViewStyle } from 'react-native';

import { useAppTheme } from '../../theme';
import { SkeletonProps, SkeletonVariant } from '../../types';

type SkeletonItemsStyleOptions = Required<Pick<SkeletonProps, 'height' | 'variant' | 'width'>>;

export const useSkeletonItemsStyles = ({ height, variant, width }: SkeletonItemsStyleOptions) => {
  const { colors, radius, spacing } = useAppTheme();

  const variantStyles: Record<SkeletonVariant, ViewStyle> = {
    [SkeletonVariant.Circle]: { borderRadius: radius.full, height, width: height },
    [SkeletonVariant.Rect]: { borderRadius: radius.md, height, width },
    [SkeletonVariant.Rounded]: { borderRadius: radius.xl, height, width },
    [SkeletonVariant.Text]: { borderRadius: radius.sm, height: 16, width },
  };

  return StyleSheet.create({
    container: {
      gap: spacing.sm,
      padding: spacing.sm,
    },
    item: {
      ...variantStyles[variant],
      backgroundColor: colors.outline,
    },
  });
};
