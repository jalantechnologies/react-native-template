import React from 'react';
import { ActivityIndicator } from 'react-native-paper';

import { useAppTheme } from '../../theme';
import { palette } from '../../theme/palette';
import { SpinnerProps, SpinnerSize, SpinnerTypes } from '../../types';

const SPINNER_SIZES = {
  [SpinnerSize.SMALL]: 20,
  [SpinnerSize.LARGE]: 36,
};

const Spinner: React.FC<SpinnerProps> = ({
  size = SpinnerSize.SMALL,
  type = SpinnerTypes.PRIMARY,
}) => {
  const { colors } = useAppTheme();

  const spinnerColors = {
    [SpinnerTypes.PRIMARY]: colors.primary,
    [SpinnerTypes.SECONDARY]: palette.secondary[50],
    [SpinnerTypes.TERTIARY]: colors.tertiary,
  };

  return <ActivityIndicator color={spinnerColors[type]} size={SPINNER_SIZES[size]} />;
};

export default Spinner;
