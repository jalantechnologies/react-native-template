import React, { useRef, useEffect, useMemo } from 'react';
import { Animated, Dimensions, DimensionValue, StyleSheet, Text, View } from 'react-native';
import BrandLogo from 'react-native-template/assets/img/logo.svg';
import { SpinnerSize, SpinnerTypes } from 'react-native-template/src/types/spinner';

import { useAppTheme } from '../../theme';
import Spinner from '../loading/spinner';

import { styles } from './brand.styles';

type Props = {
  height?: DimensionValue;
  width?: DimensionValue;
};

const Brand: React.FC<Props> = ({ height = '100%', width = '100%' }) => {
  const { height: SCREEN_HEIGHT } = Dimensions.get('window');

  const LOGO_SIZE = 150;
  const ANIM_DURATION_IN_MS = 500;
  const FADE_DURATION_IN_MS = 300;
  const PAUSE_DURATION_IN_MS = 1000;

  const translateY = useRef(new Animated.Value(-LOGO_SIZE)).current;
  const logoOpacity = useRef(new Animated.Value(1)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const { colors } = useAppTheme();

  useEffect(() => {
    /**
     * Animates the company logo and brand text in a simple intro sequence:
     * 1. The logo slides down from above the viewport to the vertical center over ANIM_DURATION_IN_MS = 500 ms.
     * 2. A PAUSE_DURATION_IN_MS = 1000 ms pause occurs with the logo fully visible.
     * 3. The logo fades out while the brand text ("Better.") fades in over FADE_DURATION_IN_MS = 300 ms.
     */
    Animated.sequence([
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT / 2 - LOGO_SIZE / 2,
        duration: ANIM_DURATION_IN_MS,
        useNativeDriver: true,
      }),
      Animated.delay(PAUSE_DURATION_IN_MS),
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 0,
          duration: FADE_DURATION_IN_MS,
          useNativeDriver: true,
        }),
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: FADE_DURATION_IN_MS,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, []);

  const dynamicStyles = useMemo(
    () =>
      StyleSheet.create({
        logoAnim: {
          transform: [{ translateY }],
          opacity: logoOpacity,
        },
      }),
    [translateY, logoOpacity],
  );

  return (
    <View
      testID="brand-img-wrapper"
      style={{ backgroundColor: colors.primary, height, width }}
    >
      <Animated.View style={[styles.logoContainer, dynamicStyles.logoAnim]}>
        <BrandLogo width={LOGO_SIZE} height={LOGO_SIZE} />
      </Animated.View>

      <Animated.View style={[styles.centerContainer, { opacity: textOpacity }]}>
        <Text style={styles.centerText}>Better.</Text>
      </Animated.View>

      <Animated.View style={styles.spinnerWrapper}>
        <Spinner size={SpinnerSize.LARGE} type={SpinnerTypes.SECONDARY} />
      </Animated.View>
    </View>
  );
};

export default Brand;
