import React, { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';

import { SkeletonProps } from '../../types';

import { useSkeletonItemsStyles } from './skeleton-items.styles';

const PULSE_DURATION_IN_MS = 800;
const PULSE_MIN_OPACITY = 0.4;

type SkeletonItemsProps = Required<Omit<SkeletonProps, 'isVisible'>>;

const SkeletonItems: React.FC<SkeletonItemsProps> = ({ count, height, variant, width }) => {
  const styles = useSkeletonItemsStyles({ height, variant, width });
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence(
        [PULSE_MIN_OPACITY, 1].map(toValue =>
          Animated.timing(opacity, {
            duration: PULSE_DURATION_IN_MS,
            toValue,
            useNativeDriver: true,
          }),
        ),
      ),
    );
    pulse.start();
    return () => pulse.stop();
  }, []);

  return (
    <Animated.View style={[styles.container, { opacity }]}>
      {Array.from({ length: count }, (_, index) => (
        <View key={index} style={styles.item} testID="skeleton-item" />
      ))}
    </Animated.View>
  );
};

export default SkeletonItems;
