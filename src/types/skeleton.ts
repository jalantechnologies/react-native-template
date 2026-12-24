import { DimensionValue } from 'react-native';

export enum SkeletonVariant {
  Rect = 'rect',
  Rounded = 'rounded',
  Circle = 'circle',
  Text = 'text',
}

export interface SkeletonProps {
  count?: number;
  height?: DimensionValue;
  isVisible?: boolean;
  variant?: SkeletonVariant;
  width?: DimensionValue;
}
