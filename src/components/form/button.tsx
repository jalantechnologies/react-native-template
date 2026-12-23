import React, { PropsWithChildren } from 'react';
import { Text } from 'react-native';
import { Button as PaperButton } from 'react-native-paper';

import { MAX_FONT_SCALE } from '../../constants';
import { ButtonColor, ButtonKind, ButtonProps, ButtonShape, ButtonSize } from '../../types';

import { useButtonStyles } from './button.styles';

const PAPER_MODES = {
  [ButtonKind.CONTAINED]: 'elevated',
  [ButtonKind.OUTLINED]: 'outlined',
  [ButtonKind.DASHED]: 'outlined',
  [ButtonKind.LINK]: 'text',
} as const;

const Button: React.FC<PropsWithChildren<ButtonProps>> = ({
  children,
  color = ButtonColor.PRIMARY,
  disabled = false,
  endEnhancer,
  isLoading = false,
  kind = ButtonKind.CONTAINED,
  onClick,
  shape = ButtonShape.REGULAR,
  size = ButtonSize.DEFAULT,
  startEnhancer,
}) => {
  const enhancer = startEnhancer ?? endEnhancer;
  const hasIcon = Boolean(enhancer) || isLoading;
  const iconPosition = startEnhancer ? 'start' : 'end';

  const styles = useButtonStyles({
    color,
    disabled,
    iconPosition: hasIcon ? iconPosition : undefined,
    kind,
    shape,
    size,
  });

  const renderEnhancer = () =>
    typeof enhancer === 'string' ? (
      <Text maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
        {enhancer}
      </Text>
    ) : (
      enhancer
    );

  // Paper sets the shadow only on mount, so the key remounts the button when `disabled` changes.
  return (
    <PaperButton
      key={String(disabled)}
      compact
      contentStyle={styles.content}
      disabled={disabled}
      icon={enhancer ? renderEnhancer : undefined}
      labelStyle={styles.label}
      loading={isLoading}
      maxFontSizeMultiplier={MAX_FONT_SCALE}
      mode={PAPER_MODES[kind]}
      onPress={isLoading ? undefined : onClick}
      style={styles.button}
    >
      {children}
    </PaperButton>
  );
};

export default Button;
