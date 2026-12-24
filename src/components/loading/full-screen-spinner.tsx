import React from 'react';
import { View } from 'react-native';

import { SpinnerSize } from '../../types';

import { styles } from './full-screen-spinner.styles';
import Spinner from './spinner';

const FullScreenSpinner: React.FC = () => (
  <View style={styles.container}>
    <Spinner size={SpinnerSize.LARGE} />
  </View>
);

export default FullScreenSpinner;
