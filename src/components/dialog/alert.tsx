import React from 'react';
import { View } from 'react-native';
import { Dialog, Portal } from 'react-native-paper';
import CloseIcon from 'react-native-template/assets/img/close.svg';
import DangerIcon from 'react-native-template/assets/img/danger.svg';
import DeleteIcon from 'react-native-template/assets/img/delete.svg';
import InfoIcon from 'react-native-template/assets/img/info.svg';
import SavedIcon from 'react-native-template/assets/img/saved.svg';
import SuccessIcon from 'react-native-template/assets/img/success.svg';
import WarningIcon from 'react-native-template/assets/img/warning.svg';

import { useAppTheme } from '../../theme';
import {
  AlertBodyProps,
  AlertPosition,
  AlertProps,
  AlertTitleProps,
  AlertType,
  ButtonColor,
  ButtonKind,
  ButtonSize,
} from '../../types';
import Button from '../form/button';

import { useAlertStyles, useAlertTextStyles } from './alert.styles';

const ALERT_VARIANTS = {
  [AlertType.DANGER]: { color: ButtonColor.DANGER, Icon: DangerIcon },
  [AlertType.DELETE]: { color: ButtonColor.DANGER, Icon: DeleteIcon },
  [AlertType.INFO]: { color: ButtonColor.PRIMARY, Icon: InfoIcon },
  [AlertType.SAVED]: { color: ButtonColor.SECONDARY, Icon: SavedIcon },
  [AlertType.SUCCESS]: { color: ButtonColor.SUCCESS, Icon: SuccessIcon },
  [AlertType.WARNING]: { color: ButtonColor.WARNING, Icon: WarningIcon },
};

const AlertComponent: React.FC<AlertProps> = ({
  cancelText,
  children,
  confirmText = 'Confirm',
  isAlertOpen,
  onCancel,
  onClose,
  onConfirm,
  position = AlertPosition.CENTER,
  type,
}) => {
  const { color, Icon } = ALERT_VARIANTS[type];
  const { iconSize } = useAppTheme();
  const styles = useAlertStyles({ color, position });

  return (
    <Portal>
      <Dialog onDismiss={onClose} style={styles.dialog} visible={isAlertOpen}>
        {/* Without its own layer, Android keeps button shadows at full strength while Paper fades the dialog. */}
        <View renderToHardwareTextureAndroid style={styles.content}>
          <View style={styles.header}>
            {position === AlertPosition.BOTTOM ? (
              <View style={styles.handleBar} />
            ) : (
              <View style={styles.closeButton}>
                <Button kind={ButtonKind.LINK} onClick={onClose} size={ButtonSize.COMPACT}>
                  <CloseIcon height={iconSize.lg} width={iconSize.lg} />
                </Button>
              </View>
            )}
            <View style={styles.icon}>
              <Icon height={iconSize.xl} width={iconSize.xl} />
            </View>
          </View>
          {children}
          <Dialog.Actions style={styles.actions}>
            {cancelText && (
              <View style={styles.action}>
                <Button color={ButtonColor.SECONDARY} kind={ButtonKind.OUTLINED} onClick={onCancel}>
                  {cancelText}
                </Button>
              </View>
            )}
            <View style={styles.action}>
              <Button color={color} onClick={onConfirm}>
                {confirmText}
              </Button>
            </View>
          </Dialog.Actions>
        </View>
      </Dialog>
    </Portal>
  );
};

const Title: React.FC<AlertTitleProps> = ({ children }) => {
  const styles = useAlertTextStyles();

  return <Dialog.Title style={styles.title}>{children}</Dialog.Title>;
};

const Body: React.FC<AlertBodyProps> = ({ children }) => {
  const styles = useAlertTextStyles();

  return <Dialog.Content style={styles.body}>{children}</Dialog.Content>;
};

const Alert = Object.assign(AlertComponent, { Body, Title });

export default Alert;
