import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';

import '../translations';
import { PhoneNumber } from '../types';

import { AuthService } from './auth.service';

const sendOTPWithFailure = (response?: Partial<AxiosResponse>) => {
  const authService = new AuthService();
  authService.service.defaults.adapter = (config: InternalAxiosRequestConfig) =>
    Promise.reject(
      new AxiosError('Network Error', undefined, config, undefined, response as AxiosResponse),
    );

  return authService.sendOTP(new PhoneNumber({ country_code: '+1', phone_number: '2025550123' }));
};

describe('APIService', () => {
  test('returns a clear message when the server cannot be reached', async () => {
    const { data, error } = await sendOTPWithFailure();

    expect(data).toBeUndefined();
    expect(error?.message).toBe(
      'Couldn\'t reach the server. Check your connection and try again.',
    );
  });

  test('returns a clear message when a gateway answers for a server that is down', async () => {
    const { data, error } = await sendOTPWithFailure({
      status: 502,
      data: '<html><body><h1>502 Bad Gateway</h1></body></html>',
    });

    expect(data).toBeUndefined();
    expect(error?.message).toBe(
      'Couldn\'t reach the server. Check your connection and try again.',
    );
  });

  test('returns the message sent by the server when it answers with an error', async () => {
    const { data, error } = await sendOTPWithFailure({
      status: 400,
      data: { code: 'OTP_ERR_01', message: 'Please provide a valid phone number.' },
    });

    expect(data).toBeUndefined();
    expect(error?.code).toBe('OTP_ERR_01');
    expect(error?.message).toBe('Please provide a valid phone number.');
  });
});
