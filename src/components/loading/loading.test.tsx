import { render, screen } from '@testing-library/react-native';
import React from 'react';
import { StyleSheet, Text } from 'react-native';
import { ActivityIndicator, PaperProvider } from 'react-native-paper';

import { theme } from '../../theme';
import { palette } from '../../theme/palette';
import { SkeletonVariant, SpinnerTypes } from '../../types';
import { FullScreenSpinner, Skeleton, Spinner } from '../index';

const renderWithTheme = (element: React.ReactElement) =>
  render(<PaperProvider theme={theme}>{element}</PaperProvider>);

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('Spinner', () => {
  it.each([
    [SpinnerTypes.PRIMARY, palette.primary[500]],
    [SpinnerTypes.SECONDARY, palette.secondary[50]],
    [SpinnerTypes.TERTIARY, palette.tertiary[500]],
  ])('uses the %s color', (type, color) => {
    renderWithTheme(<Spinner type={type} />);

    expect(screen.UNSAFE_getByType(ActivityIndicator).props).toMatchObject({
      color,
      size: 20,
    });
  });

  it('is large and centered on a full screen', () => {
    renderWithTheme(<FullScreenSpinner />);

    expect(screen.UNSAFE_getByType(FullScreenSpinner).children[0]).toHaveProperty('props.style', {
      flex: 1,
      justifyContent: 'center',
    });
    expect(screen.UNSAFE_getByType(ActivityIndicator).props.size).toBe(36);
  });
});

describe('Skeleton', () => {
  it.each([
    [SkeletonVariant.Rect, { borderRadius: theme.radius.md, height: 40, width: 200 }],
    [SkeletonVariant.Rounded, { borderRadius: theme.radius.xl, height: 40, width: 200 }],
    [SkeletonVariant.Circle, { borderRadius: theme.radius.full, height: 40, width: 40 }],
    [SkeletonVariant.Text, { borderRadius: theme.radius.sm, height: 16, width: 200 }],
  ])('shapes the %s variant', (variant, size) => {
    renderWithTheme(<Skeleton count={3} height={40} variant={variant} width={200} />);

    const items = screen.getAllByTestId('skeleton-item');
    expect(items).toHaveLength(3);
    expect(StyleSheet.flatten(items[0].props.style)).toMatchObject(size);
  });

  it('shows its children once loaded', () => {
    const { rerender } = renderWithTheme(
      <Skeleton>
        <Text>Loaded</Text>
      </Skeleton>,
    );
    expect(screen.queryByText('Loaded')).toBeNull();

    rerender(
      <PaperProvider theme={theme}>
        <Skeleton isVisible={false}>
          <Text>Loaded</Text>
        </Skeleton>
      </PaperProvider>,
    );

    expect(screen.getByText('Loaded')).toBeTruthy();
    expect(screen.queryByTestId('skeleton-item')).toBeNull();
  });
});
