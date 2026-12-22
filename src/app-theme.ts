import { extendTheme } from 'native-base';

import { palette } from './theme/palette';

const appTheme = extendTheme({
  colors: {
    ...palette,
  },
  lineHeights: {
    '2xs': 16,
    xs: 18,
    sm: 20,
    md: 22,
    lg: 24,
    xl: 28,
    '2xl': 32,
    '3xl': 40,
    '4xl': 48,
    '5xl': 64,
  },
  components: {
    Button: {
      baseStyle: {
        _text: {
          color: 'white',
        },
        _pressed: {
          opacity: 0.7,
        },
      },
      variants: {
        solid: {
          bg: 'primary.500',
        },
        subtle: {
          bg: 'background',
          _text: {
            color: 'coolGray.800',
          },
          _pressed: {
            bg: 'coolGray.200',
          },
        },
        danger: {
          bg: 'danger.600',
          _disabled: {
            bg: 'danger.200',
          },
          _pressed: {
            bg: 'danger.700',
          },
        },
      },
    },
    Input: {
      baseStyle: {
        _focus: {
          borderColor: 'primary.500',
          backgroundColor: 'background',
        },
      },
      variants: {
        otp: {
          width: 10,
          height: 10,
          textAlign: 'center',
          borderBottomWidth: 2,
          borderRadius: 0,
        },
      },
    },
    Heading: {
      baseStyle: {
        color: 'coolGray.800',
      },
      sizes: {
        lg: {
          fontWeight: '600',
          lineHeight: 32,
        },
        xs: {
          fontWeight: '500',
          color: 'coolGray.600',
          lineHeight: 20,
        },
        '2xl': {
          color: 'white',
          lineHeight: 40,
        },
        '3xl': {
          lineHeight: 48,
        },
      },
    },
    Icon: {
      defaultProps: {
        color: 'primary.500',
      },
    },
    Toast: {
      baseStyle: {
        _title: {
          textAlign: 'center',
        },
      },
    },
  },
});

export default appTheme;
