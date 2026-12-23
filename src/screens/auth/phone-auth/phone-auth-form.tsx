import {
  VStack,
  Container,
  Heading,
  HStack,
  useDisclose,
  Text,
  Pressable,
  Menu,
  ScrollView,
  Link,
  Box,
} from 'native-base';
import React, { useState } from 'react';
import { HelperText } from 'react-native-paper';
import { Button, Checkbox, FormControl, Input } from 'react-native-template/src/components';
import { ButtonKind } from 'react-native-template/src/types/button';
import { CheckboxSize } from 'react-native-template/src/types/checkbox';

import { CountrySelectOptions } from '../../../constants';
import { AsyncError, PhoneNumber } from '../../../types';

import usePhoneAuthForm from './phone-auth-form-hook';
import { usePhoneAuthFormStyles } from './phone-auth-form.styles';

interface PhoneAuthFormProps {
  onSuccess: () => void;
  onError: (error: AsyncError) => void;
}

const renderCountrySelectMenu = (
  formik: ReturnType<typeof usePhoneAuthForm>['formik'],
  isOpen: boolean,
  onOpen: () => void,
  onClose: () => void,
  handleSelectChange: (value: string) => void,
) => (
  <Menu
    isOpen={isOpen}
    onOpen={onOpen}
    onClose={onClose}
    trigger={triggerProps => (
      <Pressable
        {...triggerProps}
        borderWidth={1}
        justifyContent="center"
        borderColor={'warmGray.300'}
        rounded="sm"
        px={2}
      >
        <Text>{`${formik.values.country} (${formik.values.countryCode})`}</Text>
      </Pressable>
    )}
  >
    <ScrollView maxH={'200px'}>
      {CountrySelectOptions.map(option => (
        <Menu.Item
          key={option.value}
          onPress={() => {
            handleSelectChange(option.value);
            onClose();
          }}
        >
          {option.label}
        </Menu.Item>
      ))}
    </ScrollView>
  </Menu>
);

const PhoneAuthForm: React.FC<PhoneAuthFormProps> = ({ onSuccess, onError }) => {
  const styles = usePhoneAuthFormStyles();
  const { formik, isSendOTPLoading } = usePhoneAuthForm({
    onSendOTPSuccess: onSuccess,
    onError: onError,
  });

  const { isOpen, onOpen, onClose } = useDisclose();
  const [isChecked, setIsChecked] = useState(false);

  const handleSelectChange = (value: string) => {
    const [countryCode, country] = value.split(', ');
    formik.setFieldValue('countryCode', countryCode);
    formik.setFieldValue('country', country);
  };

  const phoneNumber = new PhoneNumber({
    country_code: formik.values.countryCode.replace('+', ''),
    phone_number: formik.values.phoneNumber,
  });

  const phoneNumberPlaceholder = new PhoneNumber({
    country_code: formik.values.countryCode.replace('+', ''),
    phone_number: '9999999999',
  }).getFormattedWithoutCountryCode();

  return (
    <Box flex={1} pb={4}>
      <VStack space={6} flex={1} mb={8}>
        <Container>
          <Heading size="lg">Login</Heading>
        </Container>
        <FormControl label={'Mobile Number'}>
          <HStack space={2} width="100%">
            {renderCountrySelectMenu(formik, isOpen, onOpen, onClose, handleSelectChange)}
            <Box
              flex={3}
              justifyContent="center"
              style={[
                styles.inputBox,
                formik.touched.phoneNumber && formik.errors.phoneNumber ? styles.errorStyle : {},
              ]}
            >
              <Input
                value={phoneNumber.getFormattedWithoutCountryCode()}
                onChangeText={formik.handleChange('phoneNumber')}
                keyboardType="numeric"
                placeholder={phoneNumberPlaceholder}
              />
            </Box>
          </HStack>
          {formik.touched.phoneNumber && formik.errors.phoneNumber ? (
            <HelperText
              maxFontSizeMultiplier={null}
              type="error"
              padding="none"
              style={styles.errorText}
            >
              {formik.errors.phoneNumber}
            </HelperText>
          ) : null}
        </FormControl>

        <HStack alignItems="flex-start" space={2} mt={2}>
          <Box mt={0.5}>
            <Checkbox
              accessibilityLabel="Agree to privacy policy"
              checked={isChecked}
              onPress={() => setIsChecked(prev => !prev)}
              size={CheckboxSize.LARGE}
            />
          </Box>
          <HStack flexWrap="wrap" alignItems="baseline" flex={1}>
            <Text fontSize="sm">By continuing, you agree to our </Text>
            <Link
              _text={{ color: 'primary.500', underline: true, fontSize: 'sm' }}
              href="https://btrdotgroup.github.io/react-native-template/"
              isExternal
            >
              Privacy Policy
            </Link>
          </HStack>
        </HStack>
      </VStack>

      <Button
        disabled={!isChecked}
        isLoading={isSendOTPLoading}
        onClick={() => formik.handleSubmit()}
        kind={ButtonKind.CONTAINED}
      >
        Send OTP
      </Button>
    </Box>
  );
};

export default PhoneAuthForm;
