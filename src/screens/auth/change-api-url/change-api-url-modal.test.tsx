import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { NativeBaseProvider, Toast } from 'native-base';
import React from 'react';
import { TextInput } from 'react-native';
import { PaperProvider } from 'react-native-paper';

import { theme } from '../../../theme';
import { LocalStorageService } from '../../../utils/localstorage.service';

import ChangeApiUrlModal from './change-api-url-modal';

jest.mock('react-native-template/assets/icons/close.svg', () => 'CloseIcon');

const SAVED_URL = 'https://saved.example.com/api';
const NEW_URL = 'https://new.example.com/api';

const onClose = jest.fn();
const showToast = jest.spyOn(Toast, 'show').mockImplementation(jest.fn());
const setToStorage = jest.spyOn(LocalStorageService, 'setToStorage');

const field = () => screen.UNSAFE_getByType(TextInput);
const settle = () => act(async () => {});

beforeEach(async () => {
  jest.useFakeTimers();
  jest.clearAllMocks();
  jest.spyOn(LocalStorageService, 'getFromStorage').mockResolvedValue(SAVED_URL);
  setToStorage.mockResolvedValue(undefined);

  render(
    <NativeBaseProvider
      initialWindowMetrics={{
        frame: { height: 800, width: 400, x: 0, y: 0 },
        insets: { bottom: 0, left: 0, right: 0, top: 0 },
      }}
    >
      <PaperProvider theme={theme}>
        <ChangeApiUrlModal handleModalClose={onClose} isModalOpen />
      </PaperProvider>
    </NativeBaseProvider>,
  );
  await settle();
});

afterEach(() => jest.useRealTimers());

describe('ChangeApiUrlModal', () => {
  it('keeps the typed URL and saves it', async () => {
    expect(field().props.value).toBe(SAVED_URL);

    fireEvent.changeText(field(), NEW_URL);
    await settle();
    expect(field().props.value).toBe(NEW_URL);

    fireEvent.press(screen.getByText('Save Changes'));
    await settle();
    expect(setToStorage).toHaveBeenCalledWith('apiBaseUrl', NEW_URL);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('goes back to the saved URL when cancelled', async () => {
    fireEvent.changeText(field(), NEW_URL);
    fireEvent.press(screen.getByText('Cancel'));
    await settle();

    expect(field().props.value).toBe(SAVED_URL);
    expect(setToStorage).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('does not save an empty URL', async () => {
    fireEvent.changeText(field(), '');
    fireEvent.press(screen.getByText('Save Changes'));
    await settle();

    expect(showToast).toHaveBeenCalledWith({ title: 'API Base URL can not be empty' });
    expect(setToStorage).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});
