import React from 'react';
import { TextInputProps } from 'react-native';
import { TextInput as PaperTextInput } from 'react-native-paper';

export enum KeyboardTypes {
  ASCII_CAPABLE = 'ascii-capable',
  DECIMAL_PAD = 'decimal-pad',
  DEFAULT = 'default',
  EMAIL_ADDRESS = 'email-address',
  NAME_PHONE_PAD = 'name-phone-pad',
  NUMBER_PAD = 'number-pad',
  NUMBERS_AND_PUNCTUATION = 'numbers-and-punctuation',
  NUMERIC = 'numeric',
  PHONE_PAD = 'phone-pad',
  TWITTER = 'twitter',
  URL = 'url',
  VISIBLE_PASSWORD = 'visible-password',
  WEB_SEARCH = 'web-search',
}

export enum InputStatus {
  DEFAULT = 'default',
  ERROR = 'error',
  SUCCESS = 'success',
}

export interface InputProps
  extends Omit<TextInputProps, 'cursorColor' | 'selectionColor' | 'style'> {
  cursorColor?: string;
  disabled?: boolean;
  endEnhancer?: React.ReactNode;
  label?: string;
  message?: string;
  selectionColor?: string;
  startEnhancer?: React.ReactNode;
  status?: InputStatus;
  textAlign?: 'left' | 'center' | 'right';
}

export type InputRef = React.ElementRef<typeof PaperTextInput>;

export interface PasswordInputProps extends Omit<InputProps, 'endEnhancer' | 'multiline'> {}

export interface TextAreaInputProps extends Omit<InputProps, 'multiline'> {}
