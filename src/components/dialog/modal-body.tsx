import React, { PropsWithChildren } from 'react';
import { Dialog } from 'react-native-paper';

import { useModalStyles } from './modal.styles';

const ModalBody: React.FC<PropsWithChildren> = ({ children }) => {
  const styles = useModalStyles();

  return <Dialog.Content style={styles.body}>{children}</Dialog.Content>;
};

export default ModalBody;
