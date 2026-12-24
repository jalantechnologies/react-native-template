import { MD3LightTheme, configureFonts, useTheme } from 'react-native-paper';

import { palette } from './palette';

const white = 'white';

const colors = {
  ...MD3LightTheme.colors,
  primary: palette.primary[500],
  onPrimary: white,
  primaryContainer: palette.primary[50],
  onPrimaryContainer: palette.primary[500],
  inversePrimary: palette.primary[200],
  secondary: palette.secondary[500],
  onSecondary: white,
  secondaryContainer: palette.secondary[100],
  onSecondaryContainer: palette.secondary[600],
  tertiary: palette.tertiary[500],
  onTertiary: white,
  tertiaryContainer: palette.tertiary[50],
  onTertiaryContainer: palette.tertiary[500],
  error: palette.danger[500],
  onError: white,
  errorContainer: palette.danger[50],
  onErrorContainer: palette.danger[500],
  success: palette.success[500],
  onSuccess: white,
  successContainer: palette.success[50],
  onSuccessContainer: palette.success[500],
  warning: palette.warning[500],
  onWarning: white,
  warningContainer: palette.warning[50],
  onWarningContainer: palette.warning[500],
  info: palette.info[500],
  onInfo: white,
  infoContainer: palette.info[50],
  onInfoContainer: palette.info[500],
  background: white,
  onBackground: palette.secondary[900],
  surface: white,
  onSurface: palette.secondary[900],
  surfaceVariant: palette.secondary[50],
  onSurfaceVariant: palette.secondary[600],
  surfaceDisabled: palette.secondary[100],
  onSurfaceDisabled: palette.secondary[500],
  outline: palette.secondary[200],
  outlineVariant: palette.secondary[200],
  inverseSurface: palette.secondary[700],
  inverseOnSurface: palette.secondary[50],
  backdrop: 'rgba(0,0,0,0.5)',
  elevation: {
    level0: 'transparent',
    level1: palette.secondary[50],
    level2: palette.secondary[50],
    level3: white,
    level4: white,
    level5: white,
  },
};

// Android draws only regular or bold when a font family is named, so these styles name none.
const fonts = configureFonts({
  config: {
    headlineLarge: { fontFamily: undefined, fontSize: 28, lineHeight: 32, fontWeight: '600' },
    headlineMedium: { fontFamily: undefined, fontSize: 26, lineHeight: 32, fontWeight: '600' },
    headlineSmall: { fontFamily: undefined, fontSize: 24, lineHeight: 28, fontWeight: 'bold' },
    titleLarge: { fontFamily: undefined, fontSize: 20, lineHeight: 24, fontWeight: '600' },
    titleMedium: { fontFamily: undefined, fontSize: 18, lineHeight: 22, fontWeight: '500', letterSpacing: 0 },
    bodyLarge: { fontFamily: undefined, fontSize: 20, lineHeight: 24, fontWeight: '500', letterSpacing: 0 },
    bodyMedium: { fontFamily: undefined, fontSize: 16, lineHeight: 20, fontWeight: '500', letterSpacing: 0 },
    bodySmall: { fontFamily: undefined, fontSize: 14, lineHeight: 24, fontWeight: '400', letterSpacing: 0 },
    labelLarge: { fontFamily: undefined, fontSize: 16, lineHeight: 22, fontWeight: '400', letterSpacing: 0 },
  },
});

export const theme = {
  ...MD3LightTheme,
  colors,
  fonts,
  spacing: {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    '2xl': 24,
    '3xl': 32,
    '4xl': 40,
  },
  radius: {
    xs: 2,
    sm: 4,
    md: 6,
    lg: 8,
    xl: 12,
    full: 9999,
  },
  iconSize: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 28,
  },
};

export type AppTheme = typeof theme;

export const useAppTheme = () => useTheme<AppTheme>();
