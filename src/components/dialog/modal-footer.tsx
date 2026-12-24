import React, { PropsWithChildren } from 'react';
import { View } from 'react-native';

import { ButtonKind, ModalFooterProps } from '../../types';
import Button from '../form/button';

import { useModalStyles } from './modal.styles';

const ModalFooter: React.FC<PropsWithChildren<ModalFooterProps>> = ({
  cancelText = 'Cancel',
  children,
  confirmText = 'Confirm',
  isConfirmDisabled = false,
  onCancel,
  onConfirm,
}) => {
  const styles = useModalStyles();

  return (
    <View style={styles.footer}>
      {onCancel && (
        <View style={styles.action}>
          <Button kind={ButtonKind.OUTLINED} onClick={onCancel}>
            {cancelText}
          </Button>
        </View>
      )}
      {onConfirm && (
        <View style={styles.action}>
          <Button disabled={isConfirmDisabled} onClick={onConfirm}>
            {confirmText}
          </Button>
        </View>
      )}
      {children}
    </View>
  );
};

export default ModalFooter;
