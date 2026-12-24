import { TextStyle } from 'react-native';

import { Nullable } from './common';

export interface ModalProps {
  handleModalClose: () => void;
  isModalOpen: boolean;
}

export interface ModalHeaderProps {
  onClose?: () => void;
  textAlign?: TextStyle['textAlign'];
  title: string;
}

export interface ModalFooterProps {
  cancelText?: string;
  confirmText?: string;
  isConfirmDisabled?: boolean;
  onCancel?: Nullable<() => void>;
  onConfirm?: Nullable<() => void>;
}
