import React, { PropsWithChildren } from 'react';

import { SkeletonProps, SkeletonVariant } from '../../types';

import SkeletonItems from './skeleton-items';

const Skeleton: React.FC<PropsWithChildren<SkeletonProps>> = ({
  children,
  count = 1,
  height = 20,
  isVisible = true,
  variant = SkeletonVariant.Rect,
  width = '100%',
}) =>
  isVisible ? (
    <SkeletonItems count={count} height={height} variant={variant} width={width} />
  ) : (
    <>{children}</>
  );

export default Skeleton;
