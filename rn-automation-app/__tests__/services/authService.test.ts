import { AuthService } from '../../src/services/authService';

describe('AuthService', () => {
  describe('validateEmail', () => {
    it('geçerli e-posta adreslerini doğrulamalı', () => {
      expect(AuthService.validateEmail('user@test.com')).toBe(true);
      expect(AuthService.validateEmail('ahmet.selahattin@domain.co.uk')).toBe(true);
    });

    it('geçersiz e-posta adreslerini reddetmeli', () => {
      expect(AuthService.validateEmail('invalid-email')).toBe(false);
      expect(AuthService.validateEmail('user@')).toBe(false);
      expect(AuthService.validateEmail('@domain.com')).toBe(false);
    });
  });

  describe('validatePassword', () => {
    it('6 karakter ve üzeri şifreleri kabul etmeli', () => {
      expect(AuthService.validatePassword('123456')).toBe(true);
      expect(AuthService.validatePassword('strong-password-123')).toBe(true);
    });

    it('6 karakterden kısa şifreleri reddetmeli', () => {
      expect(AuthService.validatePassword('12345')).toBe(false);
      expect(AuthService.validatePassword('')).toBe(false);
    });
  });

  describe('login', () => {
    it('doğru bilgilerle başarılı giriş yapmalı ve token dönmeli', async () => {
      const response = await AuthService.login('ahmet@example.com', 'secret123');
      expect(response.success).toBe(true);
      expect(response.user).toBeDefined();
      expect(response.user?.name).toBe('Ahmet Selahattin');
      expect(response.token).toContain('jwt_token_');
    });

    it('yanlış şifre ile başarısız olmalı', async () => {
      const response = await AuthService.login('ahmet@example.com', 'wrong_pass');
      expect(response.success).toBe(false);
      expect(response.errorMessage).toBe('E-posta veya şifre hatalı.');
    });

    it('kayıtlı olmayan e-posta ile başarısız olmalı', async () => {
      const response = await AuthService.login('unknown@example.com', 'secret123');
      expect(response.success).toBe(false);
      expect(response.errorMessage).toBe('E-posta veya şifre hatalı.');
    });
  });
});
