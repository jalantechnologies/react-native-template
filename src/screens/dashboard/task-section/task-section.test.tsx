import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { NativeBaseProvider, Toast } from 'native-base';
import React from 'react';
import { PaperProvider } from 'react-native-paper';

import { useTaskContext } from '../../../contexts';
import { theme } from '../../../theme';
import { Task } from '../../../types';

import TaskSection from './index';

jest.mock('react-native-template/assets/icons/add.svg', () => 'AddIcon');
jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');
jest.mock('react-native-template/assets/icons/delete.svg', () => 'DeleteIcon');
jest.mock('react-native-template/assets/icons/edit.svg', () => 'EditIcon');
jest.mock('../../../contexts', () => ({ useTaskContext: jest.fn() }));

const task = { id: '1', title: 'Buy milk', description: 'Two litres' } as Task;

const metrics = {
  frame: { height: 800, width: 400, x: 0, y: 0 },
  insets: { bottom: 0, left: 0, right: 0, top: 0 },
};

const addTask = jest.fn();
const deleteTask = jest.fn();
const updateTask = jest.fn();

const showTasks = (tasks: Task[]) =>
  (useTaskContext as jest.Mock).mockImplementation(() => ({
    addTask,
    deleteTask,
    getTasks: jest.fn().mockResolvedValue(undefined),
    tasks,
    updateTask,
  }));

const taskSection = () => (
  <PaperProvider theme={theme}>
    <NativeBaseProvider initialWindowMetrics={metrics}>
      <TaskSection />
    </NativeBaseProvider>
  </PaperProvider>
);

const renderTasks = (tasks = [task]) => {
  showTasks(tasks);
  updateTask.mockImplementation(async (updated: Task) => {
    showTasks(tasks.map(saved => (saved.id === updated.id ? updated : saved)));
  });
  return render(taskSection());
};

const pressAddTaskInDialog = async () => {
  const buttons = screen.getAllByText('Add Task');
  await act(async () => {
    fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });
};

beforeEach(() => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(Toast, 'show').mockImplementation(jest.fn());
});
afterEach(() => jest.useRealTimers());

const fillTask = () => {
  fireEvent.press(screen.getByText('Add Task'));
  fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');
  fireEvent.changeText(screen.getByPlaceholderText('Description'), 'Wholemeal please');
};

it('closes the task dialog once the task is added', async () => {
  addTask.mockResolvedValue(undefined);
  renderTasks();
  fillTask();

  await pressAddTaskInDialog();

  expect(addTask).toHaveBeenCalledWith('Wholemeal please', 'Buy bread');
  expect(screen.queryByPlaceholderText('Title')).toBeNull();
});

it('keeps the task dialog as it was when adding the task fails', async () => {
  addTask.mockRejectedValue({ message: 'Not saved' });
  renderTasks();
  fillTask();

  await pressAddTaskInDialog();

  expect(Toast.show).toHaveBeenCalledWith({ title: 'Error', description: 'Not saved' });
  expect(screen.getByDisplayValue('Buy bread')).toBeTruthy();
  expect(screen.getByRole('header', { name: 'Add Task' })).toBeTruthy();
});

it('goes back to the saved task when an edit is cancelled', () => {
  renderTasks();
  fireEvent.press(screen.getByText(/Edit/));
  fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Changed');

  fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
  act(() => jest.runAllTimers());
  fireEvent.press(screen.getByText(/Edit/));

  expect(screen.getByPlaceholderText('Title').props.value).toBe(task.title);
});

it('saves an edit without carrying its text over to a task that had the same text', async () => {
  renderTasks([task, { ...task, id: '2' } as Task]);
  fireEvent.press(screen.getAllByText(/^Edit$/)[0]);
  fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');

  await act(async () => {
    fireEvent.press(screen.getByText('Save Changes'));
    await jest.advanceTimersByTimeAsync(1000);
  });
  expect(updateTask).toHaveBeenCalledWith({ ...task, title: 'Buy bread' });
  expect(screen.queryByPlaceholderText('Title')).toBeNull();

  fireEvent.press(screen.getAllByText(/^Edit$/)[1]);
  expect(screen.getByPlaceholderText('Title').props.value).toBe(task.title);
});

it('keeps the typed edit when the task leaves the list', async () => {
  const { rerender } = renderTasks();
  fireEvent.press(screen.getByText(/^Edit$/));
  fireEvent.changeText(screen.getByPlaceholderText('Title'), 'Buy bread');

  showTasks([]);
  rerender(taskSection());

  expect(screen.getByPlaceholderText('Title').props.value).toBe('Buy bread');
  await act(async () => {
    fireEvent.press(screen.getByText('Save Changes'));
    await jest.advanceTimersByTimeAsync(1000);
  });
  expect(updateTask).toHaveBeenCalledWith({ ...task, title: 'Buy bread' });
  expect(addTask).not.toHaveBeenCalled();
});

it('keeps the text when the dialog is closed during a save that then fails', async () => {
  let failSave: (error: { message: string }) => void = jest.fn();
  addTask.mockReturnValue(
    new Promise((_, reject) => {
      failSave = reject;
    }),
  );
  renderTasks();
  fillTask();
  await pressAddTaskInDialog();

  fireEvent.press(screen.getByTestId('modal-backdrop', { includeHiddenElements: true }));
  await act(async () => {
    failSave({ message: 'Not saved' });
    await jest.advanceTimersByTimeAsync(1000);
  });
  fireEvent.press(screen.getByText('Add Task'));

  expect(screen.getByDisplayValue('Buy bread')).toBeTruthy();
});

it('keeps the delete dialog open when deleting fails', async () => {
  deleteTask.mockRejectedValue({ message: 'Not deleted' });
  renderTasks();
  fireEvent.press(screen.getByText(/Delete/));

  const buttons = screen.getAllByText(/^ ?Delete$/);
  await act(async () => {
    fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });

  expect(Toast.show).toHaveBeenCalledWith({ title: 'Error', description: 'Not deleted' });
  expect(screen.getByText('Are you sure you want to delete this task?')).toBeTruthy();
});

it('deletes the task only after confirming', async () => {
  deleteTask.mockResolvedValue(undefined);
  renderTasks();

  fireEvent.press(screen.getByText(/Delete/));
  expect(screen.getByText('Are you sure you want to delete this task?')).toBeTruthy();
  expect(deleteTask).not.toHaveBeenCalled();

  const buttons = screen.getAllByText(/^ ?Delete$/);
  await act(async () => {
    fireEvent.press(buttons[buttons.length - 1]);
    await jest.advanceTimersByTimeAsync(1000);
  });

  expect(deleteTask).toHaveBeenCalledWith(task);
  expect(screen.queryByText('Are you sure you want to delete this task?')).toBeNull();
});
