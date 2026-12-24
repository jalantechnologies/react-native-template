import React from 'react';
import { View } from 'react-native';
import { Dialog } from 'react-native-paper';
import Close from 'react-native-template/assets/icons/close.svg';

import { useAppTheme } from '../../theme';
import { ButtonKind, ModalHeaderProps } from '../../types';
import Button from '../form/button';

import { useModalStyles } from './modal.styles';

const ModalHeader: React.FC<ModalHeaderProps> = ({ onClose, textAlign = 'center', title }) => {
  const { colors } = useAppTheme();
  const styles = useModalStyles();

  return (
    <View style={styles.header}>
      <Dialog.Title style={[styles.title, { textAlign }]}>{title}</Dialog.Title>
      {onClose && (
        <Button kind={ButtonKind.LINK} onClick={onClose}>
          <Close fill={colors.primary} />
        </Button>
      )}
    </View>
  );
};

export default ModalHeader;
