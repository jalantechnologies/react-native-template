import React, { forwardRef } from 'react';

import { InputRef, TextAreaInputProps } from '../../types';

import Input from './input';

const TextAreaInput = forwardRef<InputRef, TextAreaInputProps>((props, ref) => (
  <Input {...props} ref={ref} multiline />
));

export default TextAreaInput;
