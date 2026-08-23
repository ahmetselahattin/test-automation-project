import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { LoginForm } from '../../src/components/LoginForm';

describe('LoginForm Component Tests', () => {
  it('tüm giriş alanlarını ve butonu doğru şekilde render etmeli', () => {
    const mockSuccess = jest.fn();
    const { getByTestId, getByPlaceholderText, getByText } = render(
      <LoginForm onLoginSuccess={mockSuccess} />
    );

    expect(getByTestId('login-form-container')).toBeTruthy();
    expect(getByPlaceholderText('E-posta')).toBeTruthy();
    expect(getByPlaceholderText('Şifre')).toBeTruthy();
    expect(getByText('Devam Et')).toBeTruthy();
  });

  it('geçersiz e-posta girildiğinde hata mesajı göstermeli', async () => {
    const mockSuccess = jest.fn();
    const { getByPlaceholderText, getByTestId, getByText } = render(
      <LoginForm onLoginSuccess={mockSuccess} />
    );

    fireEvent.changeText(getByPlaceholderText('E-posta'), 'invalid-email');
    fireEvent.changeText(getByPlaceholderText('Şifre'), '123456');
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(getByText('Lütfen geçerli bir e-posta adresi girin.')).toBeTruthy();
    });
    expect(mockSuccess).not.toHaveBeenCalled();
  });

  it('doğru bilgilerle login başarılı olduğunda onLoginSuccess callbackini tetiklemeli', async () => {
    const mockSuccess = jest.fn();
    const { getByPlaceholderText, getByTestId } = render(
      <LoginForm onLoginSuccess={mockSuccess} />
    );

    fireEvent.changeText(getByPlaceholderText('E-posta'), 'ahmet@example.com');
    fireEvent.changeText(getByPlaceholderText('Şifre'), 'secret123');
    fireEvent.press(getByTestId('login-button'));

    await waitFor(() => {
      expect(mockSuccess).toHaveBeenCalledTimes(1);
      expect(mockSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Ahmet Selahattin', role: 'admin' }),
        expect.stringContaining('jwt_token_')
      );
    });
  });
});
