import React from 'react';
import { View } from 'react-native';
import { Button, FormControl, Input, Modal } from 'react-native-template/src/components';

import { TaskModal, TaskOperation } from '../../../constants';
import { AsyncError, Nullable, Task } from '../../../types';

import useTaskAddEditForm from './task-add-edit-form-hook';
import { useTaskAddEditModalStyles } from './task-add-edit-modal.styles';

interface TaskAddEditModalProps {
  isModalOpen: boolean;
  onTaskOperationComplete: (description: string, savedTask?: Task) => void;
  onTaskOperationFailure: (err: AsyncError) => void;
  setModalOpen: (isOpen: boolean) => void;
  task?: Nullable<Task>;
  taskOperation: Nullable<TaskOperation>;
}

const TaskAddEditModal: React.FC<TaskAddEditModalProps> = ({
  isModalOpen,
  onTaskOperationComplete,
  onTaskOperationFailure,
  setModalOpen,
  task,
  taskOperation,
}) => {
  const styles = useTaskAddEditModalStyles();

  const handleModalClose = () => {
    setModalOpen(false);
  };

  const onTaskOperationSuccess = (description: string, savedTask?: Task) => {
    handleModalClose();
    onTaskOperationComplete(description, savedTask);
  };

  const { formik, isAddTaskLoading, isUpdateTaskLoading } = useTaskAddEditForm({
    onTaskOperationSuccess,
    onTaskOperationFailure,
    task: taskOperation === TaskOperation.EDIT ? task : null,
  });

  const handleCancel = () => {
    if (!formik.isSubmitting) {
      formik.resetForm();
    }
    handleModalClose();
  };

  const modalHeading = () => {
    switch (taskOperation) {
      case TaskOperation.ADD:
        return TaskModal.ADD_TASK_HEADING;
      case TaskOperation.EDIT:
        return TaskModal.EDIT_TASK_HEADING;
      default:
        return '';
    }
  };

  const buttonText = () => {
    switch (taskOperation) {
      case TaskOperation.ADD:
        return TaskModal.ADD_TASK_BUTTON;
      case TaskOperation.EDIT:
        return TaskModal.EDIT_TASK_BUTTON;
      default:
        return '';
    }
  };

  const isLoading = () => {
    switch (taskOperation) {
      case TaskOperation.ADD:
        return isAddTaskLoading;
      case TaskOperation.EDIT:
        return isUpdateTaskLoading;
      default:
        return false;
    }
  };

  return (
    <Modal isModalOpen={isModalOpen} handleModalClose={handleCancel}>
      <Modal.Header title={modalHeading()} onClose={handleCancel} />
      <Modal.Body>
        <View style={styles.form}>
          <FormControl label="Title" error={formik.touched.title ? formik.errors.title : ''}>
            <Input
              onChangeText={formik.handleChange('title')}
              value={formik.values.title}
              placeholder="Title"
            />
          </FormControl>
          <FormControl
            label="Description"
            error={formik.touched.description ? formik.errors.description : ''}
          >
            <Input
              onChangeText={formik.handleChange('description')}
              value={formik.values.description}
              placeholder="Description"
            />
          </FormControl>
        </View>
      </Modal.Body>
      <Modal.Footer>
        <Button isLoading={isLoading()} onClick={() => formik.handleSubmit()}>
          {buttonText()}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

TaskAddEditModal.defaultProps = {
  task: null,
};

export default TaskAddEditModal;
