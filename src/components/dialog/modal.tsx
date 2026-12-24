import React, { PropsWithChildren, useState } from 'react';
import { View } from 'react-native';
import { Dialog, Portal } from 'react-native-paper';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ModalProps } from '../../types';

import ModalBody from './modal-body';
import ModalFooter from './modal-footer';
import ModalHeader from './modal-header';
import { useModalStyles } from './modal.styles';
import { useKeyboardTop } from './use-keyboard-top.hook';

const ModalComponent: React.FC<PropsWithChildren<ModalProps>> = ({
  children,
  handleModalClose,
  isModalOpen,
}) => {
  const styles = useModalStyles();
  const { bottom, top } = useSafeAreaInsets();
  const keyboardTop = useKeyboardTop(isModalOpen);
  const [contentHeight, setContentHeight] = useState(0);
  const [screenHeight, setScreenHeight] = useState(0);

  const dialogSpace = screenHeight - top - bottom;
  const keyboardOverlap = Math.max(screenHeight - bottom - keyboardTop, 0);
  const heightThatDoesNotFit = Math.max(contentHeight + keyboardOverlap - dialogSpace, 0);
  const marginBottom = keyboardOverlap > 0 ? keyboardOverlap + heightThatDoesNotFit : 0;

  return (
    <Portal>
      <View
        onLayout={event => setScreenHeight(event.nativeEvent.layout.height)}
        pointerEvents="box-none"
        style={styles.screen}
        testID="modal-screen"
      >
        <Dialog
          onDismiss={handleModalClose}
          style={[styles.dialog, { marginBottom }]}
          visible={isModalOpen}
        >
          {/* Without its own layer, Android keeps button shadows at full strength while Paper fades the dialog. */}
          <View
            onLayout={event => setContentHeight(event.nativeEvent.layout.height)}
            renderToHardwareTextureAndroid
            style={styles.content}
            testID="modal-content"
          >
            {children}
          </View>
        </Dialog>
      </View>
    </Portal>
  );
};

const Modal = Object.assign(ModalComponent, {
  Body: ModalBody,
  Footer: ModalFooter,
  Header: ModalHeader,
});

export default Modal;
