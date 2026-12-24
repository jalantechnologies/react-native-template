import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../../theme';

import Brand from './brand';

jest.mock('react-native-template/assets/img/logo.svg', () => {
  const TestReact = require('react');
  return () => TestReact.createElement('SvgMock');
});

test('App renders correctly', () => {
  const component = (
    <PaperProvider theme={theme}>
      <Brand />
    </PaperProvider>
  );

  render(component);

  const wrapper = screen.getByTestId('brand-img-wrapper');

  expect(wrapper.props.style).toBeInstanceOf(Object);
  expect(wrapper.props.style.height).toBe('100%');
  expect(wrapper.props.style.width).toBe('100%');
});
