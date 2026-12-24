import React from 'react';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import DeleteIcon from 'react-native-template/assets/icons/delete.svg';
import { Button, Modal } from 'react-native-template/src/components';
import { ButtonKind, ButtonColor } from 'react-native-template/src/types/button';

import { palette } from '../../../theme/palette';

import { styles } from './account-delete-modal.styles';

interface AccountDeleteModalProps {
  handleDeleteAccountPress: () => void;
  isDeleteAccountLoading: boolean;
  isModalOpen: boolean;
  setIsModalOpen: (isOpen: boolean) => void;
}

const AccountDeleteModal: React.FC<AccountDeleteModalProps> = ({
  handleDeleteAccountPress,
  isDeleteAccountLoading,
  isModalOpen,
  setIsModalOpen,
}) => {
  const handleModalClose = () => {
    setIsModalOpen(false);
  };

  return (
    <Modal isModalOpen={isModalOpen} handleModalClose={handleModalClose}>
      <Modal.Header title="Delete Account" onClose={handleModalClose} />
      <Modal.Body>
        <Text style={styles.message} variant="bodySmall">
          Are you sure you want to delete your account?
        </Text>
      </Modal.Body>
      <Modal.Footer>
        <View style={styles.action}>
          <Button onClick={handleModalClose} kind={ButtonKind.OUTLINED}>
            Cancel
          </Button>
        </View>
        <View style={styles.action}>
          <Button
            isLoading={isDeleteAccountLoading}
            onClick={handleDeleteAccountPress}
            kind={ButtonKind.CONTAINED}
            color={ButtonColor.DANGER}
            startEnhancer={
              <DeleteIcon width={20} height={20} fill={palette.secondary[50]} />
            }
          >
            Delete
          </Button>
        </View>
      </Modal.Footer>
    </Modal>
  );
};

export default AccountDeleteModal;
